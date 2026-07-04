import { SUGGESTION_BANK } from "@/data/suggestions";
import {
  CATEGORY_COOLDOWN_DAYS,
  ENERGY_RANK,
  RECENT_HISTORY_WINDOW,
  SUGGESTION_COOLDOWN_DAYS,
} from "@/lib/constants";
import {
  buildPreferenceProfile,
  getSuggestionMatchReason,
  sortCategoriesByVarietyPriority,
  type PreferenceProfile,
} from "@/lib/preference-learning";
import type {
  ActivityCategory,
  CompletedActivity,
  EnergyLevel,
  SessionInput,
  Suggestion,
  UserProfile,
} from "@/types";

const MAX_SUGGESTIONS = 5;
const MIN_SUGGESTIONS = 4;

export interface RankedSuggestion extends Suggestion {
  score: number;
  isPersonalizedPick: boolean;
  matchReason?: string;
}

function daysSince(isoDate: string | null): number {
  if (!isoDate) return Infinity;
  const then = new Date(isoDate).getTime();
  const now = Date.now();
  return (now - then) / (1000 * 60 * 60 * 24);
}

function getLastSuggestionUse(
  suggestionId: string,
  history: CompletedActivity[]
): string | null {
  const match = history.find((item) => item.suggestionId === suggestionId);
  return match?.completedAt ?? null;
}

function matchesEnergy(suggestion: Suggestion, energy: EnergyLevel): boolean {
  return ENERGY_RANK[energy] >= ENERGY_RANK[suggestion.minEnergy];
}

function matchesContext(
  suggestion: Suggestion,
  context: SessionInput["context"]
): boolean {
  return suggestion.contexts.includes(context);
}

function matchesDuration(
  suggestion: Suggestion,
  targetDuration: number
): boolean {
  const tolerance = targetDuration <= 30 ? 15 : targetDuration * 0.35;
  return Math.abs(suggestion.durationMinutes - targetDuration) <= tolerance;
}

function matchesInternet(
  suggestion: Suggestion,
  hasInternet: boolean
): boolean {
  if (!hasInternet && suggestion.requiresInternet) return false;
  return true;
}

function isCategoryOnCooldown(
  category: ActivityCategory,
  categoryLastUsed: Record<ActivityCategory, string | null>
): boolean {
  return daysSince(categoryLastUsed[category]) < CATEGORY_COOLDOWN_DAYS;
}

function isSuggestionOnCooldown(
  suggestionId: string,
  history: CompletedActivity[]
): boolean {
  const lastUse = getLastSuggestionUse(suggestionId, history);
  return daysSince(lastUse) < SUGGESTION_COOLDOWN_DAYS;
}

function scoreSuggestion(
  suggestion: Suggestion,
  profile: UserProfile,
  history: CompletedActivity[],
  categoryLastUsed: Record<ActivityCategory, string | null>,
  preferences: PreferenceProfile
): number {
  let score = 0;

  const userInterests = [
    ...profile.interests,
    ...profile.customInterests
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  ];

  const interestOverlap = suggestion.interestTags.filter((tag) =>
    userInterests.some(
      (interest) => interest.toLowerCase() === tag.toLowerCase()
    )
  ).length;
  score += interestOverlap * 12;

  score += preferences.categoryScores[suggestion.category] * 4;

  if (preferences.boostedSuggestionIds.has(suggestion.id)) {
    score += 45;
  }

  if (preferences.penalizedSuggestionIds.has(suggestion.id)) {
    score -= 70;
  }

  const recentHistory = history.slice(0, RECENT_HISTORY_WINDOW);
  const sameSuggestionRecent = recentHistory.some(
    (h) => h.suggestionId === suggestion.id
  );
  if (sameSuggestionRecent) score -= 55;

  if (isSuggestionOnCooldown(suggestion.id, history)) {
    score -= 80;
  }

  const categoryCooldown = daysSince(categoryLastUsed[suggestion.category]);
  if (categoryCooldown < CATEGORY_COOLDOWN_DAYS) {
    score -= 35;
  } else if (categoryCooldown > CATEGORY_COOLDOWN_DAYS * 2) {
    score += 12;
  }

  if (preferences.wantsMoreChallengeInCategory.has(suggestion.category)) {
    score += ENERGY_RANK[suggestion.minEnergy] * 7;
  }

  const similarPositive = recentHistory.filter(
    (h) =>
      h.category === suggestion.category &&
      (h.feedback === "me_gusto" || h.feedback === "quiero_mas")
  ).length;
  score += similarPositive * 6;

  const tooEasyInCategory = recentHistory.filter(
    (h) =>
      h.category === suggestion.category &&
      h.feedback === "demasiado_facil"
  ).length;
  if (tooEasyInCategory > 0 && ENERGY_RANK[suggestion.minEnergy] <= 1) {
    score -= 15;
  }

  score += Math.random() * 4;

  return score;
}

function toRankedSuggestion(
  suggestion: Suggestion,
  score: number,
  preferences: PreferenceProfile
): RankedSuggestion {
  const matchReason = getSuggestionMatchReason(
    suggestion.id,
    suggestion.category,
    suggestion.minEnergy,
    preferences
  );

  return {
    ...suggestion,
    score,
    isPersonalizedPick: score >= 20 || Boolean(matchReason),
    matchReason,
  };
}

function pickBestForCategory(
  candidates: Suggestion[],
  profile: UserProfile,
  history: CompletedActivity[],
  categoryLastUsed: Record<ActivityCategory, string | null>,
  preferences: PreferenceProfile,
  strictCooldown: boolean
): RankedSuggestion | null {
  const filtered = strictCooldown
    ? candidates.filter((s) => !isSuggestionOnCooldown(s.id, history))
    : candidates;

  if (filtered.length === 0) return null;

  const ranked = filtered
    .map((suggestion) => ({
      suggestion,
      score: scoreSuggestion(
        suggestion,
        profile,
        history,
        categoryLastUsed,
        preferences
      ),
    }))
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  if (!best) return null;

  return toRankedSuggestion(best.suggestion, best.score, preferences);
}

export interface GenerateSuggestionsParams {
  session: SessionInput;
  profile: UserProfile;
  history: CompletedActivity[];
  categoryLastUsed: Record<ActivityCategory, string | null>;
}

export function generateSuggestions({
  session,
  profile,
  history,
  categoryLastUsed,
}: GenerateSuggestionsParams): RankedSuggestion[] {
  const preferences = buildPreferenceProfile(history);

  const eligible = SUGGESTION_BANK.filter(
    (s) =>
      matchesEnergy(s, session.energy) &&
      matchesContext(s, session.context) &&
      matchesDuration(s, session.duration) &&
      matchesInternet(s, session.hasInternet)
  );

  const categoryOrder = sortCategoriesByVarietyPriority(
    categoryLastUsed,
    preferences,
    daysSince
  );

  const results: RankedSuggestion[] = [];
  const usedIds = new Set<string>();
  const usedCategories = new Set<ActivityCategory>();

  for (const category of categoryOrder) {
    if (results.length >= MAX_SUGGESTIONS) break;
    if (isCategoryOnCooldown(category, categoryLastUsed)) continue;

    const categoryCandidates = eligible.filter(
      (s) => s.category === category && !usedIds.has(s.id)
    );

    const pick = pickBestForCategory(
      categoryCandidates,
      profile,
      history,
      categoryLastUsed,
      preferences,
      true
    );

    if (pick) {
      results.push(pick);
      usedIds.add(pick.id);
      usedCategories.add(category);
    }
  }

  if (results.length < MIN_SUGGESTIONS) {
    for (const category of categoryOrder) {
      if (results.length >= MAX_SUGGESTIONS) break;
      if (usedCategories.has(category)) continue;

      const categoryCandidates = eligible.filter(
        (s) => s.category === category && !usedIds.has(s.id)
      );

      const pick = pickBestForCategory(
        categoryCandidates,
        profile,
        history,
        categoryLastUsed,
        preferences,
        false
      );

      if (pick) {
        results.push(pick);
        usedIds.add(pick.id);
        usedCategories.add(category);
      }
    }
  }

  if (results.length < MIN_SUGGESTIONS) {
    const remaining = eligible
      .filter((s) => !usedIds.has(s.id))
      .map((suggestion) => ({
        suggestion,
        score: scoreSuggestion(
          suggestion,
          profile,
          history,
          categoryLastUsed,
          preferences
        ),
      }))
      .sort((a, b) => b.score - a.score);

    for (const { suggestion, score } of remaining) {
      if (results.length >= MAX_SUGGESTIONS) break;
      if (results.some((r) => r.category === suggestion.category)) continue;

      results.push(toRankedSuggestion(suggestion, score, preferences));
      usedIds.add(suggestion.id);
    }
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_SUGGESTIONS);
}

export function adaptSuggestionDuration(
  suggestion: RankedSuggestion,
  targetDuration: number
): RankedSuggestion {
  if (Math.abs(suggestion.durationMinutes - targetDuration) <= 15) {
    return suggestion;
  }
  return {
    ...suggestion,
    durationMinutes: targetDuration,
    steps: [
      ...suggestion.steps,
      `Ajusta el ritmo para completar en aproximadamente ${targetDuration} minutos.`,
    ],
  };
}

export { buildPreferenceProfile, getLearningInsights, hasLearnedPreferences } from "@/lib/preference-learning";

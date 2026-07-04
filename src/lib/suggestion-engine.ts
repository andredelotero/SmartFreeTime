import { SUGGESTION_BANK } from "@/data/suggestions";
import {
  ALL_CATEGORIES,
  CATEGORY_COOLDOWN_DAYS,
  ENERGY_RANK,
} from "@/lib/constants";
import type {
  ActivityCategory,
  CompletedActivity,
  EnergyLevel,
  SessionInput,
  Suggestion,
  UserProfile,
} from "@/types";

const MAX_SUGGESTIONS = 5;

function daysSince(isoDate: string | null): number {
  if (!isoDate) return Infinity;
  const then = new Date(isoDate).getTime();
  const now = Date.now();
  return (now - then) / (1000 * 60 * 60 * 24);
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

function scoreSuggestion(
  suggestion: Suggestion,
  profile: UserProfile,
  history: CompletedActivity[],
  categoryLastUsed: Record<ActivityCategory, string | null>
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

  const recentlyCompleted = history
    .slice(0, 20)
    .some((h) => h.suggestionId === suggestion.id);
  if (recentlyCompleted) score -= 50;

  const categoryCooldown = daysSince(categoryLastUsed[suggestion.category]);
  if (categoryCooldown < CATEGORY_COOLDOWN_DAYS) {
    score -= 30;
  } else {
    score += 8;
  }

  const positiveFeedback = history.filter(
    (h) =>
      h.category === suggestion.category &&
      (h.feedback === "me_gusto" || h.feedback === "quiero_mas")
  ).length;
  score += positiveFeedback * 5;

  score += Math.random() * 6;

  return score;
}

function pickBestForCategory(
  candidates: Suggestion[],
  profile: UserProfile,
  history: CompletedActivity[],
  categoryLastUsed: Record<ActivityCategory, string | null>
): Suggestion | null {
  if (candidates.length === 0) return null;
  const ranked = [...candidates].sort(
    (a, b) =>
      scoreSuggestion(b, profile, history, categoryLastUsed) -
      scoreSuggestion(a, profile, history, categoryLastUsed)
  );
  return ranked[0] ?? null;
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
}: GenerateSuggestionsParams): Suggestion[] {
  const eligible = SUGGESTION_BANK.filter(
    (s) =>
      matchesEnergy(s, session.energy) &&
      matchesContext(s, session.context) &&
      matchesDuration(s, session.duration) &&
      matchesInternet(s, session.hasInternet)
  );

  const results: Suggestion[] = [];
  const usedIds = new Set<string>();

  for (const category of ALL_CATEGORIES) {
    if (results.length >= MAX_SUGGESTIONS) break;

    const categoryCandidates = eligible.filter(
      (s) => s.category === category && !usedIds.has(s.id)
    );

    const pick = pickBestForCategory(
      categoryCandidates,
      profile,
      history,
      categoryLastUsed
    );

    if (pick) {
      results.push(pick);
      usedIds.add(pick.id);
    }
  }

  if (results.length < 4) {
    const remaining = eligible
      .filter((s) => !usedIds.has(s.id))
      .sort(
        (a, b) =>
          scoreSuggestion(b, profile, history, categoryLastUsed) -
          scoreSuggestion(a, profile, history, categoryLastUsed)
      );

    for (const suggestion of remaining) {
      if (results.length >= MAX_SUGGESTIONS) break;
      if (!results.some((r) => r.category === suggestion.category)) {
        results.push(suggestion);
        usedIds.add(suggestion.id);
      }
    }
  }

  return results.slice(0, MAX_SUGGESTIONS);
}

export function adaptSuggestionDuration(
  suggestion: Suggestion,
  targetDuration: number
): Suggestion {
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

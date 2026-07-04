import { ALL_CATEGORIES, CATEGORY_LABELS, ENERGY_RANK } from "@/lib/constants";
import type { ActivityCategory, CompletedActivity, FeedbackType } from "@/types";

export interface PreferenceProfile {
  categoryScores: Record<ActivityCategory, number>;
  boostedSuggestionIds: Set<string>;
  penalizedSuggestionIds: Set<string>;
  wantsMoreChallengeInCategory: Set<ActivityCategory>;
  totalFeedbackCount: number;
}

function emptyCategoryScores(): Record<ActivityCategory, number> {
  return {
    productividad: 0,
    aprendizaje: 0,
    fisico: 0,
    creativo: 0,
    descanso: 0,
    social: 0,
  };
}

const FEEDBACK_WEIGHTS: Record<FeedbackType, number> = {
  me_gusto: 2,
  quiero_mas: 5,
  demasiado_facil: -2,
};

export function buildPreferenceProfile(
  history: CompletedActivity[]
): PreferenceProfile {
  const categoryScores = emptyCategoryScores();
  const boostedSuggestionIds = new Set<string>();
  const penalizedSuggestionIds = new Set<string>();
  const wantsMoreChallengeInCategory = new Set<ActivityCategory>();
  let totalFeedbackCount = 0;

  for (const item of history) {
    if (!item.feedback) continue;
    totalFeedbackCount += 1;

    categoryScores[item.category] += FEEDBACK_WEIGHTS[item.feedback];

    if (item.feedback === "quiero_mas") {
      boostedSuggestionIds.add(item.suggestionId);
    }

    if (item.feedback === "demasiado_facil") {
      penalizedSuggestionIds.add(item.suggestionId);
      wantsMoreChallengeInCategory.add(item.category);
    }
  }

  return {
    categoryScores,
    boostedSuggestionIds,
    penalizedSuggestionIds,
    wantsMoreChallengeInCategory,
    totalFeedbackCount,
  };
}

export function hasLearnedPreferences(profile: PreferenceProfile): boolean {
  return profile.totalFeedbackCount >= 2;
}

export function getTopPreferredCategories(
  profile: PreferenceProfile,
  limit = 2
): ActivityCategory[] {
  return ALL_CATEGORIES.filter((category) => profile.categoryScores[category] > 0)
    .sort(
      (a, b) => profile.categoryScores[b] - profile.categoryScores[a]
    )
    .slice(0, limit);
}

export function getLearningInsights(profile: PreferenceProfile): string[] {
  if (!hasLearnedPreferences(profile)) return [];

  const insights: string[] = [];
  const topCategories = getTopPreferredCategories(profile);

  if (topCategories.length > 0) {
    const labels = topCategories.map((c) => CATEGORY_LABELS[c].toLowerCase());
    insights.push(
      `Priorizamos ${labels.join(" y ")} según tu feedback reciente.`
    );
  }

  if (profile.wantsMoreChallengeInCategory.size > 0) {
    insights.push(
      "En categorías donde pediste más reto, sugerimos actividades más exigentes."
    );
  }

  if (profile.boostedSuggestionIds.size > 0) {
    insights.push(
      "Incluimos actividades similares a las que marcaste como «Quiero más»."
    );
  }

  return insights;
}

export function getSuggestionMatchReason(
  suggestionId: string,
  category: ActivityCategory,
  minEnergy: keyof typeof ENERGY_RANK,
  profile: PreferenceProfile
): string | undefined {
  if (profile.boostedSuggestionIds.has(suggestionId)) {
    return "Similar a actividades que te encantaron";
  }
  if (profile.categoryScores[category] >= 5) {
    return "Una de tus categorías favoritas";
  }
  if (
    profile.wantsMoreChallengeInCategory.has(category) &&
    ENERGY_RANK[minEnergy] >= 2
  ) {
    return "Más exigente, como pediste";
  }
  return undefined;
}

export function sortCategoriesByVarietyPriority(
  categoryLastUsed: Record<ActivityCategory, string | null>,
  profile: PreferenceProfile,
  daysSinceFn: (isoDate: string | null) => number
): ActivityCategory[] {
  return [...ALL_CATEGORIES].sort((a, b) => {
    const daysA = daysSinceFn(categoryLastUsed[a]);
    const daysB = daysSinceFn(categoryLastUsed[b]);
    if (daysA !== daysB) return daysB - daysA;

    const scoreDiff = profile.categoryScores[b] - profile.categoryScores[a];
    if (scoreDiff !== 0) return scoreDiff;

    return a.localeCompare(b);
  });
}

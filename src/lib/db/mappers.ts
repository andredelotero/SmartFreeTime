import { ALL_CATEGORIES } from "@/lib/constants";
import type {
  ActivityCategory,
  ActivityContext,
  BlockDuration,
  CompletedActivity,
  FeedbackType,
  SavedSuggestion,
  Suggestion,
  UserProfile,
} from "@/types";

export interface ProfileRow {
  id: string;
  user_id: string;
  name: string;
  interests: string[];
  custom_interests: string;
  goals: string[];
  context_preference: ActivityContext;
  typical_block_duration: BlockDuration;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ActivityRow {
  id: string;
  user_id: string;
  suggestion_id: string;
  title: string;
  category: ActivityCategory;
  duration_minutes: number;
  completed_at: string;
  feedback: FeedbackType | null;
}

export interface SavedSuggestionRow {
  id: string;
  user_id: string;
  suggestion_id: string;
  suggestion_data: Suggestion;
  saved_at: string;
}

export function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    name: row.name,
    interests: row.interests ?? [],
    customInterests: row.custom_interests ?? "",
    goals: row.goals ?? [],
    contextPreference: row.context_preference,
    typicalBlockDuration: row.typical_block_duration,
    onboardingCompleted: row.onboarding_completed,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProfileToRow(
  profile: UserProfile,
  userId: string
): Omit<ProfileRow, "created_at" | "updated_at"> {
  return {
    id: profile.id,
    user_id: userId,
    name: profile.name,
    interests: profile.interests,
    custom_interests: profile.customInterests,
    goals: profile.goals,
    context_preference: profile.contextPreference,
    typical_block_duration: profile.typicalBlockDuration,
    onboarding_completed: profile.onboardingCompleted,
  };
}

export function mapActivityRow(row: ActivityRow): CompletedActivity {
  return {
    id: row.id,
    suggestionId: row.suggestion_id,
    title: row.title,
    category: row.category,
    durationMinutes: row.duration_minutes,
    completedAt: row.completed_at,
    feedback: row.feedback ?? undefined,
  };
}

export function mapSavedSuggestionRow(row: SavedSuggestionRow): SavedSuggestion {
  return {
    ...row.suggestion_data,
    id: row.suggestion_id,
    savedAt: row.saved_at,
  };
}

export function deriveCategoryLastUsed(
  history: CompletedActivity[]
): Record<ActivityCategory, string | null> {
  const result = Object.fromEntries(
    ALL_CATEGORIES.map((category) => [category, null])
  ) as Record<ActivityCategory, string | null>;

  for (const item of history) {
    const current = result[item.category];
    if (!current || item.completedAt > current) {
      result[item.category] = item.completedAt;
    }
  }

  return result;
}

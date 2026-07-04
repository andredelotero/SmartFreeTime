"use server";

import {
  deriveCategoryLastUsed,
  mapActivityRow,
  mapProfileRow,
  mapProfileToRow,
  mapSavedSuggestionRow,
  type ActivityRow,
  type ProfileRow,
  type SavedSuggestionRow,
} from "@/lib/db/mappers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  AppState,
  CompletedActivity,
  FeedbackType,
  SavedSuggestion,
  UserProfile,
} from "@/types";

const EMPTY_STATE: AppState = {
  profile: null,
  history: [],
  saved: [],
  categoryLastUsed: deriveCategoryLastUsed([]),
};

async function requireUserId(): Promise<string> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase no está configurado.");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("No hay sesión activa.");
  }

  return user.id;
}

export async function getAppStateAction(): Promise<AppState> {
  if (!isSupabaseConfigured()) {
    return EMPTY_STATE;
  }

  try {
    const userId = await requireUserId();
    const supabase = await createClient();

    const [profileResult, historyResult, savedResult] = await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("completed_activities")
        .select("*")
        .eq("user_id", userId)
        .order("completed_at", { ascending: false }),
      supabase
        .from("saved_suggestions")
        .select("*")
        .eq("user_id", userId)
        .order("saved_at", { ascending: false }),
    ]);

    if (profileResult.error) throw profileResult.error;
    if (historyResult.error) throw historyResult.error;
    if (savedResult.error) throw savedResult.error;

    const history = (historyResult.data as ActivityRow[]).map(mapActivityRow);
    const saved = (savedResult.data as SavedSuggestionRow[]).map(
      mapSavedSuggestionRow
    );

    return {
      profile: profileResult.data
        ? mapProfileRow(profileResult.data as ProfileRow)
        : null,
      history,
      saved,
      categoryLastUsed: deriveCategoryLastUsed(history),
    };
  } catch {
    return EMPTY_STATE;
  }
}

export async function saveProfileAction(profile: UserProfile): Promise<UserProfile> {
  const userId = await requireUserId();
  const supabase = await createClient();
  const row = mapProfileToRow(profile, userId);
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        ...row,
        updated_at: now,
        created_at: profile.createdAt || now,
      },
      { onConflict: "user_id" }
    )
    .select("*")
    .single();

  if (error) throw error;
  return mapProfileRow(data as ProfileRow);
}

export async function addActivityAction(
  activity: CompletedActivity
): Promise<CompletedActivity> {
  const userId = await requireUserId();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("completed_activities")
    .insert({
      id: activity.id,
      user_id: userId,
      suggestion_id: activity.suggestionId,
      title: activity.title,
      category: activity.category,
      duration_minutes: activity.durationMinutes,
      completed_at: activity.completedAt,
      feedback: activity.feedback ?? null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapActivityRow(data as ActivityRow);
}

export async function updateActivityFeedbackAction(
  activityId: string,
  feedback: FeedbackType
): Promise<void> {
  const userId = await requireUserId();
  const supabase = await createClient();

  const { error } = await supabase
    .from("completed_activities")
    .update({ feedback })
    .eq("id", activityId)
    .eq("user_id", userId);

  if (error) throw error;
}

export async function saveSuggestionAction(
  suggestion: SavedSuggestion
): Promise<void> {
  const userId = await requireUserId();
  const supabase = await createClient();

  const { error } = await supabase.from("saved_suggestions").upsert(
    {
      user_id: userId,
      suggestion_id: suggestion.id,
      suggestion_data: suggestion,
      saved_at: suggestion.savedAt,
    },
    { onConflict: "user_id,suggestion_id" }
  );

  if (error) throw error;
}

export async function removeSavedSuggestionAction(
  suggestionId: string
): Promise<void> {
  const userId = await requireUserId();
  const supabase = await createClient();

  const { error } = await supabase
    .from("saved_suggestions")
    .delete()
    .eq("user_id", userId)
    .eq("suggestion_id", suggestionId);

  if (error) throw error;
}

export async function migrateAppStateAction(state: AppState): Promise<void> {
  if (!state.profile && state.history.length === 0 && state.saved.length === 0) {
    return;
  }

  const userId = await requireUserId();
  const supabase = await createClient();

  if (state.profile) {
    const row = mapProfileToRow(state.profile, userId);
    const { error } = await supabase.from("profiles").upsert(
      {
        ...row,
        created_at: state.profile.createdAt,
        updated_at: state.profile.updatedAt,
      },
      { onConflict: "user_id" }
    );
    if (error) throw error;
  }

  if (state.history.length > 0) {
    const { error } = await supabase.from("completed_activities").upsert(
      state.history.map((activity) => ({
        id: activity.id,
        user_id: userId,
        suggestion_id: activity.suggestionId,
        title: activity.title,
        category: activity.category,
        duration_minutes: activity.durationMinutes,
        completed_at: activity.completedAt,
        feedback: activity.feedback ?? null,
      })),
      { onConflict: "id" }
    );
    if (error) throw error;
  }

  if (state.saved.length > 0) {
    const { error } = await supabase.from("saved_suggestions").upsert(
      state.saved.map((item) => ({
        user_id: userId,
        suggestion_id: item.id,
        suggestion_data: item,
        saved_at: item.savedAt,
      })),
      { onConflict: "user_id,suggestion_id" }
    );
    if (error) throw error;
  }
}

export async function ensureAnonymousSessionAction(): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) return true;

  const { error } = await supabase.auth.signInAnonymously();
  return !error;
}

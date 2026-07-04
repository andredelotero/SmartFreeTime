"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  addActivityAction,
  ensureAnonymousSessionAction,
  getAppStateAction,
  migrateAppStateAction,
  removeSavedSuggestionAction,
  saveProfileAction,
  saveSuggestionAction,
  updateActivityFeedbackAction,
} from "@/app/actions/app-data";
import { deriveCategoryLastUsed } from "@/lib/db/mappers";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  clearLegacyStorage,
  hasLegacyMigrationCompleted,
  markLegacyMigrationCompleted,
  readLegacyAppState,
} from "@/lib/migrate-local-storage";
import type {
  AppState,
  CompletedActivity,
  FeedbackType,
  SavedSuggestion,
  Suggestion,
  UserProfile,
} from "@/types";

const EMPTY_STATE: AppState = {
  profile: null,
  history: [],
  saved: [],
  categoryLastUsed: deriveCategoryLastUsed([]),
};

interface AppContextValue extends AppState {
  isHydrated: boolean;
  isSyncing: boolean;
  syncError: string | null;
  setProfile: (profile: UserProfile) => void;
  completeActivity: (suggestion: Suggestion) => CompletedActivity;
  submitFeedback: (activityId: string, feedback: FeedbackType) => void;
  saveForLater: (suggestion: Suggestion) => void;
  unsaveSuggestion: (id: string) => void;
  refresh: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

async function ensureSession(): Promise<void> {
  if (!isSupabaseConfigured()) return;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      await ensureAnonymousSessionAction();
    }
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY_STATE);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setState(EMPTY_STATE);
      return;
    }

    setIsSyncing(true);
    setSyncError(null);
    try {
      const nextState = await getAppStateAction();
      setState(nextState);
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : "Error al cargar los datos."
      );
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (!isSupabaseConfigured()) {
        if (!cancelled) {
          setSyncError(
            "Configura NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY."
          );
          setIsHydrated(true);
        }
        return;
      }

      try {
        await ensureSession();

        if (!hasLegacyMigrationCompleted()) {
          const legacy = readLegacyAppState();
          if (legacy) {
            await migrateAppStateAction(legacy);
            clearLegacyStorage();
          }
          markLegacyMigrationCompleted();
        }

        const nextState = await getAppStateAction();
        if (!cancelled) {
          setState(nextState);
          setIsHydrated(true);
        }
      } catch (error) {
        if (!cancelled) {
          setSyncError(
            error instanceof Error ? error.message : "Error al inicializar."
          );
          setIsHydrated(true);
        }
      }
    }

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  const setProfile = useCallback((profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
    void saveProfileAction(profile).catch((error) => {
      setSyncError(
        error instanceof Error ? error.message : "Error al guardar el perfil."
      );
    });
  }, []);

  const completeActivity = useCallback((suggestion: Suggestion) => {
    const activity: CompletedActivity = {
      id: crypto.randomUUID(),
      suggestionId: suggestion.id,
      title: suggestion.title,
      category: suggestion.category,
      durationMinutes: suggestion.durationMinutes,
      completedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      history: [activity, ...prev.history],
      categoryLastUsed: {
        ...prev.categoryLastUsed,
        [suggestion.category]: activity.completedAt,
      },
    }));

    void addActivityAction(activity).catch((error) => {
      setSyncError(
        error instanceof Error ? error.message : "Error al guardar la actividad."
      );
    });

    return activity;
  }, []);

  const submitFeedback = useCallback(
    (activityId: string, feedback: FeedbackType) => {
      setState((prev) => ({
        ...prev,
        history: prev.history.map((item) =>
          item.id === activityId ? { ...item, feedback } : item
        ),
      }));

      void updateActivityFeedbackAction(activityId, feedback).catch((error) => {
        setSyncError(
          error instanceof Error ? error.message : "Error al guardar el feedback."
        );
      });
    },
    []
  );

  const saveForLater = useCallback((suggestion: Suggestion) => {
    const saved: SavedSuggestion = {
      ...suggestion,
      savedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      saved: [saved, ...prev.saved.filter((s) => s.id !== suggestion.id)],
    }));

    void saveSuggestionAction(saved).catch((error) => {
      setSyncError(
        error instanceof Error
          ? error.message
          : "Error al guardar la sugerencia."
      );
    });
  }, []);

  const unsaveSuggestion = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      saved: prev.saved.filter((s) => s.id !== id),
    }));

    void removeSavedSuggestionAction(id).catch((error) => {
      setSyncError(
        error instanceof Error
          ? error.message
          : "Error al eliminar la sugerencia."
      );
    });
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      isHydrated,
      isSyncing,
      syncError,
      setProfile,
      completeActivity,
      submitFeedback,
      saveForLater,
      unsaveSuggestion,
      refresh,
    }),
    [
      state,
      isHydrated,
      isSyncing,
      syncError,
      setProfile,
      completeActivity,
      submitFeedback,
      saveForLater,
      unsaveSuggestion,
      refresh,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp debe usarse dentro de AppProvider");
  }
  return context;
}

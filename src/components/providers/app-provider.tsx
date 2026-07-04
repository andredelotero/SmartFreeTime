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
  addToHistory,
  loadAppState,
  markCategoryUsed,
  removeSavedSuggestion,
  saveProfile,
  saveSuggestionForLater,
  updateActivityFeedback,
} from "@/lib/storage";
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
  categoryLastUsed: {
    productividad: null,
    aprendizaje: null,
    fisico: null,
    creativo: null,
    descanso: null,
    social: null,
  },
};

interface AppContextValue extends AppState {
  isHydrated: boolean;
  setProfile: (profile: UserProfile) => void;
  completeActivity: (suggestion: Suggestion) => CompletedActivity;
  submitFeedback: (activityId: string, feedback: FeedbackType) => void;
  saveForLater: (suggestion: Suggestion) => void;
  unsaveSuggestion: (id: string) => void;
  refresh: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setState(loadAppState());
      setIsHydrated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const refresh = useCallback(() => {
    setState(loadAppState());
  }, []);

  const setProfile = useCallback((profile: UserProfile) => {
    saveProfile(profile);
    setState((prev) => ({ ...prev, profile }));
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
    addToHistory(activity);
    markCategoryUsed(suggestion.category);
    setState((prev) => ({
      ...prev,
      history: [activity, ...prev.history],
      categoryLastUsed: {
        ...prev.categoryLastUsed,
        [suggestion.category]: new Date().toISOString(),
      },
    }));
    return activity;
  }, []);

  const submitFeedback = useCallback(
    (activityId: string, feedback: FeedbackType) => {
      updateActivityFeedback(activityId, feedback);
      setState((prev) => ({
        ...prev,
        history: prev.history.map((item) =>
          item.id === activityId ? { ...item, feedback } : item
        ),
      }));
    },
    []
  );

  const saveForLater = useCallback((suggestion: Suggestion) => {
    const saved: SavedSuggestion = {
      ...suggestion,
      savedAt: new Date().toISOString(),
    };
    saveSuggestionForLater(saved);
    setState((prev) => ({
      ...prev,
      saved: [saved, ...prev.saved.filter((s) => s.id !== suggestion.id)],
    }));
  }, []);

  const unsaveSuggestion = useCallback((id: string) => {
    removeSavedSuggestion(id);
    setState((prev) => ({
      ...prev,
      saved: prev.saved.filter((s) => s.id !== id),
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      isHydrated,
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

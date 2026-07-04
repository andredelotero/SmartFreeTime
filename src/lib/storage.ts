import { STORAGE_KEYS } from "@/lib/constants";
import type {
  ActivityCategory,
  AppState,
  CompletedActivity,
  SavedSuggestion,
  UserProfile,
} from "@/types";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getProfile(): UserProfile | null {
  return readJson<UserProfile | null>(STORAGE_KEYS.profile, null);
}

export function saveProfile(profile: UserProfile): void {
  writeJson(STORAGE_KEYS.profile, profile);
}

export function getHistory(): CompletedActivity[] {
  return readJson<CompletedActivity[]>(STORAGE_KEYS.history, []);
}

export function addToHistory(activity: CompletedActivity): void {
  const history = getHistory();
  writeJson(STORAGE_KEYS.history, [activity, ...history]);
}

export function updateActivityFeedback(
  activityId: string,
  feedback: CompletedActivity["feedback"]
): void {
  const history = getHistory().map((item) =>
    item.id === activityId ? { ...item, feedback } : item
  );
  writeJson(STORAGE_KEYS.history, history);
}

export function getSavedSuggestions(): SavedSuggestion[] {
  return readJson<SavedSuggestion[]>(STORAGE_KEYS.saved, []);
}

export function saveSuggestionForLater(suggestion: SavedSuggestion): void {
  const saved = getSavedSuggestions();
  if (saved.some((s) => s.id === suggestion.id)) return;
  writeJson(STORAGE_KEYS.saved, [suggestion, ...saved]);
}

export function removeSavedSuggestion(id: string): void {
  const saved = getSavedSuggestions().filter((s) => s.id !== id);
  writeJson(STORAGE_KEYS.saved, saved);
}

export function getCategoryLastUsed(): Record<ActivityCategory, string | null> {
  return readJson<Record<ActivityCategory, string | null>>(
    STORAGE_KEYS.categoryLastUsed,
    {
      productividad: null,
      aprendizaje: null,
      fisico: null,
      creativo: null,
      descanso: null,
      social: null,
    }
  );
}

export function markCategoryUsed(category: ActivityCategory): void {
  const current = getCategoryLastUsed();
  writeJson(STORAGE_KEYS.categoryLastUsed, {
    ...current,
    [category]: new Date().toISOString(),
  });
}

export function loadAppState(): AppState {
  return {
    profile: getProfile(),
    history: getHistory(),
    saved: getSavedSuggestions(),
    categoryLastUsed: getCategoryLastUsed(),
  };
}

export function clearAllData(): void {
  if (!isBrowser()) return;
  Object.values(STORAGE_KEYS).forEach((key) => {
    window.localStorage.removeItem(key);
  });
}

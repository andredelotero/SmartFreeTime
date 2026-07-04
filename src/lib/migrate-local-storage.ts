import { STORAGE_KEYS } from "@/lib/constants";
import type { AppState } from "@/types";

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

export function readLegacyAppState(): AppState | null {
  if (!isBrowser()) return null;

  const profile = readJson(STORAGE_KEYS.profile, null);
  const history = readJson(STORAGE_KEYS.history, []);
  const saved = readJson(STORAGE_KEYS.saved, []);
  const categoryLastUsed = readJson(STORAGE_KEYS.categoryLastUsed, null);

  const hasData =
    profile !== null || history.length > 0 || saved.length > 0 || categoryLastUsed;

  if (!hasData) return null;

  return {
    profile,
    history,
    saved,
    categoryLastUsed: categoryLastUsed ?? {
      productividad: null,
      aprendizaje: null,
      fisico: null,
      creativo: null,
      descanso: null,
      social: null,
    },
  };
}

export function clearLegacyStorage(): void {
  if (!isBrowser()) return;
  Object.values(STORAGE_KEYS).forEach((key) => {
    window.localStorage.removeItem(key);
  });
}

export const LEGACY_MIGRATION_FLAG = "tdc_legacy_migrated";

export function hasLegacyMigrationCompleted(): boolean {
  if (!isBrowser()) return true;
  return window.localStorage.getItem(LEGACY_MIGRATION_FLAG) === "true";
}

export function markLegacyMigrationCompleted(): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(LEGACY_MIGRATION_FLAG, "true");
}

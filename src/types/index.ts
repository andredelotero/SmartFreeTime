export type EnergyLevel = "baja" | "media" | "alta";

export type ActivityContext = "casa" | "afuera" | "mixto";

export type BlockDuration = 30 | 60 | 120 | 180;

export type ActivityCategory =
  | "productividad"
  | "aprendizaje"
  | "fisico"
  | "creativo"
  | "descanso"
  | "social";

export type FeedbackType = "me_gusto" | "demasiado_facil" | "quiero_mas";

export interface UserProfile {
  id: string;
  name: string;
  interests: string[];
  customInterests: string;
  goals: string[];
  contextPreference: ActivityContext;
  typicalBlockDuration: BlockDuration;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SessionInput {
  duration: BlockDuration;
  energy: EnergyLevel;
  context: ActivityContext;
  hasInternet: boolean;
}

export interface Suggestion {
  id: string;
  title: string;
  category: ActivityCategory;
  durationMinutes: number;
  benefit: string;
  steps: string[];
  resources: string[];
  minEnergy: EnergyLevel;
  contexts: ActivityContext[];
  requiresInternet: boolean;
  interestTags: string[];
}

export interface SavedSuggestion extends Suggestion {
  savedAt: string;
}

export interface CompletedActivity {
  id: string;
  suggestionId: string;
  title: string;
  category: ActivityCategory;
  durationMinutes: number;
  completedAt: string;
  feedback?: FeedbackType;
}

export interface AppState {
  profile: UserProfile | null;
  history: CompletedActivity[];
  saved: SavedSuggestion[];
  categoryLastUsed: Record<ActivityCategory, string | null>;
}

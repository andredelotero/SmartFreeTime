import type {
  ActivityCategory,
  ActivityContext,
  BlockDuration,
  EnergyLevel,
} from "@/types";

export const APP_NAME = "Tiempo de Calidad";
export const APP_TAGLINE = "Convierte tu tiempo libre en tu mayor ventaja.";

export const STORAGE_KEYS = {
  profile: "tdc_profile",
  history: "tdc_history",
  saved: "tdc_saved",
  categoryLastUsed: "tdc_category_last_used",
} as const;

export const CATEGORY_LABELS: Record<ActivityCategory, string> = {
  productividad: "Productividad",
  aprendizaje: "Aprendizaje",
  fisico: "Movimiento",
  creativo: "Creativo",
  descanso: "Descanso activo",
  social: "Social",
};

export const CATEGORY_COLORS: Record<ActivityCategory, string> = {
  productividad: "bg-blue-100 text-blue-800 border-blue-200",
  aprendizaje: "bg-violet-100 text-violet-800 border-violet-200",
  fisico: "bg-emerald-100 text-emerald-800 border-emerald-200",
  creativo: "bg-amber-100 text-amber-800 border-amber-200",
  descanso: "bg-teal-100 text-teal-800 border-teal-200",
  social: "bg-rose-100 text-rose-800 border-rose-200",
};

export const CATEGORY_CHART_COLORS: Record<ActivityCategory, string> = {
  productividad: "#3b82f6",
  aprendizaje: "#8b5cf6",
  fisico: "#10b981",
  creativo: "#f59e0b",
  descanso: "#14b8a6",
  social: "#f43f5e",
};

export const INTEREST_OPTIONS = [
  "Programación",
  "Lectura",
  "Ejercicio",
  "Idiomas",
  "Creatividad",
  "Música",
  "Cocina",
  "Meditación",
  "Escritura",
  "Fotografía",
  "Negocios",
  "Ciencia",
] as const;

export const GOAL_OPTIONS = [
  "Avanzar en mi carrera",
  "Mejorar mi salud física",
  "Aprender nuevas habilidades",
  "Cuidar mi bienestar mental",
  "Fortalecer relaciones",
  "Desarrollar proyectos personales",
  "Tener más equilibrio vida-trabajo",
] as const;

export const DURATION_OPTIONS: { value: BlockDuration; label: string }[] = [
  { value: 30, label: "30 min" },
  { value: 60, label: "1 hora" },
  { value: 120, label: "2 horas" },
  { value: 180, label: "3-4 horas" },
];

export const ENERGY_OPTIONS: { value: EnergyLevel; label: string; emoji: string }[] = [
  { value: "baja", label: "Baja", emoji: "🌙" },
  { value: "media", label: "Media", emoji: "☀️" },
  { value: "alta", label: "Alta", emoji: "⚡" },
];

export const CONTEXT_OPTIONS: { value: ActivityContext; label: string }[] = [
  { value: "casa", label: "En casa" },
  { value: "afuera", label: "Afuera" },
  { value: "mixto", label: "Mixto" },
];

export const ENERGY_RANK: Record<EnergyLevel, number> = {
  baja: 1,
  media: 2,
  alta: 3,
};

export const ALL_CATEGORIES: ActivityCategory[] = [
  "productividad",
  "aprendizaje",
  "fisico",
  "creativo",
  "descanso",
  "social",
];

export const CATEGORY_COOLDOWN_DAYS = 2;
export const SUGGESTION_COOLDOWN_DAYS = 7;
export const RECENT_HISTORY_WINDOW = 30;

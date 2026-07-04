import type { ActivityCategory, CompletedActivity } from "@/types";

export type HistoryPeriod = "week" | "month";

export interface CategoryBreakdown {
  category: ActivityCategory;
  minutes: number;
  count: number;
  percentage: number;
}

export interface DailyActivity {
  date: string;
  label: string;
  minutes: number;
  categories: ActivityCategory[];
  activityCount: number;
}

export interface HistorySummary {
  period: HistoryPeriod;
  totalMinutes: number;
  totalHours: number;
  totalActivities: number;
  uniqueCategories: number;
  varietyStreak: number;
  activityStreak: number;
  categoryBreakdown: CategoryBreakdown[];
  dailyActivity: DailyActivity[];
  topCategory: ActivityCategory | null;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getPeriodStart(period: HistoryPeriod, reference = new Date()): Date {
  const start = startOfDay(reference);
  if (period === "week") {
    const day = start.getDay();
    const diff = day === 0 ? 6 : day - 1;
    start.setDate(start.getDate() - diff);
    return start;
  }
  return new Date(start.getFullYear(), start.getMonth(), 1);
}

function getPeriodEnd(period: HistoryPeriod, reference = new Date()): Date {
  const end = startOfDay(reference);
  end.setHours(23, 59, 59, 999);
  if (period === "week") {
    const start = getPeriodStart("week", reference);
    end.setTime(start.getTime());
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
  } else {
    end.setMonth(end.getMonth() + 1, 0);
  }
  return end;
}

export function filterHistoryByPeriod(
  history: CompletedActivity[],
  period: HistoryPeriod,
  reference = new Date()
): CompletedActivity[] {
  const start = getPeriodStart(period, reference).getTime();
  const end = getPeriodEnd(period, reference).getTime();
  return history.filter((item) => {
    const time = new Date(item.completedAt).getTime();
    return time >= start && time <= end;
  });
}

function buildDailyActivity(
  history: CompletedActivity[],
  period: HistoryPeriod,
  reference = new Date()
): DailyActivity[] {
  const start = getPeriodStart(period, reference);
  const days: DailyActivity[] = [];
  const dayCount = period === "week" ? 7 : getPeriodEnd("month", reference).getDate();

  for (let i = 0; i < dayCount; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const key = toDateKey(date);
    const dayItems = history.filter(
      (item) => toDateKey(new Date(item.completedAt)) === key
    );

    days.push({
      date: key,
      label:
        period === "week"
          ? date.toLocaleDateString("es-ES", { weekday: "short" })
          : String(date.getDate()),
      minutes: dayItems.reduce((sum, item) => sum + item.durationMinutes, 0),
      categories: [...new Set(dayItems.map((item) => item.category))],
      activityCount: dayItems.length,
    });
  }

  return days;
}

function buildCategoryBreakdown(
  history: CompletedActivity[]
): CategoryBreakdown[] {
  const totals = new Map<ActivityCategory, { minutes: number; count: number }>();
  let totalMinutes = 0;

  for (const item of history) {
    const current = totals.get(item.category) ?? { minutes: 0, count: 0 };
    current.minutes += item.durationMinutes;
    current.count += 1;
    totals.set(item.category, current);
    totalMinutes += item.durationMinutes;
  }

  return Array.from(totals.entries())
    .map(([category, data]) => ({
      category,
      minutes: data.minutes,
      count: data.count,
      percentage: totalMinutes > 0 ? (data.minutes / totalMinutes) * 100 : 0,
    }))
    .sort((a, b) => b.minutes - a.minutes);
}

function getCategoriesByDay(
  history: CompletedActivity[]
): Map<string, Set<ActivityCategory>> {
  const map = new Map<string, Set<ActivityCategory>>();
  for (const item of history) {
    const key = toDateKey(new Date(item.completedAt));
    const set = map.get(key) ?? new Set();
    set.add(item.category);
    map.set(key, set);
  }
  return map;
}

export function calculateVarietyStreak(history: CompletedActivity[]): number {
  const categoriesByDay = getCategoriesByDay(history);
  const sortedDays = [...categoriesByDay.keys()].sort().reverse();
  if (sortedDays.length === 0) return 0;

  const today = toDateKey(new Date());
  const yesterday = toDateKey(
    new Date(Date.now() - 24 * 60 * 60 * 1000)
  );

  const latest = sortedDays[0];
  if (latest !== today && latest !== yesterday) return 0;

  let streak = 0;
  let expected = latest === today ? today : yesterday;

  for (const day of sortedDays) {
    if (day !== expected) break;
    const categories = categoriesByDay.get(day);
    if (!categories || categories.size < 2) break;
    streak += 1;
    const prev = new Date(expected);
    prev.setDate(prev.getDate() - 1);
    expected = toDateKey(prev);
  }

  return streak;
}

export function calculateActivityStreak(history: CompletedActivity[]): number {
  const days = new Set(
    history.map((item) => toDateKey(new Date(item.completedAt)))
  );
  const sortedDays = [...days].sort().reverse();
  if (sortedDays.length === 0) return 0;

  const today = toDateKey(new Date());
  const yesterday = toDateKey(
    new Date(Date.now() - 24 * 60 * 60 * 1000)
  );

  const latest = sortedDays[0];
  if (latest !== today && latest !== yesterday) return 0;

  let streak = 0;
  let expected = latest === today ? today : yesterday;

  for (const day of sortedDays) {
    if (day !== expected) break;
    streak += 1;
    const prev = new Date(expected);
    prev.setDate(prev.getDate() - 1);
    expected = toDateKey(prev);
  }

  return streak;
}

export function getHistorySummary(
  history: CompletedActivity[],
  period: HistoryPeriod,
  reference = new Date()
): HistorySummary {
  const filtered = filterHistoryByPeriod(history, period, reference);
  const totalMinutes = filtered.reduce(
    (sum, item) => sum + item.durationMinutes,
    0
  );
  const categoryBreakdown = buildCategoryBreakdown(filtered);
  const uniqueCategories = new Set(filtered.map((item) => item.category)).size;

  return {
    period,
    totalMinutes,
    totalHours: Math.round((totalMinutes / 60) * 10) / 10,
    totalActivities: filtered.length,
    uniqueCategories,
    varietyStreak: calculateVarietyStreak(history),
    activityStreak: calculateActivityStreak(history),
    categoryBreakdown,
    dailyActivity: buildDailyActivity(filtered, period, reference),
    topCategory: categoryBreakdown[0]?.category ?? null,
  };
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export function exportHistoryAsJson(history: CompletedActivity[]): string {
  return JSON.stringify(history, null, 2);
}

export function exportHistoryAsCsv(history: CompletedActivity[]): string {
  const headers = [
    "fecha",
    "titulo",
    "categoria",
    "duracion_minutos",
    "feedback",
  ];
  const rows = history.map((item) => [
    new Date(item.completedAt).toISOString(),
    `"${item.title.replace(/"/g, '""')}"`,
    item.category,
    String(item.durationMinutes),
    item.feedback ?? "",
  ]);
  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
}

export function downloadFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

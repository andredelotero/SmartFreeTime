"use client";

import { motion } from "framer-motion";
import type { DailyActivity, HistoryPeriod } from "@/lib/history-analytics";

interface DailyChartProps {
  dailyActivity: DailyActivity[];
  period: HistoryPeriod;
}

export function DailyChart({ dailyActivity, period }: DailyChartProps) {
  const maxMinutes = Math.max(...dailyActivity.map((d) => d.minutes), 1);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex h-32 items-end justify-between gap-1 sm:gap-2">
      {dailyActivity.map((day, index) => {
        const barHeight =
          day.minutes > 0
            ? Math.max((day.minutes / maxMinutes) * 100, 10)
            : 4;
        const isToday = day.date === today;

        return (
          <div
            key={day.date}
            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
          >
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.4, delay: index * 0.04 }}
              className={`origin-bottom w-full max-w-8 rounded-t-md ${
                day.minutes > 0
                  ? isToday
                    ? "bg-primary"
                    : "bg-primary/50"
                  : "bg-muted"
              }`}
              style={{ height: `${barHeight}%` }}
              title={
                day.minutes > 0
                  ? `${day.minutes} min · ${day.activityCount} actividades`
                  : "Sin actividad"
              }
            />
            <span
              className={`text-[10px] capitalize sm:text-xs ${
                isToday ? "text-primary font-medium" : "text-muted-foreground"
              }`}
            >
              {period === "week" ? day.label.replace(".", "") : day.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

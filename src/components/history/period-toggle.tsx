"use client";

import { cn } from "@/lib/utils";
import type { HistoryPeriod } from "@/lib/history-analytics";

interface PeriodToggleProps {
  period: HistoryPeriod;
  onChange: (period: HistoryPeriod) => void;
}

export function PeriodToggle({ period, onChange }: PeriodToggleProps) {
  return (
    <div className="bg-muted inline-flex rounded-xl p-1">
      {(["week", "month"] as const).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
            period === value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {value === "week" ? "Semana" : "Mes"}
        </button>
      ))}
    </div>
  );
}

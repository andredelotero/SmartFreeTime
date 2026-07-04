"use client";

import { Badge } from "@/components/ui/badge";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/constants";
import { formatMinutes } from "@/lib/history-analytics";
import type { CompletedActivity, FeedbackType } from "@/types";

const FEEDBACK_LABELS: Record<FeedbackType, string> = {
  me_gusto: "Me gustó",
  demasiado_facil: "Demasiado fácil",
  quiero_mas: "Quiero más",
};

interface HistoryListProps {
  items: CompletedActivity[];
  emptyMessage?: string;
}

export function HistoryList({
  items,
  emptyMessage = "Aún no hay actividades registradas.",
}: HistoryListProps) {
  if (items.length === 0) {
    return (
      <div className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item.id}
          className="bg-card flex items-start justify-between gap-3 rounded-xl border p-3"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{item.title}</p>
            <p className="text-muted-foreground mt-0.5 text-xs">
              {new Date(item.completedAt).toLocaleDateString("es-ES", {
                weekday: "short",
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
              {" · "}
              {formatMinutes(item.durationMinutes)}
            </p>
            {item.feedback && (
              <p className="text-muted-foreground mt-1 text-xs">
                {FEEDBACK_LABELS[item.feedback]}
              </p>
            )}
          </div>
          <Badge
            variant="outline"
            className={`shrink-0 text-xs ${CATEGORY_COLORS[item.category]}`}
          >
            {CATEGORY_LABELS[item.category]}
          </Badge>
        </div>
      ))}
    </div>
  );
}

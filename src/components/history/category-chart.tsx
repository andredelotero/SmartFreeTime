"use client";

import { motion } from "framer-motion";
import { CATEGORY_CHART_COLORS, CATEGORY_LABELS } from "@/lib/constants";
import type { CategoryBreakdown } from "@/lib/history-analytics";
import { formatMinutes } from "@/lib/history-analytics";

interface CategoryChartProps {
  breakdown: CategoryBreakdown[];
}

export function CategoryChart({ breakdown }: CategoryChartProps) {
  if (breakdown.length === 0) {
    return (
      <div className="text-muted-foreground rounded-xl border border-dashed p-6 text-center text-sm">
        Sin actividades en este período
      </div>
    );
  }

  const maxMinutes = Math.max(...breakdown.map((item) => item.minutes));

  return (
    <div className="space-y-3">
      {breakdown.map((item, index) => (
        <motion.div
          key={item.category}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
          className="space-y-1.5"
        >
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{CATEGORY_LABELS[item.category]}</span>
            <span className="text-muted-foreground">
              {formatMinutes(item.minutes)} · {item.count} act.
            </span>
          </div>
          <div className="bg-muted h-2.5 overflow-hidden rounded-full">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${maxMinutes > 0 ? (item.minutes / maxMinutes) * 100 : 0}%`,
              }}
              transition={{ duration: 0.6, delay: index * 0.05 }}
              className="h-full rounded-full"
              style={{ backgroundColor: CATEGORY_CHART_COLORS[item.category] }}
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

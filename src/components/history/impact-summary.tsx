"use client";

import { motion } from "framer-motion";
import { Flame, Sparkles, Target } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/lib/constants";
import type { HistorySummary } from "@/lib/history-analytics";

interface ImpactSummaryProps {
  summary: HistorySummary;
}

export function ImpactSummary({ summary }: ImpactSummaryProps) {
  const impactMessage =
    summary.totalActivities === 0
      ? "Completa tu primera actividad para ver tu impacto."
      : summary.topCategory
        ? `Esta semana invertiste ${summary.totalHours}h de calidad, con foco en ${CATEGORY_LABELS[summary.topCategory].toLowerCase()}.`
        : `Esta semana invertiste ${summary.totalHours}h de calidad.`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="border-primary/20 from-primary/5 to-accent/10 bg-gradient-to-br shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="text-primary h-4 w-4" />
            <CardDescription className="text-foreground/80 font-medium">
              Tu impacto
            </CardDescription>
          </div>
          <CardTitle className="text-base leading-snug font-medium">
            {impactMessage}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-background/70 rounded-xl p-2">
              <p className="text-lg font-semibold">{summary.totalHours}h</p>
              <p className="text-muted-foreground text-[11px]">calidad</p>
            </div>
            <div className="bg-background/70 rounded-xl p-2">
              <p className="text-lg font-semibold">
                {summary.uniqueCategories}/6
              </p>
              <p className="text-muted-foreground text-[11px]">categorías</p>
            </div>
            <div className="bg-background/70 rounded-xl p-2">
              <p className="text-lg font-semibold flex items-center justify-center gap-1">
                <Flame className="text-amber-500 h-4 w-4" />
                {summary.activityStreak}
              </p>
              <p className="text-muted-foreground text-[11px]">racha días</p>
            </div>
          </div>
          {summary.varietyStreak > 0 && (
            <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-xs">
              <Target className="h-3.5 w-3.5" />
              Racha de variedad: {summary.varietyStreak} día
              {summary.varietyStreak !== 1 ? "s" : ""} con 2+ categorías
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

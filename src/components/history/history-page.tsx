"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, BarChart3, Flame, Layers } from "lucide-react";
import { CategoryChart } from "@/components/history/category-chart";
import { DailyChart } from "@/components/history/daily-chart";
import { ExportHistory } from "@/components/history/export-history";
import { HistoryList } from "@/components/history/history-list";
import { PeriodToggle } from "@/components/history/period-toggle";
import { useApp } from "@/components/providers/app-provider";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  filterHistoryByPeriod,
  getHistorySummary,
  type HistoryPeriod,
} from "@/lib/history-analytics";
import { cn } from "@/lib/utils";

export function HistoryPage() {
  const { history } = useApp();
  const [period, setPeriod] = useState<HistoryPeriod>("week");

  const summary = useMemo(
    () => getHistorySummary(history, period),
    [history, period]
  );

  const filteredHistory = useMemo(
    () => filterHistoryByPeriod(history, period),
    [history, period]
  );

  return (
    <div className="mx-auto w-full max-w-lg space-y-6 px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-1"
      >
        <div className="flex items-center gap-2">
          <BarChart3 className="text-primary h-5 w-5" />
          <h1 className="text-2xl font-semibold">Historial</h1>
        </div>
        <p className="text-muted-foreground text-sm">
          Visualiza tu progreso y la variedad de tus actividades.
        </p>
      </motion.div>

      <PeriodToggle period={period} onChange={setPeriod} />

      <div className="grid grid-cols-2 gap-3">
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Tiempo total</CardDescription>
            <CardTitle className="text-2xl">{summary.totalHours}h</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            {summary.totalActivities} actividades
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Variedad</CardDescription>
            <CardTitle className="text-2xl">
              {summary.uniqueCategories}/6
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            categorías distintas
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Flame className="h-3.5 w-3.5" />
              Racha diaria
            </CardDescription>
            <CardTitle className="text-2xl">{summary.activityStreak}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            días consecutivos
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Layers className="h-3.5 w-3.5" />
              Racha variedad
            </CardDescription>
            <CardTitle className="text-2xl">{summary.varietyStreak}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            días con 2+ categorías
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">
            Actividad {period === "week" ? "semanal" : "mensual"}
          </CardTitle>
          <CardDescription>Minutos invertidos por día</CardDescription>
        </CardHeader>
        <CardContent>
          <DailyChart dailyActivity={summary.dailyActivity} period={period} />
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Tiempo por categoría</CardTitle>
          <CardDescription>
            Distribución de tu tiempo de calidad
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryChart breakdown={summary.categoryBreakdown} />
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Actividades del período</h2>
          <span className="text-muted-foreground text-xs">
            {filteredHistory.length} registros
          </span>
        </div>
        <HistoryList items={filteredHistory} />
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Exportar historial</CardTitle>
          <CardDescription>
            Descarga todos tus registros en JSON o CSV
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ExportHistory history={history} />
        </CardContent>
      </Card>

      {history.length === 0 && (
        <div className="pb-4 text-center">
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "default" }), "gap-2")}
          >
            Obtener sugerencias
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}

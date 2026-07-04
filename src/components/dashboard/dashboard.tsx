"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, History } from "lucide-react";
import { ActivitySession } from "@/components/dashboard/activity-session";
import { useApp } from "@/components/providers/app-provider";
import { SuggestionList } from "@/components/suggestions/suggestion-list";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { APP_TAGLINE, CATEGORY_LABELS } from "@/lib/constants";
import type { Suggestion } from "@/types";

function getWeekMinutes(history: { durationMinutes: number; completedAt: string }[]) {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return history
    .filter((h) => new Date(h.completedAt).getTime() >= weekAgo)
    .reduce((sum, h) => sum + h.durationMinutes, 0);
}

function getUniqueCategoriesThisWeek(
  history: { category: string; completedAt: string }[]
) {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return new Set(
    history
      .filter((h) => new Date(h.completedAt).getTime() >= weekAgo)
      .map((h) => h.category)
  ).size;
}

export function Dashboard() {
  const { profile, history, saved, completeActivity } = useApp();
  const [activeSuggestion, setActiveSuggestion] = useState<Suggestion | null>(
    null
  );
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);

  const weekMinutes = useMemo(() => getWeekMinutes(history), [history]);
  const varietyCount = useMemo(
    () => getUniqueCategoriesThisWeek(history),
    [history]
  );

  const handleStart = (suggestion: Suggestion) => {
    const activity = completeActivity(suggestion);
    setActiveSuggestion(suggestion);
    setActiveActivityId(activity.id);
  };

  const handleDone = () => {
    setActiveSuggestion(null);
    setActiveActivityId(null);
  };

  if (!profile) return null;

  return (
    <div className="mx-auto w-full max-w-lg space-y-6 px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-1"
      >
        <h1 className="text-2xl font-semibold">
          Hola, {profile.name} 👋
        </h1>
        <p className="text-muted-foreground text-sm">{APP_TAGLINE}</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Esta semana</CardDescription>
            <CardTitle className="text-2xl">
              {Math.round(weekMinutes / 60 * 10) / 10}h
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            de tiempo de calidad
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Variedad</CardDescription>
            <CardTitle className="text-2xl">{varietyCount}/6</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            categorías esta semana
          </CardContent>
        </Card>
      </div>

      {activeSuggestion && activeActivityId ? (
        <ActivitySession
          suggestion={activeSuggestion}
          activityId={activeActivityId}
          onDone={handleDone}
          onBack={handleDone}
        />
      ) : (
        <SuggestionList onStartActivity={handleStart} />
      )}

      {saved.length > 0 && !activeSuggestion && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Bookmark className="text-muted-foreground h-4 w-4" />
            <h2 className="font-medium">Guardadas para después</h2>
          </div>
          <div className="space-y-2">
            {saved.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleStart(item)}
                className="bg-card hover:bg-muted/50 w-full rounded-xl border p-3 text-left transition-colors"
              >
                <p className="text-sm font-medium">{item.title}</p>
                <Badge variant="secondary" className="mt-1 text-xs">
                  {CATEGORY_LABELS[item.category]}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      )}

      {history.length > 0 && !activeSuggestion && (
        <div className="space-y-3 pb-8">
          <div className="flex items-center gap-2">
            <History className="text-muted-foreground h-4 w-4" />
            <h2 className="font-medium">Actividad reciente</h2>
          </div>
          <div className="space-y-2">
            {history.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="bg-card flex items-center justify-between rounded-xl border p-3"
              >
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-muted-foreground text-xs">
                    {new Date(item.completedAt).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {CATEGORY_LABELS[item.category]}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

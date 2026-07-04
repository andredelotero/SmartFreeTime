"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ActivitySession } from "@/components/dashboard/activity-session";
import { ImpactSummary } from "@/components/history/impact-summary";
import { useApp } from "@/components/providers/app-provider";
import { SuggestionList } from "@/components/suggestions/suggestion-list";
import { buttonVariants } from "@/components/ui/button";
import { getHistorySummary } from "@/lib/history-analytics";
import { cn } from "@/lib/utils";
import type { Suggestion } from "@/types";

export function Dashboard() {
  const { profile, history, completeActivity } = useApp();
  const [activeSuggestion, setActiveSuggestion] = useState<Suggestion | null>(
    null
  );
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);

  const weekSummary = useMemo(
    () => getHistorySummary(history, "week"),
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
        <h1 className="text-2xl font-semibold">Hola, {profile.name} 👋</h1>
        <p className="text-muted-foreground text-sm">
          ¿Qué harás con tu tiempo libre hoy?
        </p>
      </motion.div>

      <ImpactSummary summary={weekSummary} />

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

      {history.length > 0 && !activeSuggestion && (
        <div className="pb-2 text-center">
          <Link
            href="/historial"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "gap-2"
            )}
          >
            Ver historial completo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}

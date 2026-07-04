"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Bookmark, Play, Trash2 } from "lucide-react";
import { ActivitySession } from "@/components/dashboard/activity-session";
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { useApp } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/constants";
import { formatMinutes } from "@/lib/history-analytics";
import type { SavedSuggestion } from "@/types";

export default function GuardadasPage() {
  const router = useRouter();
  const { profile, saved, unsaveSuggestion, completeActivity, isHydrated } =
    useApp();
  const [activeSuggestion, setActiveSuggestion] =
    useState<SavedSuggestion | null>(null);
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);

  useEffect(() => {
    if (isHydrated && !profile?.onboardingCompleted) {
      router.replace("/onboarding");
    }
  }, [isHydrated, profile, router]);

  const handleStart = (suggestion: SavedSuggestion) => {
    const activity = completeActivity(suggestion);
    setActiveSuggestion(suggestion);
    setActiveActivityId(activity.id);
  };

  const handleDone = () => {
    setActiveSuggestion(null);
    setActiveActivityId(null);
  };

  if (!isHydrated || !profile?.onboardingCompleted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground text-sm">Cargando...</div>
      </div>
    );
  }

  return (
    <AppShell>
      <AppHeader userName={profile.name} />
      <main className="mx-auto w-full max-w-lg space-y-6 px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-2">
            <Bookmark className="text-primary h-5 w-5" />
            <h1 className="text-2xl font-semibold">Guardadas</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Ideas que guardaste para cuando tengas tiempo libre.
          </p>
        </motion.div>

        {activeSuggestion && activeActivityId ? (
          <ActivitySession
            suggestion={activeSuggestion}
            activityId={activeActivityId}
            onDone={handleDone}
            onBack={handleDone}
          />
        ) : saved.length === 0 ? (
          <Card className="border-dashed shadow-sm">
            <CardHeader className="text-center">
              <CardTitle className="text-base">Sin ideas guardadas</CardTitle>
              <CardDescription>
                Cuando veas una sugerencia interesante, tócala en Guardar para
                encontrarla aquí.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center pb-6">
              <Button onClick={() => router.push("/")}>Ir al inicio</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {saved.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="shadow-sm">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <Badge
                        variant="outline"
                        className={CATEGORY_COLORS[item.category]}
                      >
                        {CATEGORY_LABELS[item.category]}
                      </Badge>
                      <span className="text-muted-foreground text-xs">
                        {formatMinutes(item.durationMinutes)}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <CardDescription>{item.benefit}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex gap-2">
                    <Button
                      className="flex-1 gap-2"
                      onClick={() => handleStart(item)}
                    >
                      <Play className="h-4 w-4" />
                      Empezar
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Eliminar"
                      onClick={() => unsaveSuggestion(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </AppShell>
  );
}

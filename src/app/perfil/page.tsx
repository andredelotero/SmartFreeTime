"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CONTEXT_OPTIONS,
  DURATION_OPTIONS,
  GOAL_OPTIONS,
  INTEREST_OPTIONS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ActivityContext, BlockDuration } from "@/types";
import { useState } from "react";

export default function ProfilePage() {
  const router = useRouter();
  const { profile, setProfile, isHydrated } = useApp();

  const [name, setName] = useState(profile?.name ?? "");
  const [interests, setInterests] = useState<string[]>(profile?.interests ?? []);
  const [customInterests, setCustomInterests] = useState(
    profile?.customInterests ?? ""
  );
  const [goals, setGoals] = useState<string[]>(profile?.goals ?? []);
  const [contextPreference, setContextPreference] = useState<ActivityContext>(
    profile?.contextPreference ?? "mixto"
  );
  const [typicalBlockDuration, setTypicalBlockDuration] =
    useState<BlockDuration>(profile?.typicalBlockDuration ?? 60);

  useEffect(() => {
    if (isHydrated && !profile?.onboardingCompleted) {
      router.replace("/onboarding");
    }
  }, [isHydrated, profile, router]);

  if (!isHydrated || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground text-sm">Cargando...</div>
      </div>
    );
  }

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleSave = () => {
    setProfile({
      ...profile,
      name: name.trim(),
      interests,
      customInterests: customInterests.trim(),
      goals,
      contextPreference,
      typicalBlockDuration,
      updatedAt: new Date().toISOString(),
    });
    router.push("/");
  };

  return (
    <AppShell>
      <AppHeader userName={profile.name} showSettings={false} />
      <div className="mx-auto w-full max-w-lg space-y-6 px-4 py-6">
        <div>
          <h1 className="text-2xl font-semibold">Tu perfil</h1>
          <p className="text-muted-foreground text-sm">
            Edita tus preferencias en cualquier momento.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="profile-name">Nombre</Label>
          <Input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="space-y-3">
          <Label>Intereses</Label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((interest) => {
              const selected = interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:bg-muted"
                  )}
                >
                  {interest}
                </button>
              );
            })}
          </div>
          <Input
            placeholder="Otros intereses separados por coma"
            value={customInterests}
            onChange={(e) => setCustomInterests(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Objetivos</Label>
          <div className="space-y-2">
            {GOAL_OPTIONS.map((goal) => {
              const selected = goals.includes(goal);
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleGoal(goal)}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left text-sm transition-colors",
                    selected
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border bg-card hover:bg-muted"
                  )}
                >
                  {goal}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Contexto preferido</Label>
          <div className="grid grid-cols-3 gap-2">
            {CONTEXT_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setContextPreference(option.value)}
                className={cn(
                  "rounded-xl border p-3 text-sm transition-colors",
                  contextPreference === option.value
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:bg-muted"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Duración típica</Label>
          <div className="grid grid-cols-2 gap-2">
            {DURATION_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setTypicalBlockDuration(option.value)}
                className={cn(
                  "rounded-xl border p-3 text-sm transition-colors",
                  typicalBlockDuration === option.value
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:bg-muted"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pb-4">
          <Button variant="outline" className="flex-1" onClick={() => router.push("/")}>
            Cancelar
          </Button>
          <Button className="flex-1" onClick={handleSave}>
            Guardar cambios
          </Button>
        </div>
      </div>
    </AppShell>
  );
}

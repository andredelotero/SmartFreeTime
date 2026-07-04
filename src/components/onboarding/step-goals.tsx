"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { GOAL_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface StepGoalsProps {
  goals: string[];
  onToggleGoal: (goal: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function StepGoals({
  goals,
  onToggleGoal,
  onNext,
  onBack,
}: StepGoalsProps) {
  const canContinue = goals.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold">Tus objetivos</h2>
        <p className="text-muted-foreground text-sm">
          ¿Qué quieres lograr con tu tiempo libre? Elige los que más resuenen.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Objetivos a largo plazo</Label>
        <div className="space-y-2">
          {GOAL_OPTIONS.map((goal) => {
            const selected = goals.includes(goal);
            return (
              <button
                key={goal}
                type="button"
                onClick={() => onToggleGoal(goal)}
                className={cn(
                  "w-full rounded-xl border p-4 text-left text-sm transition-colors",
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

      <div className="flex gap-3 pt-2">
        <Button variant="outline" className="flex-1" onClick={onBack}>
          Atrás
        </Button>
        <Button className="flex-1" disabled={!canContinue} onClick={onNext}>
          Continuar
        </Button>
      </div>
    </motion.div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CONTEXT_OPTIONS, DURATION_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ActivityContext, BlockDuration } from "@/types";

interface StepPreferencesProps {
  contextPreference: ActivityContext;
  typicalBlockDuration: BlockDuration;
  onContextChange: (context: ActivityContext) => void;
  onDurationChange: (duration: BlockDuration) => void;
  onFinish: () => void;
  onBack: () => void;
  isSubmitting?: boolean;
}

export function StepPreferences({
  contextPreference,
  typicalBlockDuration,
  onContextChange,
  onDurationChange,
  onFinish,
  onBack,
  isSubmitting,
}: StepPreferencesProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold">Tus preferencias</h2>
        <p className="text-muted-foreground text-sm">
          Ajusta cómo sueles pasar tu tiempo libre.
        </p>
      </div>

      <div className="space-y-3">
        <Label>¿Dónde prefieres estar?</Label>
        <div className="grid grid-cols-3 gap-2">
          {CONTEXT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onContextChange(option.value)}
              className={cn(
                "rounded-xl border p-3 text-center text-sm transition-colors",
                contextPreference === option.value
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border bg-card hover:bg-muted"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Duración típica de tus bloques libres</Label>
        <div className="grid grid-cols-2 gap-2">
          {DURATION_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onDurationChange(option.value)}
              className={cn(
                "rounded-xl border p-4 text-center text-sm font-medium transition-colors",
                typicalBlockDuration === option.value
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border bg-card hover:bg-muted"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button variant="outline" className="flex-1" onClick={onBack}>
          Atrás
        </Button>
        <Button
          className="flex-1"
          onClick={onFinish}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Guardando..." : "Finalizar"}
        </Button>
      </div>
    </motion.div>
  );
}

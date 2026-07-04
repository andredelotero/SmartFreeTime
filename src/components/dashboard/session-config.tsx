"use client";

import {
  CONTEXT_OPTIONS,
  DURATION_OPTIONS,
  ENERGY_OPTIONS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { SessionInput } from "@/types";
import { Label } from "@/components/ui/label";

interface SessionConfigProps {
  session: SessionInput;
  onChange: (session: SessionInput) => void;
}

export function SessionConfig({ session, onChange }: SessionConfigProps) {
  return (
    <div className="bg-card space-y-5 rounded-2xl border p-4 shadow-sm">
      <div>
        <h3 className="font-medium">Configura tu bloque libre</h3>
        <p className="text-muted-foreground text-sm">
          Cuéntanos cuánto tiempo tienes y cómo te sientes.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Duración</Label>
        <div className="grid grid-cols-2 gap-2">
          {DURATION_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange({ ...session, duration: option.value })}
              className={cn(
                "rounded-xl border p-3 text-sm font-medium transition-colors",
                session.duration === option.value
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border hover:bg-muted"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Nivel de energía</Label>
        <div className="grid grid-cols-3 gap-2">
          {ENERGY_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange({ ...session, energy: option.value })}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl border p-3 text-sm transition-colors",
                session.energy === option.value
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border hover:bg-muted"
              )}
            >
              <span className="text-lg">{option.emoji}</span>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Contexto</Label>
        <div className="grid grid-cols-3 gap-2">
          {CONTEXT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange({ ...session, context: option.value })}
              className={cn(
                "rounded-xl border p-3 text-sm transition-colors",
                session.context === option.value
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border hover:bg-muted"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Conexión a internet</Label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: true, label: "Con internet" },
            { value: false, label: "Sin internet" },
          ].map((option) => (
            <button
              key={String(option.value)}
              type="button"
              onClick={() =>
                onChange({ ...session, hasInternet: option.value })
              }
              className={cn(
                "rounded-xl border p-3 text-sm transition-colors",
                session.hasInternet === option.value
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border hover:bg-muted"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

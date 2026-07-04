"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INTEREST_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface StepInterestsProps {
  name: string;
  interests: string[];
  customInterests: string;
  onNameChange: (name: string) => void;
  onToggleInterest: (interest: string) => void;
  onCustomInterestsChange: (value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function StepInterests({
  name,
  interests,
  customInterests,
  onNameChange,
  onToggleInterest,
  onCustomInterestsChange,
  onNext,
  onBack,
}: StepInterestsProps) {
  const canContinue = name.trim().length > 0 && interests.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold">¿Quién eres?</h2>
        <p className="text-muted-foreground text-sm">
          Cuéntanos sobre ti para personalizar tus sugerencias.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Tu nombre</Label>
        <Input
          id="name"
          placeholder="Ej: María"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        <Label>¿Qué te interesa? (elige al menos uno)</Label>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((interest) => {
            const selected = interests.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                onClick={() => onToggleInterest(interest)}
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
      </div>

      <div className="space-y-2">
        <Label htmlFor="custom">Otros intereses (opcional)</Label>
        <Input
          id="custom"
          placeholder="Ej: ajedrez, jardinería, diseño"
          value={customInterests}
          onChange={(e) => onCustomInterestsChange(e.target.value)}
        />
        {customInterests && (
          <div className="flex flex-wrap gap-1 pt-1">
            {customInterests
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
          </div>
        )}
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

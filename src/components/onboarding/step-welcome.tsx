"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

interface StepWelcomeProps {
  onNext: () => void;
}

export function StepWelcome({ onNext }: StepWelcomeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-6 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
        <Sparkles className="h-8 w-8 text-primary" />
      </div>
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{APP_NAME}</h1>
        <p className="text-muted-foreground text-lg">{APP_TAGLINE}</p>
      </div>
      <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
        En 5 minutos configuraremos tu perfil para generar sugerencias
        personalizadas que conviertan tu tiempo libre en momentos de alto valor.
      </p>
      <Button size="lg" className="w-full max-w-xs" onClick={onNext}>
        Comenzar
      </Button>
    </motion.div>
  );
}

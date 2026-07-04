"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Sparkles } from "lucide-react";
import { SessionConfig } from "@/components/dashboard/session-config";
import { useApp } from "@/components/providers/app-provider";
import { PersonalizationHint } from "@/components/suggestions/personalization-hint";
import { SuggestionCard } from "@/components/suggestions/suggestion-card";
import { Button } from "@/components/ui/button";
import { buildPreferenceProfile } from "@/lib/preference-learning";
import {
  adaptSuggestionDuration,
  generateSuggestions,
  type RankedSuggestion,
} from "@/lib/suggestion-engine";
import type { SessionInput, Suggestion } from "@/types";

interface SuggestionListProps {
  onStartActivity: (suggestion: Suggestion) => void;
}

export function SuggestionList({ onStartActivity }: SuggestionListProps) {
  const { profile, history, saved, categoryLastUsed, saveForLater } = useApp();

  const preferences = useMemo(
    () => buildPreferenceProfile(history),
    [history]
  );

  const defaultSession = useMemo<SessionInput>(
    () => ({
      duration: profile?.typicalBlockDuration ?? 60,
      energy: "media",
      context: profile?.contextPreference ?? "mixto",
      hasInternet: true,
    }),
    [profile]
  );

  const [session, setSession] = useState<SessionInput>(defaultSession);
  const [suggestions, setSuggestions] = useState<RankedSuggestion[]>([]);
  const [hasGenerated, setHasGenerated] = useState(false);

  const handleGenerate = () => {
    if (!profile) return;
    const generated = generateSuggestions({
      session,
      profile,
      history,
      categoryLastUsed,
    }).map((s) => adaptSuggestionDuration(s, session.duration));
    setSuggestions(generated);
    setHasGenerated(true);
  };

  const savedIds = new Set(saved.map((s) => s.id));

  return (
    <div className="space-y-6">
      <PersonalizationHint preferences={preferences} />

      <SessionConfig session={session} onChange={setSession} />

      <Button
        size="lg"
        className="w-full gap-2"
        onClick={handleGenerate}
      >
        {hasGenerated ? (
          <>
            <RefreshCw className="h-4 w-4" />
            Generar nuevas sugerencias
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Obtener sugerencias
          </>
        )}
      </Button>

      {hasGenerated && suggestions.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm"
        >
          No encontramos sugerencias para esta combinación. Prueba ajustar la
          duración, energía o contexto.
        </motion.div>
      )}

      {suggestions.length > 0 && (
        <div className="space-y-4">
          <p className="text-muted-foreground text-sm">
            {suggestions.length} sugerencias variadas
            {preferences.totalFeedbackCount > 0 ? " y personalizadas" : ""} para
            ti
          </p>
          {suggestions.map((suggestion, index) => (
            <SuggestionCard
              key={`${suggestion.id}-${index}`}
              suggestion={suggestion}
              index={index}
              isSaved={savedIds.has(suggestion.id)}
              matchReason={suggestion.matchReason}
              isPersonalizedPick={suggestion.isPersonalizedPick}
              onStart={onStartActivity}
              onSave={saveForLater}
            />
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { PreferenceProfile } from "@/lib/preference-learning";
import { getLearningInsights, hasLearnedPreferences } from "@/lib/preference-learning";

interface PersonalizationHintProps {
  preferences: PreferenceProfile;
}

export function PersonalizationHint({ preferences }: PersonalizationHintProps) {
  if (!hasLearnedPreferences(preferences)) return null;

  const insights = getLearningInsights(preferences);
  if (insights.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-primary/20 bg-primary/5 space-y-2 rounded-xl border p-4"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="text-primary h-4 w-4" />
        <p className="text-sm font-medium">Personalizado para ti</p>
      </div>
      <ul className="text-muted-foreground space-y-1 text-xs leading-relaxed">
        {insights.map((insight) => (
          <li key={insight}>· {insight}</li>
        ))}
      </ul>
    </motion.div>
  );
}

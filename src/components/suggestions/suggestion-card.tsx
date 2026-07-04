"use client";

import { motion } from "framer-motion";
import {
  Bookmark,
  Check,
  Clock,
  Play,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/constants";
import type { Suggestion } from "@/types";

interface SuggestionCardProps {
  suggestion: Suggestion;
  onStart: (suggestion: Suggestion) => void;
  onSave: (suggestion: Suggestion) => void;
  isSaved?: boolean;
  index?: number;
  matchReason?: string;
  isPersonalizedPick?: boolean;
}

export function SuggestionCard({
  suggestion,
  onStart,
  onSave,
  isSaved,
  index = 0,
  matchReason,
  isPersonalizedPick,
}: SuggestionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
    >
      <Card className="border-border/80 overflow-hidden shadow-sm">
        <CardHeader className="space-y-3 pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                variant="outline"
                className={CATEGORY_COLORS[suggestion.category]}
              >
                {CATEGORY_LABELS[suggestion.category]}
              </Badge>
              {(matchReason || isPersonalizedPick) && (
                <Badge variant="secondary" className="text-xs">
                  {matchReason ?? "Recomendado"}
                </Badge>
              )}
            </div>
            <div className="text-muted-foreground flex items-center gap-1 text-xs">
              <Clock className="h-3.5 w-3.5" />
              {suggestion.durationMinutes} min
            </div>
          </div>
          <CardTitle className="text-xl leading-snug">
            {suggestion.title}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {suggestion.benefit}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium">Pasos</p>
            <ol className="text-muted-foreground list-decimal space-y-1.5 pl-4 text-sm">
              {suggestion.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          {suggestion.resources.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium">Recursos</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestion.resources.map((resource) => (
                  <Badge key={resource} variant="secondary" className="text-xs">
                    {resource}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="text-muted-foreground flex items-center gap-1 text-xs">
            {suggestion.requiresInternet ? (
              <>
                <Wifi className="h-3.5 w-3.5" />
                Requiere internet
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                Funciona sin internet
              </>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex gap-2 pt-2">
          <Button className="flex-1 gap-2" onClick={() => onStart(suggestion)}>
            <Play className="h-4 w-4" />
            Empezar
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => onSave(suggestion)}
            disabled={isSaved}
          >
            {isSaved ? (
              <>
                <Check className="h-4 w-4" />
                Guardado
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" />
                Guardar
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ThumbsDown, ThumbsUp, Zap } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { FeedbackType, Suggestion } from "@/types";

interface ActivitySessionProps {
  suggestion: Suggestion;
  activityId: string;
  onDone: () => void;
  onBack: () => void;
}

export function ActivitySession({
  suggestion,
  activityId,
  onDone,
  onBack,
}: ActivitySessionProps) {
  const { submitFeedback } = useApp();
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);

  const handleFeedback = (feedback: FeedbackType) => {
    submitFeedback(activityId, feedback);
    setFeedbackGiven(true);
    setTimeout(onDone, 1200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <Button variant="ghost" size="sm" className="gap-2 -ml-2" onClick={onBack}>
        <ArrowLeft className="h-4 w-4" />
        Volver
      </Button>

      <Card>
        <CardHeader>
          <CardDescription>En progreso</CardDescription>
          <CardTitle className="text-2xl">{suggestion.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm">{suggestion.benefit}</p>
          <ol className="list-decimal space-y-2 pl-4 text-sm">
            {suggestion.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>

          {!showFeedback ? (
            <Button
              size="lg"
              className="mt-4 w-full"
              onClick={() => setShowFeedback(true)}
            >
              Terminé la actividad
            </Button>
          ) : (
            <div className="space-y-3 pt-2">
              <p className="text-sm font-medium">¿Cómo fue?</p>
              <div className="grid gap-2">
                <Button
                  variant="outline"
                  className="justify-start gap-2"
                  disabled={feedbackGiven}
                  onClick={() => handleFeedback("me_gusto")}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Me gustó
                </Button>
                <Button
                  variant="outline"
                  className="justify-start gap-2"
                  disabled={feedbackGiven}
                  onClick={() => handleFeedback("demasiado_facil")}
                >
                  <ThumbsDown className="h-4 w-4" />
                  Demasiado fácil
                </Button>
                <Button
                  variant="outline"
                  className="justify-start gap-2"
                  disabled={feedbackGiven}
                  onClick={() => handleFeedback("quiero_mas")}
                >
                  <Zap className="h-4 w-4" />
                  Quiero más como esto
                </Button>
              </div>
              {feedbackGiven && (
                <p className="text-primary text-center text-xs">
                  Gracias — usaremos esto para mejorar tus próximas sugerencias.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

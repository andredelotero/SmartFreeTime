"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { StepGoals } from "@/components/onboarding/step-goals";
import { StepInterests } from "@/components/onboarding/step-interests";
import { StepPreferences } from "@/components/onboarding/step-preferences";
import { StepWelcome } from "@/components/onboarding/step-welcome";
import { useApp } from "@/components/providers/app-provider";
import { Progress } from "@/components/ui/progress";
import type { ActivityContext, BlockDuration, UserProfile } from "@/types";

const TOTAL_STEPS = 4;

export function OnboardingWizard() {
  const router = useRouter();
  const { setProfile } = useApp();
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [customInterests, setCustomInterests] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [contextPreference, setContextPreference] =
    useState<ActivityContext>("mixto");
  const [typicalBlockDuration, setTypicalBlockDuration] =
    useState<BlockDuration>(60);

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

  const handleFinish = async () => {
    setIsSubmitting(true);
    const now = new Date().toISOString();
    const profile: UserProfile = {
      id: crypto.randomUUID(),
      name: name.trim(),
      interests,
      customInterests: customInterests.trim(),
      goals,
      contextPreference,
      typicalBlockDuration,
      onboardingCompleted: true,
      createdAt: now,
      updatedAt: now,
    };
    setProfile(profile);
    router.push("/");
    setIsSubmitting(false);
  };

  const progress = ((step + 1) / TOTAL_STEPS) * 100;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-lg flex-col px-4 py-8">
      {step > 0 && (
        <div className="mb-8 space-y-2">
          <div className="text-muted-foreground flex justify-between text-xs">
            <span>Paso {step + 1} de {TOTAL_STEPS}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 0 && (
          <StepWelcome key="welcome" onNext={() => setStep(1)} />
        )}
        {step === 1 && (
          <StepInterests
            key="interests"
            name={name}
            interests={interests}
            customInterests={customInterests}
            onNameChange={setName}
            onToggleInterest={toggleInterest}
            onCustomInterestsChange={setCustomInterests}
            onNext={() => setStep(2)}
            onBack={() => setStep(0)}
          />
        )}
        {step === 2 && (
          <StepGoals
            key="goals"
            goals={goals}
            onToggleGoal={toggleGoal}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <StepPreferences
            key="preferences"
            contextPreference={contextPreference}
            typicalBlockDuration={typicalBlockDuration}
            onContextChange={setContextPreference}
            onDurationChange={setTypicalBlockDuration}
            onFinish={handleFinish}
            onBack={() => setStep(2)}
            isSubmitting={isSubmitting}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

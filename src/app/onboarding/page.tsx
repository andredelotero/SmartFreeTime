"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { AppHeader } from "@/components/layout/app-header";
import { useApp } from "@/components/providers/app-provider";

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, isHydrated } = useApp();

  useEffect(() => {
    if (isHydrated && profile?.onboardingCompleted) {
      router.replace("/");
    }
  }, [isHydrated, profile, router]);

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground text-sm">Cargando...</div>
      </div>
    );
  }

  if (profile?.onboardingCompleted) {
    return null;
  }

  return (
    <>
      <AppHeader showSettings={false} />
      <OnboardingWizard />
    </>
  );
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { HistoryPage } from "@/components/history/history-page";
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { useApp } from "@/components/providers/app-provider";

export default function HistorialPage() {
  const router = useRouter();
  const { profile, isHydrated } = useApp();

  useEffect(() => {
    if (isHydrated && !profile?.onboardingCompleted) {
      router.replace("/onboarding");
    }
  }, [isHydrated, profile, router]);

  if (!isHydrated || !profile?.onboardingCompleted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground text-sm">Cargando...</div>
      </div>
    );
  }

  return (
    <AppShell>
      <AppHeader userName={profile.name} />
      <main>
        <HistoryPage />
      </main>
    </AppShell>
  );
}

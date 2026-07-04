"use client";

import { useApp } from "@/components/providers/app-provider";

export function SyncStatus() {
  const { isSyncing, syncError } = useApp();

  if (!syncError && !isSyncing) return null;

  return (
    <div className="px-4 pt-3">
      <div
        className={`rounded-xl border px-3 py-2 text-xs ${
          syncError
            ? "border-destructive/30 bg-destructive/10 text-destructive"
            : "border-border bg-muted text-muted-foreground"
        }`}
      >
        {syncError ?? "Sincronizando con Supabase..."}
      </div>
    </div>
  );
}

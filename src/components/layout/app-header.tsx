"use client";

import { Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  userName?: string;
  showSettings?: boolean;
}

export function AppHeader({ userName, showSettings = true }: AppHeaderProps) {
  return (
    <header className="border-border/60 bg-background/80 sticky top-0 z-50 border-b backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-lg">
            <Sparkles className="text-primary h-4 w-4" />
          </div>
          <span className="font-semibold tracking-tight">{APP_NAME}</span>
        </Link>
        <div className="flex items-center gap-2">
          {userName && (
            <span className="text-muted-foreground hidden text-sm sm:inline">
              Hola, {userName}
            </span>
          )}
          {showSettings && (
            <Link
              href="/perfil"
              aria-label="Configuración"
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
            >
              <Settings className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

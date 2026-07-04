import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/bottom-nav";

interface AppShellProps {
  children: ReactNode;
  showBottomNav?: boolean;
}

export function AppShell({
  children,
  showBottomNav = true,
}: AppShellProps) {
  return (
    <>
      <div className={showBottomNav ? "pb-20" : undefined}>{children}</div>
      {showBottomNav && <BottomNav />}
    </>
  );
}

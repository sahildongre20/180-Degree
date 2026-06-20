"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { useAppBadge } from "@/hooks/use-app-badge";
import { useAppStore } from "@/store/app-store";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialize = useAppStore((s) => s.initialize);
  const isLoading = useAppStore((s) => s.isLoading);
  const isInitialized = useAppStore((s) => s.isInitialized);

  useAppBadge();

  useEffect(() => {
    if (!isInitialized) {
      initialize();
    }
  }, [initialize, isInitialized]);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading {APP_NAME}...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

"use client";

import { useEffect } from "react";
import { updateAppBadge } from "@/lib/pwa";
import { useAppStore } from "@/store/app-store";

export function useAppBadge() {
  const isInitialized = useAppStore((s) => s.isInitialized);
  const entries = useAppStore((s) => s.entries);
  const tasks = useAppStore((s) => s.tasks);
  const getTodayStats = useAppStore((s) => s.getTodayStats);

  useEffect(() => {
    if (!isInitialized) return;

    const { totalTasks, completedTasks } = getTodayStats();
    const remaining = Math.max(totalTasks - completedTasks, 0);
    void updateAppBadge(remaining);
  }, [getTodayStats, isInitialized, entries, tasks]);
}

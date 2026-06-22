"use client";

import { DashboardStats } from "@/components/dashboard-stats";
import { RecoveryModePanel } from "@/components/recovery-mode-panel";
import { TaskList } from "@/components/task-list";
import { WarningBanner } from "@/components/warning-banner";
import { CompletionModal } from "@/components/star-display";
import { useAppStore } from "@/store/app-store";

export default function HomePage() {
  const showNeverMissTwice = useAppStore((s) => s.getNeverMissTwice());
  const getTodayStats = useAppStore((s) => s.getTodayStats);
  const showStarAnimation = useAppStore((s) => s.showStarAnimation);
  const lastStarCount = useAppStore((s) => s.lastStarCount);
  const lastStarsEarned = useAppStore((s) => s.lastStarsEarned);
  const completionMessage = useAppStore((s) => s.completionMessage);
  const completedTaskName = useAppStore((s) => s.completedTaskName);
  const dismissStarAnimation = useAppStore((s) => s.dismissStarAnimation);

  const todayStats = getTodayStats();

  return (
    <div className="space-y-6">
      {showNeverMissTwice && <WarningBanner />}
      <DashboardStats />
      <RecoveryModePanel />
      <div>
        <h2 className="mb-3 text-lg font-semibold">Today&apos;s Tasks</h2>
        <TaskList />
      </div>
      <CompletionModal
        show={showStarAnimation}
        starsEarned={lastStarsEarned}
        dailyStars={lastStarCount}
        maxStars={todayStats.maxStars}
        message={completionMessage}
        taskName={completedTaskName}
        onDismiss={dismissStarAnimation}
      />
    </div>
  );
}

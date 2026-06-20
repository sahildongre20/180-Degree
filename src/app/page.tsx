"use client";

import { DashboardStats } from "@/components/dashboard-stats";
import { IosPwaWidget } from "@/components/ios-pwa-widget";
import { RecoveryModePanel } from "@/components/recovery-mode-panel";
import { TaskList } from "@/components/task-list";
import { WarningBanner } from "@/components/warning-banner";
import {
  StarAnimationOverlay,
} from "@/components/star-display";
import { useAppStore } from "@/store/app-store";

export default function HomePage() {
  const showNeverMissTwice = useAppStore((s) => s.getNeverMissTwice());
  const showStarAnimation = useAppStore((s) => s.showStarAnimation);
  const lastStarCount = useAppStore((s) => s.lastStarCount);
  const dismissStarAnimation = useAppStore((s) => s.dismissStarAnimation);

  return (
    <div className="space-y-6">
      <IosPwaWidget />
      {showNeverMissTwice && <WarningBanner />}
      <DashboardStats />
      <RecoveryModePanel />
      <div>
        <h2 className="mb-3 text-lg font-semibold">Today&apos;s Tasks</h2>
        <TaskList />
      </div>
      <StarAnimationOverlay
        show={showStarAnimation}
        starCount={lastStarCount}
        onDismiss={dismissStarAnimation}
      />
    </div>
  );
}

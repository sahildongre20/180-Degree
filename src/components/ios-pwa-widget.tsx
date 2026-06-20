"use client";

import Link from "next/link";
import { format } from "date-fns";
import {
  AlertTriangle,
  ChevronRight,
  Flame,
  HeartPulse,
  ListTodo,
  TrendingUp,
} from "lucide-react";
import { StarDisplay } from "@/components/star-display";
import { getConsistencyRating } from "@/lib/stats";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

interface IosPwaWidgetProps {
  variant?: "embedded" | "standalone";
  className?: string;
}

export function IosPwaWidget({
  variant = "embedded",
  className,
}: IosPwaWidgetProps) {
  const getTodayStats = useAppStore((s) => s.getTodayStats);
  const getConsistency = useAppStore((s) => s.getConsistency);
  const getIdentityStats = useAppStore((s) => s.getIdentityStats);
  const getNeverMissTwice = useAppStore((s) => s.getNeverMissTwice);
  const settings = useAppStore((s) => s.settings);

  const todayStats = getTodayStats();
  const consistency = getConsistency();
  const { currentStreak } = getIdentityStats();
  const neverMissTwice = getNeverMissTwice();
  const tasksRemaining = todayStats.totalTasks - todayStats.completedTasks;
  const isRecovery = settings?.recoveryModeActive ?? false;
  const rating = getConsistencyRating(consistency);
  const isComplete = todayStats.stars >= todayStats.maxStars;

  const content = (
    <div
      className={cn(
        "relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-4 shadow-lg",
        variant === "standalone" && "min-h-[158px]",
        className
      )}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-amber-400/10 blur-2xl" />

      <div className="relative space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">
              {APP_NAME}
            </p>
            <p className="mt-0.5 text-sm text-zinc-300">
              {format(new Date(), "EEEE, MMM d")}
            </p>
          </div>
          {variant === "embedded" && (
            <Link
              href="/widget"
              className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:bg-white/5"
            >
              Widget view
            </Link>
          )}
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <StarDisplay
              count={todayStats.stars}
              max={todayStats.maxStars}
              size="md"
            />
            <p className="text-3xl font-semibold tracking-tight text-white">
              {todayStats.stars}
              <span className="text-lg font-normal text-zinc-500">
                {" "}
                / {todayStats.maxStars}
              </span>
            </p>
            <p className="text-sm text-zinc-400">
              {isComplete
                ? "All stars earned today"
                : `${tasksRemaining} task${tasksRemaining === 1 ? "" : "s"} left`}
            </p>
          </div>

          <div className="grid min-w-[108px] gap-2">
            <WidgetStat
              icon={Flame}
              label="Streak"
              value={`${currentStreak}d`}
              accent="text-orange-400"
            />
            <WidgetStat
              icon={ListTodo}
              label="Done"
              value={`${todayStats.completedTasks}/${todayStats.totalTasks}`}
            />
            <WidgetStat
              icon={TrendingUp}
              label="Month"
              value={`${consistency}%`}
              hint={rating}
            />
          </div>
        </div>

        {(neverMissTwice || isRecovery) && (
          <div className="space-y-2">
            {neverMissTwice && (
              <WidgetAlert
                icon={AlertTriangle}
                tone="amber"
                title="Never miss twice"
                message="Complete one task now to break the low-score cycle."
              />
            )}
            {isRecovery && (
              <WidgetAlert
                icon={HeartPulse}
                tone="rose"
                title="Recovery day"
                message={`Max ${todayStats.maxStars} stars today. Small wins count.`}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (variant === "standalone") {
    return (
      <Link href="/" className="block transition-opacity active:opacity-80">
        <div className="flex items-center justify-between px-1 pb-3">
          <p className="text-xs text-muted-foreground">Tap to open app</p>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </div>
        {content}
      </Link>
    );
  }

  return content;
}

function WidgetStat({
  icon: Icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint?: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/5 px-2.5 py-2">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-zinc-500">
        <Icon className={cn("h-3 w-3", accent)} />
        {label}
      </div>
      <p className={cn("mt-0.5 text-sm font-semibold text-white", accent)}>
        {value}
      </p>
      {hint && <p className="truncate text-[10px] text-zinc-500">{hint}</p>}
    </div>
  );
}

function WidgetAlert({
  icon: Icon,
  tone,
  title,
  message,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tone: "amber" | "rose";
  title: string;
  message: string;
}) {
  const toneClasses =
    tone === "amber"
      ? "border-amber-400/20 bg-amber-400/10 text-amber-100"
      : "border-rose-400/20 bg-rose-400/10 text-rose-100";

  return (
    <div className={cn("rounded-2xl border px-3 py-2.5", toneClasses)}>
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="mt-0.5 text-xs opacity-80">{message}</p>
        </div>
      </div>
    </div>
  );
}

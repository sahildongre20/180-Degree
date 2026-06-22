"use client";

import { useEffect } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarDisplayProps {
  count: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  animate?: boolean;
}

export function StarDisplay({
  count,
  max = 1,
  size = "md",
  animate = false,
}: StarDisplayProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };
  const displayMax = Math.max(max, 1);

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: displayMax }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            sizeClasses[size],
            "transition-all duration-300",
            i < count
              ? "fill-amber-400 text-amber-400"
              : "fill-transparent text-muted-foreground/30",
            animate && i < count && "animate-star-pop"
          )}
          style={animate && i < count ? { animationDelay: `${i * 100}ms` } : undefined}
        />
      ))}
    </div>
  );
}

interface CompletionModalProps {
  show: boolean;
  starsEarned: number;
  dailyStars: number;
  maxStars: number;
  message: string;
  taskName: string;
  onDismiss: () => void;
}

function formatStars(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function CompletionModal({
  show,
  starsEarned,
  dailyStars,
  maxStars,
  message,
  taskName,
  onDismiss,
}: CompletionModalProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onDismiss, 2500);
      return () => clearTimeout(timer);
    }
  }, [show, onDismiss]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-sm animate-in fade-in zoom-in rounded-2xl border border-amber-400/20 bg-card p-6 text-center shadow-xl duration-300">
        <StarDisplay
          count={dailyStars}
          max={maxStars}
          size="lg"
          animate
        />
        <p className="mt-4 text-2xl font-bold text-amber-400">
          +{formatStars(starsEarned)} Star{starsEarned === 1 ? "" : "s"} Earned
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{taskName}</p>

        <div className="mt-5 rounded-xl bg-muted/50 px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Current Daily Progress
          </p>
          <p className="mt-1 text-xl font-semibold">
            {formatStars(dailyStars)} / {formatStars(maxStars)} Stars
          </p>
        </div>

        <p className="mt-5 text-sm font-medium text-foreground">{message}</p>
      </div>
    </div>
  );
}

/** @deprecated Use CompletionModal */
export const StarAnimationOverlay = CompletionModal;

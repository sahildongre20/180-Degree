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
  max = 4,
  size = "md",
  animate = false,
}: StarDisplayProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }).map((_, i) => (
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

interface StarAnimationOverlayProps {
  show: boolean;
  starCount: number;
  onDismiss: () => void;
}

export function StarAnimationOverlay({
  show,
  starCount,
  onDismiss,
}: StarAnimationOverlayProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onDismiss, 1500);
      return () => clearTimeout(timer);
    }
  }, [show, onDismiss]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-300">
        <StarDisplay count={starCount} max={4} size="lg" animate />
        <p className="text-2xl font-bold text-amber-400">
          {starCount} {starCount === 1 ? "Star" : "Stars"}!
        </p>
      </div>
    </div>
  );
}

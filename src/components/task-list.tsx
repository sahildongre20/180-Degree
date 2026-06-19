"use client";

import { format, parseISO } from "date-fns";
import { Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { getTodayDate } from "@/lib/db";

export function TaskList() {
  const tasks = useAppStore((s) => s.tasks);
  const entries = useAppStore((s) => s.entries);
  const settings = useAppStore((s) => s.settings);
  const toggleTask = useAppStore((s) => s.toggleTask);

  const today = getTodayDate();
  const activeTasks = tasks.filter((t) => t.active);
  const isRecovery = settings?.recoveryModeActive ?? false;

  return (
    <div className="space-y-3">
      {activeTasks.map((task) => {
        const entry = entries.find(
          (e) => e.date === today && e.taskId === task.id
        );
        const isCompleted = entry?.completed ?? false;
        const displayName = isRecovery ? task.recoveryName : task.name;
        const displayDescription = isRecovery
          ? task.recoveryDescription
          : task.description;
        const starValue = isRecovery ? task.recoveryStarValue : task.starValue;

        return (
          <Card
            key={task.id}
            className={cn(
              "cursor-pointer transition-all active:scale-[0.98]",
              isCompleted && "border-primary/30 bg-primary/5"
            )}
            onClick={() => toggleTask(task.id)}
          >
            <CardContent className="flex items-start gap-4 p-4">
              <div
                className={cn(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  isCompleted
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted-foreground/40"
                )}
              >
                {isCompleted && <Check className="h-4 w-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={cn(
                      "font-medium leading-snug",
                      isCompleted && "text-muted-foreground line-through"
                    )}
                  >
                    {displayName}
                  </p>
                  <span className="shrink-0 text-xs text-amber-400">
                    +{starValue}★
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {displayDescription}
                </p>
                {entry?.completedAt && (
                  <p className="mt-2 text-xs text-muted-foreground/70">
                    Completed {format(parseISO(entry.completedAt), "h:mm a")}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

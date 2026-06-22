"use client";

import { useState } from "react";
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
} from "date-fns";
import { Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { getDayStars } from "@/lib/stats";

export function CalendarView() {
  const entries = useAppStore((s) => s.entries);
  const tasks = useAppStore((s) => s.tasks);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPadding = (monthStart.getDay() + 6) % 7;

  const selectedStats = selectedDate
    ? getDayStars(selectedDate, entries, tasks)
    : null;

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={prevMonth}
          className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
        >
          ← Prev
        </button>
        <h2 className="font-semibold">{format(currentMonth, "MMMM yyyy")}</h2>
        <button
          onClick={nextMonth}
          className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
          disabled={isSameMonth(currentMonth, new Date())}
        >
          Next →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="py-2 font-medium">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: startPadding }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const stats = getDayStars(dateStr, entries, tasks);
          const isFuture = day > new Date();
          const intensity =
            stats.maxStars > 0 ? stats.stars / stats.maxStars : 0;

          return (
            <button
              key={dateStr}
              onClick={() => !isFuture && setSelectedDate(dateStr)}
              disabled={isFuture}
              className={cn(
                "flex aspect-square flex-col items-center justify-center rounded-lg text-xs transition-colors",
                isFuture && "opacity-30",
                !isFuture && "hover:ring-1 hover:ring-primary/50",
                stats.stars === 0 && !isFuture && "bg-muted/50",
                stats.stars > 0 &&
                  `bg-amber-400/${Math.round(20 + intensity * 60)}`
              )}
              style={
                stats.stars > 0
                  ? {
                      backgroundColor: `color-mix(in oklch, var(--color-amber-400, oklch(0.8 0.15 85)) ${Math.round(15 + intensity * 55)}%, transparent)`,
                    }
                  : undefined
              }
            >
              <span className="font-medium">{format(day, "d")}</span>
              <div className="flex items-center gap-0.5">
                <Star
                  className={cn(
                    "h-2.5 w-2.5",
                    stats.stars > 0
                      ? "fill-amber-400 text-amber-400"
                      : "text-muted-foreground/40"
                  )}
                />
                <span className="text-[10px]">{stats.stars}</span>
              </div>
            </button>
          );
        })}
      </div>

      <Dialog open={!!selectedDate} onOpenChange={() => setSelectedDate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedDate && format(parseISO(selectedDate), "EEEE, MMMM d")}
            </DialogTitle>
          </DialogHeader>
          {selectedStats && (
            <div className="space-y-2">
              <p className="text-2xl font-bold text-amber-400">
                {selectedStats.stars} / {selectedStats.maxStars} Stars
              </p>
              <p className="text-sm text-muted-foreground">
                {selectedStats.completedTasks} of {selectedStats.totalTasks} tasks
                completed
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

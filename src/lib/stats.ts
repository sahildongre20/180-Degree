import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
  subDays,
} from "date-fns";
import type {
  ConsistencyRating,
  DailyEntry,
  DayStats,
  IdentityStats,
  MonthlyAnalytics,
  Task,
  WeeklyReview,
} from "./types";

export function getMaxDailyStars(tasks: Task[]): number {
  return tasks
    .filter((task) => task.active)
    .reduce((sum, task) => sum + task.starValue, 0);
}

export function getMaxRecoveryStars(tasks: Task[]): number {
  return tasks
    .filter((task) => task.active)
    .reduce((sum, task) => sum + task.recoveryStarValue, 0);
}

export function getLowScoreThreshold(maxDailyStars: number): number {
  if (maxDailyStars <= 0) return 0;
  return Math.max(1, Math.floor(maxDailyStars * 0.5));
}

function getWeeklyRating(
  totalStars: number,
  maxStars: number
): WeeklyReview["rating"] {
  if (maxStars <= 0) return "Recovery Needed";

  const ratio = totalStars / maxStars;
  if (ratio >= 0.85) return "Excellent";
  if (ratio >= 0.65) return "Good";
  if (ratio >= 0.45) return "Needs Improvement";
  return "Recovery Needed";
}

export function getConsistencyRating(score: number): ConsistencyRating {
  if (score >= 90) return "Elite";
  if (score >= 80) return "Strong";
  if (score >= 70) return "Building Momentum";
  if (score >= 60) return "Improving";
  return "Recovery Phase";
}

export function getDayStars(
  date: string,
  entries: DailyEntry[],
  tasks: Task[]
): DayStats {
  const dayEntries = entries.filter((e) => e.date === date && e.completed);
  const activeTasks = tasks.filter((t) => t.active);
  const isRecovery = dayEntries.some((e) => e.isRecovery);
  const stars = dayEntries.reduce((sum, e) => sum + e.starsEarned, 0);
  const maxStars = isRecovery
    ? getMaxRecoveryStars(tasks)
    : getMaxDailyStars(tasks);

  return {
    date,
    stars: Math.min(stars, maxStars),
    maxStars,
    completedTasks: dayEntries.length,
    totalTasks: activeTasks.length,
  };
}

export function getConsistencyScore(
  entries: DailyEntry[],
  tasks: Task[],
  dates: string[]
): number {
  if (dates.length === 0) return 0;

  const activeTaskCount = tasks.filter((t) => t.active).length;
  if (activeTaskCount === 0) return 0;

  let earned = 0;
  let possible = 0;

  for (const date of dates) {
    const dayStats = getDayStars(date, entries, tasks);
    earned += dayStats.stars;
    possible += dayStats.maxStars;
  }

  if (possible === 0) return 0;
  return Math.round((earned / possible) * 100);
}

export function getMonthDates(referenceDate: Date = new Date()): string[] {
  const start = startOfMonth(referenceDate);
  const end = endOfMonth(referenceDate);
  const today = new Date();
  const effectiveEnd = end > today ? today : end;

  return eachDayOfInterval({ start, end: effectiveEnd }).map((d) =>
    format(d, "yyyy-MM-dd")
  );
}

export function getTrackedDates(entries: DailyEntry[]): string[] {
  return [...new Set(entries.filter((e) => e.completed).map((e) => e.date))].sort();
}

export function getCurrentStreak(entries: DailyEntry[], tasks: Task[]): number {
  let streak = 0;
  let current = new Date();

  while (true) {
    const dateStr = format(current, "yyyy-MM-dd");
    const dayStats = getDayStars(dateStr, entries, tasks);
    if (dayStats.stars > 0) {
      streak++;
      current = subDays(current, 1);
    } else {
      break;
    }
  }

  return streak;
}

export function getBestStreak(entries: DailyEntry[], tasks: Task[]): number {
  const tracked = getTrackedDates(entries);
  if (tracked.length === 0) return 0;

  let best = 0;
  let current = 0;

  for (let i = 0; i < tracked.length; i++) {
    const dateStr = tracked[i];
    const dayStats = getDayStars(dateStr, entries, tasks);

    if (dayStats.stars > 0) {
      if (i === 0) {
        current = 1;
      } else {
        const prev = parseISO(tracked[i - 1]);
        const curr = parseISO(dateStr);
        const diff = Math.round(
          (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
        );
        current = diff === 1 ? current + 1 : 1;
      }
      best = Math.max(best, current);
    } else {
      current = 0;
    }
  }

  return best;
}

export function shouldShowNeverMissTwice(
  entries: DailyEntry[],
  tasks: Task[],
  today: string
): boolean {
  const yesterday = format(subDays(parseISO(today), 1), "yyyy-MM-dd");
  const dayBefore = format(subDays(parseISO(today), 2), "yyyy-MM-dd");

  const todayStats = getDayStars(today, entries, tasks);
  if (todayStats.completedTasks > 0) return false;

  const yesterdayStats = getDayStars(yesterday, entries, tasks);
  const dayBeforeStats = getDayStars(dayBefore, entries, tasks);
  const threshold = getLowScoreThreshold(getMaxDailyStars(tasks));

  return (
    yesterdayStats.stars < threshold &&
    dayBeforeStats.stars < threshold
  );
}

export function getWeeklyReview(
  entries: DailyEntry[],
  tasks: Task[],
  referenceDate: Date = new Date()
): WeeklyReview {
  const weekStart = startOfWeek(referenceDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(referenceDate, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd }).map((d) =>
    getDayStars(format(d, "yyyy-MM-dd"), entries, tasks)
  );

  const totalStars = days.reduce((sum, d) => sum + d.stars, 0);
  const maxStars = days.reduce((sum, d) => sum + d.maxStars, 0);
  const rating = getWeeklyRating(totalStars, maxStars);

  const trackedDays = days.filter((d) => d.stars > 0);
  const bestDay =
    trackedDays.length > 0
      ? trackedDays.reduce((best, d) => (d.stars > best.stars ? d : best))
      : null;
  const worstDay =
    days.length > 0
      ? days.reduce((worst, d) => (d.stars < worst.stars ? d : worst))
      : null;

  return {
    weekStart: format(weekStart, "yyyy-MM-dd"),
    weekEnd: format(weekEnd, "yyyy-MM-dd"),
    totalStars,
    maxStars,
    rating,
    bestDay,
    worstDay,
    days,
  };
}

export function getMonthlyAnalytics(
  entries: DailyEntry[],
  tasks: Task[],
  referenceDate: Date = new Date()
): MonthlyAnalytics {
  const monthDates = getMonthDates(referenceDate);
  const month = format(referenceDate, "MMMM yyyy");
  const monthlyStars = monthDates.reduce(
    (sum, date) => sum + getDayStars(date, entries, tasks).stars,
    0
  );
  const maxPossibleStars = monthDates.reduce(
    (sum, date) => sum + getDayStars(date, entries, tasks).maxStars,
    0
  );
  const completionPercentage =
    maxPossibleStars > 0
      ? Math.round((monthlyStars / maxPossibleStars) * 100)
      : 0;
  const consistencyScore = getConsistencyScore(entries, tasks, monthDates);
  const consistencyRating = getConsistencyRating(consistencyScore);

  const weeks: { label: string; stars: number }[] = [];
  const monthStart = startOfMonth(referenceDate);
  let weekStart = startOfWeek(monthStart, { weekStartsOn: 1 });

  while (weekStart <= endOfMonth(referenceDate)) {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({
      start: weekStart > monthStart ? weekStart : monthStart,
      end: weekEnd > endOfMonth(referenceDate) ? endOfMonth(referenceDate) : weekEnd,
    });

    const stars = weekDays.reduce(
      (sum, d) => sum + getDayStars(format(d, "yyyy-MM-dd"), entries, tasks).stars,
      0
    );

    weeks.push({
      label: `${format(weekDays[0], "MMM d")} - ${format(weekDays[weekDays.length - 1], "MMM d")}`,
      stars,
    });

    weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() + 1);
  }

  const bestWeek = weeks.reduce(
    (best, w) => (w.stars > best.stars ? w : best),
    weeks[0] ?? { label: "N/A", stars: 0 }
  );
  const worstWeek = weeks.reduce(
    (worst, w) => (w.stars < worst.stars ? w : worst),
    weeks[0] ?? { label: "N/A", stars: 0 }
  );

  const activeTasks = tasks.filter((t) => t.active);
  const taskStats = activeTasks.map((task) => {
    const completed = monthDates.filter((date) =>
      entries.some(
        (e) => e.date === date && e.taskId === task.id && e.completed
      )
    ).length;
    return { task, completed, missed: monthDates.length - completed };
  });

  const mostCompletedTask =
    taskStats.length > 0
      ? taskStats.reduce((best, t) => (t.completed > best.completed ? t : best))
      : null;
  const mostMissedTask =
    taskStats.length > 0
      ? taskStats.reduce((worst, t) => (t.missed > worst.missed ? t : worst))
      : null;

  const trend = monthDates.map((date) => ({
    date: format(parseISO(date), "MMM d"),
    stars: getDayStars(date, entries, tasks).stars,
  }));

  return {
    month,
    monthlyStars,
    maxPossibleStars,
    completionPercentage,
    consistencyScore,
    consistencyRating,
    bestWeek,
    worstWeek,
    mostMissedTask: mostMissedTask
      ? { name: mostMissedTask.task.name, missed: mostMissedTask.missed }
      : null,
    mostCompletedTask: mostCompletedTask
      ? { name: mostCompletedTask.task.name, completed: mostCompletedTask.completed }
      : null,
    trend,
  };
}

export function getIdentityStats(
  entries: DailyEntry[],
  tasks: Task[],
  referenceDate: Date = new Date()
): IdentityStats {
  const monthDates = getMonthDates(referenceDate);
  const trackedDates = getTrackedDates(entries);
  const recoveryDays = new Set(
    entries.filter((e) => e.isRecovery && e.completed).map((e) => e.date)
  ).size;

  return {
    daysTracked: trackedDates.length,
    currentStreak: getCurrentStreak(entries, tasks),
    bestStreak: getBestStreak(entries, tasks),
    monthlyStars: monthDates.reduce(
      (sum, date) => sum + getDayStars(date, entries, tasks).stars,
      0
    ),
    consistencyScore: getConsistencyScore(entries, tasks, monthDates),
    consistencyRating: getConsistencyRating(
      getConsistencyScore(entries, tasks, monthDates)
    ),
    tasksCompleted: entries.filter((e) => e.completed).length,
    recoveryDaysUsed: recoveryDays,
  };
}

export function triggerHaptic(): void {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(50);
  }
}

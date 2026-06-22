"use client";

import { create } from "zustand";
import { db, getTodayDate, initializeDatabase } from "@/lib/db";
import {
  getConsistencyScore,
  getDayStars,
  getIdentityStats,
  getMaxDailyStars,
  getMaxRecoveryStars,
  getMonthlyAnalytics,
  getWeeklyReview,
  shouldShowNeverMissTwice,
  triggerHaptic,
} from "@/lib/stats";
import { getRandomMotivationalMessage } from "@/lib/motivational-messages";
import { DEFAULT_TASK_REMINDER } from "@/lib/task-reminders";
import type {
  AppSettings,
  DailyEntry,
  IdentityStats,
  MonthlyAnalytics,
  Task,
  WeeklyReview,
} from "@/lib/types";

interface AppState {
  tasks: Task[];
  entries: DailyEntry[];
  settings: AppSettings | null;
  isLoading: boolean;
  isInitialized: boolean;
  showStarAnimation: boolean;
  lastStarCount: number;
  lastStarsEarned: number;
  completionMessage: string;
  completedTaskName: string;

  initialize: () => Promise<void>;
  refresh: () => Promise<void>;
  toggleTask: (taskId: string) => Promise<void>;
  enableRecoveryMode: () => Promise<void>;
  disableRecoveryMode: () => Promise<void>;
  addTask: (task: Omit<Task, "id" | "createdAt" | "isDefault" | "sortOrder">) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  dismissStarAnimation: () => void;

  getTodayStats: () => ReturnType<typeof getDayStars>;
  getMonthStars: () => number;
  getConsistency: () => number;
  getNeverMissTwice: () => boolean;
  getWeeklyReview: () => WeeklyReview;
  getMonthlyAnalytics: () => MonthlyAnalytics;
  getIdentityStats: () => IdentityStats;
}

function computeStarsForToggle(
  task: Task,
  isRecovery: boolean,
  currentDayStars: number,
  willComplete: boolean,
  currentEntryStars: number,
  tasks: Task[]
): number {
  if (!willComplete) return 0;

  const starValue = isRecovery ? task.recoveryStarValue : task.starValue;
  const maxStars = isRecovery
    ? getMaxRecoveryStars(tasks)
    : getMaxDailyStars(tasks);
  const remaining = maxStars - (currentDayStars - currentEntryStars);

  return Math.min(starValue, remaining);
}

export const useAppStore = create<AppState>((set, get) => ({
  tasks: [],
  entries: [],
  settings: null,
  isLoading: true,
  isInitialized: false,
  showStarAnimation: false,
  lastStarCount: 0,
  lastStarsEarned: 0,
  completionMessage: "",
  completedTaskName: "",

  initialize: async () => {
    set({ isLoading: true });
    await initializeDatabase();
    await get().refresh();
    set({ isLoading: false, isInitialized: true });
  },

  refresh: async () => {
    const [tasks, entries, settings] = await Promise.all([
      db.tasks.orderBy("sortOrder").toArray(),
      db.dailyEntries.toArray(),
      db.settings.get(1),
    ]);

    const today = getTodayDate();
    if (settings && settings.recoveryModeDate !== today && settings.recoveryModeActive) {
      await db.settings.update(1, { recoveryModeActive: false, recoveryModeDate: "" });
      settings.recoveryModeActive = false;
    }

    set({ tasks, entries, settings: settings ?? null });
  },

  toggleTask: async (taskId: string) => {
    const { tasks, entries, settings } = get();
    const today = getTodayDate();
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const isRecovery = settings?.recoveryModeActive ?? false;
    const existing = entries.find(
      (e) => e.date === today && e.taskId === taskId
    );
    const willComplete = !existing?.completed;
    const dayStats = getDayStars(today, entries, tasks);
    const starsEarned = computeStarsForToggle(
      task,
      isRecovery,
      dayStats.stars,
      willComplete,
      existing?.starsEarned ?? 0,
      tasks
    );

    if (existing?.id) {
      await db.dailyEntries.update(existing.id, {
        completed: willComplete,
        completedAt: willComplete ? new Date().toISOString() : undefined,
        isRecovery,
        starsEarned: willComplete ? starsEarned : 0,
      });
    } else {
      await db.dailyEntries.add({
        date: today,
        taskId,
        completed: willComplete,
        completedAt: willComplete ? new Date().toISOString() : undefined,
        isRecovery,
        starsEarned: willComplete ? starsEarned : 0,
      });
    }

    if (willComplete) {
      triggerHaptic();
      const newEntries = await db.dailyEntries.toArray();
      const newDayStats = getDayStars(today, newEntries, tasks);
      set({
        showStarAnimation: true,
        lastStarCount: newDayStats.stars,
        lastStarsEarned: starsEarned,
        completionMessage: getRandomMotivationalMessage(),
        completedTaskName: isRecovery ? task.recoveryName : task.name,
      });
    }

    await get().refresh();
  },

  enableRecoveryMode: async () => {
    const today = getTodayDate();
    await db.settings.update(1, {
      recoveryModeActive: true,
      recoveryModeDate: today,
    });
    await get().refresh();
  },

  disableRecoveryMode: async () => {
    await db.settings.update(1, {
      recoveryModeActive: false,
      recoveryModeDate: "",
    });
    await get().refresh();
  },

  addTask: async (taskData) => {
    const { tasks } = get();
    const task: Task = {
      ...DEFAULT_TASK_REMINDER,
      ...taskData,
      id: crypto.randomUUID(),
      isDefault: false,
      sortOrder: tasks.length,
      createdAt: new Date().toISOString(),
    };
    await db.tasks.add(task);
    await get().refresh();
  },

  updateTask: async (task) => {
    await db.tasks.put(task);
    await get().refresh();
  },

  deleteTask: async (taskId: string) => {
    await db.transaction("rw", db.tasks, db.dailyEntries, async () => {
      await db.tasks.delete(taskId);
      const related = await db.dailyEntries.where("taskId").equals(taskId).toArray();
      await Promise.all(related.map((e) => e.id && db.dailyEntries.delete(e.id)));
    });
    await get().refresh();
  },

  updateSettings: async (updates) => {
    const current = get().settings;
    if (!current) return;

    const next = { ...current, ...updates };
    set({ settings: next });

    await db.settings.put(next);
  },

  dismissStarAnimation: () => set({ showStarAnimation: false }),

  getTodayStats: () => {
    const { entries, tasks } = get();
    return getDayStars(getTodayDate(), entries, tasks);
  },

  getMonthStars: () => {
    const { entries, tasks } = get();
    const today = getTodayDate();
    const year = parseInt(today.slice(0, 4));
    const month = parseInt(today.slice(5, 7));
    const day = parseInt(today.slice(8, 10));
    let total = 0;

    for (let d = 1; d <= day; d++) {
      const date = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      total += getDayStars(date, entries, tasks).stars;
    }

    return total;
  },

  getConsistency: () => {
    const { entries, tasks } = get();
    const today = getTodayDate();
    const year = parseInt(today.slice(0, 4));
    const month = parseInt(today.slice(5, 7));
    const day = parseInt(today.slice(8, 10));
    const monthDates: string[] = [];

    for (let d = 1; d <= day; d++) {
      monthDates.push(
        `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`
      );
    }

    return getConsistencyScore(entries, tasks, monthDates);
  },

  getNeverMissTwice: () => {
    const { entries, tasks } = get();
    return shouldShowNeverMissTwice(entries, tasks, getTodayDate());
  },

  getWeeklyReview: () => {
    const { entries, tasks } = get();
    return getWeeklyReview(entries, tasks);
  },

  getMonthlyAnalytics: () => {
    const { entries, tasks } = get();
    return getMonthlyAnalytics(entries, tasks);
  },

  getIdentityStats: () => {
    const { entries, tasks } = get();
    return getIdentityStats(entries, tasks);
  },
}));

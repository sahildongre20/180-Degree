import type { Task } from "./types";

export const APP_NAME = "180 Degree";
export const APP_TAGLINE = "Show up today.";
export const MAX_DAILY_STARS = 4;
export const MAX_RECOVERY_STARS = 2;
export const LOW_SCORE_THRESHOLD = 2;

export const DEFAULT_TASKS: Omit<Task, "id" | "createdAt">[] = [
  {
    name: "Gym OR 8000 Steps",
    description: "Complete a workout or hit 8000 steps today.",
    starValue: 1,
    recoveryName: "Walk 5 Minutes",
    recoveryDescription: "Take a short 5-minute walk.",
    recoveryStarValue: 0.5,
    isDefault: true,
    active: true,
    sortOrder: 0,
  },
  {
    name: "Product Management Study",
    description: "Study product management for at least 30 minutes.",
    starValue: 1,
    recoveryName: "Watch 2 Minutes",
    recoveryDescription: "Watch 2 minutes of PM content.",
    recoveryStarValue: 0.5,
    isDefault: true,
    active: true,
    sortOrder: 1,
  },
  {
    name: "Protein Target",
    description: "Hit your daily protein target.",
    starValue: 1,
    recoveryName: "Drink One Shake",
    recoveryDescription: "Have one protein shake.",
    recoveryStarValue: 0.5,
    isDefault: true,
    active: true,
    sortOrder: 2,
  },
  {
    name: "Sleep Before 2 AM",
    description: "Get to bed before 2:00 AM tonight.",
    starValue: 1,
    recoveryName: "Sleep 15 Minutes Earlier",
    recoveryDescription: "Go to bed 15 minutes earlier than usual.",
    recoveryStarValue: 0.5,
    isDefault: true,
    active: true,
    sortOrder: 3,
  },
];

export const WEEKLY_RATINGS = {
  excellent: { min: 24, max: 28, label: "Excellent" as const },
  good: { min: 18, max: 23, label: "Good" as const },
  needsImprovement: { min: 12, max: 17, label: "Needs Improvement" as const },
  recoveryNeeded: { min: 0, max: 11, label: "Recovery Needed" as const },
};

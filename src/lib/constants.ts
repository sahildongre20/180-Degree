import type { Task } from "./types";
import { DEFAULT_TASK_REMINDER } from "./task-reminders";

export const APP_NAME = "180 Degree";
export const APP_TAGLINE = "Show up today.";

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
    ...DEFAULT_TASK_REMINDER,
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
    ...DEFAULT_TASK_REMINDER,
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
    ...DEFAULT_TASK_REMINDER,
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
    ...DEFAULT_TASK_REMINDER,
  },
];

import type { DailyEntry, Task, TaskReminderFrequency } from "./types";

export const TASK_REMINDER_STORAGE_KEY = "sahil180-task-reminder-state";

export const TASK_REMINDER_FREQUENCY_OPTIONS: {
  value: TaskReminderFrequency;
  label: string;
}[] = [
  { value: "once", label: "Once" },
  { value: "daily", label: "Daily" },
  { value: "weekdays", label: "Weekdays" },
  { value: "weekends", label: "Weekends" },
  { value: "custom", label: "Custom days" },
];

export const NOTIFICATION_TITLE = "Time To Earn A Star ⭐";

export function getTaskReminderMessage(taskName: string): string {
  return `Complete: ${taskName}`;
}

interface TaskReminderState {
  date: string;
  sentToday: string[];
  sentOnce: string[];
}

function todayKey(date: Date): string {
  return date.toISOString().split("T")[0];
}

function getTaskReminderState(now: Date): TaskReminderState {
  const empty: TaskReminderState = {
    date: todayKey(now),
    sentToday: [],
    sentOnce: [],
  };

  if (typeof window === "undefined") return empty;

  try {
    const raw = localStorage.getItem(TASK_REMINDER_STORAGE_KEY);
    if (!raw) return empty;

    const state = JSON.parse(raw) as TaskReminderState;
    if (state.date !== todayKey(now)) {
      return { ...empty, sentOnce: state.sentOnce ?? [] };
    }
    return {
      date: state.date,
      sentToday: state.sentToday ?? [],
      sentOnce: state.sentOnce ?? [],
    };
  } catch {
    return empty;
  }
}

function saveTaskReminderState(state: TaskReminderState): void {
  localStorage.setItem(TASK_REMINDER_STORAGE_KEY, JSON.stringify(state));
}

export function markTaskReminderSent(
  taskId: string,
  frequency: TaskReminderFrequency,
  now: Date = new Date()
): void {
  const state = getTaskReminderState(now);
  state.date = todayKey(now);

  if (frequency === "once") {
    if (!state.sentOnce.includes(taskId)) {
      state.sentOnce.push(taskId);
    }
  } else if (!state.sentToday.includes(taskId)) {
    state.sentToday.push(taskId);
  }

  saveTaskReminderState(state);
}

function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function isReminderDay(
  frequency: TaskReminderFrequency,
  reminderDays: number[],
  now: Date
): boolean {
  const day = now.getDay();

  switch (frequency) {
    case "once":
    case "daily":
      return true;
    case "weekdays":
      return day >= 1 && day <= 5;
    case "weekends":
      return day === 0 || day === 6;
    case "custom":
      return reminderDays.includes(day);
    default:
      return false;
  }
}

export function isTaskCompletedToday(
  taskId: string,
  today: string,
  entries: DailyEntry[]
): boolean {
  return entries.some(
    (entry) => entry.taskId === taskId && entry.date === today && entry.completed
  );
}

export function evaluateTaskReminder(
  task: Task,
  today: string,
  entries: DailyEntry[],
  now: Date = new Date()
): boolean {
  if (!task.active || !task.reminderEnabled) return false;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const reminderMinutes = parseTimeToMinutes(task.reminderTime ?? "09:00");

  if (currentMinutes !== reminderMinutes) return false;
  if (isTaskCompletedToday(task.id, today, entries)) return false;
  if (!isReminderDay(task.reminderFrequency, task.reminderDays ?? [], now)) {
    return false;
  }

  const state = getTaskReminderState(now);

  if (task.reminderFrequency === "once") {
    return !state.sentOnce.includes(task.id);
  }

  return !state.sentToday.includes(task.id);
}

export function getTaskReminderDescription(
  frequency: TaskReminderFrequency,
  reminderTime: string,
  reminderDays: number[]
): string {
  const formattedTime = formatReminderTime(reminderTime);

  switch (frequency) {
    case "once":
      return `One reminder at ${formattedTime}`;
    case "daily":
      return `Every day at ${formattedTime}`;
    case "weekdays":
      return `Weekdays at ${formattedTime}`;
    case "weekends":
      return `Weekends at ${formattedTime}`;
    case "custom": {
      const labels = reminderDays
        .sort((a, b) => a - b)
        .map((day) => DAY_LABELS[day])
        .join(", ");
      return labels
        ? `${labels} at ${formattedTime}`
        : `Select days at ${formattedTime}`;
    }
    default:
      return formattedTime;
  }
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatReminderTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export const DEFAULT_TASK_REMINDER = {
  reminderEnabled: false,
  reminderTime: "09:00",
  reminderFrequency: "daily" as TaskReminderFrequency,
  reminderDays: [0, 1, 2, 3, 4, 5, 6],
};

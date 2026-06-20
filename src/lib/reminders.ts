import type { ReminderFrequency } from "./types";

export type { ReminderFrequency };

export interface ReminderFrequencyOption {
  value: ReminderFrequency;
  label: string;
  description: string;
}

export const REMINDER_FREQUENCY_OPTIONS: ReminderFrequencyOption[] = [
  {
    value: "once_daily",
    label: "Once daily",
    description: "One reminder at your chosen time",
  },
  {
    value: "twice_daily",
    label: "Twice daily",
    description: "At your chosen time and 12 hours later",
  },
  {
    value: "every_2h",
    label: "Every 2 hours",
    description: "Repeats every 2 hours from 8 AM to 10 PM",
  },
  {
    value: "every_4h",
    label: "Every 4 hours",
    description: "Repeats every 4 hours from 8 AM to 10 PM",
  },
  {
    value: "every_6h",
    label: "Every 6 hours",
    description: "Repeats every 6 hours from 8 AM to 10 PM",
  },
];

export const DEFAULT_REMINDER_FREQUENCY: ReminderFrequency = "once_daily";

export const REMINDER_STORAGE_KEY = "sahil180-reminder-state";

const ACTIVE_START_MINUTES = 8 * 60;
const ACTIVE_END_MINUTES = 22 * 60;

function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function todayKey(date: Date): string {
  return date.toISOString().split("T")[0];
}

interface ReminderState {
  date: string;
  lastSentAt: string | null;
  dailySlotsSent: string[];
}

function getReminderState(now: Date): ReminderState {
  const empty: ReminderState = {
    date: todayKey(now),
    lastSentAt: null,
    dailySlotsSent: [],
  };

  if (typeof window === "undefined") return empty;

  try {
    const raw = localStorage.getItem(REMINDER_STORAGE_KEY);
    if (!raw) return empty;

    const state = JSON.parse(raw) as ReminderState;
    if (state.date !== todayKey(now)) return empty;
    return state;
  } catch {
    return empty;
  }
}

function saveReminderState(state: ReminderState): void {
  localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(state));
}

export function markReminderSent(slotKey: string, now: Date = new Date()): void {
  const state = getReminderState(now);
  state.date = todayKey(now);
  state.lastSentAt = now.toISOString();

  if (!state.dailySlotsSent.includes(slotKey)) {
    state.dailySlotsSent.push(slotKey);
  }

  saveReminderState(state);
}

function getIntervalHours(frequency: ReminderFrequency): number | null {
  switch (frequency) {
    case "every_2h":
      return 2;
    case "every_4h":
      return 4;
    case "every_6h":
      return 6;
    default:
      return null;
  }
}

export function evaluateReminder(
  frequency: ReminderFrequency,
  reminderTime: string,
  now: Date = new Date()
): { shouldSend: boolean; slotKey: string } {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const reminderMinutes = parseTimeToMinutes(reminderTime);
  const state = getReminderState(now);

  if (frequency === "once_daily") {
    if (currentMinutes !== reminderMinutes) {
      return { shouldSend: false, slotKey: "once" };
    }
    if (state.dailySlotsSent.includes("once")) {
      return { shouldSend: false, slotKey: "once" };
    }
    return { shouldSend: true, slotKey: "once" };
  }

  if (frequency === "twice_daily") {
    const secondMinutes = (reminderMinutes + 12 * 60) % (24 * 60);
    const slots = [
      { key: "primary", minutes: reminderMinutes },
      { key: "secondary", minutes: secondMinutes },
    ];

    for (const slot of slots) {
      if (
        currentMinutes === slot.minutes &&
        !state.dailySlotsSent.includes(slot.key)
      ) {
        return { shouldSend: true, slotKey: slot.key };
      }
    }

    return { shouldSend: false, slotKey: "primary" };
  }

  const intervalHours = getIntervalHours(frequency);
  if (!intervalHours) {
    return { shouldSend: false, slotKey: "interval" };
  }

  if (
    currentMinutes < ACTIVE_START_MINUTES ||
    currentMinutes >= ACTIVE_END_MINUTES
  ) {
    return { shouldSend: false, slotKey: "interval" };
  }

  const intervalMs = intervalHours * 60 * 60 * 1000;
  const anchorMinutes = Math.max(reminderMinutes, ACTIVE_START_MINUTES);

  if (!state.lastSentAt) {
    if (currentMinutes < anchorMinutes) {
      return { shouldSend: false, slotKey: "interval" };
    }
    return { shouldSend: true, slotKey: "interval" };
  }

  const elapsed = now.getTime() - new Date(state.lastSentAt).getTime();
  if (elapsed >= intervalMs) {
    return { shouldSend: true, slotKey: "interval" };
  }

  return { shouldSend: false, slotKey: "interval" };
}

export function getFrequencyDescription(
  frequency: ReminderFrequency,
  reminderTime: string
): string {
  const option = REMINDER_FREQUENCY_OPTIONS.find((item) => item.value === frequency);
  if (!option) return "";

  if (frequency === "twice_daily") {
    const [hours, minutes] = reminderTime.split(":");
    const first = new Date();
    first.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    const second = new Date(first.getTime() + 12 * 60 * 60 * 1000);
    const format = (date: Date) =>
      date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return `${option.description} (${format(first)} and ${format(second)})`;
  }

  return option.description;
}

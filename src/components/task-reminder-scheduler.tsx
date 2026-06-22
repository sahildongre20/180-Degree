"use client";

import { useEffect, useRef } from "react";
import { getTodayDate } from "@/lib/db";
import {
  evaluateTaskReminder,
  getTaskReminderMessage,
  markTaskReminderSent,
  NOTIFICATION_TITLE,
} from "@/lib/task-reminders";
import { useAppStore } from "@/store/app-store";

function getNotificationPermission(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

export function TaskReminderScheduler() {
  const tasks = useAppStore((s) => s.tasks);
  const entries = useAppStore((s) => s.entries);
  const isInitialized = useAppStore((s) => s.isInitialized);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!isInitialized) return;

    const checkTaskReminders = () => {
      if (getNotificationPermission() !== "granted") return;

      const today = getTodayDate();
      const dueTasks = tasks.filter((task) =>
        evaluateTaskReminder(task, today, entries)
      );

      for (const task of dueTasks) {
        new Notification(NOTIFICATION_TITLE, {
          body: getTaskReminderMessage(task.name),
        });
        markTaskReminderSent(task.id, task.reminderFrequency);
      }
    };

    checkTaskReminders();
    intervalRef.current = setInterval(checkTaskReminders, 60000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [entries, isInitialized, tasks]);

  return null;
}

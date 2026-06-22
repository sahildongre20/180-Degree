import Dexie, { type EntityTable } from "dexie";
import { DEFAULT_REMINDER_FREQUENCY } from "./reminders";
import { DEFAULT_TASK_REMINDER } from "./task-reminders";
import { DEFAULT_TASKS } from "./constants";
import type { AppSettings, DailyEntry, Task } from "./types";

class Sahil180DB extends Dexie {
  tasks!: EntityTable<Task, "id">;
  dailyEntries!: EntityTable<DailyEntry, "id">;
  settings!: EntityTable<AppSettings, "id">;

  constructor() {
    super("sahil180");
    this.version(1).stores({
      tasks: "id, active, sortOrder, createdAt",
      dailyEntries: "++id, date, taskId, [date+taskId]",
      settings: "++id",
    });
    this.version(2)
      .stores({
        tasks: "id, active, sortOrder, createdAt",
        dailyEntries: "++id, date, taskId, [date+taskId]",
        settings: "++id",
      })
      .upgrade((tx) =>
        tx
          .table("settings")
          .toCollection()
          .modify((settings: AppSettings) => {
            if (!settings.reminderFrequency) {
              settings.reminderFrequency = DEFAULT_REMINDER_FREQUENCY;
            }
          })
      );
    this.version(3)
      .stores({
        tasks: "id, active, sortOrder, createdAt",
        dailyEntries: "++id, date, taskId, [date+taskId]",
        settings: "++id",
      })
      .upgrade((tx) =>
        tx.table("tasks").toCollection().modify((task: Task) => {
          if (task.reminderEnabled === undefined) {
            task.reminderEnabled = DEFAULT_TASK_REMINDER.reminderEnabled;
            task.reminderTime = DEFAULT_TASK_REMINDER.reminderTime;
            task.reminderFrequency = DEFAULT_TASK_REMINDER.reminderFrequency;
            task.reminderDays = [...DEFAULT_TASK_REMINDER.reminderDays];
          }
        })
      );
  }
}

export const db = new Sahil180DB();

export async function initializeDatabase(): Promise<void> {
  const settings = await db.settings.get(1);
  if (settings?.initialized) {
    if (!settings.reminderFrequency) {
      await db.settings.update(1, {
        reminderFrequency: DEFAULT_REMINDER_FREQUENCY,
      });
    }
    return;
  }

  const now = new Date().toISOString();
  const tasks: Task[] = DEFAULT_TASKS.map((task, index) => ({
    ...task,
    id: crypto.randomUUID(),
    sortOrder: index,
    createdAt: now,
  }));

  await db.transaction("rw", db.tasks, db.dailyEntries, db.settings, async () => {
    await db.tasks.clear();
    await db.tasks.bulkAdd(tasks);
    await db.settings.put({
      id: 1,
      notificationsEnabled: false,
      reminderTime: "10:00",
      reminderFrequency: DEFAULT_REMINDER_FREQUENCY,
      recoveryModeActive: false,
      recoveryModeDate: "",
      initialized: true,
    });
  });
}

export function getTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

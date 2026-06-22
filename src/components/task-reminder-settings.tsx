"use client";

import { Bell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  getTaskReminderDescription,
  TASK_REMINDER_FREQUENCY_OPTIONS,
} from "@/lib/task-reminders";
import type { TaskReminderFrequency } from "@/lib/types";

const DAY_OPTIONS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
];

interface TaskReminderFields {
  reminderEnabled: boolean;
  reminderTime: string;
  reminderFrequency: TaskReminderFrequency;
  reminderDays: number[];
}

interface TaskReminderSettingsProps {
  value: TaskReminderFields;
  onChange: (value: TaskReminderFields) => void;
  onRequestPermission?: () => Promise<void>;
}

export function TaskReminderSettings({
  value,
  onChange,
  onRequestPermission,
}: TaskReminderSettingsProps) {
  const toggleDay = (day: number) => {
    const reminderDays = value.reminderDays.includes(day)
      ? value.reminderDays.filter((item) => item !== day)
      : [...value.reminderDays, day];

    onChange({ ...value, reminderDays });
  };

  const handleReminderToggle = async (enabled: boolean) => {
    onChange({ ...value, reminderEnabled: enabled });

    if (enabled && onRequestPermission) {
      await onRequestPermission();
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-border/60 p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-muted-foreground" />
          <Label htmlFor="taskReminderEnabled" className="cursor-pointer">
            Task reminder
          </Label>
        </div>
        <Switch
          id="taskReminderEnabled"
          checked={value.reminderEnabled}
          onCheckedChange={handleReminderToggle}
        />
      </div>

      {value.reminderEnabled && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="taskReminderTime">Reminder time</Label>
            <Input
              id="taskReminderTime"
              type="time"
              value={value.reminderTime}
              onChange={(e) =>
                onChange({ ...value, reminderTime: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="taskReminderFrequency">Frequency</Label>
            <Select
              value={value.reminderFrequency}
              onValueChange={(frequency) =>
                onChange({
                  ...value,
                  reminderFrequency: frequency as TaskReminderFrequency,
                })
              }
            >
              <SelectTrigger id="taskReminderFrequency" className="w-full">
                <SelectValue placeholder="Choose frequency" />
              </SelectTrigger>
              <SelectContent>
                {TASK_REMINDER_FREQUENCY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {getTaskReminderDescription(
                value.reminderFrequency,
                value.reminderTime,
                value.reminderDays
              )}
            </p>
          </div>

          {value.reminderFrequency === "custom" && (
            <div className="space-y-2">
              <Label>Custom days</Label>
              <div className="flex flex-wrap gap-2">
                {DAY_OPTIONS.map((day) => {
                  const selected = value.reminderDays.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Notification: &quot;Time To Earn A Star ⭐&quot; / Complete: [Task
            Name]
          </p>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/app-store";
import type { Task } from "@/lib/types";
import { DEFAULT_TASK_REMINDER } from "@/lib/task-reminders";
import { NotificationSettings } from "@/components/notification-settings";
import { TaskReminderSettings } from "@/components/task-reminder-settings";

const emptyTask = {
  name: "",
  description: "",
  starValue: 1,
  recoveryName: "",
  recoveryDescription: "",
  recoveryStarValue: 0.5,
  active: true,
  ...DEFAULT_TASK_REMINDER,
};

async function requestNotificationPermission(): Promise<void> {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
}

export function TaskManager() {
  const tasks = useAppStore((s) => s.tasks);
  const addTask = useAppStore((s) => s.addTask);
  const updateTask = useAppStore((s) => s.updateTask);
  const deleteTask = useAppStore((s) => s.deleteTask);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState(emptyTask);

  const openCreate = () => {
    setEditingTask(null);
    setForm(emptyTask);
    setDialogOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setForm({
      name: task.name,
      description: task.description,
      starValue: task.starValue,
      recoveryName: task.recoveryName,
      recoveryDescription: task.recoveryDescription,
      recoveryStarValue: task.recoveryStarValue,
      active: task.active,
      reminderEnabled: task.reminderEnabled ?? false,
      reminderTime: task.reminderTime ?? DEFAULT_TASK_REMINDER.reminderTime,
      reminderFrequency:
        task.reminderFrequency ?? DEFAULT_TASK_REMINDER.reminderFrequency,
      reminderDays: task.reminderDays ?? [...DEFAULT_TASK_REMINDER.reminderDays],
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;

    if (editingTask) {
      await updateTask({ ...editingTask, ...form });
    } else {
      await addTask({
        ...form,
        recoveryName: form.recoveryName || `${form.name} (Easy)`,
        recoveryDescription:
          form.recoveryDescription || `Smaller version of ${form.name}`,
      });
    }

    setDialogOpen(false);
  };

  const handleDelete = async (taskId: string) => {
    await deleteTask(taskId);
    setDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Your Tasks</h2>
        <Button size="sm" onClick={openCreate} className="gap-1">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>

      <div className="space-y-3">
        {tasks.map((task) => (
          <Card key={task.id}>
            <CardContent className="flex items-start gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{task.name}</p>
                  {task.isDefault && (
                    <Badge variant="secondary" className="text-[10px]">
                      Default
                    </Badge>
                  )}
                  {!task.active && (
                    <Badge variant="outline" className="text-[10px]">
                      Inactive
                    </Badge>
                  )}
                  {task.reminderEnabled && (
                    <Badge variant="outline" className="text-[10px]">
                      Reminder
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {task.description}
                </p>
                <p className="mt-1 text-xs text-amber-400">
                  {task.starValue}★ per completion
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => openEdit(task)}
                className="shrink-0"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <NotificationSettings />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTask ? "Edit Task" : "Add Task"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Task Name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Read 10 Pages"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="What does completing this look like?"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="starValue">Star Value</Label>
              <Input
                id="starValue"
                type="number"
                min={0.5}
                step={0.5}
                value={form.starValue}
                onFocus={(e) => e.target.select()}
                onChange={(e) =>
                  setForm({
                    ...form,
                    starValue: parseFloat(e.target.value) || 1,
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="active">Active</Label>
              <Switch
                id="active"
                checked={form.active}
                onCheckedChange={(active) => setForm({ ...form, active })}
              />
            </div>

            <TaskReminderSettings
              value={{
                reminderEnabled: form.reminderEnabled,
                reminderTime: form.reminderTime,
                reminderFrequency: form.reminderFrequency,
                reminderDays: form.reminderDays,
              }}
              onChange={(reminderFields) =>
                setForm({ ...form, ...reminderFields })
              }
              onRequestPermission={requestNotificationPermission}
            />
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button onClick={handleSave} className="w-full">
              Save Task
            </Button>
            {editingTask && !editingTask.isDefault && (
              <Button
                variant="destructive"
                onClick={() => handleDelete(editingTask.id)}
                className="w-full gap-1"
              >
                <Trash2 className="h-4 w-4" />
                Delete Task
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

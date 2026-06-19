"use client";

import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/app-store";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

type PermissionState = "granted" | "denied" | "default" | "unsupported";

function getNotificationPermission(): PermissionState {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

export function NotificationSettings() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [permission, setPermission] = useState<PermissionState>("default");

  useEffect(() => {
    setPermission(getNotificationPermission());
  }, []);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    if (!settings?.notificationsEnabled) return;

    const checkReminder = () => {
      const now = new Date();
      const [hours, minutes] = (settings.reminderTime || "10:00").split(":");
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const reminderMinutes = parseInt(hours) * 60 + parseInt(minutes);
      const today = now.toISOString().split("T")[0];
      const lastShown = localStorage.getItem("sahil180-last-reminder");

      if (
        currentMinutes === reminderMinutes &&
        lastShown !== today &&
        getNotificationPermission() === "granted"
      ) {
        new Notification(APP_NAME, { body: APP_TAGLINE });
        localStorage.setItem("sahil180-last-reminder", today);
      }
    };

    checkReminder();
    intervalRef.current = setInterval(checkReminder, 60000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [settings?.notificationsEnabled, settings?.reminderTime]);

  const handleToggle = async (enabled: boolean) => {
    await updateSettings({ notificationsEnabled: enabled });

    if (!enabled) return;

    if (getNotificationPermission() === "unsupported") return;

    if (Notification.permission === "default") {
      const result = await Notification.requestPermission();
      setPermission(result);
      return;
    }

    setPermission(Notification.permission);
  };

  const permissionMessage =
    settings?.notificationsEnabled && permission === "denied"
      ? "Reminders are on, but browser notifications are blocked. Allow notifications in your browser settings."
      : settings?.notificationsEnabled && permission === "unsupported"
        ? "Reminders are saved, but this browser does not support notifications."
        : null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          <Bell className="h-4 w-4" />
          Daily Reminder
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="notifications" className="cursor-pointer">
            Enable reminder
          </Label>
          <Switch
            id="notifications"
            checked={settings?.notificationsEnabled ?? false}
            onCheckedChange={handleToggle}
          />
        </div>

        {permissionMessage && (
          <p className="text-sm text-amber-200/90">{permissionMessage}</p>
        )}

        {settings?.notificationsEnabled && (
          <div className="space-y-2">
            <Label htmlFor="reminderTime">Reminder time</Label>
            <Input
              id="reminderTime"
              type="time"
              value={settings.reminderTime}
              onChange={(e) => updateSettings({ reminderTime: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              Message: &quot;{APP_TAGLINE}&quot;
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

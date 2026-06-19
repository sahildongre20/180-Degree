"use client";

import { Flame, Star, Target, TrendingUp, Heart, CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppStore } from "@/store/app-store";

export function IdentityDashboard() {
  const getIdentityStats = useAppStore((s) => s.getIdentityStats);
  const stats = getIdentityStats();

  const metrics: {
    label: string;
    value: string | number;
    icon: typeof CalendarDays;
  }[] = [
    { label: "Days Tracked", value: stats.daysTracked, icon: CalendarDays },
    { label: "Current Streak", value: stats.currentStreak, icon: Flame },
    { label: "Best Streak", value: stats.bestStreak, icon: TrendingUp },
    { label: "Monthly Stars", value: stats.monthlyStars, icon: Star },
    { label: "Consistency", value: `${stats.consistencyScore}%`, icon: Target },
    { label: "Tasks Completed", value: stats.tasksCompleted, icon: Star },
    { label: "Recovery Days", value: stats.recoveryDaysUsed, icon: Heart },
  ];

  return (
    <div className="space-y-4">
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6 text-center">
          <p className="text-sm text-muted-foreground">Your Identity</p>
          <p className="mt-2 text-2xl font-bold">Someone who shows up.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {stats.consistencyRating}
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        {metrics.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Icon className="h-4 w-4" />
                <p className="text-xs">{label}</p>
              </div>
              <p className="mt-2 text-2xl font-bold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">Consistency Ratings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {[
            { range: "90%+", label: "Elite" },
            { range: "80-89%", label: "Strong" },
            { range: "70-79%", label: "Building Momentum" },
            { range: "60-69%", label: "Improving" },
            { range: "Below 60%", label: "Recovery Phase" },
          ].map(({ range, label }) => (
            <div
              key={label}
              className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2"
            >
              <span className="text-muted-foreground">{range}</span>
              <span className="font-medium">{label}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

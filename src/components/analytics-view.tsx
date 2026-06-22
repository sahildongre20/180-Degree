"use client";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppStore } from "@/store/app-store";
import { getMaxDailyStars } from "@/lib/stats";
import { WeeklyReviewCard } from "@/components/weekly-review-card";

export function AnalyticsView() {
  const getMonthlyAnalytics = useAppStore((s) => s.getMonthlyAnalytics);
  const tasks = useAppStore((s) => s.tasks);
  const analytics = getMonthlyAnalytics();
  const chartMax = Math.max(getMaxDailyStars(tasks), 1);

  return (
    <div className="space-y-4">
      <WeeklyReviewCard />

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">
            {analytics.month}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">Monthly Stars</p>
              <p className="text-2xl font-bold text-amber-400">
                {analytics.monthlyStars}
              </p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">Completion</p>
              <p className="text-2xl font-bold">{analytics.completionPercentage}%</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">Consistency</p>
              <p className="text-2xl font-bold">{analytics.consistencyScore}%</p>
              <p className="text-xs text-muted-foreground">
                {analytics.consistencyRating}
              </p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">Best Week</p>
              <p className="text-lg font-bold">{analytics.bestWeek.stars}★</p>
              <p className="text-xs text-muted-foreground truncate">
                {analytics.bestWeek.label}
              </p>
            </div>
          </div>

          {analytics.mostCompletedTask && (
            <div className="rounded-lg border border-border/50 p-3">
              <p className="text-xs text-muted-foreground">Most Completed</p>
              <p className="font-medium">{analytics.mostCompletedTask.name}</p>
              <p className="text-sm text-muted-foreground">
                {analytics.mostCompletedTask.completed} times
              </p>
            </div>
          )}

          {analytics.mostMissedTask && (
            <div className="rounded-lg border border-border/50 p-3">
              <p className="text-xs text-muted-foreground">Most Missed</p>
              <p className="font-medium">{analytics.mostMissedTask.name}</p>
              <p className="text-sm text-muted-foreground">
                {analytics.mostMissedTask.missed} days missed
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">Daily Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.trend}>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  interval="preserveStartEnd"
                />
                <YAxis domain={[0, chartMax]} tick={{ fontSize: 10 }} width={20} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar
                  dataKey="stars"
                  fill="oklch(0.8 0.15 85)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

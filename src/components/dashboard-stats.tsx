"use client";

import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StarDisplay } from "@/components/star-display";
import { useAppStore } from "@/store/app-store";
import { getConsistencyRating } from "@/lib/stats";

export function DashboardStats() {
  const getTodayStats = useAppStore((s) => s.getTodayStats);
  const getMonthStars = useAppStore((s) => s.getMonthStars);
  const getConsistency = useAppStore((s) => s.getConsistency);

  const todayStats = getTodayStats();
  const monthStars = getMonthStars();
  const consistency = getConsistency();
  const rating = getConsistencyRating(consistency);
  const todayProgress = (todayStats.stars / todayStats.maxStars) * 100;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-muted-foreground">
          {format(new Date(), "EEEE, MMMM d")}
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">Today&apos;s Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <StarDisplay count={todayStats.stars} max={todayStats.maxStars} size="lg" />
            <span className="text-2xl font-bold">
              {todayStats.stars} / {todayStats.maxStars}
            </span>
          </div>
          <Progress value={todayProgress} className="h-2" />
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Month Stars</p>
            <p className="mt-1 text-2xl font-bold text-amber-400">{monthStars}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Consistency</p>
            <p className="mt-1 text-2xl font-bold">{consistency}%</p>
            <p className="text-xs text-muted-foreground">{rating}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

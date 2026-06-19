"use client";

import { format, parseISO } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/app-store";

const ratingColors: Record<string, string> = {
  Excellent: "bg-green-500/20 text-green-300",
  Good: "bg-blue-500/20 text-blue-300",
  "Needs Improvement": "bg-amber-500/20 text-amber-300",
  "Recovery Needed": "bg-red-500/20 text-red-300",
};

export function WeeklyReviewCard() {
  const getWeeklyReview = useAppStore((s) => s.getWeeklyReview);
  const review = getWeeklyReview();

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">Weekly Review</CardTitle>
        <p className="text-xs text-muted-foreground">
          {format(parseISO(review.weekStart), "MMM d")} –{" "}
          {format(parseISO(review.weekEnd), "MMM d")}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold">
              {review.totalStars}{" "}
              <span className="text-lg font-normal text-muted-foreground">
                / {review.maxStars}
              </span>
            </p>
            <p className="text-sm text-muted-foreground">Week Score</p>
          </div>
          <Badge className={ratingColors[review.rating]}>{review.rating}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {review.bestDay && review.bestDay.stars > 0 && (
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">Best Day</p>
              <p className="mt-1 font-medium">
                {format(parseISO(review.bestDay.date), "EEE")}
              </p>
              <p className="text-sm text-amber-400">
                {review.bestDay.stars} stars
              </p>
            </div>
          )}
          {review.worstDay && (
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">Worst Day</p>
              <p className="mt-1 font-medium">
                {format(parseISO(review.worstDay.date), "EEE")}
              </p>
              <p className="text-sm text-muted-foreground">
                {review.worstDay.stars} stars
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

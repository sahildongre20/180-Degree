"use client";

import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/app-store";
import { getMaxRecoveryStars } from "@/lib/stats";

export function RecoveryModePanel() {
  const settings = useAppStore((s) => s.settings);
  const tasks = useAppStore((s) => s.tasks);
  const enableRecoveryMode = useAppStore((s) => s.enableRecoveryMode);
  const disableRecoveryMode = useAppStore((s) => s.disableRecoveryMode);

  const isActive = settings?.recoveryModeActive ?? false;
  const maxRecoveryStars = getMaxRecoveryStars(tasks);

  if (isActive) {
    return (
      <Card className="border-blue-500/30 bg-blue-500/10">
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Badge variant="secondary" className="mb-2 bg-blue-500/20 text-blue-200">
                Recovery Mode
              </Badge>
              <p className="text-sm text-blue-100/80">
                Smaller tasks active. Max {maxRecoveryStars} stars today.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => disableRecoveryMode()}
              className="shrink-0"
            >
              Exit
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Button
      variant="outline"
      className="h-12 w-full gap-2 border-dashed text-muted-foreground"
      onClick={() => enableRecoveryMode()}
    >
      <Heart className="h-4 w-4" />
      Today Is Hard
    </Button>
  );
}

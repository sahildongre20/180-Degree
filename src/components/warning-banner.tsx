"use client";

import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function WarningBanner() {
  return (
    <Card className="border-amber-500/50 bg-amber-500/10">
      <CardContent className="flex items-start gap-3 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div>
          <p className="font-semibold text-amber-200">Never Miss Twice</p>
          <p className="mt-1 text-sm text-amber-100/80">
            You have had two low-score days in a row. Complete one task now to
            break the cycle.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import { IosPwaWidget } from "@/components/ios-pwa-widget";
import { APP_NAME } from "@/lib/constants";

export default function WidgetPage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-6">
      <div className="mb-4 text-center">
        <p className="text-sm font-medium">{APP_NAME}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Quick glance at today&apos;s progress
        </p>
      </div>
      <IosPwaWidget variant="standalone" />
    </div>
  );
}

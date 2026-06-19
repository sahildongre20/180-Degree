"use client";

import { IdentityDashboard } from "@/components/identity-dashboard";

export default function IdentityPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Identity</h2>
      <IdentityDashboard />
    </div>
  );
}

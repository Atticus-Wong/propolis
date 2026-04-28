"use client";

import { Hexagon } from "lucide-react";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 flex items-center gap-2">
        <Hexagon className="size-6 text-primary" />
        <span className="text-xl font-semibold tracking-tight text-foreground">
          Propolis
        </span>
      </div>
      {children}
    </div>
  );
}
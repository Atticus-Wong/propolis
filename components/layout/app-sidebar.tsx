"use client";

import { Hexagon } from "lucide-react";
import Link from "next/link";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { SidebarSection } from "./sidebar-nav";
import { dashboardNav } from "@/lib/nav-config";

export function AppSidebar() {
  return (
    <aside className="hidden h-full w-[240px] shrink-0 flex-col border-r border-border bg-card md:flex">
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <Hexagon className="size-5 text-primary" />
        <Link href="/dashboard" className="text-base font-semibold tracking-tight text-foreground">
          Propolis
        </Link>
      </div>
      <ScrollArea className="flex-1 px-3 py-3">
        <div className="flex flex-col gap-4">
          {dashboardNav.map((section, i) => (
            <div key={section.title}>
              {i > 0 && <Separator className="mb-4" />}
              <SidebarSection section={section} />
            </div>
          ))}
        </div>
      </ScrollArea>
    </aside>
  );
}
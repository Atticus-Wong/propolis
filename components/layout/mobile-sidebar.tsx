"use client";

import { Menu, Hexagon } from "lucide-react";
import Link from "next/link";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { SidebarSection } from "./sidebar-nav";
import { dashboardNav } from "@/lib/nav-config";

export function MobileSidebar() {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <button className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground md:hidden" />
        }
      >
        <Menu className="size-4" />
        <span className="sr-only">Toggle navigation</span>
      </SheetTrigger>
      <SheetContent side="left" className="w-[260px] p-0" showCloseButton>
        <SheetHeader className="border-b border-border px-4 py-3">
          <SheetTitle className="flex items-center gap-2">
            <Hexagon className="size-4 text-primary" />
            <Link href="/dashboard" className="text-base font-semibold tracking-tight text-foreground">
              Propolis
            </Link>
          </SheetTitle>
        </SheetHeader>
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
      </SheetContent>
    </Sheet>
  );
}
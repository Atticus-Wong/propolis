"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem, NavSection } from "@/lib/nav-config";

export function SidebarNavItem({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const isActive =
    pathname === item.href ||
    (item.href !== "/dashboard" && pathname.startsWith(item.href));

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-primary/10 text-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <item.icon className="size-4 shrink-0" />
      <span className="truncate">{item.label}</span>
      {item.badge && (
        <span className="ml-auto rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-medium leading-none text-primary-foreground">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

export function SidebarSection({ section }: { section: NavSection }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
        {section.title}
      </p>
      {section.items.map((item) => (
        <SidebarNavItem key={item.href} item={item} />
      ))}
    </div>
  );
}
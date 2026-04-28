import {
  LayoutDashboard,
  Bot,
  ScrollText,
  ShieldCheck,
  AlertTriangle,
  FileSearch,
  Settings,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

export const dashboardNav: NavSection[] = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        label: "Agents",
        href: "/dashboard/agents",
        icon: Bot,
      },
      {
        label: "Policies",
        href: "/dashboard/policies",
        icon: ShieldCheck,
      },
    ],
  },
  {
    title: "Monitoring",
    items: [
      {
        label: "Approvals",
        href: "/dashboard/approvals",
        icon: AlertTriangle,
      },
      {
        label: "Audit Log",
        href: "/dashboard/audit",
        icon: ScrollText,
      },
      {
        label: "Traces",
        href: "/dashboard/traces",
        icon: FileSearch,
      },
    ],
  },
  {
    title: "Configuration",
    items: [
      {
        label: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
      },
    ],
  },
];
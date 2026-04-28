import { cn } from "@/lib/utils";

export type StatusBadgeVariant = "active" | "pending" | "blocked" | "info" | "default";

const variantStyles: Record<StatusBadgeVariant, string> = {
  active: "bg-[#16A34A]/10 text-[#16A34A] dark:bg-[#22C55E]/15 dark:text-[#22C55E]",
  pending: "bg-[#D97706]/10 text-[#D97706] dark:bg-[#FBBF24]/15 dark:text-[#FBBF24]",
  blocked: "bg-[#DC2626]/10 text-[#DC2626] dark:bg-[#EF4444]/15 dark:text-[#EF4444]",
  info: "bg-[#2563EB]/10 text-[#2563EB] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6]",
  default: "bg-muted text-muted-foreground",
};

type StatusBadgeProps = {
  variant?: StatusBadgeVariant;
  children: React.ReactNode;
  className?: string;
};

export function StatusBadge({ variant = "default", children, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[12px] font-medium leading-[1.3] tracking-[0.02em]",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
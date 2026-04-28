import { cn } from "@/lib/utils";

export type StatusDotVariant = "active" | "pending" | "blocked" | "info" | "neutral";

const dotStyles: Record<StatusDotVariant, string> = {
  active: "bg-[#16A34A] dark:bg-[#22C55E]",
  pending: "bg-[#D97706] dark:bg-[#FBBF24]",
  blocked: "bg-[#DC2626] dark:bg-[#EF4444]",
  info: "bg-[#2563EB] dark:bg-[#3B82F6]",
  neutral: "bg-muted-foreground",
};

type StatusDotProps = {
  variant?: StatusDotVariant;
  className?: string;
};

export function StatusDot({ variant = "neutral", className }: StatusDotProps) {
  return (
    <span
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        dotStyles[variant],
        className
      )}
    />
  );
}
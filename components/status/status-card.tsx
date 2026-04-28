import { cn } from "@/lib/utils";

type StatusAccent = "success" | "warning" | "error" | "info" | "neutral";

const accentStyles: Record<StatusAccent, string> = {
  success: "border-l-[3px] border-l-[#16A34A] dark:border-l-[#22C55E]",
  warning: "border-l-[3px] border-l-[#D97706] dark:border-l-[#FBBF24]",
  error: "border-l-[3px] border-l-[#DC2626] dark:border-l-[#EF4444]",
  info: "border-l-[3px] border-l-[#2563EB] dark:border-l-[#3B82F6]",
  neutral: "",
};

type StatusCardProps = {
  accent?: StatusAccent;
  children: React.ReactNode;
  className?: string;
};

export function StatusCard({ accent = "neutral", children, className }: StatusCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-4",
        accentStyles[accent],
        className
      )}
    >
      {children}
    </div>
  );
}
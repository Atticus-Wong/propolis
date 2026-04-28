import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export type RiskLevel = "low" | "medium" | "high" | "critical";

const riskConfig: Record<RiskLevel, { color: string; bg: string; label: string }> = {
  low: { color: "text-[#16A34A] dark:text-[#22C55E]", bg: "bg-[#16A34A]/10 dark:bg-[#22C55E]/15", label: "Low" },
  medium: { color: "text-[#D97706] dark:text-[#FBBF24]", bg: "bg-[#D97706]/10 dark:bg-[#FBBF24]/15", label: "Medium" },
  high: { color: "text-[#DC2626] dark:bg-[#EF4444]", bg: "bg-[#DC2626]/10 dark:bg-[#EF4444]/15", label: "High" },
  critical: { color: "text-[#DC2626] dark:text-[#EF4444]", bg: "bg-[#DC2626]/10 dark:bg-[#EF4444]/15", label: "Critical" },
};

type RiskScoreProps = {
  score: number;
  level: RiskLevel;
  showLabel?: boolean;
  className?: string;
};

export function RiskScore({ score, level, showLabel = true, className }: RiskScoreProps) {
  const config = riskConfig[level];

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-medium leading-[1.3]", config.bg, config.color, className)} />
        }
      >
        {showLabel && <span>{config.label}</span>}
        <span className="font-mono text-[11px] tracking-wide">{score}</span>
      </TooltipTrigger>
      <TooltipContent>
        <p>Risk score: {score} ({config.label})</p>
      </TooltipContent>
    </Tooltip>
  );
}
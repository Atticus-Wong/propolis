import { cn } from "@/lib/utils";

type TraceStepProps = {
  stepNumber: number;
  title: string;
  content: string;
  type: "prompt" | "reasoning" | "tool_call" | "intermediate" | "action";
  timestamp?: string;
  className?: string;
};

const typeStyles: Record<TraceStepProps["type"], string> = {
  prompt: "border-l-[#2563EB] dark:border-l-[#3B82F6]",
  reasoning: "border-l-[#D97706] dark:border-l-[#FBBF24]",
  tool_call: "border-l-[#7C3AED]",
  intermediate: "border-l-[#6B7280]",
  action: "border-l-[#16A34A] dark:border-l-[#22C55E]",
};

const typeLabels: Record<TraceStepProps["type"], string> = {
  prompt: "Prompt",
  reasoning: "Reasoning",
  tool_call: "Tool Call",
  intermediate: "Output",
  action: "Action",
};

export function TraceStep({
  stepNumber,
  title,
  content,
  type,
  timestamp,
  className,
}: TraceStepProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border border-l-[3px] bg-card p-4",
        typeStyles[type],
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground">
            {stepNumber}
          </span>
          <span className="text-[14px] font-semibold text-foreground">{title}</span>
          <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            {typeLabels[type]}
          </span>
        </div>
        {timestamp && (
          <span className="font-mono text-[11px] text-muted-foreground">{timestamp}</span>
        )}
      </div>
      <div className="mt-2 rounded-md bg-muted/50 p-3">
        <p className="font-mono text-[13px] leading-[1.5] text-foreground whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
}
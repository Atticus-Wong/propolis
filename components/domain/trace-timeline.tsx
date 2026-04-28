import { cn } from "@/lib/utils";
import { TraceStep } from "./trace-step";

type TraceStepData = {
  title: string;
  content: string;
  type: "prompt" | "reasoning" | "tool_call" | "intermediate" | "action";
  timestamp?: string;
};

type TraceTimelineProps = {
  steps: TraceStepData[];
  className?: string;
};

export function TraceTimeline({ steps, className }: TraceTimelineProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {steps.map((step, i) => (
        <TraceStep
          key={i}
          stepNumber={i + 1}
          title={step.title}
          content={step.content}
          type={step.type}
          timestamp={step.timestamp}
        />
      ))}
    </div>
  );
}
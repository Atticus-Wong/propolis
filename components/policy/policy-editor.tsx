"use client";

import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";

type PolicyEditorProps = {
  value: string;
  onChange?: (value: string) => void;
  error?: string;
  className?: string;
};

export function PolicyEditor({
  value,
  onChange,
  error,
  className,
}: PolicyEditorProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="relative">
        <Textarea
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="min-h-[320px] resize-y font-mono text-[13px] leading-[1.5]"
          spellCheck={false}
        />
      </div>
      {error && (
        <p className="text-[13px] text-destructive">{error}</p>
      )}
    </div>
  );
}
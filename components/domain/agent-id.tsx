"use client";

import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type AgentIdProps = {
  id: string;
  className?: string;
};

export function AgentId({ id, className }: AgentIdProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2 py-0.5 font-mono text-[13px] tracking-wide text-foreground transition-colors hover:bg-muted",
              className
            )}
            onClick={copyToClipboard}
          />
        }
      >
        <span className="truncate">{id}</span>
        {copied ? (
          <Check className="size-3 shrink-0 text-[#16A34A] dark:text-[#22C55E]" />
        ) : (
          <Copy className="size-3 shrink-0 text-muted-foreground" />
        )}
      </TooltipTrigger>
      <TooltipContent>
        {copied ? "Copied!" : "Copy to clipboard"}
      </TooltipContent>
    </Tooltip>
  );
}
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/status/status-badge";
import { StatusDot } from "@/components/status/status-dot";
import type { StatusBadgeVariant } from "@/components/status/status-badge";
import type { StatusDotVariant } from "@/components/status/status-dot";

const badgeToDotVariant: Record<StatusBadgeVariant, StatusDotVariant> = {
  active: "active",
  pending: "pending",
  blocked: "blocked",
  info: "info",
  default: "neutral",
};

type AgentStatusCardProps = {
  name: string;
  agentId: string;
  status: StatusBadgeVariant;
  supervisor?: string;
  lastAction?: string;
  className?: string;
};

export function AgentStatusCard({
  name,
  agentId,
  status,
  supervisor,
  lastAction,
  className,
}: AgentStatusCardProps) {
  return (
    <Card className={cn("cursor-pointer transition-shadow hover:shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)]", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StatusDot variant={badgeToDotVariant[status]} />
            <CardTitle className="text-[16px]">{name}</CardTitle>
          </div>
          <StatusBadge variant={status}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </StatusBadge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-1 text-[13px] text-muted-foreground">
          <p className="font-mono text-[11px] tracking-wide">{agentId}</p>
          {supervisor && <p>Supervisor: <span className="text-foreground">{supervisor}</span></p>}
          {lastAction && <p>Last action: {lastAction}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
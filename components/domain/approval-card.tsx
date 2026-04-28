import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status/status-badge";
import { StatusDot } from "@/components/status/status-dot";
import { RiskScore } from "@/components/status/risk-score";
import type { StatusBadgeVariant } from "@/components/status/status-badge";
import type { StatusDotVariant } from "@/components/status/status-dot";
import type { RiskLevel } from "@/components/status/risk-score";

const badgeToDotVariant: Record<StatusBadgeVariant, StatusDotVariant> = {
  active: "active",
  pending: "pending",
  blocked: "blocked",
  info: "info",
  default: "neutral",
};

type ApprovalCardProps = {
  agentName: string;
  agentId: string;
  actionType: string;
  status: StatusBadgeVariant;
  riskLevel: RiskLevel;
  riskScore: number;
  timestamp?: string;
  onApprove?: () => void;
  onReject?: () => void;
  className?: string;
};

export function ApprovalCard({
  agentName,
  agentId,
  actionType,
  status,
  riskLevel,
  riskScore,
  timestamp,
  onApprove,
  onReject,
  className,
}: ApprovalCardProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StatusDot variant={badgeToDotVariant[status]} />
            <CardTitle className="text-[16px]">{agentName}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <RiskScore score={riskScore} level={riskLevel} />
            <StatusBadge variant={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </StatusBadge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-1.5 text-[13px]">
          <p>
            <span className="text-muted-foreground">Action: </span>
            <span className="font-medium text-foreground">{actionType}</span>
          </p>
          <p className="font-mono text-[11px] tracking-wide text-muted-foreground">{agentId}</p>
          {timestamp && (
            <p className="text-[11px] text-muted-foreground">{timestamp}</p>
          )}
        </div>
        {status === "pending" && (
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={onApprove}>Approve</Button>
            <Button size="sm" variant="destructive" onClick={onReject}>Reject</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/status/status-badge";
import { AgentId } from "./agent-id";

type CredentialBadgeProps = {
  credentialId: string;
  status: "valid" | "expired" | "revoked";
  className?: string;
};

const statusMap: Record<string, "active" | "blocked" | "default"> = {
  valid: "active",
  expired: "blocked",
  revoked: "blocked",
};

export function CredentialBadge({ credentialId, status, className }: CredentialBadgeProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <AgentId id={credentialId} />
      <StatusBadge variant={statusMap[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </StatusBadge>
    </div>
  );
}
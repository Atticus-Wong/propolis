import { StatusBadge } from "@/components/status/status-badge";

type PolicyStatus = "active" | "draft" | "archived";

const statusVariantMap: Record<PolicyStatus, "active" | "pending" | "default"> = {
  active: "active",
  draft: "pending",
  archived: "default",
};

type PolicyStatusBadgeProps = {
  status: PolicyStatus;
  className?: string;
};

export function PolicyStatusBadge({ status, className }: PolicyStatusBadgeProps) {
  return (
    <StatusBadge variant={statusVariantMap[status]} className={className}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </StatusBadge>
  );
}
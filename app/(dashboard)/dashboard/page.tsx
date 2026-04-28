import {
  Bot,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { MetricCard } from "@/components/domain/metric-card";
import { StatusBadge } from "@/components/status/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Monitor your AI agents, verifications, and compliance posture.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Active Agents" value="12" trend={{ direction: "up", value: "2" }} />
        <MetricCard label="Pending Approvals" value="3" />
        <MetricCard label="Policy Violations" value="1" trend={{ direction: "down", value: "5" }} />
        <MetricCard label="Audit Entries (24h)" value="847" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-[16px]">Recent Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-md border border-border p-3">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="size-4 text-[#D97706]" />
                  <div>
                    <p className="text-[14px] font-medium text-foreground">DB Write — agent-prod-07</p>
                    <p className="font-mono text-[11px] text-muted-foreground">High risk &middot; 2 min ago</p>
                  </div>
                </div>
                <StatusBadge variant="pending">Pending</StatusBadge>
              </div>
              <div className="flex items-center justify-between rounded-md border border-border p-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="size-4 text-[#16A34A]" />
                  <div>
                    <p className="text-[14px] font-medium text-foreground">API Read — agent-prod-03</p>
                    <p className="font-mono text-[11px] text-muted-foreground">Low risk &middot; 15 min ago</p>
                  </div>
                </div>
                <StatusBadge variant="active">Approved</StatusBadge>
              </div>
              <div className="flex items-center justify-between rounded-md border border-border p-3">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="size-4 text-[#DC2626]" />
                  <div>
                    <p className="text-[14px] font-medium text-foreground">Data Export — agent-dev-11</p>
                    <p className="font-mono text-[11px] text-muted-foreground">Critical risk &middot; 1 hr ago</p>
                  </div>
                </div>
                <StatusBadge variant="blocked">Blocked</StatusBadge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-[16px]">Agent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-md border border-border p-3">
                <div className="flex items-center gap-3">
                  <Bot className="size-4 text-[#16A34A]" />
                  <div>
                    <p className="text-[14px] font-medium text-foreground">agent-prod-03</p>
                    <p className="font-mono text-[11px] text-muted-foreground">Last action: API call</p>
                  </div>
                </div>
                <StatusBadge variant="active">Active</StatusBadge>
              </div>
              <div className="flex items-center justify-between rounded-md border border-border p-3">
                <div className="flex items-center gap-3">
                  <Bot className="size-4 text-[#D97706]" />
                  <div>
                    <p className="text-[14px] font-medium text-foreground">agent-prod-07</p>
                    <p className="font-mono text-[11px] text-muted-foreground">Awaiting approval</p>
                  </div>
                </div>
                <StatusBadge variant="pending">Pending</StatusBadge>
              </div>
              <div className="flex items-center justify-between rounded-md border border-border p-3">
                <div className="flex items-center gap-3">
                  <Bot className="size-4 text-[#DC2626]" />
                  <div>
                    <p className="text-[14px] font-medium text-foreground">agent-dev-11</p>
                    <p className="font-mono text-[11px] text-muted-foreground">Policy violation detected</p>
                  </div>
                </div>
                <StatusBadge variant="blocked">Blocked</StatusBadge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status/status-badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function AgentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  void params;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" render={<Link href="/dashboard/agents" />}>
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
              Agent Detail
            </h1>
            <StatusBadge variant="active">Active</StatusBadge>
          </div>
          <Skeleton className="mt-1 h-3 w-48 font-mono" />
        </div>
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
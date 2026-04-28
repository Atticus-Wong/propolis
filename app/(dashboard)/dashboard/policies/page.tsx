import { SearchInput } from "@/components/data/search-input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";

export default function PoliciesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
            Policies
          </h1>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Define and manage governance policies for your agents.
          </p>
        </div>
        <Button>
          <Plus className="size-4" />
          Create Policy
        </Button>
      </div>

      <SearchInput placeholder="Search policies..." className="max-w-xs" />

      <div className="rounded-lg border border-border">
        <div className="border-b border-border bg-muted/50 px-3 py-2">
          <div className="grid grid-cols-[1fr_100px_80px_120px] gap-4 text-[12px] font-medium uppercase tracking-wider text-muted-foreground">
            <span>Name</span>
            <span>Status</span>
            <span>Version</span>
            <span>Updated</span>
          </div>
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="grid grid-cols-[1fr_100px_80px_120px] gap-4 border-b border-border px-3 py-3 last:border-b-0">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-8" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}
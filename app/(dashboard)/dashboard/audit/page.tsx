import { SearchInput } from "@/components/data/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FilterBar } from "@/components/data/filter-bar";
import { FilterDivider } from "@/components/data/filter-bar";
import { Skeleton } from "@/components/ui/skeleton";

export default function AuditPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
          Audit Log
        </h1>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Search and filter immutable audit records.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <SearchInput placeholder="Search audit log..." className="max-w-xs" />
        <FilterBar>
          <Select>
            <SelectTrigger className="h-8 w-[130px]">
              <SelectValue placeholder="Event type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="action">Action</SelectItem>
              <SelectItem value="policy">Policy Eval</SelectItem>
              <SelectItem value="approval">Approval</SelectItem>
              <SelectItem value="credential">Credential</SelectItem>
            </SelectContent>
          </Select>
          <FilterDivider />
          <Select>
            <SelectTrigger className="h-8 w-[130px]">
              <SelectValue placeholder="Outcome" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="allowed">Allowed</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </FilterBar>
      </div>

      <div className="rounded-lg border border-border">
        <div className="border-b border-border bg-muted/50 px-3 py-2">
          <div className="grid grid-cols-[1fr_100px_100px_120px_80px] gap-4 text-[12px] font-medium uppercase tracking-wider text-muted-foreground">
            <span>Event</span>
            <span>Agent</span>
            <span>Outcome</span>
            <span>Timestamp</span>
            <span>Hash</span>
          </div>
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="grid grid-cols-[1fr_100px_100px_120px_80px] gap-4 border-b border-border px-3 py-3 last:border-b-0">
            <Skeleton className="h-4 w-64" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-16 font-mono" />
          </div>
        ))}
      </div>
    </div>
  );
}
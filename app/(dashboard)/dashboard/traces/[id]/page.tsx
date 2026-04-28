import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function TraceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  void params;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" render={<Link href="/dashboard" />}>
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
            Reasoning Trace
          </h1>
          <Skeleton className="mt-1 h-3 w-48 font-mono" />
        </div>
      </div>
      <Skeleton className="h-12 w-full" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    </div>
  );
}
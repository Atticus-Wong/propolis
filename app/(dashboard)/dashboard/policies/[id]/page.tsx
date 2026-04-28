import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function PolicyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  void params;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" render={<Link href="/dashboard/policies" />}>
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
            Policy Detail
          </h1>
          <Skeleton className="mt-1 h-3 w-48" />
        </div>
      </div>
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
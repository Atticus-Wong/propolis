import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

type MetricCardProps = {
  label: string;
  value: string | number;
  trend?: {
    direction: "up" | "down" | "flat";
    value?: string;
  };
  className?: string;
};

export function MetricCard({ label, value, trend, className }: MetricCardProps) {
  return (
    <Card className={className}>
      <CardContent className="p-4">
        <p className="text-[12px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <div className="mt-1 flex items-baseline gap-2">
          <p className="text-[28px] font-semibold tracking-tight text-foreground leading-none">
            {value}
          </p>
          {trend && trend.direction !== "flat" && (
            <span
              className={cn(
                "text-[12px] font-medium",
                trend.direction === "up" && "text-[#16A34A] dark:text-[#22C55E]",
                trend.direction === "down" && "text-[#DC2626] dark:text-[#EF4444]"
              )}
            >
              {trend.direction === "up" ? "+" : "-"}
              {trend.value}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
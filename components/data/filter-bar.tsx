import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

type FilterBarProps = {
  children: React.ReactNode;
  className?: string;
};

export function FilterBar({ children, className }: FilterBarProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2",
        className
      )}
    >
      {children}
    </div>
  );
}

type FilterDividerProps = {
  className?: string;
};

export function FilterDivider({ className }: FilterDividerProps) {
  return <Separator orientation="vertical" className={cn("h-5", className)} />;
}
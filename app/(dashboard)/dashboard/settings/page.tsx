import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Platform configuration and preferences.
        </p>
      </div>
      <Skeleton className="h-64 w-full max-w-2xl" />
    </div>
  );
}
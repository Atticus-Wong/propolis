import { getCurrentUser } from "@/lib/auth/session";
import { DashboardLayout } from "@/components/layout";

export default async function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return <DashboardLayout userName={user?.name}>{children}</DashboardLayout>;
}
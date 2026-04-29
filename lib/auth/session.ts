import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "./server";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return null;
  }

  return {
    id: authUser.id,
    email: authUser.email ?? "",
    name: authUser.user_metadata?.name ?? authUser.email?.split("@")[0] ?? "User",
    role: authUser.app_metadata?.role ?? "supervisor",
  };
});

export const requireAuth = cache(async (): Promise<AuthUser> => {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
});

export const requireRole = cache(
  async (...roles: AuthUser["role"][]): Promise<AuthUser> => {
    const user = await requireAuth();

    if (!roles.includes(user.role)) {
      redirect("/dashboard");
    }

    return user;
  },
);
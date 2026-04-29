"use client";

import { logout } from "@/lib/auth/actions";

export function SignOutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="flex w-full items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground"
      >
        Sign out
      </button>
    </form>
  );
}
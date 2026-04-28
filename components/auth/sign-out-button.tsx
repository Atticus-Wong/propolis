"use client";

import { signOut } from "@/lib/auth/actions";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className="w-full text-left text-[13px] text-muted-foreground hover:text-foreground"
      >
        Sign out
      </button>
    </form>
  );
}
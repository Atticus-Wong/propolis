"use client";

import { useActionState } from "react";
import { signup } from "@/lib/auth/actions";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signup, undefined);

  return (
    <AuthLayout>
      <div className="w-full max-w-sm">
        <h1 className="text-[28px] font-semibold tracking-tight text-foreground text-center">
          Create account
        </h1>
        <p className="mt-1 text-[14px] text-muted-foreground text-center">
          Set up your Propolis account
        </p>

        {state && !state.success && "error" in state && (
          <div className="mt-4 rounded-md bg-destructive/10 px-3 py-2 text-[13px] text-destructive">
            {state.error}
          </div>
        )}

        <form action={formAction} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="Jane Doe"
              required
            />
            {state && !state.success && "errors" in state && state.errors?.name && (
              <p className="text-[12px] text-destructive">{state.errors.name[0]}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@company.com"
              required
            />
            {state && !state.success && "errors" in state && state.errors?.email && (
              <p className="text-[12px] text-destructive">{state.errors.email[0]}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              required
            />
            {state && !state.success && "errors" in state && state.errors?.password && (
              <p className="text-[12px] text-destructive">{state.errors.password[0]}</p>
            )}
          </div>

          <Button type="submit" disabled={pending} className="mt-2">
            {pending ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="mt-4 text-center text-[13px] text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
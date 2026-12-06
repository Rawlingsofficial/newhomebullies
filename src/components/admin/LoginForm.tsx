"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-6 space-y-4">
      <label className="block">
        <span className="text-sm text-cream/70">Password</span>
        <input
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="mt-1.5 w-full rounded-xl border border-line-dark bg-ink px-4 py-3 text-cream outline-none focus:border-gold"
        />
      </label>
      {state?.error && <p className="text-sm text-red-300">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-gold w-full disabled:opacity-60">
        {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}

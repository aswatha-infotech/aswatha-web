"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);

  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label htmlFor="username" className="mb-2 block text-sm font-medium text-slate-700">
          Username
        </label>
        <input
          autoComplete="username"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-[#10264d] focus:ring-2 focus:ring-[#10264d]/15"
          id="username"
          name="username"
          required
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
          Password
        </label>
        <input
          autoComplete="current-password"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-[#10264d] focus:ring-2 focus:ring-[#10264d]/15"
          id="password"
          name="password"
          required
          type="password"
        />
      </div>
      {state?.error && (
        <p aria-live="polite" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button
        className="w-full rounded-xl bg-[#10264d] px-4 py-3 font-semibold text-white transition hover:bg-[#193867] disabled:cursor-wait disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}

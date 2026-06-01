"use client";

import { useFormState, useFormStatus } from "react-dom";
import { loginAction } from "@/features/auth/server/actions";
import { AUTH_DEFAULT_STATE } from "@/features/auth/types";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
    >
      {pending ? "Signing in..." : "Login"}
    </button>
  );
}

export function LoginForm() {
  const [state, formAction] = useFormState(loginAction, AUTH_DEFAULT_STATE);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          Email
        </label>
        <input id="email" name="email" type="email" className="w-full rounded border px-3 py-2" required />
        {state.fieldErrors?.email && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.email[0]}</p>}
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">
          Password
        </label>
        <input id="password" name="password" type="password" className="w-full rounded border px-3 py-2" required />
        {state.fieldErrors?.password && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.password[0]}</p>}
      </div>

      {state.message && <p className="text-sm text-red-600">{state.message}</p>}

      <SubmitButton />
    </form>
  );
}

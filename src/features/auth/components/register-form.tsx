"use client";

import { useFormState, useFormStatus } from "react-dom";
import { registerAction } from "@/features/auth/server/actions";
import { AUTH_DEFAULT_STATE } from "@/features/auth/types";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
    >
      {pending ? "Creating account..." : "Register"}
    </button>
  );
}

export function RegisterForm() {
  const [state, formAction] = useFormState(registerAction, AUTH_DEFAULT_STATE);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div>
        <label htmlFor="fullName" className="mb-1 block text-sm font-medium">
          Full Name
        </label>
        <input id="fullName" name="fullName" type="text" className="w-full rounded border px-3 py-2" required />
        {state.fieldErrors?.fullName && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.fullName[0]}</p>}
      </div>

      <div>
        <label htmlFor="phone" className="mb-1 block text-sm font-medium">
          Phone
        </label>
        <input id="phone" name="phone" type="tel" className="w-full rounded border px-3 py-2" required />
        {state.fieldErrors?.phone && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.phone[0]}</p>}
      </div>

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

      <div>
        <label htmlFor="role" className="mb-1 block text-sm font-medium">
          Role
        </label>
        <select id="role" name="role" className="w-full rounded border px-3 py-2" defaultValue="CUSTOMER">
          <option value="CUSTOMER">Customer</option>
          <option value="PROVIDER">Provider</option>
        </select>
        {state.fieldErrors?.role && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.role[0]}</p>}
      </div>

      {state.message && <p className="text-sm text-red-600">{state.message}</p>}

      <SubmitButton />
    </form>
  );
}

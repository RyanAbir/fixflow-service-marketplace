"use client";

import { useFormState, useFormStatus } from "react-dom";
import { updateProviderAvailabilityAction } from "@/features/providers/actions";
import { PROVIDER_DEFAULT_STATE } from "@/features/providers/types";

type ProviderAvailabilityFormProps = {
  status: string;
  availability: string;
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
    >
      {pending ? "Updating..." : "Update availability"}
    </button>
  );
}

export function ProviderAvailabilityForm({ status, availability }: ProviderAvailabilityFormProps) {
  const [state, formAction] = useFormState(updateProviderAvailabilityAction, PROVIDER_DEFAULT_STATE);
  const isApprovalPending = status !== "APPROVED";

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-slate-900">Availability</legend>
        <label className="flex gap-2 rounded-lg border border-slate-200 p-3 text-sm">
          <input name="availability" type="radio" value="OFFLINE" defaultChecked={availability === "OFFLINE"} />
          <span>
            <span className="block font-medium text-slate-900">Offline</span>
            <span className="block text-slate-600">Do not receive new job offers.</span>
          </span>
        </label>
        <label className="flex gap-2 rounded-lg border border-slate-200 p-3 text-sm">
          <input name="availability" type="radio" value="AVAILABLE" defaultChecked={availability === "AVAILABLE"} />
          <span>
            <span className="block font-medium text-slate-900">Available</span>
            <span className="block text-slate-600">Eligible after admin approval.</span>
          </span>
        </label>
      </fieldset>

      {isApprovalPending && (
        <p className="text-sm text-slate-600">Your profile must be approved before going available.</p>
      )}

      {state.message && (
        <p className={`text-sm ${state.success ? "text-green-700" : "text-red-600"}`}>{state.message}</p>
      )}

      <SubmitButton />
    </form>
  );
}

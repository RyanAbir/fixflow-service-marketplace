"use client";

import { useFormState, useFormStatus } from "react-dom";
import { acceptJobOfferAction, rejectJobOfferAction } from "@/features/providers/actions";
import { PROVIDER_DEFAULT_STATE } from "@/features/providers/types";

type ProviderJobOfferActionsProps = {
  jobOfferId: string;
};

type ActionButtonProps = {
  idleLabel: string;
  pendingLabel: string;
};

function ActionButton({ idleLabel, pendingLabel }: ActionButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
    >
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}

export function ProviderJobOfferActions({ jobOfferId }: ProviderJobOfferActionsProps) {
  const [acceptState, acceptFormAction] = useFormState(acceptJobOfferAction, PROVIDER_DEFAULT_STATE);
  const [rejectState, rejectFormAction] = useFormState(rejectJobOfferAction, PROVIDER_DEFAULT_STATE);

  return (
    <div className="space-y-6">
      <form action={acceptFormAction} className="space-y-3 rounded-xl border border-slate-200 p-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Accept offer</h2>
          <p className="mt-1 text-sm text-slate-600">Accepting this offer assigns the booking to you and marks you busy.</p>
        </div>
        <input type="hidden" name="jobOfferId" value={jobOfferId} />
        {acceptState.message && (
          <p className={`text-sm ${acceptState.success ? "text-green-700" : "text-red-600"}`}>{acceptState.message}</p>
        )}
        <ActionButton idleLabel="Accept offer" pendingLabel="Accepting..." />
      </form>

      <form action={rejectFormAction} className="space-y-3 rounded-xl border border-slate-200 p-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Reject offer</h2>
          <p className="mt-1 text-sm text-slate-600">Rejecting this offer moves the booking back to searching without reassignment yet.</p>
        </div>
        <input type="hidden" name="jobOfferId" value={jobOfferId} />
        <div>
          <label htmlFor="responseNote" className="mb-1 block text-sm font-medium text-slate-900">
            Note
          </label>
          <textarea
            id="responseNote"
            name="responseNote"
            rows={3}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            placeholder="Optional rejection note"
          />
          {rejectState.fieldErrors?.responseNote && (
            <p className="mt-1 text-xs text-red-600">{rejectState.fieldErrors.responseNote[0]}</p>
          )}
        </div>
        {rejectState.message && (
          <p className={`text-sm ${rejectState.success ? "text-green-700" : "text-red-600"}`}>{rejectState.message}</p>
        )}
        <ActionButton idleLabel="Reject offer" pendingLabel="Rejecting..." />
      </form>
    </div>
  );
}

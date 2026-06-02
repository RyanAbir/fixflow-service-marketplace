"use client";

import { useFormState, useFormStatus } from "react-dom";
import { approveProviderAction, suspendProviderAction } from "../actions";
import { ADMIN_PROVIDER_DEFAULT_STATE } from "../types";

type ProviderAdminActionsProps = {
  providerId: string;
  status: string;
};

type ActionButtonProps = {
  idleLabel: string;
  pendingLabel: string;
  disabled?: boolean;
};

function ActionButton({ idleLabel, pendingLabel, disabled }: ActionButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
    >
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}

export function ProviderAdminActions({ providerId, status }: ProviderAdminActionsProps) {
  const [approveState, approveFormAction] = useFormState(approveProviderAction, ADMIN_PROVIDER_DEFAULT_STATE);
  const [suspendState, suspendFormAction] = useFormState(suspendProviderAction, ADMIN_PROVIDER_DEFAULT_STATE);
  const isApproved = status === "APPROVED";
  const isSuspended = status === "SUSPENDED";

  return (
    <div className="space-y-6">
      <form action={approveFormAction} className="space-y-3 rounded-xl border border-slate-200 p-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Approve provider</h2>
          <p className="mt-1 text-sm text-slate-600">
            Approval keeps the current availability unchanged. Pending providers usually remain offline.
          </p>
        </div>
        <input type="hidden" name="providerId" value={providerId} />
        <div>
          <label htmlFor="approve-note" className="mb-1 block text-sm font-medium text-slate-900">
            Note
          </label>
          <textarea
            id="approve-note"
            name="note"
            rows={3}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            placeholder="Optional approval note"
          />
          {approveState.fieldErrors?.note && (
            <p className="mt-1 text-xs text-red-600">{approveState.fieldErrors.note[0]}</p>
          )}
        </div>
        {approveState.message && (
          <p className={`text-sm ${approveState.success ? "text-green-700" : "text-red-600"}`}>{approveState.message}</p>
        )}
        <ActionButton idleLabel="Approve provider" pendingLabel="Approving..." disabled={isApproved} />
      </form>

      <form action={suspendFormAction} className="space-y-3 rounded-xl border border-slate-200 p-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Suspend provider</h2>
          <p className="mt-1 text-sm text-slate-600">
            Suspension sets availability to offline and records an admin action log entry.
          </p>
        </div>
        <input type="hidden" name="providerId" value={providerId} />
        <div>
          <label htmlFor="suspend-note" className="mb-1 block text-sm font-medium text-slate-900">
            Reason
          </label>
          <textarea
            id="suspend-note"
            name="note"
            rows={3}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            placeholder="Optional suspension reason"
          />
          {suspendState.fieldErrors?.note && (
            <p className="mt-1 text-xs text-red-600">{suspendState.fieldErrors.note[0]}</p>
          )}
        </div>
        {suspendState.message && (
          <p className={`text-sm ${suspendState.success ? "text-green-700" : "text-red-600"}`}>{suspendState.message}</p>
        )}
        <ActionButton idleLabel="Suspend provider" pendingLabel="Suspending..." disabled={isSuspended} />
      </form>
    </div>
  );
}

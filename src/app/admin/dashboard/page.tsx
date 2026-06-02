import Link from "next/link";
import { logoutAction } from "@/features/auth/server/actions";
import { getAdminProviderSummary } from "@/features/admin/providers/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const summary = await getAdminProviderSummary();

  return (
    <main className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <h1 className="text-3xl font-semibold text-slate-900">Admin Dashboard</h1>
      <p className="mt-4 text-slate-600">Manage provider onboarding while booking and dispatch workflows stay out of scope for this slice.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Total providers</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{summary.totalProviders}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Pending approval</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{summary.pendingProviders}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Approved providers</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{summary.approvedProviders}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Suspended providers</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{summary.suspendedProviders}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/admin/providers" className="rounded bg-black px-4 py-2 text-sm font-medium text-white">
          Manage providers
        </Link>
      </div>

      <form action={logoutAction} className="mt-6">
        <button type="submit" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          Logout
        </button>
      </form>
    </main>
  );
}

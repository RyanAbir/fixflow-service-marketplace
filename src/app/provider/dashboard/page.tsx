import Link from "next/link";
import { logoutAction } from "@/features/auth/server/actions";
import { getProviderProfile } from "@/features/providers/queries";

export const dynamic = "force-dynamic";

export default async function ProviderDashboardPage() {
  const provider = await getProviderProfile();

  return (
    <main className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <h1 className="text-3xl font-semibold text-slate-900">Provider Dashboard</h1>
      <p className="mt-4 text-slate-600">This is the placeholder provider dashboard for the FixFlow foundation.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Approval status</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{provider.status}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Availability</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{provider.availability}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Selected categories</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{provider.serviceCategories.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Selected areas</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{provider.serviceAreas.length}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/provider/profile" className="rounded bg-black px-4 py-2 text-sm font-medium text-white">
          Edit profile
        </Link>
        <Link
          href="/provider/jobs"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
        >
          View job offers
        </Link>
        <Link
          href="/provider/availability"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
        >
          Set availability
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

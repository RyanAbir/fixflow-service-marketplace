import Link from "next/link";
import { ProviderAvailabilityForm } from "@/features/providers/components/provider-availability-form";
import { getProviderProfile } from "@/features/providers/queries";

export const dynamic = "force-dynamic";

export default async function ProviderAvailabilityPage() {
  const provider = await getProviderProfile();

  return (
    <main className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Provider Availability</h1>
          <p className="mt-2 text-slate-600">Set whether you are ready to receive service jobs.</p>
        </div>
        <Link href="/provider/dashboard" className="text-sm font-medium text-slate-700 underline">
          Back to dashboard
        </Link>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 p-4 text-sm">
        <p>
          <span className="font-medium text-slate-900">Approval status:</span> {provider.status}
        </p>
        <p className="mt-2">
          <span className="font-medium text-slate-900">Current availability:</span> {provider.availability}
        </p>
      </div>

      <ProviderAvailabilityForm status={provider.status} availability={provider.availability} />
    </main>
  );
}

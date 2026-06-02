import Link from "next/link";
import { ProviderProfileForm } from "@/features/providers/components/provider-profile-form";
import { getProviderOnboardingOptions, getProviderProfile } from "@/features/providers/queries";

export const dynamic = "force-dynamic";

export default async function ProviderProfilePage() {
  const [provider, options] = await Promise.all([getProviderProfile(), getProviderOnboardingOptions()]);

  return (
    <main className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Provider Profile</h1>
          <p className="mt-2 text-slate-600">Status: {provider.status}</p>
        </div>
        <Link href="/provider/dashboard" className="text-sm font-medium text-slate-700 underline">
          Back to dashboard
        </Link>
      </div>

      <ProviderProfileForm provider={provider} categories={options.categories} areas={options.areas} />
    </main>
  );
}

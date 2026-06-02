import Link from "next/link";
import { getAdminProviders } from "@/features/admin/providers/queries";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function AdminProvidersPage() {
  const providers = await getAdminProviders();

  return (
    <main className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Providers</h1>
          <p className="mt-2 text-slate-600">Review provider onboarding details, approval status, and service coverage.</p>
        </div>
        <Link href="/admin/dashboard" className="text-sm font-medium text-slate-700 underline">
          Back to dashboard
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-slate-200">
        {providers.length === 0 ? (
          <div className="p-6 text-sm text-slate-600">No providers found.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Provider</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Availability</th>
                <th className="px-4 py-3 font-medium">Categories</th>
                <th className="px-4 py-3 font-medium">Areas</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {providers.map((provider) => (
                <tr key={provider.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{provider.fullName}</p>
                    <p className="text-slate-600">{provider.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{provider.phone}</td>
                  <td className="px-4 py-3 text-slate-700">{provider.status}</td>
                  <td className="px-4 py-3 text-slate-700">{provider.availability}</td>
                  <td className="px-4 py-3 text-slate-700">{provider.categoryCount}</td>
                  <td className="px-4 py-3 text-slate-700">{provider.areaCount}</td>
                  <td className="px-4 py-3 text-slate-700">{formatDate(provider.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/providers/${provider.id}`} className="font-medium text-slate-900 underline">
                      Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}

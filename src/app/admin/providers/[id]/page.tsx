import Link from "next/link";
import { ProviderAdminActions } from "@/features/admin/providers/components/provider-admin-actions";
import { getAdminProviderDetails } from "@/features/admin/providers/queries";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function AdminProviderDetailsPage({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const provider = await getAdminProviderDetails(params.id);

  return (
    <main className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">{provider.fullName}</h1>
          <p className="mt-2 text-slate-600">Review provider onboarding data, current status, and admin audit history.</p>
        </div>
        <Link href="/admin/providers" className="text-sm font-medium text-slate-700 underline">
          Back to providers
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Status</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{provider.status}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Availability</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{provider.availability}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Categories</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{provider.categories.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Areas</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{provider.areas.length}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-8">
          <section className="rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Provider details</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-slate-500">Email</dt>
                <dd className="mt-1 text-sm text-slate-900">{provider.email}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">Phone</dt>
                <dd className="mt-1 text-sm text-slate-900">{provider.phone}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">Created</dt>
                <dd className="mt-1 text-sm text-slate-900">{formatDate(provider.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">Verified</dt>
                <dd className="mt-1 text-sm text-slate-900">{provider.isVerified ? "Yes" : "No"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Service categories</h2>
            <div className="mt-4 space-y-3">
              {provider.categories.length === 0 ? (
                <p className="text-sm text-slate-600">No categories selected yet.</p>
              ) : (
                provider.categories.map((category) => (
                  <div key={category.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                    <p className="font-medium text-slate-900">{category.name}</p>
                    <p className="mt-1 text-slate-600">{category.isActive ? "Active category" : "Inactive category"}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Service areas</h2>
            <div className="mt-4 space-y-3">
              {provider.areas.length === 0 ? (
                <p className="text-sm text-slate-600">No areas selected yet.</p>
              ) : (
                provider.areas.map((area) => (
                  <div key={area.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                    <p className="font-medium text-slate-900">{area.name}</p>
                    <p className="mt-1 text-slate-600">
                      {area.city}
                      {area.zone ? `, ${area.zone}` : ""}
                      {!area.isActive ? " - inactive" : ""}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Provider metrics</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-500">Priority</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{provider.priority}</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-500">Rating</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{provider.rating}</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-500">Completed jobs</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{provider.completedJobs}</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-500">Cancelled jobs</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{provider.cancelledJobs}</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-500">Responses</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{provider.responseCount}</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-500">Accepted offers</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{provider.acceptedCount}</p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Recent admin actions</h2>
            <div className="mt-4 space-y-3">
              {provider.logs.length === 0 ? (
                <p className="text-sm text-slate-600">No admin actions logged for this provider yet.</p>
              ) : (
                provider.logs.map((log) => (
                  <div key={log.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                    <p className="font-medium text-slate-900">{log.actionType}</p>
                    <p className="mt-1 text-slate-600">
                      {log.adminUser.name ?? log.adminUser.email} on {formatDate(log.createdAt)}
                    </p>
                    {log.note && <p className="mt-2 text-slate-700">{log.note}</p>}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="rounded-xl border border-slate-200 p-6">
          <ProviderAdminActions providerId={provider.id} status={provider.status} />
        </aside>
      </div>
    </main>
  );
}

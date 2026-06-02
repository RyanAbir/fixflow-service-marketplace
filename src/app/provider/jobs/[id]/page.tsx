import Link from "next/link";
import { ProviderJobOfferActions } from "@/features/providers/components/provider-job-offer-actions";
import { getProviderJobOfferDetails } from "@/features/providers/queries";

export const dynamic = "force-dynamic";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatDateOnly(date: Date | null) {
  if (!date) {
    return "Not provided";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
  }).format(date);
}

export default async function ProviderJobOfferDetailsPage({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const jobOffer = await getProviderJobOfferDetails(params.id);
  const isExpired = jobOffer.status === "PENDING" && jobOffer.expiresAt.getTime() <= Date.now();
  const showActions = jobOffer.status === "PENDING" && !isExpired;

  return (
    <main className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">{jobOffer.booking.bookingCode}</h1>
          <p className="mt-2 text-slate-600">Review this job offer before accepting or rejecting it.</p>
        </div>
        <Link href="/provider/jobs" className="text-sm font-medium text-slate-700 underline">
          Back to job offers
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Offer status</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{jobOffer.status}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Offered at</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatDateTime(jobOffer.offeredAt)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-500">Expires at</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatDateTime(jobOffer.expiresAt)}</p>
        </div>
      </div>

      {isExpired && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          This job offer has expired. Expiration handling has not been automated yet.
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-8">
          <section className="rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Service summary</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-slate-500">Category</dt>
                <dd className="mt-1 text-sm text-slate-900">{jobOffer.booking.category.name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">Service</dt>
                <dd className="mt-1 text-sm text-slate-900">{jobOffer.booking.service?.name ?? "Not selected"}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">Area</dt>
                <dd className="mt-1 text-sm text-slate-900">{jobOffer.booking.area.name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">Preferred date</dt>
                <dd className="mt-1 text-sm text-slate-900">{formatDateOnly(jobOffer.booking.preferredDate)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">Preferred time</dt>
                <dd className="mt-1 text-sm text-slate-900">{jobOffer.booking.preferredTimeSlot ?? "Not provided"}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">Appliance type</dt>
                <dd className="mt-1 text-sm text-slate-900">{jobOffer.booking.applianceType ?? "Not provided"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Problem details</h2>
            <p className="mt-4 text-sm text-slate-700">{jobOffer.booking.problemDescription}</p>
            <p className="mt-4 text-sm text-slate-600">
              Customer phone number and full address will remain hidden until later accepted-job handling is added.
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Booking timeline</h2>
            <ol className="mt-4 space-y-3">
              {jobOffer.booking.statusHistory.map((entry) => (
                <li key={entry.id} className="border-l-2 border-slate-200 pl-4 text-sm">
                  <p className="font-medium text-slate-900">
                    {entry.fromStatus ?? "Created"} to {entry.toStatus}
                  </p>
                  <p className="text-slate-600">{entry.note ?? "Status updated"}</p>
                  <p className="text-xs text-slate-500">{formatDateTime(entry.createdAt)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="rounded-xl border border-slate-200 p-6">
          {showActions ? (
            <ProviderJobOfferActions jobOfferId={jobOffer.id} />
          ) : (
            <div className="space-y-2 text-sm text-slate-600">
              <p>This offer can no longer be acted on from this page.</p>
              <p>Reason: {isExpired ? "Offer expired" : `Offer status is ${jobOffer.status}`}</p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

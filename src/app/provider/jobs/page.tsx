import Link from "next/link";
import { getProviderJobOffers } from "@/features/providers/queries";

export const dynamic = "force-dynamic";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function ProviderJobsPage() {
  const jobOffers = await getProviderJobOffers();

  return (
    <main className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Job Offers</h1>
          <p className="mt-2 text-slate-600">Review pending job offers assigned to your account.</p>
        </div>
        <Link href="/provider/dashboard" className="text-sm font-medium text-slate-700 underline">
          Back to dashboard
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-slate-200">
        {jobOffers.length === 0 ? (
          <div className="p-6 text-sm text-slate-600">No pending job offers right now.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Booking</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Area</th>
                <th className="px-4 py-3 font-medium">Offered</th>
                <th className="px-4 py-3 font-medium">Expires</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {jobOffers.map((jobOffer) => (
                <tr key={jobOffer.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{jobOffer.booking.bookingCode}</td>
                  <td className="px-4 py-3 text-slate-700">{jobOffer.booking.service?.name ?? jobOffer.booking.category.name}</td>
                  <td className="px-4 py-3 text-slate-700">{jobOffer.booking.area.name}</td>
                  <td className="px-4 py-3 text-slate-700">{formatDateTime(jobOffer.offeredAt)}</td>
                  <td className="px-4 py-3 text-slate-700">{formatDateTime(jobOffer.expiresAt)}</td>
                  <td className="px-4 py-3 text-slate-700">{jobOffer.status}</td>
                  <td className="px-4 py-3">
                    <Link href={`/provider/jobs/${jobOffer.id}`} className="font-medium text-slate-900 underline">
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

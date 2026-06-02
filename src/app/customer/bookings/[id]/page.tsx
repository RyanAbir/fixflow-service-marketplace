import Link from "next/link";
import { requireRole } from "@/features/auth/server/auth";
import { getCustomerBookingDetails } from "@/features/bookings/queries";

type BookingDetailsPageProps = {
  params: {
    id: string;
  };
};

export const dynamic = "force-dynamic";

function formatDateTime(date: Date | null) {
  if (!date) {
    return "Not provided";
  }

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

export default async function CustomerBookingDetailsPage({ params }: BookingDetailsPageProps) {
  await requireRole(["CUSTOMER"]);
  const booking = await getCustomerBookingDetails(params.id);

  return (
    <main className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">{booking.bookingCode}</h1>
          <p className="mt-2 text-slate-600">Current status: {booking.status}</p>
        </div>
        <Link href="/customer/bookings" className="text-sm font-medium text-slate-700 underline">
          Back to bookings
        </Link>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Service</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="font-medium text-slate-900">Category</dt>
              <dd className="text-slate-700">{booking.category.name}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900">Service</dt>
              <dd className="text-slate-700">{booking.service?.name ?? "Not selected"}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900">Appliance type</dt>
              <dd className="text-slate-700">{booking.applianceType ?? "Not provided"}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Visit</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="font-medium text-slate-900">Area</dt>
              <dd className="text-slate-700">{booking.area.name}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900">Preferred date</dt>
              <dd className="text-slate-700">{formatDateOnly(booking.preferredDate)}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900">Preferred time</dt>
              <dd className="text-slate-700">{booking.preferredTimeSlot ?? "Not provided"}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Problem</h2>
        <p className="mt-3 text-sm text-slate-700">{booking.problemDescription}</p>
        <h3 className="mt-4 text-sm font-medium text-slate-900">Address</h3>
        <p className="mt-1 text-sm text-slate-700">{booking.address}</p>
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Assigned provider</h2>
        {booking.assignedProvider && booking.status !== "SEARCHING_PROVIDER" ? (
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="font-medium text-slate-900">Name</dt>
              <dd className="text-slate-700">{booking.assignedProvider.fullName}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900">Phone</dt>
              <dd className="text-slate-700">{booking.assignedProvider.phone}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900">Rating</dt>
              <dd className="text-slate-700">{booking.assignedProvider.rating.toFixed(1)}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-3 text-sm text-slate-700">No provider assigned yet.</p>
        )}
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Status timeline</h2>
        <ol className="mt-4 space-y-3">
          {booking.statusHistory.map((entry) => (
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
    </main>
  );
}

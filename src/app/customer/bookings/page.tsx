import Link from "next/link";
import { requireRole } from "@/features/auth/server/auth";
import { getCustomerBookings } from "@/features/bookings/queries";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function CustomerBookingsPage() {
  await requireRole(["CUSTOMER"]);
  const bookings = await getCustomerBookings();

  return (
    <main className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">My Bookings</h1>
          <p className="mt-2 text-slate-600">View your service requests and current booking status.</p>
        </div>
        <Link href="/customer/book-service" className="rounded bg-black px-4 py-2 text-sm font-medium text-white">
          Book service
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-slate-200">
        {bookings.length === 0 ? (
          <div className="p-6 text-sm text-slate-600">No bookings yet.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Booking</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Area</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{booking.bookingCode}</td>
                  <td className="px-4 py-3 text-slate-700">{booking.service?.name ?? booking.category.name}</td>
                  <td className="px-4 py-3 text-slate-700">{booking.area.name}</td>
                  <td className="px-4 py-3 text-slate-700">{booking.status}</td>
                  <td className="px-4 py-3 text-slate-700">{formatDate(booking.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Link href={`/customer/bookings/${booking.id}`} className="font-medium text-slate-900 underline">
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

import Link from "next/link";
import { requireRole } from "@/features/auth/server/auth";
import { BookingForm } from "@/features/bookings/components/booking-form";
import { getBookingFormOptions } from "@/features/bookings/queries";

export const dynamic = "force-dynamic";

export default async function BookServicePage() {
  await requireRole(["CUSTOMER"]);
  const options = await getBookingFormOptions();

  return (
    <main className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Book a service</h1>
          <p className="mt-2 text-slate-600">Create a repair request and track its status from your bookings page.</p>
        </div>
        <Link href="/customer/bookings" className="text-sm font-medium text-slate-700 underline">
          View bookings
        </Link>
      </div>

      <BookingForm categories={options.categories} services={options.services} areas={options.areas} />
    </main>
  );
}

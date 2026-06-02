import { logoutAction } from "@/features/auth/server/actions";
import { requireRole } from "@/features/auth/server/auth";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  await requireRole(["CUSTOMER"]);

  return (
    <main className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <h1 className="text-3xl font-semibold text-slate-900">Customer Dashboard</h1>
      <p className="mt-4 text-slate-600">This is the placeholder customer dashboard for the FixFlow foundation.</p>
      <form action={logoutAction} className="mt-6">
        <button type="submit" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          Logout
        </button>
      </form>
    </main>
  );
}

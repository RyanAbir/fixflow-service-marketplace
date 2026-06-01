import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <h1 className="text-4xl font-semibold text-slate-900">FixFlow</h1>
      <p className="mt-4 text-slate-600">Foundation for a smart appliance repair service marketplace.</p>
      <div className="mt-8 space-y-3">
        <Link className="block rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base text-slate-900 hover:bg-slate-100" href="/customer/dashboard">
          Customer dashboard
        </Link>
        <Link className="block rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base text-slate-900 hover:bg-slate-100" href="/provider/dashboard">
          Provider dashboard
        </Link>
        <Link className="block rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base text-slate-900 hover:bg-slate-100" href="/admin/dashboard">
          Admin dashboard
        </Link>
      </div>
    </main>
  );
}

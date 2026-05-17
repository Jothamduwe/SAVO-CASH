"use client";

import { formatUGX } from "@/lib/format";
import { clearSession, getSessionUser } from "@/lib/session";
import { Bell, HandCoins, House, LogOut, UserCircle2, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const schedules = [
  { id: "s1", date: "May 21, 2026", amount: 210000, status: "Upcoming" },
  { id: "s2", date: "May 14, 2026", amount: 180000, status: "Paid" },
  { id: "s3", date: "May 7, 2026", amount: 215000, status: "Overdue" },
];

export default function RepaymentsPage() {
  const role = getSessionUser()?.role || "BORROWER";
  const router = useRouter();
  if (role !== "BORROWER") {
    return <div className="glass rounded-2xl p-4"><h2 className="text-2xl font-semibold">Repayments</h2><p className="mt-2 text-slate-300">Track schedules, late fees, payment methods (MTN MoMo, Airtel Money, Bank, Cash), and receipt history.</p></div>;
  }

  return (
    <div className="relative min-h-screen bg-[linear-gradient(180deg,#04231d_0%,#031813_100%)] pb-24">
      <div className="mx-auto w-full max-w-4xl space-y-4 px-3 py-4">
        <section className="glass rounded-3xl p-4">
          <h1 className="text-2xl font-semibold">Repayments</h1>
          <p className="mt-1 text-sm text-slate-300">Pay quickly with MTN MoMo or Airtel Money and download receipts instantly.</p>
          <button className="mt-3 w-full rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-slate-950">Pay Now</button>
        </section>
        <section className="glass rounded-3xl p-4">
          <h2 className="text-lg font-semibold">Payment Schedule</h2>
          <div className="mt-3 space-y-2">
            {schedules.map((s) => (
              <div key={s.id} className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
                <p className="font-medium">{s.date}</p>
                <p className="text-slate-300">{formatUGX(s.amount)} • {s.status}</p>
              </div>
            ))}
          </div>
        </section>
        <button
          onClick={() => { clearSession(); router.push("/login"); }}
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
        >
          <LogOut size={14} />
          Log out
        </button>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-4xl border-t border-white/10 bg-[#04201b]/90 px-3 py-2 backdrop-blur md:hidden">
        <div className="grid grid-cols-5 gap-1 text-[11px]">
          <Link href="/dashboard" className="rounded-xl px-2 py-2 text-center text-slate-200"><House className="mx-auto mb-1" size={14} />Home</Link>
          <Link href="/loans" className="rounded-xl px-2 py-2 text-center text-slate-200"><Wallet className="mx-auto mb-1" size={14} />Loans</Link>
          <Link href="/repayments" className="rounded-xl bg-emerald-500/20 px-2 py-2 text-center text-emerald-100"><HandCoins className="mx-auto mb-1" size={14} />Payments</Link>
          <Link href="/notifications" className="rounded-xl px-2 py-2 text-center text-slate-200"><Bell className="mx-auto mb-1" size={14} />Alerts</Link>
          <Link href="/settings" className="rounded-xl px-2 py-2 text-center text-slate-200"><UserCircle2 className="mx-auto mb-1" size={14} />Profile</Link>
        </div>
      </nav>
    </div>
  );
}

"use client";

import { clearSession, getSessionUser } from "@/lib/session";
import { Bell, HandCoins, House, IdCard, LogOut, ShieldCheck, UserCircle2, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const user = getSessionUser();
  const role = user?.role || "BORROWER";
  const router = useRouter();

  if (role !== "BORROWER") {
    return <div className="glass rounded-2xl p-4"><h2 className="text-2xl font-semibold">Settings</h2><p className="mt-2 text-slate-300">Configure interest rates, penalty rules, notification channels, and system security options.</p></div>;
  }

  return (
    <div className="relative min-h-screen bg-[linear-gradient(180deg,#04231d_0%,#031813_100%)] pb-24">
      <div className="mx-auto w-full max-w-4xl space-y-4 px-3 py-4">
        <section className="glass rounded-3xl p-4">
          <h1 className="text-2xl font-semibold">Profile</h1>
          <p className="mt-1 text-sm text-slate-300">Manage your borrower profile and verification details.</p>
        </section>
        <section className="glass rounded-3xl p-4">
          <div className="space-y-2 text-sm">
            <div className="rounded-xl border border-white/10 p-3">Name: <span className="font-medium">{user?.fullName || "Borrower"}</span></div>
            <div className="rounded-xl border border-white/10 p-3">Email: <span className="font-medium">{user?.email || "Not set"}</span></div>
            <div className="rounded-xl border border-white/10 p-3">Phone: <span className="font-medium">{user?.phone || "+256"}</span></div>
            <div className="rounded-xl border border-white/10 p-3">Address: <span className="font-medium">Kampala, Uganda</span></div>
            <div className="rounded-xl border border-emerald-300/40 bg-emerald-500/10 p-3"><span className="inline-flex items-center gap-2"><ShieldCheck size={15} /> Verified Borrower</span></div>
            <div className="rounded-xl border border-white/10 p-3"><span className="inline-flex items-center gap-2"><IdCard size={15} /> National ID Verified</span></div>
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
          <Link href="/repayments" className="rounded-xl px-2 py-2 text-center text-slate-200"><HandCoins className="mx-auto mb-1" size={14} />Payments</Link>
          <Link href="/notifications" className="rounded-xl px-2 py-2 text-center text-slate-200"><Bell className="mx-auto mb-1" size={14} />Alerts</Link>
          <Link href="/settings" className="rounded-xl bg-emerald-500/20 px-2 py-2 text-center text-emerald-100"><UserCircle2 className="mx-auto mb-1" size={14} />Profile</Link>
        </div>
      </nav>
    </div>
  );
}

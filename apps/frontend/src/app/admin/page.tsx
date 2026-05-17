"use client";

import { authedFetch } from "@/lib/api";
import { formatUGX } from "@/lib/format";
import { AlertTriangle, CheckCircle2, Lock, Percent, ShieldCheck, UserX } from "lucide-react";
import { useEffect, useState } from "react";

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    authedFetch("/analytics/summary").then(setStats).catch(() => setStats({}));
  }, []);

  return (
    <div className="space-y-4">
      <section className="glass rounded-3xl p-4 sm:p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-200">Admin Panel</p>
        <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Financial Command Center</h2>
        <p className="mt-1 text-sm text-slate-300">Govern lending quality, collections, fraud controls, and account operations.</p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <button className="rounded-2xl border border-cyan-300/30 bg-cyan-500/10 p-4 text-left hover:bg-cyan-500/20">
          <CheckCircle2 size={18} className="text-cyan-300" />
          <p className="mt-2 font-medium">Approve / Reject Loans</p>
        </button>
        <button className="rounded-2xl border border-rose-300/30 bg-rose-500/10 p-4 text-left hover:bg-rose-500/20">
          <UserX size={18} className="text-rose-300" />
          <p className="mt-2 font-medium">Freeze Risky Accounts</p>
        </button>
        <button className="rounded-2xl border border-indigo-300/30 bg-indigo-500/10 p-4 text-left hover:bg-indigo-500/20">
          <Percent size={18} className="text-indigo-300" />
          <p className="mt-2 font-medium">Modify Interest Profiles</p>
        </button>
        <button className="rounded-2xl border border-amber-300/30 bg-amber-500/10 p-4 text-left hover:bg-amber-500/20">
          <AlertTriangle size={18} className="text-amber-300" />
          <p className="mt-2 font-medium">Review Fraud Alerts</p>
        </button>
        <button className="rounded-2xl border border-emerald-300/30 bg-emerald-500/10 p-4 text-left hover:bg-emerald-500/20">
          <ShieldCheck size={18} className="text-emerald-300" />
          <p className="mt-2 font-medium">Compliance Checks</p>
        </button>
        <button className="rounded-2xl border border-slate-300/30 bg-slate-500/10 p-4 text-left hover:bg-slate-500/20">
          <Lock size={18} className="text-slate-300" />
          <p className="mt-2 font-medium">Security Policies</p>
        </button>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-slate-300">Total Collections</p>
          <p className="mt-1 text-2xl font-semibold text-cyan-300">{formatUGX(stats?.totalRepaid || 0)}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-slate-300">Overdue Loans</p>
          <p className="mt-1 text-2xl font-semibold text-amber-300">{stats?.overdueLoans ?? 0}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-slate-300">Fraud Alerts</p>
          <p className="mt-1 text-2xl font-semibold text-rose-300">{stats?.fraudAlerts ?? 0}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-slate-300">Active Borrowers</p>
          <p className="mt-1 text-2xl font-semibold text-indigo-300">{stats?.activeBorrowers ?? 0}</p>
        </div>
      </section>
    </div>
  );
}

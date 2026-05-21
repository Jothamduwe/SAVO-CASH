"use client";

import { authedFetch, api } from "@/lib/api";
import { getToken } from "@/lib/session";
import { useEffect, useState } from "react";

export default function ReportsPage() {
  const [summary, setSummary] = useState<any>(null);
  const [range, setRange] = useState("monthly");

  useEffect(() => {
    authedFetch("/reports/summary").then(setSummary).catch(() => setSummary(null));
  }, [range]);

  const download = async (kind: "csv" | "pdf" | "excel") => {
    const token = getToken();
    const endpoint = kind === "excel" ? "excel" : kind;
    const res = await fetch(`${api}/reports/${endpoint}`, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = kind === "pdf" ? "savo-cash-report.pdf" : kind === "excel" ? "savo-cash-report.xls" : "savo-cash-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <h2 className="text-2xl font-semibold">Reports & Analytics</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select className="rounded-lg bg-white/10 p-2" value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
          <button className="rounded-lg bg-emerald-600 px-4 py-2 text-sm" onClick={() => download("csv")}>CSV</button>
          <button className="rounded-lg bg-emerald-700 px-4 py-2 text-sm" onClick={() => download("excel")}>Excel</button>
          <button className="rounded-lg bg-emerald-800 px-4 py-2 text-sm" onClick={() => download("pdf")}>PDF</button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass rounded-2xl p-4">Revenue: UGX {Number(summary?.monthlyRevenue || 0).toLocaleString()}</div>
        <div className="glass rounded-2xl p-4">Outstanding: UGX {Number(summary?.outstanding || 0).toLocaleString()}</div>
        <div className="glass rounded-2xl p-4">Recovery: {summary?.recoveryRate || 0}%</div>
        <div className="glass rounded-2xl p-4">Overdue Accounts: {summary?.overdue || 0}</div>
      </div>

      <div className="glass rounded-2xl p-4 text-sm text-slate-300">
        <p>Defaulted Loans: {summary?.defaults || 0}</p>
        <p>Total Lent: UGX {Number(summary?.totalLent || 0).toLocaleString()}</p>
        <p>Total Repaid: UGX {Number(summary?.totalRepaid || 0).toLocaleString()}</p>
      </div>
    </div>
  );
}


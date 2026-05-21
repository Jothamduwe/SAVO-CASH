"use client";

import { useEffect, useMemo, useState } from "react";
import { authedFetch } from "@/lib/api";

export default function BorrowersPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<any | null>(null);
  const [status, setStatus] = useState("ALL");

  const load = async () => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (status !== "ALL") params.set("status", status);
    params.set("page", String(page));
    params.set("limit", String(limit));
    const data = await authedFetch(`/borrowers${params.toString() ? `?${params.toString()}` : ""}`);
    setRows(data.data || []);
    setTotal(data.total || 0);
  };

  useEffect(() => { load().catch(() => setRows([])); }, [page]);

  const filtered = useMemo(() => rows, [rows]);

  const openProfile = async (id: string) => {
    const data = await authedFetch(`/borrowers/${id}`);
    setSelected(data);
  };

  const freeze = async (id: string, freeze: boolean) => {
    await authedFetch(`/borrowers/${id}/freeze`, { method: "PATCH", body: JSON.stringify({ freeze, reason: freeze ? "Risk review" : "Manual restore" }) });
    await load();
    if (selected?.id === id) setSelected({ ...selected, isFrozen: freeze });
  };

  const verifyDocument = async (docId: string, verified: boolean) => {
    await authedFetch(`/borrowers/documents/${docId}/verify`, { method: "PATCH", body: JSON.stringify({ verified }) });
    if (selected?.id) {
      const refreshed = await authedFetch(`/borrowers/${selected.id}`);
      setSelected(refreshed);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <h2 className="text-2xl font-semibold">Borrowers</h2>
        <div className="mt-3 grid gap-2 md:grid-cols-[1fr_auto_auto]">
          <input className="rounded-lg bg-white/10 p-2" placeholder="Search name, email, phone, ID" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select className="rounded-lg bg-white/10 p-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="ALL">All</option>
            <option value="ACTIVE">Active</option>
            <option value="FROZEN">Frozen</option>
          </select>
          <button className="rounded-lg bg-emerald-600 px-4" onClick={() => load()}>Filter</button>
        </div>
      </div>

      <div className="glass rounded-2xl overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b border-white/10 text-left text-slate-300">
            <tr>
              <th className="p-3">Borrower</th>
              <th className="p-3">Trust</th>
              <th className="p-3">Active Loans</th>
              <th className="p-3">Overdue</th>
              <th className="p-3">Risk</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="border-b border-white/5">
                <td className="p-3">{b.fullName}<div className="text-xs text-slate-400">{b.phone || b.email}</div></td>
                <td className="p-3">{b.trustScore}</td>
                <td className="p-3">{b.activeLoans}</td>
                <td className="p-3">{b.overdueLoans}</td>
                <td className="p-3">{b.riskIndicator}</td>
                <td className="p-3 space-x-2">
                  <button className="rounded bg-white/10 px-2 py-1" onClick={() => openProfile(b.id)}>Open</button>
                  {b.isFrozen ? (
                    <button className="rounded bg-emerald-700/60 px-2 py-1" onClick={() => freeze(b.id, false)}>Unfreeze</button>
                  ) : (
                    <button className="rounded bg-rose-700/60 px-2 py-1" onClick={() => freeze(b.id, true)}>Freeze</button>
                  )}
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td className="p-4 text-slate-300" colSpan={6}>No borrowers found.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-end gap-2 text-sm">
        <button className="rounded bg-white/10 px-3 py-1 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
        <span>Page {page} / {Math.max(1, Math.ceil(total / limit))}</span>
        <button className="rounded bg-white/10 px-3 py-1 disabled:opacity-40" disabled={page >= Math.ceil(total / limit)} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>

      {selected && (
        <div className="glass rounded-2xl p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-semibold">{selected.fullName}</h3>
              <p className="text-sm text-slate-300">{selected.phone || selected.email} • {selected.nationalId || "No National ID"}</p>
            </div>
            <button className="rounded bg-white/10 px-3 py-1" onClick={() => setSelected(null)}>Close</button>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-4 text-sm">
            <div className="rounded-lg border border-white/10 p-3">Trust: {selected.metrics?.paymentConsistency}</div>
            <div className="rounded-lg border border-white/10 p-3">Borrowed: UGX {Number(selected.metrics?.totalBorrowed || 0).toLocaleString()}</div>
            <div className="rounded-lg border border-white/10 p-3">Repaid: UGX {Number(selected.metrics?.totalRepaid || 0).toLocaleString()}</div>
            <div className="rounded-lg border border-white/10 p-3">Risk: {selected.metrics?.riskIndicator}</div>
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <div className="rounded-lg border border-white/10 p-3">
              <p className="font-medium">Loan History</p>
              <div className="mt-2 space-y-2 text-sm">{selected.loans?.map((l: any) => <div key={l.id}>{l.productType} - {l.status} - UGX {Number(l.principal).toLocaleString()}</div>) || <p>No loans.</p>}</div>
            </div>
            <div className="rounded-lg border border-white/10 p-3">
              <p className="font-medium">Repayment History</p>
              <div className="mt-2 space-y-2 text-sm">{selected.repayments?.map((r: any) => <div key={r.id}>{new Date(r.paymentDate).toLocaleDateString()} - UGX {Number(r.amount).toLocaleString()}</div>) || <p>No repayments.</p>}</div>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-white/10 p-3">
            <p className="font-medium">Uploaded Documents</p>
            <div className="mt-2 space-y-2 text-sm">
              {selected.borrowerDocs?.map((d: any) => (
                <div key={d.id} className="flex items-center justify-between rounded border border-white/10 p-2">
                  <a href={d.fileUrl} target="_blank" className="underline">{d.name}</a>
                  <div className="space-x-2">
                    <span>{d.verified ? "Verified" : "Pending"}</span>
                    {!d.verified ? <button className="rounded bg-emerald-700/60 px-2 py-1" onClick={() => verifyDocument(d.id, true)}>Verify</button> : <button className="rounded bg-amber-700/60 px-2 py-1" onClick={() => verifyDocument(d.id, false)}>Unverify</button>}
                  </div>
                </div>
              )) || <p>No documents uploaded.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



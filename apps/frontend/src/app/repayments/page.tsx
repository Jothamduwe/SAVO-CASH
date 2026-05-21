"use client";
import { authedFetch } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";

export default function RepaymentsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loanId, setLoanId] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const load = async () => {
    const params = new URLSearchParams();
    if (loanId) params.set("loanId", loanId);
    params.set("page", String(page));
    params.set("limit", String(limit));
    const data = await authedFetch(`/repayments${params.toString() ? `?${params.toString()}` : ""}`);
    setItems(data.data || []);
    setTotal(data.total || 0);
  };

  useEffect(() => { load().catch(() => setItems([])); }, [page]);

  const filtered = useMemo(() => items.filter((r) => {
    if (!search) return true;
    const t = `${r.reference || ""} ${r.paymentMethod} ${r.loanId}`.toLowerCase();
    return t.includes(search.toLowerCase());
  }), [items, search]);

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4"><h2 className="text-2xl font-semibold">Repayments</h2><div className="mt-3 grid gap-2 md:grid-cols-[1fr_1fr_auto]"><input className="rounded-lg bg-white/10 p-2" placeholder="Filter by loanId" value={loanId} onChange={(e) => setLoanId(e.target.value)} /><input className="rounded-lg bg-white/10 p-2" placeholder="Search reference/method" value={search} onChange={(e) => setSearch(e.target.value)} /><button className="rounded-lg bg-emerald-600 px-4" onClick={() => { setPage(1); load(); }}>Apply</button></div></div>
      <div className="glass rounded-2xl overflow-x-auto"><table className="min-w-full text-sm"><thead className="border-b border-white/10 text-left text-slate-300"><tr><th className="p-3">Date</th><th className="p-3">Borrower</th><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Reference</th><th className="p-3">Loan</th></tr></thead><tbody>{filtered.map((r) => (<tr key={r.id} className="border-b border-white/5"><td className="p-3">{new Date(r.paymentDate).toLocaleString()}</td><td className="p-3">{r.borrower?.fullName}</td><td className="p-3">UGX {Number(r.amount).toLocaleString()}</td><td className="p-3">{r.paymentMethod}</td><td className="p-3">{r.reference || "-"}</td><td className="p-3">{r.loanId}</td></tr>))}{!filtered.length && <tr><td className="p-4 text-slate-300" colSpan={6}>No repayments found.</td></tr>}</tbody></table></div>
      <div className="flex items-center justify-end gap-2 text-sm"><button className="rounded bg-white/10 px-3 py-1 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button><span>Page {page} / {Math.max(1, Math.ceil(total / limit))}</span><button className="rounded bg-white/10 px-3 py-1 disabled:opacity-40" disabled={page >= Math.ceil(total / limit)} onClick={() => setPage((p) => p + 1)}>Next</button></div>
    </div>
  );
}

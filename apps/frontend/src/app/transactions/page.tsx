"use client";
import { authedFetch } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";

export default function TransactionsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [direction, setDirection] = useState("ALL");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const load = async () => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (direction !== "ALL") params.set("direction", direction);
    params.set("page", String(page));
    params.set("limit", String(limit));
    const data = await authedFetch(`/transactions${params.toString() ? `?${params.toString()}` : ""}`);
    setItems(data.data || []);
    setTotal(data.total || 0);
  };

  useEffect(() => { load().catch(() => setItems([])); }, [page]);

  const rows = useMemo(() => items, [items]);

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <h2 className="text-2xl font-semibold">Transactions</h2>
        <div className="mt-3 grid gap-2 md:grid-cols-[1fr_auto_auto]">
          <input className="rounded-lg bg-white/10 p-2" placeholder="Search transaction ID, description, reference" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select className="rounded-lg bg-white/10 p-2" value={direction} onChange={(e) => setDirection(e.target.value)}>
            <option value="ALL">All</option><option value="DISBURSEMENT">Disbursement</option><option value="REPAYMENT">Repayment</option><option value="PENDING">Pending</option><option value="FAILED">Failed</option><option value="REVERSED">Reversed</option>
          </select>
          <button className="rounded-lg bg-emerald-600 px-4" onClick={() => { setPage(1); load(); }}>Filter</button>
        </div>
      </div>
      <div className="glass rounded-2xl overflow-x-auto"><table className="min-w-full text-sm"><thead className="border-b border-white/10 text-left text-slate-300"><tr><th className="p-3">Tx ID</th><th className="p-3">Borrower</th><th className="p-3">Amount</th><th className="p-3">Category</th><th className="p-3">Reference</th><th className="p-3">Status</th><th className="p-3">Time</th></tr></thead><tbody>{rows.map((t) => <tr key={t.id} className="border-b border-white/5"><td className="p-3">{t.id}</td><td className="p-3">{t.borrowerName}</td><td className="p-3">UGX {Number(t.amount).toLocaleString()}</td><td className="p-3">{t.direction}</td><td className="p-3">{t.reference || "-"}</td><td className="p-3">{t.status}</td><td className="p-3">{new Date(t.createdAt).toLocaleString()}</td></tr>)}{!rows.length && <tr><td className="p-4 text-slate-300" colSpan={7}>No transactions found.</td></tr>}</tbody></table></div>
      <div className="flex items-center justify-end gap-2 text-sm"><button className="rounded bg-white/10 px-3 py-1 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button><span>Page {page} / {Math.max(1, Math.ceil(total / limit))}</span><button className="rounded bg-white/10 px-3 py-1 disabled:opacity-40" disabled={page >= Math.ceil(total / limit)} onClick={() => setPage((p) => p + 1)}>Next</button></div>
    </div>
  );
}

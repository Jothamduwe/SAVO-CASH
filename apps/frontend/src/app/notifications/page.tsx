"use client";
import { authedFetch } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [title, setTitle] = useState("Repayment Reminder");
  const [message, setMessage] = useState("Please clear your installment before Friday 5PM.");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const load = () => authedFetch(`/notifications${filter !== "all" || page > 1 ? `?${new URLSearchParams({ ...(filter !== "all" ? { filter } : {}), page: String(page), limit: String(limit) }).toString()}` : ""}`).then((r) => { setItems(r.data || []); setTotal(r.total || 0); }).catch(() => setItems([]));
  useEffect(() => { load(); }, [filter, page]);

  const unread = useMemo(() => items.filter((n) => !n.isRead).length, [items]);

  const markRead = async (id: string) => { await authedFetch(`/notifications/${id}/read`, { method: "PATCH" }); load(); };
  const remove = async (id: string) => { await authedFetch(`/notifications/${id}`, { method: "DELETE" }); load(); };

  const broadcast = async () => {
    const uniqueUserIds = [...new Set(items.map((n) => n.userId))];
    await authedFetch("/notifications", { method: "POST", body: JSON.stringify({ userIds: uniqueUserIds, title, message, type: "REMINDER", channel: "SMS" }) });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4"><h2 className="text-2xl font-semibold">Notification Center</h2><p className="text-sm text-slate-300">Unread: {unread}</p><div className="mt-3 grid gap-2 md:grid-cols-[auto_1fr_2fr_auto]"><select className="rounded-lg bg-white/10 p-2" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}><option value="all">All</option><option value="unread">Unread</option><option value="read">Read</option></select><input className="rounded-lg bg-white/10 p-2" value={title} onChange={(e) => setTitle(e.target.value)} /><input className="rounded-lg bg-white/10 p-2" value={message} onChange={(e) => setMessage(e.target.value)} /><button className="rounded-lg bg-emerald-600 px-4" onClick={broadcast}>Send</button></div></div>
      <div className="glass rounded-2xl p-4 space-y-2">{items.map((n) => (<div key={n.id} className="rounded-lg border border-white/10 p-3 text-sm"><p className="font-medium">{n.title}</p><p className="text-slate-300">{n.message}</p><p className="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()} • {n.channel} • {n.status}</p><div className="mt-2 flex gap-2">{!n.isRead && <button className="rounded bg-emerald-700/60 px-2 py-1" onClick={() => markRead(n.id)}>Mark read</button>}<button className="rounded bg-rose-700/60 px-2 py-1" onClick={() => remove(n.id)}>Delete</button></div></div>))}{!items.length && <p className="text-slate-300">No notifications.</p>}</div>
      <div className="flex items-center justify-end gap-2 text-sm"><button className="rounded bg-white/10 px-3 py-1 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button><span>Page {page} / {Math.max(1, Math.ceil(total / limit))}</span><button className="rounded bg-white/10 px-3 py-1 disabled:opacity-40" disabled={page >= Math.ceil(total / limit)} onClick={() => setPage((p) => p + 1)}>Next</button></div>
    </div>
  );
}

"use client";
import { authedFetch } from "@/lib/api";
import { clearSession, getSessionUser } from "@/lib/session";
import { Bell, HandCoins, House, LogOut, UserCircle2, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [title, setTitle] = useState("Repayment Reminder");
  const [message, setMessage] = useState("Please clear your installment before Friday 5PM.");

  const role = getSessionUser()?.role || "BORROWER";
  const router = useRouter();

  const load = () => authedFetch("/notifications").then(setItems).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    await authedFetch(`/notifications/${id}/read`, { method: "PATCH" });
    load();
  };

  const broadcast = async () => {
    await authedFetch("/notifications", {
      method: "POST",
      body: JSON.stringify({ userIds: items.map((n) => n.userId), title, message, type: "REMINDER", channel: "SMS" }),
    });
    load();
  };

  if (role !== "BORROWER") {
    return <div className="space-y-4"><div className="glass rounded-2xl p-4"><h2 className="text-2xl font-semibold mb-2">Notification Center</h2><div className="grid gap-2 md:grid-cols-[1fr_2fr_auto]"><input className="rounded-lg bg-white/10 p-2" value={title} onChange={(e) => setTitle(e.target.value)} /><input className="rounded-lg bg-white/10 p-2" value={message} onChange={(e) => setMessage(e.target.value)} /><button className="rounded-lg bg-emerald-600 px-4" onClick={broadcast}>Broadcast</button></div></div><div className="glass rounded-2xl p-4">{items.map((n) => <div key={n.id} className="mb-2 rounded-lg border border-white/10 p-3 text-sm flex items-center justify-between"><span>{n.title} - {n.isRead ? "Read" : "Unread"} - {n.channel}</span>{!n.isRead && <button className="rounded bg-emerald-700/60 px-2 py-1" onClick={() => markRead(n.id)}>Mark read</button>}</div>)}{!items.length && <p>No notifications.</p>}</div></div>;
  }

  return (
    <div className="relative min-h-screen bg-[linear-gradient(180deg,#04231d_0%,#031813_100%)] pb-24">
      <div className="mx-auto w-full max-w-4xl space-y-4 px-3 py-4">
        <section className="glass rounded-3xl p-4">
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="mt-1 text-sm text-slate-300">Payment reminders, approvals, and account updates in one place.</p>
        </section>
        <section className="glass rounded-3xl p-4">
          <div className="space-y-2">
            {items.map((n) => (
              <div key={n.id} className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
                <p className="font-medium">{n.title}</p>
                <p className="text-slate-300">{n.message || "New activity update"} • {n.isRead ? "Read" : "Unread"}</p>
                {!n.isRead && <button className="mt-2 rounded-lg bg-emerald-600/70 px-3 py-1 text-xs" onClick={() => markRead(n.id)}>Mark as read</button>}
              </div>
            ))}
            {!items.length && <p className="text-sm text-slate-300">No notifications yet.</p>}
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
          <Link href="/notifications" className="rounded-xl bg-emerald-500/20 px-2 py-2 text-center text-emerald-100"><Bell className="mx-auto mb-1" size={14} />Alerts</Link>
          <Link href="/settings" className="rounded-xl px-2 py-2 text-center text-slate-200"><UserCircle2 className="mx-auto mb-1" size={14} />Profile</Link>
        </div>
      </nav>
    </div>
  );
}

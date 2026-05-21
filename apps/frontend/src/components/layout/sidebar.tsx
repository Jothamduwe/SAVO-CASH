"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Briefcase, ChartColumnIncreasing, House, LayoutDashboard, LogOut, Menu, ReceiptText, Settings, Shield, Users, UserCircle2, X } from "lucide-react";
import { clearSession, SessionUser } from "@/lib/session";

const links = [
  { key: "dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "loans", href: "/loans", icon: Briefcase },
  { key: "borrowers", href: "/borrowers", icon: Users },
  { key: "repayments", href: "/repayments", icon: ReceiptText },
  { key: "transactions", href: "/transactions", icon: ReceiptText },
  { key: "analytics", href: "/analytics", icon: ChartColumnIncreasing },
  { key: "notifications", href: "/notifications", icon: Bell },
  { key: "reports", href: "/reports", icon: ChartColumnIncreasing },
  { key: "settings", href: "/settings", icon: Settings },
  { key: "admin", href: "/admin", icon: Shield },
];

export function Sidebar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className="glass hidden h-full rounded-2xl p-4 md:flex md:min-h-0 md:flex-col">
      <p className="text-xl font-semibold text-emerald-300">SAVO CASH</p>
      <p className="text-xs uppercase tracking-widest text-emerald-100/80">Investor-Ready Lending OS</p>
      <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
        <p className="font-medium">{user?.fullName || "Session"}</p>
        <p className="text-xs text-slate-300">{user?.role?.replace("_", " ") || "Secure Access"}</p>
      </div>
      <nav className="pane-scroll mt-4 grid flex-1 gap-2 overflow-y-auto pr-1">
        {links.map((l) => {
          const Icon = l.icon;
          const active = pathname.startsWith(l.href);
          return (
            <Link key={l.key} href={l.href} className={`flex items-center gap-2 rounded-lg px-3 py-2 capitalize ${active ? "bg-emerald-700/50" : "hover:bg-white/10"}`}>
              <Icon size={16} />
              {l.key}
            </Link>
          );
        })}
      </nav>
      <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 p-2 text-sm hover:bg-white/10" onClick={() => { clearSession(); router.push("/login"); }}><LogOut size={16} /> Sign out</button>
    </aside>
  );
}

export function MobileStaffDrawer({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const mobileLinks = links.filter((l) => ["dashboard", "loans", "borrowers", "repayments", "notifications", "admin", "settings"].includes(l.key));

  return (
    <div className="mb-3 md:hidden">
      <button
        onClick={() => setOpen(true)}
        className="glass inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm"
      >
        <Menu size={16} />
        Dashboard Menu
      </button>

      {open ? <div className="fixed inset-0 z-40 bg-black/45" onClick={() => setOpen(false)} /> : null}

      <aside className={`fixed bottom-0 left-0 top-0 z-50 w-[82%] max-w-[320px] transform border-r border-white/10 bg-[#0a1430] p-4 transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold text-cyan-200">SAVO CASH</p>
          <button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-white/10"><X size={16} /></button>
        </div>
        <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="font-medium">{user?.fullName || "Session"}</p>
          <p className="text-xs text-slate-300">{user?.role?.replace("_", " ") || "Secure Access"}</p>
        </div>
        <nav className="pane-scroll mt-4 grid gap-2 overflow-y-auto">
          {mobileLinks.map((l) => {
            const Icon = l.icon;
            const active = pathname.startsWith(l.href);
            return (
              <Link
                key={l.key}
                href={l.href}
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 capitalize ${
                  active ? "bg-cyan-500/30 text-cyan-100" : "bg-white/5 text-slate-200"
                }`}
              >
                <Icon size={15} />
                {l.key}
              </Link>
            );
          })}
        </nav>
        <button
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 p-2 text-sm hover:bg-white/10"
          onClick={() => { clearSession(); router.push("/login"); }}
        >
          <LogOut size={16} />
          Sign out
        </button>
      </aside>
    </div>
  );
}

export function MobileBottomNav({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const guestLinks = [
    { href: "/", label: "Home", icon: House },
    { href: "/welcome", label: "Welcome", icon: LayoutDashboard },
    { href: "/login", label: "Login", icon: UserCircle2 },
    { href: "/register", label: "Register", icon: Users },
    { href: "/contact", label: "Contact", icon: Bell },
  ];
  const borrowerLinks = [
    { href: "/dashboard", label: "Home", icon: House },
    { href: "/loans", label: "Loans", icon: Briefcase },
    { href: "/repayments", label: "Pay", icon: ReceiptText },
    { href: "/notifications", label: "Alerts", icon: Bell },
    { href: "/settings", label: "Profile", icon: UserCircle2 },
  ];
  const staffLinks = [
    { href: "/dashboard", label: "Home", icon: House },
    { href: "/loans", label: "Loans", icon: Briefcase },
    { href: "/borrowers", label: "Borrowers", icon: Users },
    { href: "/reports", label: "Reports", icon: ChartColumnIncreasing },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  const links = !user ? guestLinks : user.role === "BORROWER" ? borrowerLinks : staffLinks;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#04201b]/90 px-3 py-2 backdrop-blur md:hidden">
      <div className="grid grid-cols-5 gap-1 text-[11px]">
        {links.map((l) => {
          const Icon = l.icon;
          const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
          return (
            <Link key={l.href} href={l.href} className={`rounded-xl px-2 py-2 text-center ${active ? "bg-emerald-500/20 text-emerald-100" : "text-slate-200"}`}>
              <Icon className="mx-auto mb-1" size={14} />
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

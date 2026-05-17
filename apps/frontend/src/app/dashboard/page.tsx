"use client";

import { AnalyticsCharts } from "@/components/charts/analytics-charts";
import { StatCard } from "@/components/shared/stat-card";
import { authedFetch } from "@/lib/api";
import { formatUGX } from "@/lib/format";
import { clearSession, getSessionUser } from "@/lib/session";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Download,
  HandCoins,
  House,
  IdCard,
  Landmark,
  LifeBuoy,
  LogOut,
  NotebookText,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCircle2,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useEffect, useMemo, useState } from "react";

type TimelineStatus = "paid" | "upcoming" | "overdue";

const miniTrend = [
  { m: "Jan", p: 120000 },
  { m: "Feb", p: 180000 },
  { m: "Mar", p: 160000 },
  { m: "Apr", p: 220000 },
  { m: "May", p: 210000 },
  { m: "Jun", p: 250000 },
];

const ringSize = 124;
const ringStroke = 10;
const ringRadius = (ringSize - ringStroke) / 2;
const ringCircumference = 2 * Math.PI * ringRadius;

function AnimatedNumber({ value, duration = 900 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let frame = 0;
    const frames = Math.max(16, Math.floor(duration / 16));
    const tick = () => {
      frame += 1;
      const progress = Math.min(frame / frames, 1);
      setDisplay(Math.round(value * progress));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [value, duration]);
  return <>{display.toLocaleString()}</>;
}

function BorrowerDashboard({ stats }: { stats: any }) {
  const user = getSessionUser();
  const router = useRouter();
  const trustScore = Number(user?.trustScore || 72);
  const totalLent = Number(stats?.totalMoneyLent || 2500000);
  const totalRepaid = Number(stats?.totalRepaid || 1450000);
  const activeLoans = Number(stats?.activeLoans || 1);
  const remaining = Math.max(totalLent - totalRepaid, 0);
  const repaidPct = totalLent > 0 ? Math.min(Math.round((totalRepaid / totalLent) * 100), 100) : 0;
  const eligibleAmount = trustScore >= 85 ? 5000000 : trustScore >= 70 ? 3000000 : 1500000;
  const trustTier = trustScore >= 90 ? "Platinum" : trustScore >= 80 ? "Gold" : trustScore >= 65 ? "Silver" : "Bronze";
  const tone = repaidPct >= 70 ? "You are on track. Keep this rhythm to unlock higher limits." : "Increase on-time weekly payments to improve your eligibility.";
  const ringOffset = ringCircumference * (1 - repaidPct / 100);
  const firstName = (user?.fullName || "Borrower").split(" ")[0];

  const quickActions = [
    { label: "Apply Loan", icon: Wallet, href: "/loans" },
    { label: "Repay Loan", icon: HandCoins, href: "/repayments" },
    { label: "Loan History", icon: NotebookText, href: "/loans" },
    { label: "Upload Documents", icon: Upload, href: "/settings" },
    { label: "Payment Schedule", icon: CalendarDays, href: "/repayments" },
    { label: "Contact Support", icon: LifeBuoy, href: "/notifications" },
  ];

  const timeline: Array<{ title: string; time: string; amount: number; status: TimelineStatus }> = [
    { title: "Mobile Money Repayment", time: "Today, 08:10", amount: 180000, status: "paid" },
    { title: "Installment Due", time: "May 21, 09:00", amount: 210000, status: "upcoming" },
    { title: "Penalty Added", time: "May 13, 19:40", amount: 35000, status: "overdue" },
    { title: "Receipt Generated", time: "May 11, 10:25", amount: 150000, status: "paid" },
  ];

  const badgeTone =
    trustTier === "Platinum"
      ? "from-cyan-300/30 to-sky-300/20 border-cyan-200/30"
      : trustTier === "Gold"
        ? "from-amber-300/30 to-yellow-300/20 border-amber-200/30"
        : trustTier === "Silver"
          ? "from-slate-300/30 to-slate-200/20 border-slate-200/30"
          : "from-orange-300/30 to-amber-400/20 border-orange-200/30";

  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_10%_0%,rgba(16,185,129,0.32),transparent_45%),radial-gradient(circle_at_90%_15%,rgba(16,185,129,0.18),transparent_35%),linear-gradient(180deg,#05251f_0%,#041a16_100%)] pb-24">
      <div className="mx-auto w-full max-w-6xl space-y-4 px-3 py-4 sm:px-4 sm:py-5">
        <section className="glass rounded-3xl p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-emerald-200/20 bg-white/10 p-2">
                {user?.avatarUrl ? <img src={user.avatarUrl} alt="avatar" className="h-12 w-12 rounded-xl object-cover" /> : <UserCircle2 className="h-12 w-12 text-emerald-100" />}
              </div>
              <div>
                <p className="text-sm text-emerald-100">Good Evening, {firstName}</p>
                <h1 className="text-xl font-semibold sm:text-2xl">{user?.fullName || "SAVO Borrower"}</h1>
              </div>
            </div>
            <Sparkles className="mt-1 text-emerald-200" size={18} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-emerald-300/40 bg-emerald-500/20 px-3 py-1">Verified Borrower</span>
            <span className="rounded-full border border-cyan-300/40 bg-cyan-500/20 px-3 py-1">Trust Score {trustScore}</span>
            <button
              onClick={() => { clearSession(); router.push("/login"); }}
              className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/5 px-3 py-1 text-xs hover:bg-white/10"
            >
              <LogOut size={12} />
              Logout
            </button>
          </div>
        </section>

        <section className="glass rounded-3xl p-4 sm:p-6">
          {activeLoans > 0 ? (
            <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-100/80">Current Loan Balance</p>
                <p className="mt-1 text-3xl font-semibold text-emerald-100 sm:text-4xl">{formatUGX(remaining)}</p>
                <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Remaining Amount: <span className="font-medium">{formatUGX(remaining)}</span></div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Next Payment: <span className="font-medium">May 21, 2026</span></div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Loan Status: <span className="font-medium text-emerald-300">Active</span></div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">Trust Score: <span className="font-medium">{trustScore}</span></div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-emerald-500 transition-all duration-700" style={{ width: `${repaidPct}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-300">{repaidPct}% repaid</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  <Link href="/repayments" className="rounded-xl bg-emerald-500 px-4 py-3 text-center font-semibold text-slate-950 transition hover:bg-emerald-400">Repay Now</Link>
                  <Link href="/loans" className="rounded-xl border border-white/20 px-4 py-3 text-center transition hover:bg-white/10">View Loan</Link>
                  <Link href="/repayments" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-3 transition hover:bg-white/10"><Download size={16} /> Download Receipt</Link>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center rounded-3xl border border-emerald-200/20 bg-emerald-500/10 p-4">
                <svg width={ringSize} height={ringSize} className="-rotate-90">
                  <circle cx={ringSize / 2} cy={ringSize / 2} r={ringRadius} stroke="rgba(255,255,255,0.18)" strokeWidth={ringStroke} fill="none" />
                  <circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={ringRadius}
                    stroke="#34d399"
                    strokeWidth={ringStroke}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <p className="-mt-[78px] text-2xl font-semibold">{repaidPct}%</p>
                <p className="mt-14 text-sm text-slate-300">Repayment Progress</p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-emerald-300/35 bg-emerald-500/10 p-5 text-center">
              <p className="text-lg font-semibold">You currently have no active loans.</p>
              <p className="mt-1 text-sm text-slate-300">Complete your borrower profile and apply in minutes.</p>
              <Link href="/loans" className="mt-4 inline-block rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400">Apply Now</Link>
            </div>
          )}
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((a) => (
            <Link key={a.label} href={a.href} className="glass group rounded-2xl p-4 text-left transition hover:-translate-y-0.5 hover:bg-white/10">
              <a.icon className="text-emerald-300 transition group-hover:scale-105" size={20} />
              <p className="mt-2 font-medium">{a.label}</p>
            </Link>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="glass rounded-3xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Loan Progress</h2>
              <span className="text-xs text-emerald-200">Updated now</span>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <div className="mb-1 flex justify-between"><span>Percentage Repaid</span><span>{repaidPct}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${repaidPct}%` }} /></div>
              </div>
              <div className="rounded-xl border border-white/10 p-3">Amount Remaining: <span className="font-medium">{formatUGX(remaining)}</span></div>
              <div className="rounded-xl border border-white/10 p-3">Penalties: <span className="font-medium text-amber-300">{formatUGX(35000)}</span></div>
              <div className="rounded-xl border border-white/10 p-3">Milestone: <span className="font-medium">5 of 8 payments complete</span></div>
            </div>
          </div>

          <div className="glass rounded-3xl p-4 sm:p-5">
            <h2 className="text-lg font-semibold">Payment Timeline</h2>
            <div className="mt-4 space-y-3">
              {timeline.map((item, i) => {
                const toneClass = item.status === "paid" ? "text-emerald-300 border-emerald-300/40" : item.status === "upcoming" ? "text-amber-300 border-amber-300/40" : "text-rose-300 border-rose-300/40";
                const Icon = item.status === "paid" ? CheckCircle2 : item.status === "upcoming" ? Clock3 : CircleAlert;
                return (
                  <div key={i} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className={`rounded-full border p-1 ${toneClass}`}><Icon size={14} /></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-slate-300">{item.time}</p>
                    </div>
                    <p className="text-sm font-medium">{formatUGX(item.amount)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          <div className="glass rounded-3xl p-4 sm:p-5 lg:col-span-2">
            <h2 className="text-lg font-semibold">Eligibility & Borrowing Power</h2>
            <p className="mt-2 text-sm text-slate-300">Eligible Loan Amount</p>
            <p className="text-3xl font-semibold text-emerald-200">{formatUGX(eligibleAmount)}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 p-3 text-sm">Reliability: <span className="font-medium">{repaidPct >= 70 ? "Strong" : "Needs Work"}</span></div>
              <div className="rounded-xl border border-white/10 p-3 text-sm">Borrowing Power: <span className="font-medium">{trustTier}</span></div>
              <div className="rounded-xl border border-white/10 p-3 text-sm">Suggested Limit: <span className="font-medium">{formatUGX(eligibleAmount + 500000)}</span></div>
            </div>
            <p className="mt-3 rounded-xl border border-emerald-300/30 bg-emerald-500/10 p-3 text-sm">{tone}</p>
          </div>

          <div className={`glass rounded-3xl border bg-gradient-to-br p-4 sm:p-5 ${badgeTone}`}>
            <h2 className="text-lg font-semibold">Trust Profile</h2>
            <p className="mt-1 text-3xl font-semibold">{trustScore}</p>
            <p className="text-sm text-slate-200">{trustTier} Tier</p>
            <div className="mt-3 space-y-2 text-xs">
              <p className="rounded-lg border border-white/15 bg-white/10 p-2">Repayment consistency: {Math.max(55, repaidPct)}%</p>
              <p className="rounded-lg border border-white/15 bg-white/10 p-2">Risk level: {repaidPct >= 70 ? "Low" : "Medium"}</p>
              <p className="rounded-lg border border-white/15 bg-white/10 p-2">Payment reliability: {Math.min(99, trustScore + 8)}%</p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="glass rounded-3xl p-4 sm:p-5">
            <h2 className="text-lg font-semibold">Mini Analytics</h2>
            <p className="text-sm text-slate-300">Monthly repayment trend</p>
            <div className="mt-3 h-48">
              <ResponsiveContainer>
                <AreaChart data={miniTrend}>
                  <XAxis dataKey="m" stroke="#99f6e4" />
                  <YAxis stroke="#99f6e4" />
                  <Tooltip />
                  <Area type="monotone" dataKey="p" stroke="#34d399" fill="#34d39933" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-white/10 p-2">Monthly payments: <span className="font-medium"><AnimatedNumber value={4} /></span></div>
              <div className="rounded-lg border border-white/10 p-2">Loan usage: <span className="font-medium"><AnimatedNumber value={82} />%</span></div>
            </div>
          </div>

          <div className="glass rounded-3xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Notifications</h2>
              <span className="rounded-full bg-rose-500/20 px-2 py-1 text-xs text-rose-200">2 unread</span>
            </div>
            <div className="mt-3 space-y-2 text-sm">
              <div className="rounded-xl border border-amber-300/30 bg-amber-500/10 p-3">Payment reminder: installment due in 2 days.</div>
              <div className="rounded-xl border border-emerald-300/30 bg-emerald-500/10 p-3">Loan approval update: top-up pre-approved.</div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">Admin announcement: new flexible repayment window available.</div>
            </div>
          </div>
        </section>

        <section className="glass rounded-3xl p-4 sm:p-5">
          <h2 className="text-lg font-semibold">Profile & Verification</h2>
          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-white/10 p-3"><span className="inline-flex items-center gap-2"><IdCard size={15} /> National ID</span><p className="mt-1 text-emerald-200">Verified</p></div>
            <div className="rounded-xl border border-white/10 p-3"><span className="inline-flex items-center gap-2"><Bell size={15} /> Phone Number</span><p className="mt-1">{user?.phone || "+256700000001"}</p></div>
            <div className="rounded-xl border border-white/10 p-3"><span className="inline-flex items-center gap-2"><House size={15} /> Address</span><p className="mt-1">Kampala, Uganda</p></div>
            <div className="rounded-xl border border-white/10 p-3"><span className="inline-flex items-center gap-2"><Landmark size={15} /> Employment</span><p className="mt-1">EMPLOYED</p></div>
            <div className="rounded-xl border border-white/10 p-3"><span className="inline-flex items-center gap-2"><Wallet size={15} /> Income Level</span><p className="mt-1">UGX 1,000,000 - 3,000,000</p></div>
            <div className="rounded-xl border border-emerald-300/40 bg-emerald-500/10 p-3"><span className="inline-flex items-center gap-2"><ShieldCheck size={15} /> Verified Borrower</span><p className="mt-1 text-emerald-200">Account secured</p></div>
          </div>
        </section>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-6xl border-t border-white/10 bg-[#04201b]/90 px-3 py-2 backdrop-blur md:hidden">
        <div className="grid grid-cols-5 gap-1 text-[11px]">
          <Link href="/dashboard" className="rounded-xl bg-emerald-500/20 px-2 py-2 text-center text-emerald-100"><House className="mx-auto mb-1" size={14} />Home</Link>
          <Link href="/loans" className="rounded-xl px-2 py-2 text-center text-slate-200"><Wallet className="mx-auto mb-1" size={14} />Loans</Link>
          <Link href="/repayments" className="rounded-xl px-2 py-2 text-center text-slate-200"><HandCoins className="mx-auto mb-1" size={14} />Payments</Link>
          <Link href="/notifications" className="rounded-xl px-2 py-2 text-center text-slate-200"><Bell className="mx-auto mb-1" size={14} />Alerts</Link>
          <Link href="/settings" className="rounded-xl px-2 py-2 text-center text-slate-200"><UserCircle2 className="mx-auto mb-1" size={14} />Profile</Link>
        </div>
      </nav>
    </div>
  );
}

function TeamDashboard({ role, stats }: { role: string; stats: any }) {
  const cards = role === "ADMIN"
    ? [
        { label: "Total Money Lent", value: formatUGX(stats?.totalMoneyLent || 0) },
        { label: "Total Collections", value: formatUGX(stats?.totalRepaid || 0) },
        { label: "Monthly Profit", value: formatUGX(stats?.monthlyRevenue || 0) },
        { label: "Overdue Loans", value: stats?.overdueLoans ?? "--" },
        { label: "Active Borrowers", value: stats?.activeBorrowers ?? "--" },
        { label: "Fraud Alerts", value: stats?.fraudAlerts ?? "--" },
      ]
    : [
        { label: "Pending Applications", value: stats?.pendingLoans ?? "--" },
        { label: "Overdue Accounts", value: stats?.overdueLoans ?? "--" },
        { label: "Pending Verifications", value: stats?.pendingVerification ?? "--" },
        { label: "Repayment Performance", value: `${stats?.repaymentPerformance ?? 0}%` },
      ];

  return (
    <div className="space-y-4">
      <div className="glass rounded-3xl p-4 sm:p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-200">Executive Workspace</p>
        <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">{role.replace("_", " ")} Dashboard</h2>
        <p className="text-sm text-slate-300">Portfolio oversight, risk control, and collections intelligence in one place.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        <button className="rounded-2xl border border-cyan-300/30 bg-cyan-500/10 p-4 text-left hover:bg-cyan-500/20">Approve / Reject Loans</button>
        <button className="rounded-2xl border border-indigo-300/30 bg-indigo-500/10 p-4 text-left hover:bg-indigo-500/20">Tune Interest Packages</button>
        <button className="rounded-2xl border border-amber-300/30 bg-amber-500/10 p-4 text-left hover:bg-amber-500/20">Review Fraud & Overdue Alerts</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.label} label={card.label} value={card.value} />
        ))}
      </div>
      <AnalyticsCharts />
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="glass rounded-2xl p-4">
          <h3 className="text-lg font-semibold">Recent Transactions</h3>
          <div className="mt-2 space-y-2 text-sm text-slate-200">
            {(stats?.recentTransactions || []).slice(0, 5).map((tx: any) => (
              <div key={tx.id} className="rounded-lg border border-white/10 p-2">{tx.description} - {formatUGX(Number(tx.amount))}</div>
            ))}
            {!stats?.recentTransactions?.length && <p className="text-slate-300">No recent transactions.</p>}
          </div>
        </div>
        <div className="glass rounded-2xl p-4">
          <h3 className="text-lg font-semibold">Activity Timeline</h3>
          <div className="mt-2 space-y-2 text-sm text-slate-200">
            {(stats?.employeeActivityLogs || []).slice(0, 5).map((log: any) => (
              <div key={log.id} className="rounded-lg border border-white/10 p-2">{log.name}: {log.activity}</div>
            ))}
            {!stats?.employeeActivityLogs?.length && <p className="text-slate-300">No activity logs yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const role = useMemo(() => getSessionUser()?.role || "BORROWER", []);

  useEffect(() => {
    authedFetch("/analytics/summary").then(setStats).catch(() => setStats({}));
  }, []);

  if (role === "BORROWER") return <BorrowerDashboard stats={stats} />;
  return <TeamDashboard role={role} stats={stats} />;
}

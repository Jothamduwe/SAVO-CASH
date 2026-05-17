"use client";
import { authedFetch } from "@/lib/api";
import { formatUGX } from "@/lib/format";
import { clearSession, getSessionUser } from "@/lib/session";
import { Bell, HandCoins, House, LogOut, PlusCircle, UserCircle2, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const loanProducts = ["EMERGENCY", "SALARY_ADVANCE", "SCHOOL_FEES", "SMALL_BUSINESS"];

export default function LoansPage() {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const user = getSessionUser();
  const role = user?.role || "BORROWER";
  const router = useRouter();

  useEffect(() => {
    authedFetch("/loans").then((r) => setLoans(r.data ?? [])).catch(() => setLoans([]));
  }, []);

  const applyLoan = async (productType: string) => {
    setLoading(true);
    try {
      await authedFetch("/loans", {
        method: "POST",
        body: JSON.stringify({ principal: 500000, interestRate: 12, tenureMonths: 6, productType, mobileMoneyRef: `MTN-${Date.now()}` }),
      });
      const refreshed = await authedFetch("/loans");
      setLoans(refreshed.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  if (role !== "BORROWER") {
    return <div className="space-y-4"><div className="glass rounded-2xl p-4"><h2 className="text-2xl font-semibold">Loan Management</h2><p className="mt-1 text-slate-300 text-sm">Emergency, salary advance, school fees, and small business loans with MoMo references.</p></div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">{loanProducts.map((product) => <button key={product} disabled={loading} onClick={() => applyLoan(product)} className="glass rounded-xl p-3 text-left hover:bg-white/10 disabled:opacity-60">Apply {product.replace("_", " ")}</button>)}</div><div className="glass rounded-2xl p-4"><h3 className="text-lg font-semibold mb-3">Loan Applications</h3><div className="space-y-2">{loans.map((l) => <div key={l.id} className="rounded-lg border border-white/10 p-3 text-sm">{l.borrower?.fullName || "Borrower"} - {l.status} - {formatUGX(Number(l.principal))} ({l.productType})</div>)}{!loans.length && <p>No loans yet.</p>}</div></div></div>;
  }

  return (
    <div className="relative min-h-screen bg-[linear-gradient(180deg,#04231d_0%,#031813_100%)] pb-24">
      <div className="mx-auto w-full max-w-4xl space-y-4 px-3 py-4">
        <section className="glass rounded-3xl p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-emerald-100/80">Borrower Loans</p>
          <h1 className="mt-1 text-2xl font-semibold">Your Loan Wallet</h1>
          <p className="mt-1 text-sm text-slate-300">Apply, track approval, and review your active and past loans.</p>
        </section>
        <section className="grid gap-3 sm:grid-cols-2">
          {loanProducts.map((product) => (
            <button key={product} disabled={loading} onClick={() => applyLoan(product)} className="glass rounded-2xl p-4 text-left transition hover:bg-white/10 disabled:opacity-60">
              <PlusCircle className="text-emerald-300" size={18} />
              <p className="mt-2 font-medium">Apply {product.replace("_", " ")}</p>
              <p className="text-xs text-slate-300">Fast review, mobile money disbursement.</p>
            </button>
          ))}
        </section>
        <section className="glass rounded-3xl p-4">
          <h2 className="text-lg font-semibold">Loan History</h2>
          <div className="mt-3 space-y-2">
            {loans.filter((l) => !l.borrower?.id || l.borrower?.id === user?.id).map((l) => (
              <div key={l.id} className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
                <p className="font-medium">{l.productType?.replace("_", " ") || "Loan"}</p>
                <p className="text-slate-300">{formatUGX(Number(l.principal || 0))} • {l.status}</p>
              </div>
            ))}
            {!loans.length && <p className="text-sm text-slate-300">No loans yet. Try your first application above.</p>}
          </div>
          <button
            onClick={() => { clearSession(); router.push("/login"); }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
          >
            <LogOut size={14} />
            Log out
          </button>
        </section>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-4xl border-t border-white/10 bg-[#04201b]/90 px-3 py-2 backdrop-blur md:hidden">
        <div className="grid grid-cols-5 gap-1 text-[11px]">
          <Link href="/dashboard" className="rounded-xl px-2 py-2 text-center text-slate-200"><House className="mx-auto mb-1" size={14} />Home</Link>
          <Link href="/loans" className="rounded-xl bg-emerald-500/20 px-2 py-2 text-center text-emerald-100"><Wallet className="mx-auto mb-1" size={14} />Loans</Link>
          <Link href="/repayments" className="rounded-xl px-2 py-2 text-center text-slate-200"><HandCoins className="mx-auto mb-1" size={14} />Payments</Link>
          <Link href="/notifications" className="rounded-xl px-2 py-2 text-center text-slate-200"><Bell className="mx-auto mb-1" size={14} />Alerts</Link>
          <Link href="/settings" className="rounded-xl px-2 py-2 text-center text-slate-200"><UserCircle2 className="mx-auto mb-1" size={14} />Profile</Link>
        </div>
      </nav>
    </div>
  );
}

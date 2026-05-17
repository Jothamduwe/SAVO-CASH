"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { setSession } from "@/lib/session";

const isPhone = (value: string) => /^\+?\d{9,15}$/.test(value.trim());

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("admin@savocash.com");
  const [password, setPassword] = useState("Password123!");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = useMemo(() => identifier.trim().length > 2 && password.length >= 8, [identifier, password]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!valid) {
      setError("Enter a valid email/phone and password.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        identifier: identifier.trim(),
        ...(isPhone(identifier) ? { phone: identifier.trim() } : { email: identifier.trim().toLowerCase() }),
        password,
      };

      const res = await fetch(`${api}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Login failed. Check backend and DB credentials.");

      setSession(data.token, data.user, rememberMe);
      toast.success("Welcome back to SAVO CASH");
      router.push(data.roleHome || "/dashboard");
    } catch (err: any) {
      const message = err?.message || "Unable to login. Backend may be unreachable.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-3 sm:p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#10b981_0%,transparent_35%),radial-gradient(circle_at_bottom_left,#064e3b_0%,transparent_35%)]" />
      <form onSubmit={submit} className="glass relative z-10 w-full max-w-md space-y-4 rounded-3xl p-5 sm:p-7">
        <button type="button" onClick={() => router.push("/welcome")} className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10"><ArrowLeft size={15} /> Back</button>
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-emerald-200">SAVO CASH</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Secure Sign In</h1>
          <p className="mt-1 text-sm text-slate-300">Login with email or Uganda mobile number.</p>
        </div>

        <label className="block text-sm">
          Email or Phone
          <input className="mt-1 min-h-11 w-full rounded-xl bg-white/10 p-3 outline-none ring-1 ring-white/10 focus:ring-emerald-400" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
        </label>

        <label className="block text-sm">
          Password
          <input type="password" className="mt-1 min-h-11 w-full rounded-xl bg-white/10 p-3 outline-none ring-1 ring-white/10 focus:ring-emerald-400" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} /> Remember me
          </label>
          <button type="button" className="text-emerald-300 hover:text-emerald-200" onClick={() => router.push("/forgot-password")}>Forgot password?</button>
        </div>

        {error && <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-2 text-sm text-rose-200">{error}</p>}

        <button disabled={loading} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 p-3 font-medium text-white transition hover:bg-emerald-500 disabled:opacity-60">
          {loading ? <LoaderCircle className="animate-spin" size={16} /> : null}
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}

"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

const strongSecret = /^(?=.*[A-Z])(?=.*\d).{6,}$/;

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("MALE");
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("+256");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [employmentStatus, setEmploymentStatus] = useState("EMPLOYED");
  const [incomeLevel, setIncomeLevel] = useState("250000-1000000");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const valid = useMemo(() => fullName && nationalId && phone.length >= 10 && address && strongSecret.test(password) && password === confirm, [fullName, nationalId, phone, address, password, confirm]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return toast.error("Please complete all required fields with a strong password/PIN.");
    setLoading(true);

    try {
      const res = await fetch(`${api}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          gender,
          nationalId,
          phone,
          email: email || undefined,
          address,
          employmentStatus,
          incomeLevel,
          password,
          role: "BORROWER",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Registration failed. Check backend connection and database credentials.");
      toast.success("Account created. OTP verification pipeline ready.");
    } catch (error: any) {
      toast.error(error?.message || "Failed to reach backend API. Ensure backend is running on http://localhost:5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,#10b981_0%,transparent_42%),radial-gradient(circle_at_bottom_left,#064e3b_0%,transparent_35%)] p-3 sm:p-4 md:p-8">
      <form onSubmit={submit} className="glass mx-auto w-full max-w-3xl rounded-3xl p-4 sm:p-6 md:p-8">
        <button type="button" onClick={() => router.push("/welcome")} className="mb-4 inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10"><ArrowLeft size={15} /> Back</button>
        <h1 className="text-2xl font-semibold sm:text-3xl">Create Borrower Account</h1>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">Onboarding built for Ugandan digital lending compliance.</p>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <input className="min-h-11 rounded-xl bg-white/10 p-3" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <select className="min-h-11 rounded-xl bg-white/10 p-3" value={gender} onChange={(e) => setGender(e.target.value)}><option>MALE</option><option>FEMALE</option><option>OTHER</option></select>
          <input className="min-h-11 rounded-xl bg-white/10 p-3" placeholder="National ID" value={nationalId} onChange={(e) => setNationalId(e.target.value)} />
          <input className="min-h-11 rounded-xl bg-white/10 p-3" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <input className="min-h-11 rounded-xl bg-white/10 p-3" placeholder="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="min-h-11 rounded-xl bg-white/10 p-3" placeholder="Physical Address" value={address} onChange={(e) => setAddress(e.target.value)} />
          <select className="min-h-11 rounded-xl bg-white/10 p-3" value={employmentStatus} onChange={(e) => setEmploymentStatus(e.target.value)}><option>EMPLOYED</option><option>SELF_EMPLOYED</option><option>UNEMPLOYED</option><option>STUDENT</option></select>
          <select className="min-h-11 rounded-xl bg-white/10 p-3" value={incomeLevel} onChange={(e) => setIncomeLevel(e.target.value)}><option>0-250000</option><option>250000-1000000</option><option>1000000-3000000</option><option>3000000+</option></select>
          <input type="password" className="min-h-11 rounded-xl bg-white/10 p-3" placeholder="Password / PIN" value={password} onChange={(e) => setPassword(e.target.value)} />
          <input type="password" className="min-h-11 rounded-xl bg-white/10 p-3" placeholder="Confirm Password / PIN" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        <p className="mt-3 text-xs text-slate-300">Use at least 6 characters, 1 uppercase letter, and 1 number.</p>
        <button disabled={loading} className="mt-4 w-full rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 disabled:opacity-60 sm:w-auto">{loading ? "Creating..." : "Create Secure Account"}</button>
      </form>
    </div>
  );
}

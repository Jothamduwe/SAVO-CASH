"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function ForgotPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${api}/auth/forgot-password`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: identifier, phone: identifier }) });
      if (!res.ok) throw new Error("Reset request failed");
      toast.success("Reset workflow queued");
    } catch (error: any) {
      toast.error(error?.message || "Backend unreachable. Please confirm server is running.");
    } finally {
      setLoading(false);
    }
  };
  return <div className="min-h-screen flex items-center justify-center p-4"><form onSubmit={submit} className="glass w-full max-w-md rounded-2xl p-6 space-y-3"><button type="button" onClick={() => router.push("/login")} className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10"><ArrowLeft size={15} /> Back</button><h1 className="text-2xl font-semibold">Recover Account</h1><input className="w-full rounded-lg bg-white/10 p-3" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Email or phone" /><button className="w-full rounded-lg bg-emerald-600 p-3">{loading ? "Sending..." : "Send Reset Link"}</button></form></div>;
}

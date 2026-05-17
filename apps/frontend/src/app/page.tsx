"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function Home() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass hero-glow w-full max-w-2xl rounded-3xl p-8 text-center"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-emerald-200">SAVO CASH</p>
        <h1 className="mt-2 text-4xl font-semibold">Smart Lending For Uganda</h1>
        <p className="mt-3 text-slate-200">Instant digital lending, reliable collections, and enterprise-grade risk control.</p>
        <button className="mt-8 rounded-2xl bg-emerald-500 px-8 py-3 font-semibold text-slate-950" onClick={() => router.push("/welcome")}>Continue</button>
      </motion.div>
    </div>
  );
}

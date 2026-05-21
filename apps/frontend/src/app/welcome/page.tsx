"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function WelcomePage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass w-full max-w-3xl rounded-3xl p-8">
        <Link href="/" className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10">
          <ArrowLeft size={15} /> Back
        </Link>
        <h1 className="text-3xl font-semibold">Welcome To SAVO CASH</h1>
        <p className="mt-2 text-slate-300">A modern East African fintech lending platform built for speed, trust, and growth.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Link href="/login" className="rounded-2xl border border-emerald-300/30 bg-emerald-500/20 p-6 text-lg font-medium hover:bg-emerald-500/30">Login to SAVO</Link>
          <Link href="/register" className="rounded-2xl border border-white/20 bg-white/5 p-6 text-lg font-medium hover:bg-white/10">Create Account</Link>
        </div>
        <div className="mt-5 flex gap-4 text-sm text-slate-300">
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
      </motion.div>
    </div>
  );
}

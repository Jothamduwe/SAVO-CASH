"use client";
import { motion } from "framer-motion";

export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5">
      <p className="text-sm text-slate-300">{label}</p>
      <h3 className="mt-2 text-3xl font-semibold text-cyan-300">{value}</h3>
    </motion.div>
  );
}

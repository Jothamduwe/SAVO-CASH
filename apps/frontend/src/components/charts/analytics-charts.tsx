"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const monthly = [
  { m: "Jan", loans: 14, repaid: 10, revenue: 3200000, borrowers: 18 },
  { m: "Feb", loans: 22, repaid: 15, revenue: 4100000, borrowers: 27 },
  { m: "Mar", loans: 30, repaid: 20, revenue: 5000000, borrowers: 36 },
  { m: "Apr", loans: 26, repaid: 24, revenue: 6300000, borrowers: 41 },
  { m: "May", loans: 33, repaid: 28, revenue: 7600000, borrowers: 52 },
];

const yearly = [
  { m: "2022", loans: 120, repaid: 90, revenue: 42000000, borrowers: 211 },
  { m: "2023", loans: 168, repaid: 141, revenue: 58900000, borrowers: 299 },
  { m: "2024", loans: 233, repaid: 196, revenue: 71300000, borrowers: 367 },
  { m: "2025", loans: 301, repaid: 251, revenue: 90500000, borrowers: 444 },
];

const risk = [
  { name: "Low", value: 64, color: "#22d3ee" },
  { name: "Medium", value: 24, color: "#f59e0b" },
  { name: "High", value: 12, color: "#ef4444" },
];

export function AnalyticsCharts() {
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  const data = useMemo(() => (period === "monthly" ? monthly : yearly), [period]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="glass rounded-2xl p-4 h-80">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-semibold">Loan Growth & Repayment Trends</p>
          <div className="rounded-lg border border-white/10 p-1 text-xs">
            <button className={`rounded px-2 py-1 ${period === "monthly" ? "bg-cyan-700/60" : ""}`} onClick={() => setPeriod("monthly")}>Monthly</button>
            <button className={`rounded px-2 py-1 ${period === "yearly" ? "bg-indigo-700/60" : ""}`} onClick={() => setPeriod("yearly")}>Yearly</button>
          </div>
        </div>
        <ResponsiveContainer>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a8a" />
            <XAxis dataKey="m" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="loans" stroke="#22d3ee" fill="#22d3ee44" />
            <Area type="monotone" dataKey="repaid" stroke="#818cf8" fill="#818cf833" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="glass rounded-2xl p-4 h-80">
        <p className="mb-3 font-semibold">Revenue & Borrower Growth</p>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a8a" />
            <XAxis dataKey="m" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="revenue" fill="#22d3ee" radius={[8, 8, 0, 0]} />
            <Bar dataKey="borrowers" fill="#818cf8" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="glass rounded-2xl p-4 h-72 lg:col-span-2">
        <p className="mb-3 font-semibold">Risk Heatmap</p>
        <ResponsiveContainer>
          <PieChart>
            <Tooltip />
            <Pie data={risk} dataKey="value" nameKey="name" outerRadius={100}>
              {risk.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

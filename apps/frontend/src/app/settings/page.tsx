"use client";
import { authedFetch } from "@/lib/api";
import { getSessionUser } from "@/lib/session";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [data, setData] = useState<any>(null);
  const role = getSessionUser()?.role || "BORROWER";

  useEffect(() => {
    authedFetch("/settings").then(setData).catch(() => setData(null));
  }, []);

  const save = async () => {
    await authedFetch("/settings", { method: "PUT", body: JSON.stringify(data) });
  };

  if (!data) return <div className="glass rounded-2xl p-4">Loading settings...</div>;

  if (role === "ADMIN") {
    return (
      <div className="space-y-4">
        <div className="glass rounded-2xl p-4">
          <h2 className="text-2xl font-semibold">Admin Settings</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <label className="text-sm">Base Interest Rate<input className="mt-1 w-full rounded-lg bg-white/10 p-2" value={data.interestRateBase ?? 15} onChange={(e) => setData({ ...data, interestRateBase: Number(e.target.value) })} /></label>
            <label className="text-sm">Penalty Rate<input className="mt-1 w-full rounded-lg bg-white/10 p-2" value={data.overduePenaltyRate ?? 2} onChange={(e) => setData({ ...data, overduePenaltyRate: Number(e.target.value) })} /></label>
            <label className="text-sm">Grace Days<input className="mt-1 w-full rounded-lg bg-white/10 p-2" value={data.graceDays ?? 3} onChange={(e) => setData({ ...data, graceDays: Number(e.target.value) })} /></label>
            <label className="text-sm">Language<select className="mt-1 w-full rounded-lg bg-white/10 p-2" value={data.languageDefault ?? "en"} onChange={(e) => setData({ ...data, languageDefault: e.target.value })}><option value="en">English</option><option value="sw">Swahili</option></select></label>
          </div>
          <button className="mt-4 rounded-lg bg-emerald-600 px-4 py-2" onClick={save}>Save Settings</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <h2 className="text-2xl font-semibold">Borrower Settings</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <label className="text-sm">Full Name<input className="mt-1 w-full rounded-lg bg-white/10 p-2" value={data.fullName || ""} onChange={(e) => setData({ ...data, fullName: e.target.value })} /></label>
          <label className="text-sm">Email<input className="mt-1 w-full rounded-lg bg-white/10 p-2" value={data.email || ""} onChange={(e) => setData({ ...data, email: e.target.value })} /></label>
          <label className="text-sm">Phone<input className="mt-1 w-full rounded-lg bg-white/10 p-2" value={data.phone || ""} onChange={(e) => setData({ ...data, phone: e.target.value })} /></label>
          <label className="text-sm">Language<select className="mt-1 w-full rounded-lg bg-white/10 p-2" value={data.language || "en"} onChange={(e) => setData({ ...data, language: e.target.value })}><option value="en">English</option><option value="sw">Swahili</option></select></label>
        </div>
        <button className="mt-4 rounded-lg bg-emerald-600 px-4 py-2" onClick={save}>Update Profile</button>
      </div>
    </div>
  );
}


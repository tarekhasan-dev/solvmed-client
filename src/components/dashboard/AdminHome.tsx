"use client";
import { useState } from "react";
import AdminOverview from "@/components/dashboard/AdminOverview";
import AdminControl from "@/components/dashboard/AdminControl";
import AdminInsights from "@/components/dashboard/AdminInsights";
const tabs = ["Overview", "Manage", "Insights"];
export default function AdminHome() {
  const [tab, setTab] = useState(tabs[0]);
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <div className="flex gap-1 rounded-2xl border border-slate-200 bg-white p-1.5">
        {tabs.map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition ${tab === name ? "bg-[#0F2A43] text-white" : "text-slate-600 hover:bg-slate-50"}`}>
            {name}
          </button>
        ))}
      </div>
      {tab === "Overview" && <AdminOverview />}
      {tab === "Manage" && <AdminControl />}
      {tab === "Insights" && <AdminInsights />}
    </div>
  );
}
"use client";
import { useState } from "react";
import HealthRecords from "@/components/dashboard/HealthRecords";
import HealthTools from "@/components/dashboard/HealthTools";
import LabGuide from "@/components/dashboard/LabGuide";
const tabs = [
  { name: "My Records", view: <HealthRecords /> },
  { name: "Health Tools", view: <HealthTools /> },
  { name: "Lab Test Guide", view: <LabGuide /> },
];
export default function Page() {
  const [tab, setTab] = useState(tabs[0].name);
  return (
    <div className="mx-auto w-full max-w-6xl">
      <div role="tablist" className="mb-5 flex gap-2 overflow-x-auto rounded-full border border-slate-100 bg-white p-1.5 shadow-sm">
        {tabs.map(({ name }) => (
          <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)} className={`flex-1 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition ${tab === name ? "bg-[#0A2D4D] text-white shadow" : "text-slate-500 hover:bg-slate-100"}`}>{name}</button>
        ))}
      </div>
      {tabs.map(({ name, view }) => (
        <div key={name} className={tab === name ? "" : "hidden"}>{view}</div>
      ))}
    </div>
  );
}
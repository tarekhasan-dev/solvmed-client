"use client";
import { useEffect, useState } from "react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const box = "rounded-3xl border border-slate-200 bg-white p-5";
export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [message, setMessage] = useState("Loading...");
  useEffect(() => {
    fetch(API + "/api/analytics/operator", { cache: "no-store", headers: { Authorization: "Bearer " + localStorage.getItem("solvmed_token") } })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.message);
        setData(body);
      })
      .catch((error) => setMessage(error.message || "Could not load analytics."));
  }, []);
  if (!data) return <p className="p-6 text-center text-slate-500">{message}</p>;
  const cards = [
    ["Total revenue", "BDT " + data.totalRevenue],
    ["Appointments", data.totalAppointments],
    ["Patients", data.totalPatients],
    ["Rating", data.totalReviews ? data.averageRating.toFixed(1) + " (" + data.totalReviews + ")" : "No reviews"],
  ];
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 text-[#0A2D4D]">
      <h1 className="text-2xl font-extrabold">Analytics</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className={box}>
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {["revenue", "appointments"].map((key) => {
          const max = Math.max(1, ...data.monthly.map((m: any) => m[key]));
          return (
            <section key={key} className={box}>
              <h2 className="font-extrabold capitalize">Monthly {key}</h2>
              <div className="mt-4 flex h-44 items-end gap-2">
                {data.monthly.map((m: any) => (
                  <div key={m.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[11px] font-bold">{m[key]}</span>
                    <div className="w-full rounded-t-lg bg-violet-600" style={{ height: (m[key] / max) * 70 + "%" }} />
                    <span className="text-[11px] text-slate-500">{m.month.slice(5)}/{m.month.slice(2, 4)}</span>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

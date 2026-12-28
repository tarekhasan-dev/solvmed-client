"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type View = "clinics" | "appointments" | "departments" | "logs" | "settings";
const titles: Record<View, string> = { clinics: "Clinic Management", appointments: "Appointment Logs", departments: "Departments & Specialties", logs: "Activity Log", settings: "Settings" };
const notes: Record<View, string> = { clinics: "Doctors grouped by their listed location.", appointments: "The latest 100 bookings.", departments: "Doctors and fees in each department.", logs: "Recent booking and payment activity. This is not a security audit.", settings: "Account and system shortcuts." };
const card = "rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";
async function get(path: string) {
  const res = await fetch(API + "/api" + path, { cache: "no-store", headers: { Authorization: "Bearer " + localStorage.getItem("solvmed_token") } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Could not load.");
  return data;
}
export default function AdminSection({ view }: { view: View }) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    Promise.all([get("/admin/doctors"), get("/appointments"), get("/admin/payments")])
      .then(([d, a, p]) => setData({ doctors: d.doctors, appointments: a.appointments, payments: p.payments }))
      .catch((e) => setError(e.message));
  }, []);
  let rows: { id: string; title: string; sub: string; tag: string }[] = [];
  if (data && (view === "clinics" || view === "departments")) {
    const groups: Record<string, any[]> = {};
    for (const d of data.doctors) (groups[(view === "clinics" ? d.location : d.department) || "Not set"] ??= []).push(d);
    rows = Object.entries(groups).map(([name, list]) => {
      const fees = list.map((d) => Number(d.consultationFee)).filter(Boolean);
      return { id: name, title: name, sub: list.map((d) => d.user?.name ?? "Doctor").join(", ") + (fees.length ? ` | Fee BDT ${Math.min(...fees)} to ${Math.max(...fees)}` : ""), tag: `${list.length} doctors` };
    });
  }
  if (data && view === "appointments") rows = data.appointments.map((a: any) => ({ id: a.id, title: `${a.patient} with ${a.doctor}`, sub: `${a.date} at ${a.timeSlot} | BDT ${a.fee} | Payment: ${a.paymentStatus}`, tag: a.status }));
  if (data && view === "logs") {
    rows = [
      ...data.appointments.map((a: any) => ({ id: "a" + a.id, at: a.bookedAt, title: "Appointment booked", sub: `${a.patient} with ${a.doctor}`, tag: a.status })),
      ...data.payments.map((p: any) => ({ id: "p" + p._id, at: p.createdAt, title: "Payment attempt", sub: `BDT ${p.amount} | ${p.transactionId}`, tag: p.status })),
    ]
      .sort((a, b) => String(b.at).localeCompare(String(a.at)))
      .slice(0, 60)
      .map((r) => ({ ...r, sub: r.sub + (r.at ? " | " + new Date(r.at).toLocaleString("en-GB") : "") }));
  }
  const shown = rows.filter((r) => `${r.title} ${r.sub} ${r.tag}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 px-1 text-[#0F2A43]">
      <div className="rounded-3xl bg-[#0F2A43] p-5 text-white sm:p-6">
        <h1 className="text-xl font-extrabold sm:text-2xl">{titles[view]}</h1>
        <p className="text-xs text-white/70">{notes[view]}</p>
      </div>
      {view === "settings" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[["My profile and password", "/dashboard/admin/profile"], ["User accounts", "/dashboard/admin/users"], ["Doctor verification", "/dashboard/admin/doctors"], ["Transactions", "/dashboard/admin/payments"]].map(([label, href]) => (
            <Link key={href} href={href} className={card + " text-sm font-bold hover:border-[#1F5F8B]"}>{label}</Link>
          ))}
          <p className={card + " text-sm"}>Server connection: <b>{error ? "Not working" : data ? "Working" : "Checking..."}</b></p>
        </div>
      ) : (
        <>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search" className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm" />
          {!data && <p className={card + " text-center text-sm text-slate-500"}>{error || "Loading..."}</p>}
          {data && !shown.length && <p className={card + " text-center text-sm text-slate-500"}>Nothing found.</p>}
          <div className={view === "clinics" || view === "departments" ? "grid gap-3 md:grid-cols-2" : "space-y-3"}>
            {shown.map((r) => (
              <article key={r.id} className={card + " flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"}>
                <div className="min-w-0">
                  <p className="font-extrabold">{r.title}</p>
                  <p className="break-words text-xs text-slate-500">{r.sub}</p>
                </div>
                <span className="self-start whitespace-nowrap rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#1F5F8B] sm:self-center">{r.tag}</span>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
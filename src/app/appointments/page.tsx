"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Item = { id: string; date: string; timeSlot: string; status: string; fee: number; symptoms?: string; patient: string; phone?: string; doctor: string };
const colors: Record<string, string> = { Pending: "bg-amber-100 text-amber-800", Confirmed: "bg-emerald-100 text-emerald-800", Completed: "bg-sky-100 text-sky-800", Cancelled: "bg-slate-200 text-slate-700", Rejected: "bg-rose-100 text-rose-800" };
const button = "rounded-full px-4 py-2 text-xs font-bold disabled:opacity-50";
export default function AppointmentsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("Loading...");
  const [busy, setBusy] = useState("");
  const call = useCallback(async (path: string, init: RequestInit = {}) => {
    const token = localStorage.getItem("solvmed_token");
    if (!token) throw new Error("Please log in first.");
    const res = await fetch(`${API}/api/appointments${path}`, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Something went wrong.");
    return data;
  }, []);
  const load = useCallback(async () => {
    try {
      const data = await call("");
      setItems(data.appointments);
      setRole(data.role);
      setMessage(data.appointments.length ? "" : "No appointments yet.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not load appointments.");
    }
  }, [call]);
  useEffect(() => { load(); }, [load]);
  async function change(id: string, status: string) {
    setBusy(id);
    try {
      await call(`/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not update.");
    } finally {
      setBusy("");
    }
  }
  return (
    <main className="min-h-screen w-full bg-[#F2F2F4] px-4 py-8 text-[#15151A]">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-bold">&larr; Home</Link>
        <h1 className="mt-3 text-2xl font-extrabold">{role === "doctor" ? "Appointment requests" : "My appointments"}</h1>
        {message && <p role="status" className="mt-4 rounded-3xl bg-white p-5 text-sm">{message}</p>}
        <div className="mt-4 space-y-3">
          {items.map((a) => (
            <article key={a.id} className="rounded-3xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold">{role === "doctor" ? a.patient : a.doctor}</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${colors[a.status] ?? ""}`}>{a.status}</span>
              </div>
              <p className="mt-1 text-sm">{a.date} at {a.timeSlot} &middot; &#2547;{a.fee}</p>
              {role === "doctor" && a.phone && <p className="text-sm">Phone: {a.phone}</p>}
              {a.symptoms && <p className="mt-1 text-sm text-slate-600">Problem: {a.symptoms}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {role === "doctor" && a.status === "Pending" && (
                  <>
                    <button type="button" disabled={busy === a.id} onClick={() => change(a.id, "Confirmed")} className={`${button} bg-[#15151A] text-white`}>Accept</button>
                    <button type="button" disabled={busy === a.id} onClick={() => change(a.id, "Rejected")} className={`${button} bg-rose-100 text-rose-800`}>Reject</button>
                  </>
                )}
                {role === "doctor" && a.status === "Confirmed" && <button type="button" disabled={busy === a.id} onClick={() => change(a.id, "Completed")} className={`${button} bg-[#0A2D4D] text-white`}>Mark completed</button>}
                {role === "patient" && a.status === "Pending" && <button type="button" disabled={busy === a.id} onClick={() => change(a.id, "Cancelled")} className={`${button} bg-rose-100 text-rose-800`}>Cancel appointment</button>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
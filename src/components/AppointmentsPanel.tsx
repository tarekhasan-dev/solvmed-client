"use client";
import { useCallback, useEffect, useState } from "react";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Item = { id: string; date: string; timeSlot: string; status: string; fee: number; symptoms?: string; patient: string; phone?: string; profile?: { photo: string; email: string; dob: string; gender: string; occupation: string; address: string }; doctor: string };
const colors: Record<string, string> = { Pending: "bg-amber-100 text-amber-800", Confirmed: "bg-emerald-100 text-emerald-800", Completed: "bg-sky-100 text-sky-800", Cancelled: "bg-slate-200 text-slate-700", Rejected: "bg-rose-100 text-rose-800" };
const button = "rounded-full px-4 py-2 text-xs font-bold disabled:opacity-50";
export default function AppointmentsPanel() {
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
    <div className="w-full text-[#15151A]">
      <div className="max-w-3xl">
        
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
              {role === "doctor" && a.profile && (
                <details className="mt-3 rounded-2xl bg-sky-50 p-3 text-sm">
                  <summary className="cursor-pointer font-bold">Patient profile</summary>
                  <div className="mt-3 flex flex-wrap items-start gap-4">
                    {a.profile.photo && <img src={a.profile.photo} alt={a.patient} className="h-16 w-16 rounded-full object-cover" />}
                    <dl className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                      {[
                        ["Email", a.profile.email],
                        ["Phone", a.phone],
                        ["Age", a.profile.dob && !Number.isNaN(Date.parse(a.profile.dob)) ? `${Math.floor((Date.now() - Date.parse(a.profile.dob)) / 31557600000)} years` : ""],
                        ["Gender", a.profile.gender],
                        ["Occupation", a.profile.occupation],
                        ["Address", a.profile.address],
                      ].map(([label, value]) => (
                        <div key={label} className="min-w-0">
                          <dt className="text-xs text-slate-500">{label}</dt>
                          <dd className="break-words font-semibold">{value || "Not provided"}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </details>
              )}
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
    </div>
  );
}
"use client";
import { useCallback, useEffect, useState } from "react";
import { Banknote, CalendarDays, Clock, CreditCard, History, Mail, MapPin, Phone } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Profile = { photo: string; email: string; dob: string; gender: string; occupation: string; address: string };
type Item = { id: string; date: string; timeSlot: string; status: string; fee: number; symptoms?: string; patient: string; phone?: string; profile?: Profile; doctor: string; doctorPhoto?: string; place?: string; bookedAt?: string; paymentStatus?: string; paymentTransactionId?: string };
const colors: Record<string, string> = { Pending: "bg-amber-100 text-amber-800", Confirmed: "bg-emerald-100 text-emerald-800", Completed: "bg-sky-100 text-sky-800", Cancelled: "bg-slate-200 text-slate-700", Rejected: "bg-rose-100 text-rose-800" };
const tabs = ["All", "Pending", "Confirmed", "Completed", "Cancelled", "Rejected"];
const button = "rounded-xl px-5 py-2.5 text-xs font-bold transition hover:brightness-110 disabled:opacity-50";
const longDate = (value: string) => new Date(value).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const age = (dob?: string) => (dob && !Number.isNaN(Date.parse(dob)) ? `${Math.floor((Date.now() - Date.parse(dob)) / 31557600000)} years` : "");
export default function AppointmentsPanel() {
  const [items, setItems] = useState<Item[]>([]);
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("Loading...");
  const [busy, setBusy] = useState("");
  const [tab, setTab] = useState("All");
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
  const count = (name: string) => (name === "All" ? items.length : items.filter((a) => a.status === name).length);
  const shown = items.filter((a) => tab === "All" || a.status === tab);
  const doctorView = role === "doctor";
  return (
    <div className="w-full max-w-5xl text-[#0A2D4D]">
      <h1 className="text-2xl font-extrabold">{doctorView ? "Appointment requests" : "My appointments"}</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className={`rounded-full border px-4 py-2 text-xs font-bold ${tab === name ? "border-[#0A2D4D] bg-[#0A2D4D] text-white" : "border-slate-200 bg-white"}`}>
            {name} ({count(name)})
          </button>
        ))}
      </div>
      {message && <p role="status" className="mt-4 rounded-3xl bg-white p-5 text-sm">{message}</p>}
      {!message && !shown.length && <p className="mt-4 rounded-3xl bg-white p-5 text-sm">No {tab.toLowerCase()} appointments.</p>}
      <div className="mt-4 space-y-5">
        {shown.map((a) => {
          const name = doctorView ? a.patient : a.doctor; const photo = doctorView ? a.profile?.photo : a.doctorPhoto;
          const booking = [
            { label: "Visit date", value: longDate(a.date), icon: CalendarDays },
            { label: "Time", value: a.timeSlot, icon: Clock },
            { label: "Place", value: a.place, icon: MapPin },
            { label: "Fee", value: `\u09F3${a.fee}`, icon: Banknote },
            { label: "Payment", value: a.paymentStatus || "Pending", icon: CreditCard },
            { label: "Booked on", value: a.bookedAt ? new Date(a.bookedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "", icon: History },
          ];
          return (
            <article key={a.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">
              <header className="flex flex-wrap items-center gap-4 border-b border-slate-100 bg-gradient-to-r from-sky-50 to-indigo-50 p-5">
                {photo ? (
                  <img src={photo} alt="" className="h-16 w-16 rounded-2xl object-cover ring-4 ring-white" />
                ) : (
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0A2D4D] text-xl font-bold text-white">{name.replace(/^Dr\.?\s*/i, "").charAt(0).toUpperCase()}</span>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-extrabold">{name}</h2>
                  <p className="text-xs text-slate-500">Booking ID: {a.id.slice(-8).toUpperCase()}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${colors[a.status] ?? ""}`}>{a.status}</span>
              </header>
              <div className="p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Booking details</p>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {booking.map(({ label, value, icon: Icon }) => (
                    <div key={label} className="flex gap-3 rounded-2xl bg-slate-50 p-3">
                      <Icon size={18} className="mt-0.5 shrink-0 text-indigo-600" />
                      <div className="min-w-0">
                        <dt className="text-[11px] text-slate-500">{label}</dt>
                        <dd className="break-words text-sm font-bold">{value || "Not provided"}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
                {a.paymentTransactionId && <p className="mt-2 break-all text-xs text-slate-400">Transaction: {a.paymentTransactionId}</p>}
                <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4">
                  <p className="text-[11px] font-bold uppercase text-amber-700">Problem described</p>
                  <p className="mt-1 text-sm">{a.symptoms || "Not provided"}</p>
                </div>
                {doctorView && a.profile && (
                  <>
                    <p className="mt-5 text-xs font-extrabold uppercase tracking-wider text-slate-400">Patient profile</p>
                    <dl className="mt-3 grid gap-4 rounded-2xl border border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ["Email", a.profile.email],
                        ["Phone", a.phone],
                        ["Age", age(a.profile.dob)],
                        ["Gender", a.profile.gender],
                        ["Occupation", a.profile.occupation],
                        ["Address", a.profile.address],
                      ].map(([label, value]) => (
                        <div key={label} className="min-w-0">
                          <dt className="text-[11px] text-slate-500">{label}</dt>
                          <dd className="break-words text-sm font-bold">{value || "Not provided"}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {doctorView && a.phone && <a href={`tel:${a.phone}`} className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold"><Phone size={14} /> Call</a>}
                  {doctorView && a.profile?.email && <a href={`mailto:${a.profile.email}`} className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold"><Mail size={14} /> Email</a>}
                  <span className="flex-1" />
                  {doctorView && a.status === "Pending" && (
                    <>
                      <button type="button" disabled={busy === a.id} onClick={() => change(a.id, "Rejected")} className={`${button} bg-rose-100 text-rose-800`}>Reject</button>
                      <button type="button" disabled={busy === a.id} onClick={() => change(a.id, "Confirmed")} className={`${button} bg-emerald-600 text-white`}>Accept</button>
                    </>
                  )}
                  {doctorView && a.status === "Confirmed" && <button type="button" disabled={busy === a.id} onClick={() => change(a.id, "Completed")} className={`${button} bg-indigo-600 text-white`}>Mark completed</button>}
                  {role === "patient" && a.status === "Pending" && <button type="button" disabled={busy === a.id} onClick={() => change(a.id, "Cancelled")} className={`${button} bg-rose-100 text-rose-800`}>Cancel appointment</button>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
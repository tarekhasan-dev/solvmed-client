"use client";
import { useEffect, useState, type FormEvent } from "react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Booking = { id: string; name: string; date: string; time: string; type: string; patient?: string; phone?: string };
type Props = { initial: Booking | null; visits: Booking[]; today: string; onSave: (...items: Booking[]) => void };
type Doctor = { _id: string; name: string; department: string; location?: string; fee?: number; chamberDays?: number[]; chamber?: { name: string; slots?: string[] } };
type Slot = { date: string; time: string; fee: number; mode: string };
type Pick = { doctor: Doctor; date: string; time: string };
const day = (offset: number) => new Date(Date.now() + 6 * 3_600_000 + offset * 86_400_000).toISOString().slice(0, 10);
const label = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const chip = (on: boolean) => `rounded-xl border px-4 py-2.5 text-sm font-bold transition ${on ? "border-[#0B6FAE] bg-sky-50 text-[#0B6FAE] ring-2 ring-sky-100" : "border-slate-200 text-[#0A2D4D]"}`;
const box = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-6";
const field = "rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#0B6FAE]";
export default function BookingForm({ initial }: Props) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [group, setGroup] = useState("All");
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [open, setOpen] = useState<Slot[]>([]);
  const [name, setName] = useState(initial?.patient ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [symptoms, setSymptoms] = useState("");
  const [picks, setPicks] = useState<Pick[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch(`${API}/api/doctors?limit=50`)
      .then((res) => res.json())
      .then((data) => setDoctors(data.doctors ?? []))
      .catch(() => setMessage("Could not load doctors."));
  }, []);
  const clear = () => {
    setDoctor(null);
    setOpen([]);
    setDate("");
    setTime("");
  };
  async function choose(id: string) {
    clear();
    setMessage("");
    try {
      const res = await fetch(`${API}/api/doctors/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setDoctor({ ...data.doctor, _id: id });
      const free = await fetch(`${API}/api/appointments/available/${id}`).then((r) => r.json());
      setOpen(free.slots ?? []);
    } catch {
      setMessage("Could not load this doctor.");
    }
  }
  const selection = doctor && date && time ? { doctor, date, time } : null;
  function addMore() {
    if (!selection) return;
    if (picks.some((p) => p.date === date && p.time === time)) return setMessage("You already added a visit at this time.");
    setPicks([...picks, selection]);
    clear();
    setMessage("");
  }
  async function book(event: FormEvent) {
    event.preventDefault();
    if (doctor && !selection) return setMessage("Pick a date and time for the selected doctor.");
    const all = selection ? [...picks, selection] : picks;
    if (!all.length) return setMessage("Choose a doctor, date and time.");
    setBusy(true);
    setMessage("");
    for (let i = 0; i < all.length; i++) {
      try {
        const res = await fetch(`${API}/api/appointments`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("solvmed_token")}` },
          body: JSON.stringify({ doctorId: all[i].doctor._id, date: all[i].date, timeSlot: all[i].time, symptoms, patientName: name, patientPhone: phone }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Could not book.");
      } catch (e) {
        setPicks(all.slice(i));
        clear();
        setMessage(`${all[i].doctor.name}: ${e instanceof Error ? e.message : "Could not book."} Booked before this: ${i}.`);
        setBusy(false);
        return;
      }
    }
    window.location.href = "/dashboard/patient/checkout";
  }
  const groups = ["All", ...Array.from(new Set(doctors.map((d) => d.department)))];
  const dates = Array.from(new Set(open.map((s) => s.date))).slice(0, 12);  const picked = open.find((s) => s.date === date && s.time === time);
  return (
    <form onSubmit={book} className="grid items-start gap-4 text-[#0A2D4D] lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4">
        <section className={box}>
          <h3 className="mb-4 font-extrabold">1. Choose your doctor</h3>
          <div className="flex flex-wrap gap-2">
            {groups.map((g) => <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)} className={chip(group === g)}>{g}</button>)}
          </div>
          <div className="mt-4 grid max-h-72 gap-3 overflow-y-auto p-1 sm:grid-cols-2">
            {doctors.filter((d) => group === "All" || d.department === group).map((d) => (
              <button key={d._id} type="button" aria-pressed={doctor?._id === d._id} onClick={() => choose(d._id)} className={`rounded-xl border p-3 text-left hover:border-[#0B6FAE] ${doctor?._id === d._id ? "border-[#0B6FAE] bg-sky-50" : "border-slate-200"}`}>
                <span className="block text-sm font-bold">{d.name}</span>
                <span className="block text-xs text-slate-500">{d.department}{d.location ? `, ${d.location}` : ""}</span>
              </button>
            ))}
          </div>
        </section>
        <section className={box}>
          <h3 className="mb-4 font-extrabold">2. Pick date and time</h3>
          {!doctor && <p className="text-sm text-slate-500">Choose a doctor first.</p>}
          <div className="flex flex-wrap gap-2">
            {dates.map((d) => <button key={d} type="button" aria-pressed={date === d} onClick={() => { setDate(d); setTime(""); }} className={chip(date === d)}>{label(d)}</button>)}
          </div>
          {doctor && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              {open.filter((s) => s.date === date).map((s) => <button key={s.time} type="button" aria-pressed={time === s.time} onClick={() => setTime(s.time)} className={chip(time === s.time)}>{s.time} | {s.mode} | BDT {s.fee}</button>)}
              {!dates.length && <p className="text-sm text-slate-500">No slots available right now.</p>}</div>
          )}
        </section>
        <section className={box}>
          <h3 className="mb-3 font-extrabold">3. Patient details</h3>
          <div className="mb-3 grid gap-3 sm:grid-cols-2">
            <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Patient full name *" aria-label="Patient full name" className={field} />
            <input required type="tel" pattern="01[3-9][0-9]{8}" maxLength={11} title="11 digit number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="017XXXXXXXX *" aria-label="Mobile number" className={field} />
          </div>
          <textarea rows={3} maxLength={500} value={symptoms} onChange={(e) => setSymptoms(e.target.value)} placeholder="Reason for visit..." className={`${field} w-full`} />
        </section>
      </div>
      <aside style={{ background: "linear-gradient(160deg, #0A2D4D, #0B4A75)" }} className="rounded-3xl p-6 text-white shadow-xl lg:sticky lg:top-28">
        <h3 className="text-lg font-extrabold">Your appointment</h3>
        <dl className="mt-4 space-y-3 text-sm">
          {[["Doctor", doctor?.name], ["Place", doctor?.chamber?.name], ["Date", date && label(date)], ["Time", time], ["Fee", picked ? `BDT ${picked.fee}` : ""]].map(([key, value]) => (
            <div key={key} className="flex justify-between gap-3 border-b border-white/15 pb-2">
              <dt className="text-white/60">{key}</dt>
              <dd className="text-right font-bold">{value || "Not set"}</dd>
            </div>
          ))}
        </dl>
        {selection && <button type="button" onClick={addMore} className="mt-4 w-full rounded-2xl border border-dashed border-white/50 py-3 text-sm font-bold">+ Add another doctor</button>}
        {picks.map((p, i) => (
          <div key={p.date + p.time} className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-white/10 p-3 text-xs">
            <span><b className="block text-sm">{p.doctor.name}</b>{label(p.date)}, {p.time}</span>
            <button type="button" aria-label={`Remove ${p.doctor.name}`} onClick={() => setPicks(picks.filter((_, x) => x !== i))} className="px-2 font-bold">X</button>
          </div>
        ))}
        {message && <p role="alert" className="mt-4 rounded-xl bg-white p-3 text-sm font-bold text-rose-600">{message}</p>}
        <button type="submit" disabled={busy || (!picks.length && !selection)} className="mt-5 w-full rounded-2xl bg-emerald-400 py-4 text-sm font-extrabold text-[#0A2D4D] disabled:bg-white/70">{busy ? "Booking..." : "Confirm booking"}</button>
        <p className="mt-3 text-center text-xs text-white/60">The doctor will accept or reject your request.</p>
      </aside>
    </form>
  );
}
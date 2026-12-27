"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { CalendarCheck, Clock, MapPin, Wallet } from "lucide-react";
type Booking = { id: string; name: string; date: string; time: string; type: string; note?: string; specialty?: string; chamber?: string; patient?: string; phone?: string; email?: string; age?: string; gender?: string; symptoms?: string };
type Props = { initial: Booking | null; visits: Booking[]; today: string; onSave: (...items: Booking[]) => void };
const sun = { days: [0, 2, 4], label: "Sun, Tue, Thu" };
const sat = { days: [6, 1, 3], label: "Sat, Mon, Wed" };
const morning = { start: 10, end: 13, hours: "10:00 AM - 1:00 PM" };
const evening = { start: 17, end: 21, hours: "5:00 PM - 9:00 PM" };
const doctors = [
  { name: "Dr. Farzana Haque", specialty: "Neurology", chamber: "Gulshan", fee: 1500, ...sun, ...morning },
  { name: "Dr. Nusrat Karim", specialty: "Cardiology", chamber: "Dhanmondi", fee: 1200, ...sun, ...evening },
  { name: "Dr. Sadia Rahman", specialty: "Pediatrics", chamber: "Mohammadpur", fee: 900, ...sun, ...evening },
  { name: "Dr. Mahbub Alam", specialty: "Orthopedics", chamber: "Dhanmondi", fee: 1300, ...sun, ...morning },
  { name: "Dr. Imran Hossain", specialty: "Dermatology", chamber: "Banani", fee: 1000, ...sat, ...morning },
  { name: "Dr. Lamia Sultana", specialty: "Pediatrics", chamber: "Gulshan", fee: 950, ...sat, ...morning },
  { name: "Dr. Arif Mahmud", specialty: "Cardiology", chamber: "Uttara", fee: 900, ...sat, ...morning },
  { name: "Dr. Shafiq Chowdhury", specialty: "General Medicine", chamber: "Mirpur", fee: 700, ...sun, ...evening },
  { name: "Dr. Tanvir Ahmed", specialty: "Neurology", chamber: "Mirpur", fee: 1100, ...sat, ...evening },
  { name: "Dr. Sharmin Akter", specialty: "Dermatology", chamber: "Mohammadpur", fee: 850, ...sat, ...evening },
  { name: "Dr. Rumana Islam", specialty: "General Medicine", chamber: "Uttara", fee: 600, ...sat, ...evening },
  { name: "Dr. Kazi Rafiq", specialty: "Orthopedics", chamber: "Banani", fee: 1000, ...sun, ...morning },
];
const input = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-700 outline-none transition focus:border-[#0B84C6] focus:ring-4 focus:ring-sky-100";
const chip = (on: boolean) => `rounded-xl border px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-35 ${on ? "border-[#0B6FAE] bg-sky-50 text-[#0B6FAE] ring-2 ring-sky-100" : "border-slate-200 text-[#0A2D4D]"}`;
const clock = (time: string) => new Date(`2000-01-01T${time}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
function Field({ label, required, wide, children }: { label: string; required?: boolean; wide?: string; children: ReactNode }) {
  return (
    <label className={`block text-xs font-bold text-[#0A2D4D] ${wide ?? "sm:col-span-3"}`}>
      {label} {required && <span className="text-rose-600">*</span>}
      {children}
    </label>
  );
}
export default function BookingForm({ initial, visits, today, onSave }: Props) {
  const [chosen, setChosen] = useState(!initial ? "" : doctors.some((d) => d.name === initial.name) ? initial.name : "other");
  const [date, setDate] = useState(initial?.date ?? "");
  const [time, setTime] = useState(initial?.time ?? "");
  const [error, setError] = useState("");
  const [picks, setPicks] = useState<{ name: string; specialty: string; chamber: string; fee: number; date: string; time: string }[]>([]);
  const [other, setOther] = useState({
    name: initial?.name ?? "",
    specialty: initial?.specialty === "Not added" ? "" : (initial?.specialty ?? ""),
    chamber: initial?.chamber === "Other" ? "" : (initial?.chamber ?? ""),
  });
  const doctor =
    chosen !== "other"
      ? doctors.find((d) => d.name === chosen)
      : other.name.trim()
        ? { name: other.name.trim(), specialty: other.specialty.trim() || "Not added", chamber: other.chamber.trim() || "Other", fee: 0, days: [0, 1, 2, 3, 4, 5, 6], label: "Any day", start: 8, end: 22, hours: "8:00 AM - 10:00 PM" }
        : undefined;
  const times = doctor
    ? Array.from({ length: (doctor.end - doctor.start) * 2 }, (_, i) => `${String(doctor.start + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`)
    : [];
  const free = (day: string, slot: string) =>
    !(day === today && slot <= new Date().toTimeString().slice(0, 5)) &&
    !picks.some((p) => p.date === day && p.time === slot) &&
    !visits.some((v) => v.id !== initial?.id && v.type === "Planned" && v.date === day && v.time === slot);
  const dates = doctor
    ? Array.from({ length: 35 }, (_, i) => {
        const day = new Date(`${today}T12:00`);
        day.setDate(day.getDate() + i);
        return day;
      })
        .filter((day) => doctor.days.includes(day.getDay()))
        .map((day) => day.toLocaleDateString("en-CA"))
        .filter((day) => times.some((slot) => free(day, slot)))
        .slice(0, chosen === "other" ? 14 : 6)
    : [];
  const validDate = dates.includes(date) ? date : "";
  const validTime = validDate && times.includes(time) && free(validDate, time) ? time : "";
  const current = doctor && validDate && validTime ? { name: doctor.name, specialty: doctor.specialty, chamber: doctor.chamber, fee: doctor.fee, date: validDate, time: validTime } : null;
  const addMore = () => {
    if (!current) return setError("Choose a doctor, date and time first.");
    setPicks([...picks, current]);
    setChosen("");
    setOther({ name: "", specialty: "", chamber: "" });
    setDate("");
    setTime("");
    setError("");
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const patient = data.patient.trim();
    const symptoms = data.symptoms.trim();
    if (chosen && !current) return setError("Complete the doctor, date and time, or remove the selection.");
    const all = current ? [...picks, current] : picks;
    if (!all.length) return setError("Choose a doctor, date and time.");
    if (!patient) return setError("Enter the patient's name.");
    onSave(...all.map((p, i) => ({
      id: initial?.id ?? String(Date.now() + i),
      type: initial?.type === "Completed" || initial?.type === "Cancelled" ? "Planned" : (initial?.type ?? "Planned"),
      name: p.name,
      date: p.date,
      time: p.time,
      specialty: p.specialty,
      chamber: p.chamber,
      patient,
      phone: data.phone,
      email: data.email.trim(),
      age: data.age,
      gender: data.gender,
      symptoms,
      note: [`${p.chamber} chamber`, patient, data.age && `${data.age} yrs`, data.gender, data.phone, symptoms].filter(Boolean).join(" | "),
    })));
  };  const [group, setGroup] = useState("All");
  const groups = ["All", ...Array.from(new Set(doctors.map((d) => d.specialty)))];
  const box = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-6";
  const step = (number: number, title: string, done?: boolean) => (
    <h3 className="mb-4 flex items-center gap-3 text-base font-extrabold text-[#0A2D4D]">
      <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs text-white ${done ? "bg-emerald-500" : "bg-[#0A2D4D]"}`}>{done ? "✓" : number}</span>
      {title}
    </h3>
  );
  return (
    <form onSubmit={submit} autoComplete="off" className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4">
        <section className={box}>
          {step(1, "Choose your doctor", !!doctor)}
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={chosen === "other"} onClick={() => { setChosen("other"); setDate(""); setTime(""); setError(""); }} className={`order-last rounded-full border border-dashed px-3 py-1.5 text-xs font-bold ${chosen === "other" ? "border-[#0B6FAE] bg-sky-50 text-[#0B6FAE]" : "border-slate-400 text-[#0A2D4D]"}`}>+ Other doctor</button>
            {groups.map((g) => (
              <button key={g} type="button" aria-pressed={group === g} onClick={() => { setGroup(g); if (chosen === "other") setChosen(""); }} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${group === g && chosen !== "other" ? "border-[#0B6FAE] bg-sky-50 text-[#0B6FAE]" : "border-slate-200 text-slate-500"}`}>{g}</button>
            ))}
          </div>
          {chosen === "other" && (
            <div className="mt-4 grid gap-3 rounded-xl border border-dashed border-[#0B6FAE] bg-sky-50/50 p-4 sm:grid-cols-3">              <button type="button" onClick={() => {
                const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
                setOther({
                  name: `Dr. ${pick(["Ayesha", "Rakib", "Nabila", "Fahim", "Tasnim", "Sabbir", "Mehjabin", "Arman"])} ${pick(["Rahman", "Karim", "Hasan", "Ahmed", "Chowdhury", "Sultana", "Islam", "Haque"])} (Demo)`,
                  specialty: pick(["Cardiology", "Neurology", "Pediatrics", "Orthopedics", "Dermatology", "ENT", "Gynecology", "General Medicine"]),
                  chamber: `Demo Chamber, ${pick(["Gulshan", "Dhanmondi", "Banani", "Uttara", "Mirpur", "Mohammadpur"])}`,
                });
                setDate("");
                setTime("");
                setError("");
              }} className="justify-self-start rounded-lg border border-[#0B6FAE] bg-white px-4 py-2 text-xs font-bold text-[#0B6FAE] sm:col-span-3">Auto fill sample doctor</button>
              {([["name", "Doctor name", "Dr. ..."], ["specialty", "Specialty", "e.g. ENT"], ["chamber", "Chamber or hospital", "e.g. area or hospital"]] as const).map(([field, label, hint]) => (
                <label key={field} className="text-xs font-bold text-[#0A2D4D]">
                  {label}
                  <input value={other[field]} placeholder={hint} onChange={(e) => { setOther({ ...other, [field]: e.target.value }); setError(""); }} className={input} />
                </label>
              ))}
            </div>
          )}
          <div className={`mt-4 max-h-72 gap-3 overflow-y-auto p-1 sm:grid-cols-2 ${chosen === "other" ? "hidden" : "grid"}`}>
            {doctors.filter((d) => group === "All" || d.specialty === group).map((d) => (
              <button key={d.name} type="button" aria-pressed={chosen === d.name} onClick={() => { setChosen(d.name); setDate(""); setTime(""); setError(""); }} className={`flex items-center gap-3 rounded-xl border p-3 text-left transition hover:border-[#0B6FAE] ${chosen === d.name ? "border-[#0B6FAE] bg-sky-50 ring-2 ring-sky-100" : "border-slate-200"}`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-extrabold text-[#0A2D4D]">{d.name.split(" ").slice(1).map((w) => w[0]).join("")}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-[#0A2D4D]">{d.name}</span>
                  <span className="block text-xs text-slate-500">{d.specialty}, {d.chamber}</span>
                  <span className="block text-xs text-slate-500">{d.label}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className={box}>
          {step(2, "Pick date and time", !!validTime)}
          {!doctor && <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-sm text-slate-500">Choose a doctor first.</p>}
          {doctor && (
            <>
              <p className="flex items-center gap-2 text-xs text-slate-500"><Clock size={14} /> {doctor.label}, {doctor.hours}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {dates.map((day) => (
                  <button key={day} type="button" aria-pressed={validDate === day} onClick={() => { setDate(day); setTime(""); setError(""); }} className={chip(validDate === day)}>
                    {new Date(`${day}T12:00`).toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" })}
                  </button>
                ))}
              </div>
            </>
          )}
          {validDate && (
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-4">
              {times.map((slot) => (
                <button key={slot} type="button" disabled={!free(validDate, slot)} aria-pressed={validTime === slot} onClick={() => { setTime(slot); setError(""); }} className={chip(validTime === slot)}>{clock(slot)}</button>
              ))}
            </div>
          )}
        </section>
        <section className={box}>
          {step(3, "Patient details")}
          <div className="grid gap-4 sm:grid-cols-6">
            <Field label="Patient full name" required>
              <input name="patient" required defaultValue={initial?.patient} placeholder="Enter patient name" className={input} />
            </Field>
            <Field label="Mobile number" required>
              <input name="phone" type="tel" required pattern="01[3-9][0-9]{8}" maxLength={11} title="11 digit number, e.g. 017XXXXXXXX" defaultValue={initial?.phone} placeholder="017XXXXXXXX" className={input} />
            </Field>
            <Field label="Email (optional)">
              <input name="email" type="email" defaultValue={initial?.email} placeholder="patient@example.com" className={input} />
            </Field>
            <Field label="Age" wide="sm:col-span-1">
              <input name="age" type="number" min={0} max={120} defaultValue={initial?.age} className={input} />
            </Field>
            <Field label="Gender" wide="sm:col-span-2">
              <select name="gender" defaultValue={initial?.gender ?? "Male"} className={input}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Symptoms or note (optional)" wide="sm:col-span-6">
              <textarea name="symptoms" rows={3} maxLength={200} defaultValue={initial?.symptoms} placeholder="Reason for visit..." className={input} />
            </Field>
          </div>
        </section>
      </div>
      <aside style={{ background: "linear-gradient(160deg, #0A2D4D, #0B4A75)" }} className="overflow-hidden rounded-3xl text-white shadow-xl lg:sticky lg:top-28">
        <div className="p-6 pb-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold">{initial ? "Update appointment" : "Your appointment"}</h3>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{[doctor, validDate, validTime].filter(Boolean).length}/3</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {[doctor, validDate, validTime].map((done, i) => (
              <span key={i} className={`h-1.5 rounded-full transition ${done ? "bg-emerald-400" : "bg-white/15"}`} />
            ))}
          </div>
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/10 p-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-sm font-extrabold text-[#0A2D4D]">
              {doctor ? doctor.name.replace("(Demo)", "").replace(/^Dr\.?\s*/i, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("") : "?"}
            </span>
            <div className="min-w-0">
              <p className="font-extrabold">{doctor?.name ?? "No doctor selected"}</p>
              <p className="text-xs text-white/70">{doctor ? doctor.specialty : "Start with step 1"}</p>
              {doctor && <p className="mt-1 flex items-center gap-1 text-xs text-white/70"><MapPin size={12} /> {doctor.chamber}</p>}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/15 p-3">
              <p className="flex items-center gap-1.5 text-xs text-white/60"><CalendarCheck size={13} /> Date</p>
              <p className="mt-1 text-sm font-extrabold">{validDate ? new Date(`${validDate}T12:00`).toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" }) : "Not set"}</p>
            </div>
            <div className="rounded-2xl border border-white/15 p-3">
              <p className="flex items-center gap-1.5 text-xs text-white/60"><Clock size={13} /> Time</p>
              <p className="mt-1 text-sm font-extrabold">{validTime ? clock(validTime) : "Not set"}</p>
            </div>
          </div>
        </div>
        <div className="border-t border-dashed border-white/25 p-6 pt-4">
          <p className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-white/70"><Wallet size={15} /> Consultation fee</span>
            <span className={doctor?.fee ? "text-2xl font-extrabold" : "text-sm font-bold"}>{doctor?.fee ? `৳${doctor.fee}` : "Ask chamber"}</span>
          </p>
          {!initial && current && (
            <button type="button" onClick={addMore} className="mt-3 w-full rounded-2xl border border-dashed border-white/50 py-3 text-sm font-bold">+ Add another doctor</button>
          )}
          {picks.length > 0 && (
            <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
              <p className="flex justify-between text-xs text-white/60"><span>Added: {picks.length}</span><span>Total fee: ৳{picks.reduce((sum, p) => sum + p.fee, current?.fee ?? 0)}</span></p>
              {picks.map((p, i) => (
                <div key={`${p.date}${p.time}`} className="flex items-center justify-between gap-2 rounded-xl bg-white/10 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{p.name}</p>
                    <p className="text-xs text-white/60">{new Date(`${p.date}T12:00`).toLocaleDateString("en-US", { day: "numeric", month: "short" })}, {clock(p.time)}</p>
                  </div>
                  <button type="button" aria-label={`Remove ${p.name}`} onClick={() => setPicks(picks.filter((_, x) => x !== i))} className="px-2 text-sm font-bold text-white/70">✕</button>
                </div>
              ))}
            </div>
          )}{error && <p role="alert" className="mt-3 rounded-xl bg-white p-3 text-sm font-bold text-rose-600">{error}</p>}
          <button type="submit" style={{ background: validTime || (!doctor && picks.length) ? "#34D399" : "#FFFFFF" }} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-extrabold text-[#0A2D4D] transition hover:-translate-y-0.5">
            <CalendarCheck size={18} />
            {!doctor && picks.length ? `Save ${picks.length} appointment${picks.length > 1 ? "s" : ""}` : !doctor ? "Choose a doctor" : !validDate ? "Pick a date" : !validTime ? "Pick a time" : initial ? "Update appointment" : picks.length ? `Save ${picks.length + 1} appointments` : "Save appointment"}
          </button>
          <p className="mt-3 text-center text-xs text-white/60">Contact the chamber to confirm your booking.</p>
        </div>
      </aside>
    </form>
  );
}
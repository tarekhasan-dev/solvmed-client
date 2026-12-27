"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarCheck, CheckCircle2, Download, Package, X } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
type Props = { pack: { name: string; group: string; price: number }; color: string; onClose: () => void };
type Row = Record<string, string>;
const slots = [
  { value: "09:00", end: "12:00", label: "Morning", range: "9 AM - 12 PM" },
  { value: "14:00", end: "17:00", label: "Afternoon", range: "2 PM - 5 PM" },
  { value: "18:00", end: "21:00", label: "Evening", range: "6 PM - 9 PM" },
];
const conditions = ["Diabetes", "High blood pressure", "Heart disease", "Kidney disease", "Pregnancy", "Blood thinner"];
const titles = ["Patient", "Schedule", "Review"];
const input = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-[#0B6FAE] focus:ring-4 focus:ring-sky-100";
const chip = (on: boolean) => `rounded-xl border px-3 py-2 text-xs font-bold transition disabled:opacity-35 ${on ? "border-[#0B6FAE] bg-sky-50 ring-2 ring-sky-100" : "border-slate-200"}`;
function Field({ label, wide, children }: { label: string; wide?: string; children: ReactNode }) {
  return <label className={`block text-xs font-bold ${wide ?? "sm:col-span-3"}`}>{label}{children}</label>;
}
export default function PackageBooking({ pack, color, onClose }: Props) {
  const today = new Date().toLocaleDateString("en-CA");
  const fit = /female/i.test(pack.name) ? "Female" : /\bmale\b/i.test(pack.name) ? "Male" : "";
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [family, setFamily] = useState<Row[]>([]);
  const [who, setWho] = useState("Myself");
  const [f, setF] = useState({ patient: "", phone: "", mail: "", age: "", gender: fit || "Male", date: "", time: "", place: "Center visit", address: "", symptoms: "", medicines: "" });
  const [health, setHealth] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<Row | null>(null);
  const price = `৳${pack.price.toLocaleString("en-US")}`;
  const set = (key: keyof typeof f, value: string) => {
    setF((old) => ({ ...old, [key]: value }));
    setError("");
  };
  useEffect(() => {
    getCurrentUser().then((r) => {
      if (!r.user) return;
      setEmail(r.user.email);
      setF((old) => ({ ...old, mail: old.mail || r.user!.email }));
      try { setFamily(JSON.parse(localStorage.getItem(`solvmed_${r.user.email}_family`) ?? "[]")); } catch { setFamily([]); }
    }).catch(() => {});
  }, []);
  const choose = (value: string) => {
    const member = family.find((m) => m.id === value);
    setWho(value);
    setF((old) => ({
      ...old,
      patient: member?.name ?? "",
      age: member?.date ? String(Math.floor((Date.now() - Date.parse(member.date)) / 31557600000)) : "",
      gender: member?.type === "Mother" ? "Female" : member?.type === "Father" ? "Male" : old.gender,
    }));
  };
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(`${today}T12:00`);
    day.setDate(day.getDate() + i);
    return day.toLocaleDateString("en-CA");
  });
  const open = (day: string, end: string) => day !== today || new Date().toTimeString().slice(0, 5) < end;
  const show = (day: string) => new Date(`${day}T12:00`).toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
  const slot = slots.find((s) => s.value === f.time);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step === 0 && !f.patient.trim()) return setError("Enter the patient's name.");
    if (step === 1 && (!f.date || !slot || !open(f.date, slot.end))) return setError("Choose an available date and time slot.");
    if (step === 1 && f.place === "Home sample" && !f.address.trim()) return setError("Enter the collection address.");
    if (step < 2) {
      setError("");
      return setStep(step + 1);
    }
    if (!email) return setError("Please log in to save this package.");
    const key = `solvmed_${email}_appointments`;
    const list: Row[] = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (list.some((v) => v.type === "Planned" && v.name === pack.name && v.date === f.date && v.patient === f.patient.trim())) return setError("This package is already planned for this patient on that date.");
    const item: Row = {
      id: String(Date.now()),
      type: "Planned",
      name: pack.name,
      date: f.date,
      time: f.time,
      patient: f.patient.trim(),
      phone: f.phone,
      email: f.mail.trim(),
      age: f.age,
      gender: f.gender,
      symptoms: f.symptoms.trim(),
      note: [`Health package ${price}`, f.patient.trim(), f.age && `${f.age} yrs`, f.gender, f.phone, f.place, f.address.trim(), health.join(", "), f.medicines.trim(), f.symptoms.trim()].filter(Boolean).join(" | "),
    };
    localStorage.setItem(key, JSON.stringify([...list, item]));
    setSaved(item);
  };
  const download = () => {
    const start = `${f.date.replace(/-/g, "")}T${f.time.replace(":", "")}00`;
    const file = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SolvMed//EN", "BEGIN:VEVENT", `UID:${saved!.id}@solvmed`, `DTSTAMP:${start}`, `DTSTART:${start}`, "DURATION:PT1H", `SUMMARY:${pack.name}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
    link.download = "health-package.ics";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return (
    <div role="dialog" aria-modal="true" aria-label={`Book ${pack.name}`} className="fixed inset-0 z-[110] overflow-y-auto bg-slate-900/60 p-4 text-[#0A2D4D]">
      <div className="mx-auto my-6 max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className={`p-5 text-white ${color}`}>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20"><Package size={24} /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-extrabold leading-tight">{pack.name}</h2>
              <p className="text-xs text-white/80">{pack.group} package, {price}</p>
            </div>
            <button type="button" aria-label="Close" onClick={onClose} className="rounded-full bg-white/20 p-2"><X size={18} /></button>
          </div>
          <ol className="mt-4 grid grid-cols-3 gap-2">
            {titles.map((title, i) => (
              <li key={title}>
                <span className={`block h-1.5 rounded-full ${saved || i <= step ? "bg-white" : "bg-white/25"}`} />
                <span className="mt-1 block text-xs font-bold">{i + 1}. {title}</span>
              </li>
            ))}
          </ol>
        </div>
        {saved ? (
          <div role="status" className="p-8 text-center">
            <CheckCircle2 size={52} className="mx-auto text-emerald-600" />
            <p className="mt-3 text-lg font-extrabold">Plan saved</p>
            <p className="text-sm text-slate-500">Reference SM-{saved.id.slice(-6)}</p>
            <p className="mt-2 text-sm font-bold">{show(f.date)}, {slot?.range}</p>
            <p className="mt-1 text-xs text-slate-500">Contact the center to confirm your booking.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={download} className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold"><Download size={16} /> Add to calendar</button>
              <Link href="/dashboard/patient/appointments" className={`rounded-xl px-5 py-3 text-sm font-bold text-white ${color}`}>View appointments</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4 p-5 sm:grid-cols-6">
            {step === 0 && (
              <>
                <div className="flex flex-wrap gap-2 sm:col-span-6">
                  <button type="button" onClick={() => choose("Myself")} className={chip(who === "Myself")}>Myself</button>
                  {family.map((m) => <button key={m.id} type="button" onClick={() => choose(m.id)} className={chip(who === m.id)}>{m.name} ({m.type})</button>)}
                </div>
                <Field label="Patient full name *"><input required value={f.patient} onChange={(e) => set("patient", e.target.value)} className={input} /></Field>
                <Field label="Mobile number *"><input type="tel" required pattern="01[3-9][0-9]{8}" maxLength={11} title="11 digit number, e.g. 017XXXXXXXX" placeholder="017XXXXXXXX" value={f.phone} onChange={(e) => set("phone", e.target.value)} className={input} /></Field>
                <Field label="Email (optional)"><input type="email" value={f.mail} onChange={(e) => set("mail", e.target.value)} className={input} /></Field>
                <Field label="Age *" wide="sm:col-span-1"><input type="number" required min={0} max={120} value={f.age} onChange={(e) => set("age", e.target.value)} className={input} /></Field>
                <Field label="Gender" wide="sm:col-span-2">
                  <select value={f.gender} onChange={(e) => set("gender", e.target.value)} className={input}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </Field>
                {fit && f.gender !== fit && <p className="rounded-xl bg-amber-50 p-3 text-xs font-bold text-amber-700 sm:col-span-6">This package is designed for {fit.toLowerCase()} patients. Check with the center.</p>}
              </>
            )}
            {step === 1 && (
              <>
                <div className="sm:col-span-6">
                  <p className="text-xs font-bold">Date *</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {days.map((day) => <button key={day} type="button" disabled={!slots.some((s) => open(day, s.end))} onClick={() => { set("date", day); set("time", ""); }} className={chip(f.date === day)}>{show(day)}</button>)}
                  </div>
                </div>
                <div className="sm:col-span-6">
                  <p className="text-xs font-bold">Time slot *</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {slots.map((s) => (
                      <button key={s.value} type="button" disabled={!f.date || !open(f.date, s.end)} onClick={() => set("time", s.value)} className={chip(f.time === s.value)}>
                        {s.label}
                        <span className="block font-normal text-slate-500">{s.range}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:col-span-6">
                  {["Center visit", "Home sample"].map((place) => <button key={place} type="button" onClick={() => set("place", place)} className={chip(f.place === place)}>{place}</button>)}
                </div>
                {f.place === "Home sample" && (
                  <Field label="Collection address *" wide="sm:col-span-6">
                    <textarea required rows={2} value={f.address} onChange={(e) => set("address", e.target.value)} className={input} />
                    <span className="font-normal text-slate-500">Home collection is a request. The center must confirm it.</span>
                  </Field>
                )}
              </>
            )}
            {step === 2 && (
              <>
                <div className="sm:col-span-6">
                  <p className="text-xs font-bold">Do any of these apply?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {conditions.map((item) => <button key={item} type="button" aria-pressed={health.includes(item)} onClick={() => setHealth(health.includes(item) ? health.filter((x) => x !== item) : [...health, item])} className={chip(health.includes(item))}>{item}</button>)}
                  </div>
                </div>
                {health.length > 0 && <p className="rounded-xl bg-amber-50 p-3 text-xs font-bold text-amber-700 sm:col-span-6">Ask your doctor before fasting and tell the center about these.</p>}
                <Field label="Current medicines (optional)"><input value={f.medicines} onChange={(e) => set("medicines", e.target.value)} className={input} /></Field>
                <Field label="Symptoms (optional)"><input maxLength={200} value={f.symptoms} onChange={(e) => set("symptoms", e.target.value)} className={input} /></Field>
                <dl className="divide-y divide-slate-100 rounded-2xl bg-slate-50 px-4 text-xs sm:col-span-6">
                  {[["Patient", `${f.patient}, ${f.age} yrs, ${f.gender}`], ["Mobile", f.phone], ["Schedule", `${show(f.date)}, ${slot?.range}`], ["Sample", f.place], ["Price", price]].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3 py-2.5">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="text-right font-extrabold">{value}</dd>
                    </div>
                  ))}
                </dl>
                <label className="flex gap-2 text-xs sm:col-span-6"><input type="checkbox" required /> I understand this saves a plan on this browser and does not confirm a booking.</label>
              </>
            )}
            {error && <p role="alert" className="text-sm font-bold text-rose-600 sm:col-span-6">{error}</p>}
            <div className="flex gap-3 border-t border-slate-100 pt-4 sm:col-span-6">
              {step > 0 && <button type="button" onClick={() => { setStep(step - 1); setError(""); }} className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 text-sm font-bold"><ArrowLeft size={16} /> Back</button>}
              <button type="submit" className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold text-white ${color}`}>
                {step < 2 ? <>Continue <ArrowRight size={16} /></> : <><CalendarCheck size={17} /> Save booking plan</>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
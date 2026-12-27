"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, ArrowRight, Baby, Bone, Brain, CheckCircle2, HeartPulse, Phone, Sparkles, Stethoscope, TriangleAlert } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const tabs = ["Doctors", "Before your visit", "Warning signs"];
type Doctor = { _id: string; name: string; department: string; experience?: number; fee?: number; rating?: number; chamber?: { days: number[]; time: string } };
const photo = (name: string) => `/images/doctors/${name.toLowerCase().replace(/^dr[.\s_-]*/, "").trim().replace(/[^a-z0-9]+/g, "-")}.jpg`;
const problems = [
  { label: "Chest pain or palpitations", icon: HeartPulse, match: /cardio/i,
    prepare: ["Previous ECG and Echo reports", "Blood pressure and sugar readings", "List of current medicines", "Note when the pain starts and how long it lasts"],
    warning: ["Chest pain or pressure that is severe or lasts more than a few minutes", "Pain spreading to the arm, jaw or back", "Shortness of breath, sweating or fainting"] },
  { label: "Skin rash or itching", icon: Sparkles, match: /derma/i,
    prepare: ["Photos of how the rash changed", "Names of creams or medicines already used", "Any new food, soap or cosmetic", "Known allergies"],
    warning: ["Swelling of the face, lips or throat", "Difficulty breathing", "Blistering or peeling skin with fever"] },
  { label: "Child's fever or cough", icon: Baby, match: /p(a)?ediatric/i,
    prepare: ["Temperature readings with time", "Vaccination card", "Child's current weight", "Medicines already given"],
    warning: ["Fever in a baby under 3 months", "Fast or difficult breathing", "Fits, unusual sleepiness or unable to drink"] },
  { label: "Headache or dizziness", icon: Brain, match: /neuro/i,
    prepare: ["How often the headache comes", "What makes it better or worse", "Blood pressure readings", "Previous scan reports"],
    warning: ["Sudden, very severe headache", "Face drooping, weak arm or unclear speech", "Fainting, fits or confusion"] },
  { label: "Joint or back pain", icon: Bone, match: /ortho/i,
    prepare: ["Old X-ray or MRI reports", "When and how the pain started", "Movements that increase the pain", "Painkillers you have taken"],
    warning: ["Unable to stand or move a limb after injury", "New loss of bladder or bowel control", "Hot, swollen joint with fever"] },
  { label: "Women's health", icon: Activity, match: /gyn/i,
    prepare: ["Date of your last period", "Previous ultrasound reports", "List of current medicines", "Questions you want to ask"],
    warning: ["Heavy bleeding", "Severe lower abdominal pain", "Bleeding or pain during pregnancy"] },
  { label: "Fever or weakness", icon: Stethoscope, match: /medicine|general/i,
    prepare: ["Temperature readings with time", "Recent test reports", "List of current medicines", "Recent travel or contact with a sick person"],
    warning: ["Difficulty breathing", "Confusion or fainting", "Severe abdominal pain, bleeding or repeated vomiting"] },
];
export default function SymptomFinder() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [picked, setPicked] = useState("");
  const [tab, setTab] = useState(tabs[0]);
  useEffect(() => {
    fetch(`${API}/api/doctors?limit=50`)
      .then((res) => res.json())
      .then((data) => {
        const all: Doctor[] = data.doctors ?? [];
        setDoctors(all.filter((d, i) => all.findIndex((x) => x.name === d.name) === i));
      })
      .catch(() => {});
  }, []);
  const options = problems.filter((p) => doctors.some((d) => p.match.test(d.department)));
  if (!options.length) return null;
  const current = options.find((p) => p.label === picked) ?? options[0];
  const today = new Date().getDay();
  const sits = (d: Doctor) => Boolean(d.chamber?.days.includes(today));
  const all = doctors.filter((d) => current.match.test(d.department)).sort((a, b) => Number(sits(b)) - Number(sits(a)));
  const fees = all.map((d) => d.fee ?? 0).filter(Boolean);
  const stats = [
    ["Doctors", String(all.length)],
    ["Sitting today", String(all.filter(sits).length)],
    ["Fee from", fees.length ? `\u09F3${Math.min(...fees)}` : "-"],
  ];
  return (
    <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60">
      <div className="bg-gradient-to-r from-[#0A2D4D] to-[#0B6FAE] p-5 text-white sm:px-7">
        <h3 className="text-xl font-extrabold">Find care by symptom</h3>
        <p className="mt-1 text-sm text-sky-100">Choose a problem to see the department, doctors and how to prepare. This is not a diagnosis.</p>
      </div>
      <div className="grid md:grid-cols-[250px_1fr]">
        <div className="border-b border-slate-100 p-3 md:border-b-0 md:border-r">
          {options.map((item) => {
            const on = item.label === current.label;
            return (
              <button key={item.label} type="button" aria-pressed={on} onClick={() => setPicked(item.label)} className={`relative flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold transition-colors ${on ? "text-white" : "text-slate-600 hover:bg-slate-50"}`}>
                {on && <motion.span layoutId="problem" className="absolute inset-0 rounded-2xl bg-[#0A2D4D]" />}
                <item.icon size={17} className="relative shrink-0" />
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
          <a href="tel:999" className="mt-3 flex items-center gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700"><Phone size={17} /> Emergency: 999</a>
        </div>
        <div className="min-w-0 bg-gradient-to-br from-white to-sky-50 p-5 sm:p-7">
          <p className="text-2xl font-extrabold">{all[0].department}</p>
          <dl className="mt-4 grid grid-cols-3 gap-3">
            {stats.map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-100 bg-white p-3">
                <dd className="text-xl font-extrabold text-[#0B6FAE]">{value}</dd>
                <dt className="text-[11px] text-slate-500">{label}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex gap-5 overflow-x-auto border-b border-slate-200">
            {tabs.map((name) => (
              <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className={`relative whitespace-nowrap pb-3 text-sm font-bold ${tab === name ? "text-[#0B6FAE]" : "text-slate-400"}`}>
                {name}
                {tab === name && <motion.span layoutId="tabline" className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0B6FAE]" />}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={current.label + tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="mt-5 min-h-[260px]">
              {tab === "Doctors" && (
                <ul className="space-y-3">
                  {all.slice(0, 3).map((d) => (
                    <li key={d._id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:border-sky-300 hover:shadow-md">
                      <div className="flex flex-wrap items-center gap-4">
                        <img src={photo(d.name)} alt="" className="h-16 w-16 rounded-2xl bg-slate-100 object-cover object-top" />
                        <div className="min-w-[160px] flex-1">
                          <p className="text-sm font-extrabold">{d.name}</p>
                          <p className="text-xs text-slate-500">{[d.experience && `${d.experience}+ yrs`, d.fee && `\u09F3${d.fee}`, d.rating && `\u2605 ${d.rating.toFixed(1)}`].filter(Boolean).join("  |  ")}</p>
                          <p className={`mt-1 text-xs font-bold ${sits(d) ? "text-emerald-600" : "text-slate-400"}`}>{sits(d) ? "Sits today" : "Not sitting today"}{d.chamber ? `, ${d.chamber.time}` : ""}</p>
                        </div>
                        <Link href={`/doctors/${d._id}`} className="flex items-center gap-2 rounded-full bg-[#0B6FAE] px-5 py-2.5 text-xs font-bold text-white transition hover:brightness-110">Book visit <ArrowRight size={14} /></Link>
                      </div>
                      <div className="mt-3 grid grid-cols-7 gap-1">
                        {week.map((day, n) => (
                          <span key={day} className={`rounded-lg py-1 text-center text-[10px] font-bold ${d.chamber?.days.includes(n) ? "bg-[#0B6FAE] text-white" : "bg-slate-100 text-slate-400"} ${n === today ? "ring-2 ring-emerald-400" : ""}`}>{day}</span>
                        ))}
                      </div>
                    </li>
                  ))}
                  <li><Link href="/doctors" className="text-xs font-bold text-[#0B6FAE] underline">See all doctors</Link></li>
                </ul>
              )}
              {tab === "Before your visit" && (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {current.prepare.map((item) => <li key={item} className="flex gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-sm"><CheckCircle2 size={18} className="shrink-0 text-[#0B6FAE]" />{item}</li>)}
                </ul>
              )}
              {tab === "Warning signs" && (
                <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-rose-800">
                  <p className="text-sm font-extrabold">Do not wait for an appointment if you notice:</p>
                  <ul className="mt-3 space-y-3">
                    {current.warning.map((item) => <li key={item} className="flex gap-3 text-sm"><TriangleAlert size={17} className="shrink-0" />{item}</li>)}
                  </ul>
                  <a href="tel:999" className="mt-5 inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-bold text-white"><Phone size={14} /> Call 999</a>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
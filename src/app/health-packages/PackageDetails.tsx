"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import SmartTools from "./SmartTools";
import { ArrowLeft, CalendarCheck, CheckCircle2, ChevronDown, Clock, FileText, Home, Pill, Sunrise, Tag } from "lucide-react";
type Props = { pack: { name: string; group: string; price: number; old: number; image?: string }; onClose: () => void; onBook: () => void };
const colors: Record<string, string> = { Executive: "#0A2D4D", Diabetic: "#C2410C", Family: "#6D28D9", "Full Body": "#047857" };
const panels = {
  blood: ["Complete Blood Count", "Infection and anaemia signs", ["Hemoglobin", "WBC and differential count", "Platelet count", "ESR"]],
  sugar: ["Diabetes Screening", "Blood sugar control", ["Fasting blood sugar", "Blood sugar 2 hours after meal", "HbA1c"]],
  lipid: ["Lipid Profile", "Heart risk markers", ["Total cholesterol", "Triglycerides", "HDL and LDL"]],
  liver: ["Liver Function", "Liver health", ["SGPT and SGOT", "Bilirubin", "Alkaline phosphatase"]],
  kidney: ["Kidney Function", "Kidney health", ["Serum creatinine", "Blood urea", "Urine routine"]],
  doctor: ["Doctor Review", "Report explained", ["Blood pressure and BMI", "ECG", "Report consultation"]],
} as const;
const plans: Record<string, { about: string; who: string[]; tests: (keyof typeof panels)[] }> = {
  Executive: { about: "A routine screening for working adults that looks at blood, sugar, heart risk, liver and kidney health.", who: ["Working adults", "Yearly check up", "Pre-employment"], tests: ["blood", "sugar", "lipid", "liver", "kidney", "doctor"] },
  Diabetic: { about: "A focused check of blood sugar for people who have diabetes or want to screen for it.", who: ["Known diabetes", "Family history", "Frequent thirst"], tests: ["sugar"] },
  Family: { about: "A basic screening to follow the common health markers of family members.", who: ["Parents", "Adults at home", "Yearly check up"], tests: ["blood", "sugar", "kidney", "doctor"] },
  "Full Body": { about: "A broad screening that covers the main organ functions in one visit.", who: ["Adults over 35", "Long gap since last test", "Yearly check up"], tests: ["blood", "sugar", "lipid", "liver", "kidney", "doctor"] },
};
const guides = [
  { icon: Clock, title: "Fasting", text: "Usually 8 to 12 hours before fasting tests. Plain water is fine." },
  { icon: Sunrise, title: "Sample time", text: "Fasting samples are best given in the morning. Confirm the time with the center." },
  { icon: Pill, title: "Medicines", text: "Ask your doctor before fasting if you have diabetes or take regular medicine." },
  { icon: FileText, title: "Past records", text: "Bring previous prescriptions and reports for comparison." },
];
const steps = [["Plan", "Save your preferred date and time."], ["Confirm", "Contact the center to confirm the booking and price."], ["Sample", "Give your sample at the center."], ["Review", "Discuss the report with a doctor."]];
const tabs = ["Overview", "Tests", "Process", "Smart tools"];
const box = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm";
const taka = (n: number) => `৳${n.toLocaleString("en-US")}`;
export default function PackageDetails({ pack, onClose, onBook }: Props) {
  const [tab, setTab] = useState("Overview");
  const [done, setDone] = useState<string[]>([]);
  const [opened, setOpened] = useState<string[]>([]);
  const plan = plans[pack.group];
  const color = colors[pack.group];
  const save = pack.old > pack.price ? pack.old - pack.price : 0;
  const total = plan.tests.reduce((sum, id) => sum + panels[id][2].length, 0);
  const allOpen = opened.length === plan.tests.length;
  const toggle = (items: string[], item: string) => (items.includes(item) ? items.filter((x) => x !== item) : [...items, item]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", key);
    };
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={pack.name} className="fixed inset-0 z-[100] overflow-y-auto bg-slate-50 text-[#0A2D4D]">
      <header className="px-4 pb-16 pt-6 text-white" style={{ background: `linear-gradient(120deg, ${color}, #0A2D4D)` }}>
        <div className="mx-auto max-w-5xl">
          <button type="button" onClick={onClose} className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold"><ArrowLeft size={16} /> Back to packages</button>
          <h2 className="mt-5 text-2xl font-extrabold md:text-4xl">{pack.name}</h2>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
            {[`${pack.group} package`, `${plan.tests.length} test groups`, `${total} checks`].map((item) => <span key={item} className="rounded-full border border-white/30 bg-white/10 px-3 py-1.5">{item}</span>)}
          </div>
        </div>
      </header>
      <div className="mx-auto -mt-8 grid max-w-5xl items-start gap-5 px-4 pb-10 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-4">
          {pack.image && <img src={pack.image} alt={pack.name} className="h-44 w-full rounded-3xl object-cover shadow-sm" />}
          <div className={`${box} text-center`}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Package price</p>
            {save > 0 && <p className="mt-2 text-sm font-bold text-rose-500">Regular: <span className="line-through">{taka(pack.old)}</span></p>}
            <p className="mt-1 text-4xl font-extrabold text-emerald-700">{taka(pack.price)}</p>
            {save > 0 && <p className="mx-auto mt-2 flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700"><Tag size={12} /> Save {taka(save)}</p>}
            <button type="button" onClick={onBook} style={{ background: color }} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white transition hover:-translate-y-0.5"><CalendarCheck size={17} /> Book this package</button>
          </div>
          <div className="rounded-3xl border border-sky-100 bg-sky-50 p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold">Patient preparation</h3>
              <span className="text-xs font-bold text-[#0B6FAE]">{done.length}/{guides.length} ready</span>
            </div>
            <progress value={done.length} max={guides.length} aria-label="Preparation progress" className="mt-2 h-2 w-full accent-emerald-600" />
            <div className="mt-3 space-y-2">
              {guides.map(({ icon: Icon, title, text }) => (
                <label key={title} className={`flex cursor-pointer gap-3 rounded-2xl border p-3 transition ${done.includes(title) ? "border-emerald-300 bg-emerald-50" : "border-transparent bg-white"}`}>
                  <Icon size={17} className="mt-0.5 shrink-0 text-[#0B6FAE]" />
                  <span className="flex-1 text-xs leading-relaxed text-slate-600"><strong className="block text-sm text-[#0A2D4D]">{title}</strong>{text}</span>
                  <input type="checkbox" checked={done.includes(title)} onChange={() => setDone(toggle(done, title))} className="h-4 w-4 accent-emerald-600" />
                </label>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-gradient-to-br from-[#071E35] to-[#0B6FAE] p-5 text-center text-white">
            <Home size={28} className="mx-auto" />
            <h3 className="mt-2 font-extrabold uppercase">Need sample collection at home?</h3>
            <p className="mt-2 text-xs text-white/80">Availability, area and charge must be confirmed before booking.</p>
            <Link href="/contact" className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0A2D4D]">Ask SolvMed</Link>
          </div>
        </aside>
        <div className="space-y-4">
          <div role="tablist" className="grid grid-cols-2 gap-1 sm:grid-cols-4 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            {tabs.map((name) => (
              <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)} style={tab === name ? { background: color } : undefined} className={`rounded-xl py-2.5 text-sm font-bold ${tab === name ? "text-white" : "text-slate-500"}`}>{name}</button>
            ))}
          </div>
          {tab === "Smart tools" && <SmartTools group={pack.group} color={color} plans={plans} panels={panels} />}

          {tab === "Overview" && (
            <>
              <section className={box}>
                <h3 className="text-lg font-extrabold">About this package</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{plan.about}</p>
                <h4 className="mt-5 text-sm font-extrabold">Suitable for</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {plan.who.map((item) => <span key={item} className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#0B6FAE]">{item}</span>)}
                </div>
              </section>
              <div className="grid gap-3 sm:grid-cols-3">
                {[["Test groups", plan.tests.length], ["Total checks", total], ["Fasting", "8-12 hrs"]].map(([label, value]) => (
                  <div key={label} className={`${box} text-center`}>
                    <p className="text-2xl font-extrabold">{value}</p>
                    <p className="text-xs text-slate-500">{label}</p>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === "Tests" && (
            <section className={box}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold">Tests usually included</h3>
                <button type="button" onClick={() => setOpened(allOpen ? [] : [...plan.tests])} className="text-xs font-bold text-[#0B6FAE]">{allOpen ? "Close all" : "Open all"}</button>
              </div>
              <div className="mt-4 space-y-2">
                {plan.tests.map((id) => {
                  const [title, purpose, items] = panels[id];
                  const show = opened.includes(id);
                  return (
                    <div key={id} className="overflow-hidden rounded-2xl border border-slate-200">
                      <button type="button" aria-expanded={show} onClick={() => setOpened(toggle(opened, id))} className="flex w-full items-center gap-3 p-4 text-left">
                        <span style={{ background: color }} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white">{items.length}</span>
                        <span className="flex-1">
                          <span className="block text-sm font-extrabold">{title}</span>
                          <span className="block text-xs text-slate-500">{purpose}</span>
                        </span>
                        <ChevronDown size={18} className={`transition ${show ? "rotate-180" : ""}`} />
                      </button>
                      {show && (
                        <ul className="grid gap-2 border-t border-slate-100 bg-slate-50 p-4 sm:grid-cols-2">
                          {items.map((test) => <li key={test} className="flex gap-2 text-xs"><CheckCircle2 size={14} className="shrink-0 text-emerald-600" />{test}</li>)}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-slate-500">This is a general list. Confirm the exact tests with the center.</p>
            </section>
          )}
          {tab === "Process" && (
            <section className={box}>
              <h3 className="text-lg font-extrabold">How your screening works</h3>
              <ol className="mt-4 space-y-4">
                {steps.map(([name, text], i) => (
                  <li key={name} className="flex gap-4">
                    <span style={{ background: color }} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                    <div className="flex-1 rounded-2xl bg-slate-50 p-3">
                      <p className="text-sm font-extrabold">{name}</p>
                      <p className="text-xs text-slate-500">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
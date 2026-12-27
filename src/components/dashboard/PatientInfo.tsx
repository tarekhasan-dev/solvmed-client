"use client";
import { useState } from "react";
import { Apple, ClipboardCheck, Dumbbell, Gauge, Moon, Stethoscope } from "lucide-react";
const readings = [
  ["Blood pressure", "Below 120/80 mmHg", "140/90 or higher is usually considered high"],
  ["Resting pulse", "60 to 100 beats a minute", "Athletes may be lower"],
  ["Body temperature", "About 36.1 to 37.2 °C", "38 °C or higher is a fever"],
  ["Fasting blood sugar", "70 to 99 mg/dL", "126 or higher needs a doctor to check"],
  ["Oxygen level", "95 to 100%", "Below 92% needs urgent care"],
];
const checklist = ["Old prescriptions", "Recent test reports", "List of current medicines", "Allergies written down", "Questions for the doctor"];
const tips = [
  { icon: Apple, title: "Eat well", text: "At least 400 g of fruit and vegetables a day, and under 5 g of salt." },
  { icon: Dumbbell, title: "Stay active", text: "Aim for 150 minutes or more of moderate activity each week." },
  { icon: Moon, title: "Sleep", text: "Most adults need at least 7 hours a night." },
];
const guide = [
  ["Cardiology", "Chest discomfort, high blood pressure, fast or uneven heartbeat"],
  ["Neurology", "Repeated headaches, seizures, numbness or dizziness"],
  ["General Medicine", "Fever, cough, tiredness or when you are not sure"],
  ["Dermatology", "Rash, acne, itching, hair or nail problems"],
  ["Orthopedics", "Joint, bone or back pain and injuries"],
  ["Pediatrics", "Health, growth and vaccines for children"],
];
const card = "rounded-3xl border border-slate-100 bg-white p-6 shadow-sm";
const heading = "flex items-center gap-2 text-lg font-extrabold";
export default function PatientInfo() {
  const [done, setDone] = useState<string[]>([]);
  const toggle = (item: string) => setDone((list) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]));
  return (
    <>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className={card}>
          <h2 className={heading}><Gauge size={19} /> Know your numbers</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {readings.map(([name, normal, note]) => (
              <div key={name} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-bold">{name}</p>
                  <p className="text-xs text-slate-500">{note}</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{normal}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">General resting values for adults. Your doctor may set different targets.</p>
        </section>
        <section className={card}>
          <h2 className={heading}><ClipboardCheck size={19} /> Before your visit</h2>
          <p className="mt-1 text-xs text-slate-500">{done.length} of {checklist.length} ready</p>
          <progress value={done.length} max={checklist.length} aria-label="Visit preparation" className="mt-2 h-2 w-full accent-[#0B6FAE]" />
          {checklist.map((item) => (
            <label key={item} className="mt-2 flex cursor-pointer items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm">
              <input type="checkbox" checked={done.includes(item)} onChange={() => toggle(item)} className="h-4 w-4 accent-[#0B6FAE]" />
              {item}
            </label>
          ))}
        </section>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {tips.map(({ icon: Icon, title, text }) => (
          <div key={title} className={`${card} transition hover:-translate-y-1 hover:shadow-lg`}>
            <Icon size={24} className="text-[#0B6FAE]" />
            <h3 className="mt-3 font-bold">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">{text}</p>
          </div>
        ))}
      </div>
      <section className={card}>
        <h2 className={heading}><Stethoscope size={19} /> Which doctor should I see?</h2>
        <div className="mt-4 space-y-2">
          {guide.map(([department, signs]) => (
            <details key={department} className="rounded-2xl bg-slate-50 p-4">
              <summary className="cursor-pointer text-sm font-bold">{department}</summary>
              <p className="mt-2 text-sm text-slate-500">{signs}</p>
              <a href={`/doctors?department=${encodeURIComponent(department)}`} className="mt-2 inline-block text-xs font-bold text-[#0B6FAE]">See {department} doctors</a>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
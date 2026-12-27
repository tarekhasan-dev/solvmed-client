"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Activity, CalendarClock, Download, Droplet, HeartPulse, Phone, Pill, Scale, ShieldAlert, Syringe, Lightbulb, Trash2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
type Item = Record<string, string>;
const card = "flex flex-col rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-lg";
const field = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-300";
const button = "rounded-full bg-[#0A2D4D] px-4 py-2 text-xs font-bold text-white";
function useStored<T>(key: string, start: T) {
  const [value, setValue] = useState<T>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? start; } catch { return start; }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}
function Card({ title, icon: Icon, tone, children }: { title: string; icon: typeof Pill; tone: string; children: ReactNode }) {
  return (
    <section className={card}>
      <h3 className="mb-4 flex items-center gap-3 font-extrabold"><span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tone}`}><Icon size={19} /></span>{title}</h3>
      {children}
    </section>
  );
}
function readForm(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.currentTarget)) as Item;
  e.currentTarget.reset();
  return { ...data, id: String(Date.now()) } as Item;
}
function Trend({ values }: { values: number[] }) {
  if (values.length < 2) return <p className="text-xs text-slate-400">Add 2 readings to see a graph.</p>;
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 200},${45 - ((v - min) / range) * 40}`).join(" ");
  return <svg viewBox="0 0 200 50" className="h-14 w-full" aria-label="Trend graph"><polyline points={points} fill="none" stroke="#6d28d9" strokeWidth="2.5" strokeLinejoin="round" /></svg>;
}
function Tools({ email }: { email: string }) {
  const key = (name: string) => `solvmed_${email}_${name}`;
  const today = new Date().toLocaleDateString("en-CA");
  const [info, setInfo] = useStored<Item>(key("emergency"), {});
  const [body, setBody] = useStored<Item>(key("body"), {});
  const [pressure, setPressure] = useStored<Item[]>(key("pressure"), []);
  const [sugar, setSugar] = useStored<Item[]>(key("sugar"), []);
  const [meds, setMeds] = useStored<Item[]>(key("medicines"), []);
  const [visits, setVisits] = useStored<Item[]>(key("followups"), []);
  const [water, setWater] = useStored(key("water"), { date: today, glasses: 0 });
  const glasses = water.date === today ? water.glasses : 0;
  const bmi = Number(body.weight) / (Number(body.height) / 100) ** 2;
  const validBmi = Number.isFinite(bmi) && bmi > 0;
  const bmiText = bmi < 18.5 ? "Underweight" : bmi < 23 ? "Healthy" : bmi < 27.5 ? "Overweight" : "Obese";
  const lastBp = pressure.at(-1);
  const sys = Number(lastBp?.sys);
  const dia = Number(lastBp?.dia);
  const bpText = sys >= 180 || dia >= 120 ? "Very high: get medical help now" : sys >= 140 || dia >= 90 ? "High" : sys < 90 || dia < 60 ? "Low" : sys >= 120 || dia >= 80 ? "Borderline" : "Normal";
  const lastSugar = Number(sugar.at(-1)?.value);
  const sugarText = lastSugar < 3.9 ? "Low: take something sweet and seek advice" : lastSugar < 5.6 ? "Normal" : lastSugar < 7 ? "Borderline" : "High";
  const download = () => {
    const lines = [
      "SolvMed Health Summary", `Date: ${today}`, "",
      `Blood group: ${info.blood || "-"}`, `Allergy: ${info.allergy || "-"}`, `Condition: ${info.condition || "-"}`, `Emergency contact: ${info.contact || "-"}`, "",
      `BMI: ${validBmi ? `${bmi.toFixed(1)} (${bmiText})` : "-"}`, "",
      "Blood pressure:", ...pressure.map((r) => `  ${r.date}  ${r.sys}/${r.dia}`), "",
      "Fasting sugar (mmol/L):", ...sugar.map((r) => `  ${r.date}  ${r.value}`), "",
      "Medicines:", ...meds.map((m) => `  ${m.name} - ${m.time}`), "",
      "Follow-ups:", ...visits.map((v) => `  ${v.date}  ${v.name}`),
    ];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
    link.download = "health-summary.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const list = (items: Item[], setItems: (next: Item[]) => void, text: (item: Item) => string) => (
    <ul className="mt-3 max-h-40 space-y-2 overflow-y-auto">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold">
          <span className="min-w-0 break-words">{text(item)}</span>
          <button type="button" aria-label="Delete" onClick={() => setItems(items.filter((x) => x.id !== item.id))} className="text-red-500"><Trash2 size={14} /></button>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="space-y-5 text-[#0A2D4D]">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-[#0A2D4D] to-[#6d28d9] p-6 text-white">
        <div><h2 className="text-2xl font-extrabold">Health Tools</h2><p className="text-sm text-white/80">Everything here is saved only on this browser.</p></div>
        <button type="button" onClick={download} className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0A2D4D]"><Download size={16} /> Download summary</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card title="Emergency card" icon={ShieldAlert} tone="bg-rose-100 text-rose-700">
          <div className="space-y-2">
            {[["blood", "Blood group"], ["allergy", "Allergy"], ["condition", "Long-term condition"], ["contact", "Emergency contact number"]].map(([name, label]) => (
              <input key={name} aria-label={label} placeholder={label} value={info[name] ?? ""} onChange={(e) => setInfo({ ...info, [name]: e.target.value })} className={field} />
            ))}
          </div>
        </Card>
        <Card title="BMI calculator" icon={Scale} tone="bg-emerald-100 text-emerald-700">
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={1} aria-label="Weight in kg" placeholder="Weight (kg)" value={body.weight ?? ""} onChange={(e) => setBody({ ...body, weight: e.target.value })} className={field} />
            <input type="number" min={1} aria-label="Height in cm" placeholder="Height (cm)" value={body.height ?? ""} onChange={(e) => setBody({ ...body, height: e.target.value })} className={field} />
          </div>
          <p className="mt-4 text-4xl font-extrabold">{validBmi ? bmi.toFixed(1) : "--"}</p>
          <p className="text-sm font-bold text-violet-700">{validBmi ? bmiText : "Enter weight and height"}</p>
          <p className="mt-2 text-xs text-slate-500">Asian adult range: healthy is 18.5 to 22.9.</p>
        </Card>
        <Card title="Blood pressure" icon={HeartPulse} tone="bg-red-100 text-red-600">
          <form onSubmit={(e) => { const row = readForm(e); setPressure([...pressure, { ...row, date: today }]); }} className="flex gap-2">
            <input name="sys" type="number" min={40} max={300} required aria-label="Upper number" placeholder="Upper" className={field} />
            <input name="dia" type="number" min={30} max={200} required aria-label="Lower number" placeholder="Lower" className={field} />
            <button type="submit" className={button}>Add</button>
          </form>
          {lastBp && <p className="my-3 text-sm font-bold">{sys}/{dia} <span className="text-violet-700">{bpText}</span></p>}
          <Trend values={pressure.slice(-10).map((r) => Number(r.sys))} />
          {list(pressure, setPressure, (r) => `${r.date}: ${r.sys}/${r.dia}`)}
        </Card>
        <Card title="Fasting sugar" icon={Activity} tone="bg-violet-100 text-violet-700">
          <form onSubmit={(e) => { const row = readForm(e); setSugar([...sugar, { ...row, date: today }]); }} className="flex gap-2">
            <input name="value" type="number" step="0.1" min={1} max={40} required aria-label="Sugar in mmol per litre" placeholder="mmol/L" className={field} />
            <button type="submit" className={button}>Add</button>
          </form>
          {sugar.length > 0 && <p className="my-3 text-sm font-bold">{lastSugar} <span className="text-violet-700">{sugarText}</span></p>}
          <Trend values={sugar.slice(-10).map((r) => Number(r.value))} />
          {list(sugar, setSugar, (r) => `${r.date}: ${r.value} mmol/L`)}
        </Card>
        <Card title="My medicines" icon={Pill} tone="bg-sky-100 text-sky-700">
          <form onSubmit={(e) => setMeds([...meds, readForm(e)])} className="space-y-2">
            <input name="name" required aria-label="Medicine name" placeholder="Medicine name" className={field} />
            <div className="flex gap-2">
              <input name="time" type="time" required aria-label="Time" className={field} />
              <button type="submit" className={button}>Add</button>
            </div>
          </form>
          {list(meds, setMeds, (m) => `${m.time}  ${m.name}`)}
        </Card>
        <Card title="Follow-up visits" icon={CalendarClock} tone="bg-amber-100 text-amber-700">
          <form onSubmit={(e) => setVisits([...visits, readForm(e)])} className="space-y-2">
            <input name="name" required aria-label="Doctor or reason" placeholder="Doctor or reason" className={field} />
            <div className="flex gap-2">
              <input name="date" type="date" min={today} required aria-label="Date" className={field} />
              <button type="submit" className={button}>Add</button>
            </div>
          </form>
          {list([...visits].sort((a, b) => a.date.localeCompare(b.date)), setVisits, (v) => `${v.date < today ? "Missed? " : v.date === today ? "Today! " : ""}${v.date}  ${v.name}`)}
        </Card>
        <Card title="Water today" icon={Droplet} tone="bg-cyan-100 text-cyan-700">
          <p className="text-4xl font-extrabold">{glasses}<span className="text-base text-slate-400"> / 8 glasses</span></p>
          <div className="my-4 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-cyan-500 transition-all" style={{ width: `${Math.min(glasses / 8, 1) * 100}%` }} /></div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setWater({ date: today, glasses: glasses + 1 })} className={button}>+ 1 glass</button>
            <button type="button" onClick={() => setWater({ date: today, glasses: Math.max(glasses - 1, 0) })} className="rounded-full bg-slate-100 px-4 py-2 text-xs font-bold">Undo</button>
          </div>
          <p className="mt-3 text-xs text-slate-500">8 glasses is a general goal. Follow your doctor if you have kidney or heart disease.</p>
        </Card>
        <Card title="Vaccine guide" icon={Syringe} tone="bg-teal-100 text-teal-700">
          <ul className="space-y-2 text-xs">
            {[["At birth", "BCG"], ["6, 10, 14 weeks", "Pentavalent, pneumococcal, polio"], ["9 and 15 months", "Measles-rubella"], ["Girls 10-14 years", "HPV"], ["Adults", "Ask about tetanus, hepatitis B and flu"]].map(([age, name]) => (
              <li key={age} className="rounded-xl bg-slate-50 px-3 py-2"><strong className="block">{age}</strong>{name}</li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-slate-500">Check the current schedule at your vaccination centre.</p>
        </Card>
        <Card title="Healthy habits" icon={Lightbulb} tone="bg-yellow-100 text-yellow-700">
          <ul className="list-disc space-y-2 pl-4 text-xs text-slate-600">
            <li>Walk at least 30 minutes, 5 days a week.</li>
            <li>Sleep 7 to 9 hours every night.</li>
            <li>Eat less salt, sugar and fried food.</li>
            <li>Do not stop a long-term medicine without advice.</li>
            <li>Take old reports to every doctor visit.</li>
          </ul>
        </Card>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[["999", "National emergency: ambulance, police, fire"], ["16263", "Shastho Batayan: government health helpline"]].map(([number, text]) => (
          <a key={number} href={`tel:${number}`} className="flex items-center gap-4 rounded-3xl border border-rose-100 bg-rose-50 p-5 text-rose-700">
            <Phone /><span><strong className="block text-2xl">{number}</strong><span className="text-xs">{text}</span></span>
          </a>
        ))}
      </div>
    </div>
  );
}
export default function HealthTools() {
  const [email, setEmail] = useState("");
  useEffect(() => {
    getCurrentUser().then((r) => r.user && setEmail(r.user.email)).catch(() => {});
  }, []);
  return email ? <Tools key={email} email={email} /> : <p className="p-10 text-center text-sm text-slate-500">Loading...</p>;
}
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, Check, ChevronLeft, ChevronRight, Clock, FileHeart, Phone, Search, ShieldCheck, Star } from "lucide-react";
import { Baby, Bone, Brain, HeartPulse, Sparkles, Thermometer } from "lucide-react";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const items = [
  { icon: ShieldCheck, title: "Verified doctors", text: "Profiles are reviewed before doctors are listed.", points: ["Department and specialty", "Location and fee", "Choose what suits you"], glow: "#60a5fa", base: "#0b1c4d" },
  { icon: Clock, title: "Easy scheduling", text: "See available times and book without long queues.", points: ["Pick a date and slot", "Video or clinic visit", "Plan around your day"], glow: "#a78bfa", base: "#24104f" },
  { icon: FileHeart, title: "Health records", text: "Keep your visit history together in one place.", points: ["Past visits in one account", "Bring reports to your visit", "Easy to look back"], glow: "#34d399", base: "#05302a" },
  { icon: Bot, title: "AI guidance", text: "Not sure where to go? Ask Pippa first.", points: ["Suggests a department", "Helps you prepare", "Guidance, not a diagnosis"], glow: "#fb923c", base: "#3b1206" },
];
const problems = [
  { name: "Chest pain", keys: ["chest", "heart", "pressure", "buke"], department: "Cardiology", tip: "Note when it starts and what you were doing.", danger: "Sudden or strong chest pain is an emergency." },
  { name: "Headache", keys: ["head", "migraine", "matha", "seizure"], department: "Neurology", tip: "Write down how often it happens and how long it lasts.", danger: "A sudden, very severe headache needs emergency care." },
  { name: "Skin problem", keys: ["skin", "acne", "rash", "allergy", "chulkani"], department: "Dermatology", tip: "Take a clear photo to show how it has changed.", danger: "Swelling of the face or trouble breathing is an emergency." },
  { name: "Joint or back pain", keys: ["joint", "back", "knee", "bone", "komor"], department: "Orthopedics", tip: "Notice which movements make it worse.", danger: "Numb legs or a serious fall need emergency care." },
  { name: "Child health", keys: ["child", "baby", "vaccine", "baccha"], department: "Pediatrics", tip: "Bring the vaccine card and earlier prescriptions.", danger: "A very sleepy child or fast breathing is an emergency." },
  { name: "Fever or cough", keys: ["fever", "cough", "cold", "jor", "kashi", "diabetes"], department: "General Medicine", tip: "Record the temperature and the day it started.", danger: "Trouble breathing is an emergency." },
];
type Doctor = { _id: string; name: string; photo?: string; fee: number; rating?: number; experience?: number };
const art = [
  { icon: HeartPulse, color: "#fb7185", label: "Heart" },
  { icon: Brain, color: "#c4b5fd", label: "Head" },
  { icon: Sparkles, color: "#fbbf24", label: "Skin" },
  { icon: Bone, color: "#67e8f9", label: "Joints" },
  { icon: Baby, color: "#86efac", label: "Child" },
  { icon: Thermometer, color: "#fdba74", label: "Fever" },
];
export default function WhyChoose() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [startX, setStartX] = useState<number | null>(null);
  const [picked, setPicked] = useState(0);
  const [query, setQuery] = useState("");
  const [held, setHeld] = useState(false);
  const count = items.length;
  const problem = problems[picked];
  const move = (step: number) => setActive((n) => (n + step + count) % count);
  const match = (text: string) => problems.findIndex((p) => p.keys.some((k) => text.toLowerCase().includes(k)));
  const unknown = query.trim().length > 2 && match(query) < 0;
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => move(1), 3500);
    return () => clearTimeout(timer);
  }, [paused, active]);
  return (
    <section id="why-choose" className="why scroll-mt-24 bg-white px-4 py-16 text-[#0A2D4D]">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-2xl font-extrabold sm:text-3xl">Why choose SolvMed</h2>
        <p className="mt-2 text-center text-sm text-slate-500">A simpler way to find the right doctor and keep your care organised.</p>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="relative flex min-w-0 flex-col justify-center overflow-hidden py-8">
            <div className="relative pointer-events-none h-[400px] touch-pan-y select-none" style={{ perspective: "1200px", transformStyle: "preserve-3d" }} onPointerDown={(e) => setStartX(e.clientX)} onPointerUp={(e) => { if (startX !== null && Math.abs(e.clientX - startX) > 40) move(e.clientX < startX ? 1 : -1); setStartX(null); }}>
              {items.map(({ icon: Icon, title, text, points, glow, base }, i) => {
                const ahead = (i - active + count) % count;
                const side = ahead === 0 ? 0 : ahead === 1 ? 1 : ahead === count - 1 ? -1 : 2;
                const shown = Math.abs(side) < 2;
                return (
                  <article key={title} aria-hidden={side !== 0} onClick={() => setActive(i)} className="why-card absolute left-1/2 top-4 flex h-[370px] w-[250px] cursor-pointer flex-col rounded-3xl p-6 text-white shadow-2xl" style={{ background: `radial-gradient(circle at 80% 0%, ${glow}, ${base} 65%)`, transform: `translate3d(calc(-50% + ${shown ? side * 155 : 0}px), 0, ${side === 0 ? 0 : shown ? -140 : -300}px) rotateY(${shown ? side * -35 : 0}deg)`, opacity: side === 0 ? 1 : shown ? 0.8 : 0 }}>
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><Icon size={28} style={{ color: glow }} /></span>
                    <h3 className="mt-5 text-xl font-extrabold !text-white">{title}</h3>
                    <p className="mt-2 text-sm text-white/80">{text}</p>
                    <ul className="mt-auto space-y-2.5">
                      {points.map((point) => (
                        <li key={point} className="flex items-center gap-2 text-xs font-semibold"><Check size={14} style={{ color: glow }} /> {point}</li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
            <div className="relative mt-4 flex items-center justify-center gap-3">
              <button type="button" aria-label="Previous card" onClick={() => move(-1)} className="rounded-full bg-white p-2 shadow"><ChevronLeft size={16} /></button>
              {items.map((item, i) => (
                <button key={item.title} type="button" aria-label={item.title} aria-pressed={i === active} onClick={() => setActive(i)} className={"relative h-2 overflow-hidden rounded-full bg-violet-300 transition-all " + (i === active ? "w-10" : "w-2")}>
                  {i === active && <span key={active} className="why-bar absolute inset-0 origin-left bg-violet-700" style={{ animationPlayState: paused ? "paused" : "running" }} />}
                </button>
              ))}
              <button type="button" aria-label="Next card" onClick={() => move(1)} className="rounded-full bg-white p-2 shadow"><ChevronRight size={16} /></button>
            </div>
          </div>
          <div className="why-cards flex min-w-0 flex-col justify-center">
            <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#F5F8FB] px-4 py-3">
              <Search size={16} className="shrink-0 text-violet-600" />
              <input value={query} maxLength={80} aria-label="Describe your problem" placeholder="What is bothering you? fever, knee..." onChange={(e) => { setHeld(true); setQuery(e.target.value); const found = match(e.target.value); if (found >= 0) setPicked(found); }} className="w-full min-w-0 text-sm outline-none" style={{ border: 0, background: "transparent", boxShadow: "none" }} />
            </label>
            {unknown && <p className="mt-2 text-xs text-amber-700">No match found. <Link href="/ai-assistant" className="font-bold underline">Ask Pippa</Link></p>}
            <div className="mt-3 grid grid-cols-2 gap-3">
              {problems.map((p, i) => {
                const Icon = art[i].icon;
                const color = ["#e11d48", "#6d28d9", "#b45309", "#0e7490", "#047857", "#c2410c"][i];
                const points = [["ECG and BP check", "Heart specialist"], ["Nerve check", "Migraine care"], ["Skin check", "Allergy advice"], ["Bone and joint check", "Movement advice"], ["Growth check", "Vaccine advice"], ["Temperature check", "Sugar and BP advice"]][i];
                const on = picked === i;
                return (
                  <button key={p.name} type="button" aria-pressed={on} onClick={() => { setHeld(true); setPicked(i); setQuery(""); }} className={"relative min-w-0 overflow-hidden rounded-3xl border p-4 text-left transition-all duration-700 " + (on ? "-translate-y-1 shadow-xl" : "shadow-sm hover:-translate-y-1")} style={{ borderColor: on ? color : "#e2e8f0", background: on ? "linear-gradient(135deg, " + color + "1f, #ffffff 70%)" : "#F5F8FB" }}>
                    {on && !held && <span key={picked} onAnimationEnd={() => setPicked((i + 1) % problems.length)} className="why-line absolute inset-x-0 top-0 h-1 origin-left" style={{ background: color }} />}
                    <span aria-hidden className={"absolute -right-3 -top-3 opacity-10 transition-transform duration-700 " + (on ? "rotate-12 scale-125" : "")} style={{ color }}><Icon size={76} strokeWidth={1.3} /></span>
                    <span className={"relative flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-lg " + (on ? "why-jump" : "")} style={{ background: color }}><Icon size={19} /></span>
                    <span className="relative mt-3 block text-sm font-extrabold">{p.name}</span>
                    <span className="relative block text-[11px] text-slate-500">{p.department}</span>
                    <span className="relative mt-2 block space-y-1">
                      {points.map((point, n) => (
                        <span key={point} className={"flex items-center gap-1.5 text-[11px] text-slate-600 " + (on ? "why-tick" : "")} style={{ animationDelay: n * 0.25 + "s" }}>
                          <Check size={12} className="shrink-0" style={{ color }} /> {point}
                        </span>
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
            <style>{`
              .why-line { animation: why-grow 5s linear both; }
              .why-cards:hover .why-line { animation-play-state: paused; }
              .why-jump { animation: why-hop 1.2s ease; }
              .why-tick { animation: why-in .6s ease both; }
              @keyframes why-grow { from { scale: 0 1; } }
              @keyframes why-hop { 30% { translate: 0 -7px; rotate: -8deg; } 60% { rotate: 8deg; } }
              @keyframes why-in { from { opacity: 0; translate: -10px 0; } }
              @media (prefers-reduced-motion: reduce) { .why-line, .why-jump, .why-tick { animation: none; } }
            `}</style>
          </div>
        </div>
      </div>
      <style>{`
        .why-card { pointer-events: auto; will-change: transform, opacity; transition: transform 1.4s cubic-bezier(.45,0,.15,1), opacity 1.4s ease; }
        .why-bar { animation: why-fill 4.5s linear both; }
        @keyframes why-fill { from { scale: 0 1; } }
        @media (prefers-reduced-motion: reduce) { .why-card { pointer-events: auto; will-change: transform, opacity; transition: transform 1.4s cubic-bezier(.45,0,.15,1), opacity 1.4s ease; } .why-bar { animation: none; } }
      `}</style>
    </section>
  );
}

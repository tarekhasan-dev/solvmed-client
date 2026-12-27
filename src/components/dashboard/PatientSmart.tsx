"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Droplets, HeartPulse, Minus, Plus, Search } from "lucide-react";
const urgent = ["chest pain", "breath", "faint", "unconscious", "bleeding", "stroke", "seizure"];
const map: [string, string[]][] = [
  ["Cardiology", ["heart", "pressure", "palpitation"]],
  ["Neurology", ["headache", "migraine", "dizzy", "numb"]],
  ["Dermatology", ["skin", "rash", "acne", "itch", "hair"]],
  ["Orthopedics", ["knee", "back", "joint", "bone", "neck"]],
  ["Pediatrics", ["child", "baby", "vaccine"]],
  ["General Medicine", ["fever", "cough", "cold", "tired", "stomach", "diabetes"]],
];
const card = "rounded-3xl border border-slate-100 bg-white p-6 shadow-sm";
const input = "w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#0B6FAE]";
const round = "flex h-10 w-10 items-center justify-center rounded-full border border-slate-200";
export default function PatientSmart() {
  const [problem, setProblem] = useState("");
  const [top, setTop] = useState("");
  const [bottom, setBottom] = useState("");
  const [water, setWater] = useState(0);
  const key = () => `solvmed_water_${new Date().toDateString()}`;
  useEffect(() => {
    setWater(Number(localStorage.getItem(key())) || 0);
  }, []);
  const drink = (step: number) => {
    const next = Math.min(20, Math.max(0, water + step));
    setWater(next);
    localStorage.setItem(key(), String(next));
  };
  const text = problem.toLowerCase();
  const danger = urgent.some((word) => text.includes(word));
  const match = map.find(([, words]) => words.some((word) => text.includes(word)))?.[0];
  const s = Number(top);
  const d = Number(bottom);
  const result =
    s < 50 || d < 30 ? ["Enter both numbers", "bg-slate-50 text-slate-500"]
    : s >= 180 || d >= 120 ? ["Very high: rest and recheck. With chest pain, weakness or breathlessness call 999; otherwise contact a doctor today", "bg-red-50 text-red-700"]
    : s >= 140 || d >= 90 ? ["High: arrange a doctor visit", "bg-orange-50 text-orange-700"]
    : s < 90 || d < 60 ? ["Low: see a doctor if you feel dizzy or weak", "bg-sky-50 text-sky-700"]
    : s >= 120 || d >= 80 ? ["Slightly raised: keep monitoring", "bg-amber-50 text-amber-700"]
    : ["Within the usual range", "bg-emerald-50 text-emerald-700"];
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <section className={card}>
        <h2 className="flex items-center gap-2 text-lg font-extrabold"><Search size={19} /> Smart finder</h2>
        <input aria-label="Describe your problem" placeholder="Type: knee, rash, fever..." value={problem} onChange={(e) => setProblem(e.target.value)} className={`${input} mt-4`} />
        {danger ? (
          <a href="tel:999" className="mt-3 block rounded-2xl bg-red-600 p-4 text-sm font-bold text-white">This may be urgent. Call 999 or go to hospital now.</a>
        ) : match ? (
          <Link href={`/doctors?department=${encodeURIComponent(match)}`} className="mt-3 flex items-center justify-between rounded-2xl bg-sky-50 p-4 text-sm font-bold text-[#0B6FAE]">See {match} doctors <ArrowRight size={16} /></Link>
        ) : (
          <p className="mt-3 text-xs text-slate-500">{problem ? "No match. A General Medicine doctor is a good start." : "A simple keyword guide, not a diagnosis."}</p>
        )}
      </section>
      <section className={card}>
        <h2 className="flex items-center gap-2 text-lg font-extrabold"><HeartPulse size={19} /> Blood pressure</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <input type="number" aria-label="Upper number" placeholder="Upper (120)" value={top} onChange={(e) => setTop(e.target.value)} className={input} />
          <input type="number" aria-label="Lower number" placeholder="Lower (80)" value={bottom} onChange={(e) => setBottom(e.target.value)} className={input} />
        </div>
        <p role="status" className={`mt-3 rounded-2xl p-4 text-sm font-bold ${result[1]}`}>{result[0]}</p>
        <p className="mt-2 text-[11px] text-slate-500">General adult guide. One reading does not confirm a condition.</p>
      </section>
      <section className={card}>
        <h2 className="flex items-center gap-2 text-lg font-extrabold"><Droplets size={19} /> Water today</h2>
        <p className="mt-4 text-center text-4xl font-extrabold">{water}<span className="text-base text-slate-400"> / 8 glasses</span></p>
        <progress value={Math.min(water, 8)} max={8} aria-label="Water progress" className="mt-3 h-3 w-full accent-[#0B84C6]" />
        <div className="mt-4 flex justify-center gap-3">
          <button type="button" aria-label="Remove a glass" onClick={() => drink(-1)} className={round}><Minus size={17} /></button>
          <button type="button" aria-label="Add a glass" onClick={() => drink(1)} className={`${round} bg-[#0A2D4D] text-white`}><Plus size={17} /></button>
        </div>
        <p className="mt-3 text-[11px] text-slate-500">Needs differ. Follow your doctor if your fluids are limited.</p>
      </section>
    </div>
  );
}
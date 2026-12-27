"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const urgent = ["chest pain", "buke betha", "breath", "shash", "unconscious", "oggan", "bleeding", "stroke", "seizure"];
const map: [string, string[]][] = [
  ["Cardiology", ["heart", "pressure", "buk", "palpitation"]],
  ["Neurology", ["headache", "matha", "migraine", "dizzy", "numb"]],
  ["Dermatology", ["skin", "rash", "acne", "itch", "chulkani", "hair", "chul"]],
  ["Orthopedics", ["knee", "back", "joint", "bone", "komor", "hatu"]],
  ["Pediatrics", ["child", "baby", "baccha", "vaccine"]],
  ["General Medicine", ["fever", "jor", "cough", "kashi", "cold", "stomach", "pet", "diabetes", "tired"]],
];
type Doctor = { _id: string; name: string; department: string; fee?: number; rating?: number; chamber?: { days: number[]; time: string } };
type Speech = { lang: string; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onerror: () => void; start: () => void };
function Bubble({ text, onClick }: { text: string; onClick: () => void }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(0);
    const timer = setInterval(() => setCount((n) => Math.min(n + 1, text.length)), 45);
    return () => clearInterval(timer);
  }, [text]);
  return (
    <button type="button" aria-label={`${text} Open smart tools`} onClick={onClick} className="relative mb-3 flex min-h-14 w-56 items-center justify-center rounded-[22px] bg-white px-4 py-3 text-center text-[13px] font-bold leading-snug text-[#15152e] shadow-[0_10px_30px_rgba(21,21,46,0.12)]">
      <span>{text.slice(0, count)}<span aria-hidden className="animate-pulse"> |</span></span>
      <span aria-hidden className="absolute -bottom-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 bg-white" />
    </button>
  );
}export default function PippaSmart({ say, expanded, onExpand, onChat, onSleep }: { say: string; expanded: boolean; onExpand: (value: boolean) => void; onChat: () => void; onSleep: () => void }) {
  const [text, setText] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [water, setWater] = useState(false);
  const [note, setNote] = useState("");
  const [hello, setHello] = useState("Hello! I am Pippa. How can I help you today?");
  useEffect(() => {
    const lines = [
      "Hello! I am Pippa. I am round, not lazy!",
      "An apple a day? I tried. I have no mouth.",
      "Your phone says rest. I agree with your phone.",
      "Drink water! Tea says it counts. Tea is biased.",
      "I asked Google my symptoms. Now I am a toaster.",
      "Sit up straight! My sensors are judging you.",
      "Doctors are nice. I am nicer. Do not tell them.",
      "3 AM scrolling? Your eyes filed a complaint.",
      "Need a doctor? I know people. Very smart people.",
      "I do not do exercise. I just roll with it.",
    ];
    let n = 0;
    setHello(lines[0]);
    const timer = setInterval(() => setHello(lines[++n % lines.length]), 18000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!expanded || doctors.length) return;
    fetch(`${API}/api/doctors?limit=50`).then((r) => r.json()).then((d) => setDoctors(d.doctors ?? [])).catch(() => setNote("I cannot load doctors right now."));
  }, [expanded, doctors.length]);
  useEffect(() => {
    if (!water) return;
    const timer = setInterval(() => setNote("Time to drink some water!"), 30 * 60 * 1000);
    return () => clearInterval(timer);
  }, [water]);
  const query = text.toLowerCase();
  const danger = urgent.some((w) => query.includes(w));
  const department = map.find(([, words]) => words.some((w) => new RegExp(`\\b${w}`).test(query)))?.[0];
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" })).getDay();
  const isToday = (d: Doctor) => Number(d.chamber?.days.includes(today) ?? false);
  const best = doctors.filter((d) => d.department === department).sort((a, b) => isToday(b) - isToday(a) || (b.rating ?? 0) - (a.rating ?? 0))[0];
  function listen() {
    const w = window as unknown as { SpeechRecognition?: new () => Speech; webkitSpeechRecognition?: new () => Speech };
    const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Recognition) return setNote("Voice is not supported in this browser.");
    const mic = new Recognition();
    mic.lang = "en-US";
    mic.onresult = (e) => { setText(e.results[0][0].transcript); setNote(""); };
    mic.onerror = () => setNote("I could not hear you. Please type.");
    setNote("Listening...");
    mic.start();
  }
  const tool = "rounded-full bg-slate-100 px-2.5 py-1 transition hover:scale-110 hover:bg-violet-100";
  if (!expanded) return <Bubble text={say || note || hello} onClick={() => onExpand(true)} />;  return (
    <div className={`relative mb-2 rounded-3xl bg-white p-3 text-xs text-[#0A2D4D] shadow-2xl ring-1 ring-violet-100 ${expanded ? "w-64" : "w-48"}`}>
      <div className="flex items-center gap-2">
        <p aria-live="polite" className="flex-1 font-bold leading-snug">{say || note || hello}</p>
        <button type="button" aria-label="Smart tools" aria-expanded={expanded} onClick={() => onExpand(!expanded)} className="shrink-0 rounded-full bg-gradient-to-br from-[#6d28d9] to-[#2563eb] px-2.5 py-1.5 text-white">{expanded ? "\u00D7" : "\u2728"}</button>
      </div>
      {expanded && (
        <div className="mt-3 space-y-2">
          <div className="flex gap-1">
            <input autoFocus aria-label="Your problem" value={text} onChange={(e) => setText(e.target.value)} placeholder="fever, matha betha..." className="min-w-0 flex-1 rounded-full bg-slate-100 px-3 py-2 outline-none focus:ring-2 focus:ring-violet-300" />
            <button type="button" aria-label="Speak" onClick={listen} className={tool}>{"\u{1F3A4}"}</button>
          </div>
          {danger ? (
            <a href="tel:999" className="block rounded-2xl bg-red-600 p-3 font-bold text-white">This may be urgent. Call 999 now.</a>
          ) : department ? (
            <div className="rounded-2xl bg-violet-50 p-3">
              <p className="font-bold text-[#6d28d9]">Try: {department}</p>
              {best && <p className="mt-1">{best.name}{isToday(best) ? " (sits today)" : ""}{best.fee ? `, \u09F3${best.fee}` : ""}</p>}
              <Link href={best ? `/doctors/${best._id}` : `/doctors?department=${encodeURIComponent(department)}`} className="mt-2 inline-block rounded-full bg-[#0A2D4D] px-3 py-1.5 font-bold text-white">Book now</Link>
              <p className="mt-1 text-[10px] text-slate-500">A keyword guide, not a diagnosis.</p>
            </div>
          ) : text ? <p className="text-slate-500">I am not sure. Ask me in chat.</p> : null}
          <div className="flex justify-between gap-1 border-t border-slate-100 pt-2 font-bold">
            <button type="button" aria-pressed={water} onClick={() => { setWater(!water); setNote(water ? "Water reminder off." : "I will remind you every 30 minutes."); }} className={`${tool} ${water ? "!bg-sky-200" : ""}`}>{"\u{1F4A7}"} Water</button>
            <button type="button" onClick={onChat} className={tool}>{"\u{1F4AC}"} Chat</button>
            <button type="button" onClick={onSleep} className={tool}>{"\u{1F4A4}"} Sleep</button>
          </div>
        </div>
      )}
      <span className="absolute -bottom-1.5 right-9 h-3 w-3 rotate-45 bg-white" />
    </div>
  );
}
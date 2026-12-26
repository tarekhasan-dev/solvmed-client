"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Bone, Brain, ClipboardList, HeartPulse, Mic, RotateCcw, Sparkles } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Doctor = { _id: string; name: string; fee: number; rating?: number; chamber?: { days: number[]; time: string } };
type Message = { from: "bot" | "user"; text: string; department?: string; urgent?: boolean; doctors?: Doctor[] };
type Speech = { lang: string; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onend: () => void; onerror: () => void; start: () => void };
const hello: Message = { from: "bot", text: "Hello! I am Pippa. What problem are you having?" };
const danger = /chest pain|pain in my chest|breath|unconscious|faint|seizure|stroke|heavy bleeding|buke? (b[ey]*[aei]*th?a)|shwash|\u09AC\u09C1\u0995\u09C7|\u09B6\u09CD\u09AC\u09BE\u09B8|\u0985\u099C\u09CD\u099E\u09BE\u09A8/i;
const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const quick = [
  { title: "Headache", sub: "Pain, dizziness", ask: "I have a headache", icon: Brain, color: "bg-pink-500" },
  { title: "Chest", sub: "Heart, pressure", ask: "I feel pain in my chest", icon: HeartPulse, color: "bg-violet-600" },
  { title: "Skin", sub: "Rash, itching", ask: "I have an itchy skin rash", icon: Sparkles, color: "bg-sky-500" },
  { title: "Joints", sub: "Knee, back", ask: "My knee hurts when I walk", icon: Bone, color: "bg-teal-500" },
];
const action = "mt-3 block w-full rounded-full bg-[#0A2D4D] px-4 py-2.5 text-center text-xs font-bold text-white";
const small = "flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold";
function nextDay(days: number[]) {
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" })).getDay();
  for (let n = 0; n < 7; n++) if (days.includes((today + n) % 7)) return n === 0 ? "Today" : n === 1 ? "Tomorrow" : week[(today + n) % 7];
  return "";
}
const storeKey = () => `pippa-chat-${(localStorage.getItem("solvmed_token") || "guest").slice(-16)}`;
export default function PippaChat({ onPick }: { onPick?: (department: string) => void }) {
  const [messages, setMessages] = useState<Message[]>([hello]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [summary, setSummary] = useState(false);
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const send = useRef<(text: string) => void>(() => {});
  const fresh = messages.length === 1;
  const last = messages[messages.length - 1];
  const asked = !fresh && last.from === "bot" && last.text.includes("?");
  const said = messages.filter((m) => m.from === "user").map((m) => m.text);
  const department = [...messages].reverse().find((m) => m.department)?.department;
  const report = [`Date: ${summary ? new Date().toLocaleDateString("en-GB") : ""}`, "What I told Pippa:", ...said.map((s) => `- ${s}`), department ? `Suggested department: ${department}` : ""].filter(Boolean).join("\n");
  // Kept for this browser tab only, because it is health information.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey()) || "null");
      if (Array.isArray(saved) && saved.length) setMessages(saved);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { sessionStorage.setItem(storeKey(), JSON.stringify(messages)); } catch {}
  }, [loaded, messages]);
  send.current = async (text: string) => {
    if (!text.trim() || busy) return;
    const next: Message[] = [...messages, { from: "user", text: text.trim() }];
    const risky = danger.test(text);
    setMessages(next);
    setInput("");
    setNote("");
    setSummary(false);
    setBusy(true);
    let answer: Message;
    try {
      const res = await fetch(`${API}/api/ai/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.map(({ from, text }) => ({ from, text })) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      answer = { from: "bot", text: data.reply, department: data.department, urgent: data.urgent || risky };
      if (data.department) {
        try {
          const found = await fetch(`${API}/api/doctors?${new URLSearchParams({ department: data.department, sort: "rating", limit: "3" })}`);
          answer.doctors = (await found.json()).doctors;
        } catch {}
      }
    } catch (error) {
      answer = { from: "bot", text: error instanceof Error ? error.message : "Something went wrong.", urgent: risky };
    }
    setMessages([...next, answer]);
    setBusy(false);
  };
  useEffect(() => {
    const listen = (event: Event) => send.current((event as CustomEvent<string>).detail);
    window.addEventListener("pippa-ask", listen);
    return () => window.removeEventListener("pippa-ask", listen);
  }, []);
  useEffect(() => {
    if (box.current) box.current.scrollTop = summary ? 0 : box.current.scrollHeight;
  }, [messages, busy, summary]);
  function submit(event: FormEvent) {
    event.preventDefault();
    send.current(input);
  }
  function speak() {
    const w = window as unknown as { SpeechRecognition?: new () => Speech; webkitSpeechRecognition?: new () => Speech };
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) return setNote("Voice typing does not work in this browser. Try Chrome.");
    const mic = new Recognition();
    mic.lang = "bn-BD";
    mic.onresult = (e) => setInput((value) => `${value} ${e.results[0][0].transcript}`.trim().slice(0, 600));
    mic.onend = () => setListening(false);
    mic.onerror = () => setNote("Could not hear you. Check microphone permission.");
    setNote("");
    setListening(true);
    mic.start();
  }
  function copy() {
    navigator.clipboard.writeText(report).then(() => setNote("Summary copied."), () => setNote("Could not copy. Select the text instead."));
  }
  return (
    <div className="flex h-full min-h-0 flex-col bg-white text-sm text-[#0A2D4D]">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#6d28d9] to-[#2563eb] text-white"><Sparkles size={20} /></div>
        <div className="flex-1">
          <p className="font-extrabold">Pippa</p>
          <p className="text-xs text-slate-500">SolvMed health assistant</p>
        </div>
        {!fresh && (
          <>
            <button type="button" aria-pressed={summary} onClick={() => setSummary(!summary)} className={small}><ClipboardList size={13} /> Summary</button>
            <button type="button" disabled={busy} onClick={() => { setMessages([hello]); setSummary(false); setNote(""); }} className={small}><RotateCcw size={13} /> Clear chat</button>
          </>
        )}
      </div>
      <div ref={box} aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5">
        {summary && !fresh && (
          <div className="rounded-3xl border border-violet-200 bg-violet-50 p-4">
            <b>Summary for your doctor</b>
            <p className="mt-2 whitespace-pre-line text-xs">{report}</p>
            <button type="button" onClick={copy} className={action}>Copy summary</button>
          </div>
        )}
        {fresh ? (
          <div className="flex min-h-full flex-col items-center justify-center text-center">
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl">What can I help you with today?</h2>
            <p className="mt-2 text-xs text-slate-500 sm:text-sm">A clear message helps me suggest the right department.</p>
            <ul className="mt-5 grid w-full max-w-xl gap-2 text-left sm:grid-cols-3">
              {[["Where", "Which part of your body hurts?"], ["When", "Since when have you felt it?"], ["How bad", "Is it mild, strong or getting worse?"]].map(([title, text]) => (
                <li key={title} className="rounded-2xl bg-violet-50 p-3">
                  <b className="block text-[#6d28d9]">{title}</b>
                  <span className="text-xs text-slate-600">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : messages.slice(1).map((m, i) => (
          <div key={i} className={`w-fit max-w-[85%] rounded-3xl px-4 py-3 ${m.from === "user" ? "ml-auto rounded-br-md bg-gradient-to-r from-[#6d28d9] to-[#2563eb] text-white" : "rounded-bl-md bg-slate-100"}`}>
            {m.urgent && (
              <div role="alert" className="mb-3 rounded-2xl bg-red-600 p-4 text-white">
                <b className="text-base">This may be an emergency</b>
                <p className="mt-1 text-xs">Do not wait for an appointment. Call now or go to the nearest hospital.</p>
                <a href="tel:999" className="mt-3 block rounded-full bg-white py-2.5 text-center text-sm font-extrabold text-red-700">Call 999</a>
              </div>
            )}
            {m.text}
            {m.department && (
              <details className="mt-3">
                <summary className="cursor-pointer text-xs font-bold text-[#6d28d9]">See suggested doctors</summary>
                {m.doctors?.map((d) => (
                  <div key={d._id} className="mt-2 flex items-center justify-between gap-4 rounded-2xl bg-white px-3 py-2.5 text-xs shadow-sm">
                    <span>
                      <b className="block">{d.name}</b>
                      <span className="text-slate-500">{"\u09F3"}{d.fee}{d.rating ? `  \u2605 ${d.rating}` : ""}</span>
                      {d.chamber && <span className="block text-slate-500">{nextDay(d.chamber.days)}, {d.chamber.time}</span>}
                    </span>
                    <Link href={`/doctors/${d._id}`} className="rounded-full bg-[#6d28d9] px-4 py-2 font-bold text-white">Book</Link>
                  </div>
                ))}
                {onPick
                  ? <button type="button" onClick={() => onPick(m.department!)} className={action}>Show all {m.department} doctors</button>
                  : <Link href={`/doctors?department=${encodeURIComponent(m.department)}`} className={action}>All {m.department} doctors</Link>}
              </details>
            )}
          </div>
        ))}
        {busy && <p className="animate-pulse text-slate-400">Pippa is typing...</p>}
      </div>
      <div className="px-4 pb-3">
        <div className="mb-2 flex gap-2 overflow-x-auto" aria-label={asked ? "Quick answers" : "Add detail"}>
          {(asked ? ["Haan", "Na", "2-3 din dhore", "1 soptaher beshi"] : ["Since today", "For a few days", "It is getting worse", "I also have fever"]).map((chip) => (
            <button key={chip} type="button" disabled={busy} onClick={() => (asked ? send.current(chip) : setInput((value) => `${value} ${chip}`.trim().slice(0, 600)))} className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold hover:bg-violet-100">{asked ? chip : `+ ${chip}`}</button>
          ))}
        </div>
        <form onSubmit={submit} className="flex items-center gap-2 rounded-full border border-violet-200 bg-white p-2 shadow-lg shadow-violet-500/10 focus-within:border-[#6d28d9]">
          <input aria-label="Message" value={input} maxLength={600} onChange={(e) => setInput(e.target.value)} placeholder={listening ? "Listening..." : "Describe your symptom"} className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none sm:px-4 sm:text-base" />
          <button type="button" aria-label="Speak in Bangla" disabled={listening} onClick={speak} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${listening ? "animate-pulse bg-red-100 text-red-600" : "bg-slate-100"}`}><Mic size={18} /></button>
          <button type="submit" aria-label="Send" disabled={busy || !input.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#6d28d9] text-white disabled:opacity-40"><ArrowRight size={18} /></button>
        </form>
        {note && <p role="status" className="mt-2 text-center text-xs text-slate-600">{note}</p>}
        {fresh && (
          <div className="mt-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
            {quick.map(({ title, sub, ask, icon: Icon, color }) => (
              <button key={title} type="button" disabled={busy} onClick={() => send.current(ask)} className="flex items-center gap-2.5 rounded-2xl border border-slate-200 p-3 text-left transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md">
                <i className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white ${color}`}><Icon size={16} /></i>
                <b className="text-xs">{title}<small className="block font-normal text-slate-500">{sub}</small></b>
              </button>
            ))}
          </div>
        )}
        <p className="mt-2 text-center text-[11px] text-rose-700">Chest pain or trouble breathing? <a href="tel:999" className="font-bold underline">Call 999</a>. This is guidance, not a diagnosis.</p>
      </div>
    </div>
  );
}
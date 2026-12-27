"use client";
import { useEffect, useState, type FormEvent } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Bot, Send, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import PippaSmart from "@/components/PippaSmart";
import usePippaPlay from "@/components/usePippaPlay";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const problems = [
  { label: "Heart or blood pressure", department: "Cardiology" },
  { label: "Headache or dizziness", department: "Neurology" },
  { label: "My child is unwell", department: "Pediatrics" },
  { label: "Skin or hair problem", department: "Dermatology" },
  { label: "Bone or joint pain", department: "Orthopedics" },
  { label: "Fever or not sure", department: "General Medicine" },
];
const start = "What do you need help with?";
function Typing({ text }: { text: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setCount((n) => Math.min(n + 1, text.length)), 45);
    return () => clearInterval(timer);
  }, [text]);
  return <>{text.slice(0, count)}<span aria-hidden className="animate-pulse">|</span></>;
}export default function PippaGuide() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [line, setLine] = useState(0);
  const [say, setSay] = useState("");
  const [asleep, setAsleep] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const playRef = usePippaPlay(open || expanded || asleep, setSay);
  const [caught, setCaught] = useState(0);
  useEffect(() => {
    if (open || expanded || asleep) return;
    const jokes = ["Psst! Look at me!", "You blinked. I saw that.", "I ate your cursor. Just kidding.", "Sit straight! I am watching."];
    const timer = setInterval(() => setSay(jokes[Math.floor(Math.random() * jokes.length)]), 45000);
    return () => clearInterval(timer);
  }, [open, expanded, asleep]);
  useEffect(() => {
    let last = window.scrollY;
    let time = Date.now();
    const onScroll = () => {
      const now = Date.now();
      if (now - time < 120) return;
      if (Math.abs(window.scrollY - last) > 350) setSay("Whee! Slow down, I am getting dizzy!");
      last = window.scrollY;
      time = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!say) return;
    const timer = setTimeout(() => setSay(""), 6000);
    return () => clearTimeout(timer);
  }, [say]);
  useEffect(() => {
    const timer = setInterval(() => setLine((n) => n + 1), 5000);
    return () => clearInterval(timer);
  }, []);
  function onPick(department: string) {
    if (pathname === "/doctors") window.dispatchEvent(new CustomEvent("pippa-pick", { detail: department }));
    else if (department) router.push(`/doctors?department=${encodeURIComponent(department)}`);
  }
  const [picked, setPicked] = useState("");
  const [reply, setReply] = useState(start);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<{ from: string; text: string; doctors?: { id: string; name: string; fee: number }[] }[]>([]);
  function choose(department: string) {
    setPicked(department);
    onPick(department);
  }
  function reset() {
    setPicked("");
    setReply(start);
    setHistory([]);
    onPick("");
  }
  async function ask(event: FormEvent) {
    event.preventDefault();
    if (!input.trim() || busy) return;
    const messages = [...history, { from: "user", text: input.trim() }];
    setBusy(true);
    setHistory(messages);
    setReply(start);
    setInput("");
    try {
      const res = await fetch(`${API}/api/ai/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setReply(data.reply);
      setHistory([...messages, { from: "bot", text: data.reply, doctors: data.doctors }]);
      if (data.department) choose(data.department);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Pippa is unavailable right now.";
      setHistory([...messages, { from: "bot", text: `Error: ${text}` }]);
    } finally {
      setBusy(false);
    }
  }
  if (/^\/(dashboard|profile|my-profile)(\/|$)/.test(pathname)) return null;
  return (
    <MotionConfig reducedMotion="user">
      <div ref={playRef} className="fixed bottom-3 right-3 z-[80] sm:bottom-5 sm:right-5 flex flex-col items-end gap-3">
        {open && (
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="max-h-[calc(100dvh-100px)] w-[calc(100vw-24px)] sm:w-[340px] origin-bottom-right overflow-y-auto rounded-3xl bg-white text-[#15151A] shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-center gap-3 bg-gradient-to-r from-[#0B6FAE] to-[#0A2D4D] p-3 text-white">
              <img src="/images/robot.png" alt="" className="h-11 w-11 rounded-full bg-white object-contain p-1" />
              <div className="flex-1">
                <p className="flex items-center gap-1 text-sm font-bold"><Bot size={14} /> Pippa</p>
                <p className="text-[11px] text-white/75">Your booking guide</p>
              </div>
              <button type="button" aria-label="Close guide" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>
            <div className="space-y-3 p-4">
              {history.length > 0 && (
                <div aria-live="polite" className="flex max-h-[45dvh] flex-col-reverse gap-2 overflow-y-auto">
                  {busy && <p className="animate-pulse text-xs text-slate-400">Pippa is typing...</p>}
                  {[...history].reverse().map((m, i) => (
                    <div key={history.length - i} className={`w-fit max-w-[90%] shrink-0 rounded-2xl p-3 text-sm whitespace-pre-line ${m.from === "user" ? "self-end bg-[#15151A] text-white" : "self-start bg-sky-50"}`}>{m.text}{m.doctors?.map((d) => (
                      <span key={d.name} className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2">
                        <span className="min-w-0 flex-1"><strong className="block text-xs">{d.name}</strong><span className="text-[11px] text-slate-500">&#2547;{d.fee}</span></span>
                        <a href={`/doctors/${d.id}`} className="shrink-0 rounded-full bg-[#15151A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#0B6FAE]">Book Now</a>
                      </span>
                    ))}</div>
                  ))}
                </div>
              )}{picked && history.length === 0 ? (
                <>
                  <p aria-live="polite" className="rounded-2xl bg-sky-50 p-3 text-sm">I have shown <strong>{picked}</strong> doctors for you.</p>
                </>
              ) : (
                <>
                  {(history.length === 0 || reply.startsWith("Pippa is")) && <p className="rounded-2xl bg-sky-50 p-3 text-sm">{reply}</p>}
                  <div className={history.length ? "hidden" : "grid gap-2"}>
                    {problems.map(({ label, department }) => (
                      <button key={department} type="button" onClick={() => choose(department)} className="rounded-full border border-slate-200 px-4 py-2 text-left text-xs font-semibold hover:border-[#0B6FAE] hover:bg-sky-50">{label}</button>
                    ))}
                  </div>
                </>
              )}
              <form onSubmit={ask} className="flex gap-2">
                    <input aria-label="Message" value={input} maxLength={600} onChange={(e) => setInput(e.target.value)} placeholder="Type your message" className="min-w-0 flex-1 rounded-full bg-[#F2F2F4] px-4 py-2 text-xs outline-none" />
                    <button type="submit" aria-label="Send" disabled={busy} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#15151A] text-white"><Send size={14} /></button>
                  </form>
              <p className="rounded-xl bg-rose-50 p-2 text-[11px] text-rose-700">Chest pain or trouble breathing? <a href="tel:999" className="font-bold underline">Call 999</a>. This is guidance, not a diagnosis.</p>
            </div>
          </motion.div>
        )}
        <>
          {asleep ? (
            <button type="button" onClick={() => { setAsleep(false); setSay("I am awake! Missed me?"); }} className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0A2D4D] shadow-xl ring-1 ring-slate-200">{"\u{1F4A4}"} Wake Pippa</button>
          ) : (
            <div className="flex flex-col items-end">
              {!open && <PippaSmart say={say} expanded={expanded} onExpand={setExpanded} onChat={() => { setExpanded(false); setOpen(true); }} onSleep={() => { setExpanded(false); setAsleep(true); }} />}
              <span className="relative block"><button type="button" aria-expanded={open} aria-label="Open Pippa guide" onClick={() => { setCaught(caught + 1); setSay(`You caught me ${caught + 1} time${caught ? "s" : ""}!`); setOpen(!open); }} className="block h-20 w-20">
                  <img src="/images/robot.png" alt="" className="h-full w-full object-contain drop-shadow-xl" />
                </button>
              </span>
            </div>
          )}
        </>
      </div>
    </MotionConfig>
  );
}
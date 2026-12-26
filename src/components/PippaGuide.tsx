"use client";
import { useEffect, useState, type FormEvent } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Bot, Send, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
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
export default function PippaGuide() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [line, setLine] = useState(0);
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
      <div className="fixed bottom-3 right-3 z-[80] sm:bottom-5 sm:right-5 flex flex-col items-end gap-3">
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
          <style>{`
            @keyframes pippa-roam {
              0%, 100% { transform: translate(0, 0); }
              20% { transform: translate(-12px, calc((230px - 100dvh) * .35)); }
              40% { transform: translate(0, calc((230px - 100dvh) * .15)); }
              60% { transform: translate(-16px, calc((230px - 100dvh) * .75)); }
              80% { transform: translate(0, calc((230px - 100dvh) * .5)); }
            }
            @keyframes cat-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
            @keyframes cat-cuddle { 0%, 100% { transform: rotate(-7deg) scale(1.04); } 50% { transform: rotate(7deg) scale(1.08); } }
            @keyframes cat-tail { 0%, 100% { transform: rotate(-8deg); } 50% { transform: rotate(10deg); } }
            @keyframes cat-heart { 0% { opacity: 0; transform: translateY(8px) scale(.5); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(-38px) scale(1.1); } }
            .pippa-roam { animation: pippa-roam 40s ease-in-out infinite; }
            .pippa-roam:hover, .pippa-roam:focus-visible { animation-play-state: paused; }
            .cat-body { animation: cat-bob 3s ease-in-out infinite; }
            .pippa-roam:hover .cat-body { animation: cat-cuddle 1.8s ease-in-out infinite; }
            .cat-tail { transform-origin: 66px 62px; animation: cat-tail 2.4s ease-in-out infinite; }
            .cat-hearts { opacity: 0; transition: opacity .4s; }
            .pippa-roam:hover .cat-hearts { opacity: 1; }
            .cat-heart { opacity: 0; animation: cat-heart 2.1s ease-out infinite; }
            @media (prefers-reduced-motion: reduce) { .pippa-roam, .cat-body, .cat-tail, .cat-heart { animation: none !important; } }
          `}</style>
          <button type="button" aria-expanded={open} aria-label="Open Pippa guide" onClick={() => setOpen(!open)} className={`flex flex-col items-end ${open ? "" : "pippa-roam"}`}>
            {!open && (
              <span className="relative mb-2 block w-40 rounded-2xl bg-white px-3 py-2.5 text-center shadow-[0_10px_30px_rgba(109,40,217,0.18)] ring-1 ring-violet-100">
                <span className="block text-[10px] font-extrabold text-violet-500">Pippa</span>
                <span className="block text-xs font-bold leading-snug text-[#0A2D4D]">{["Meow! Need help?", "Purr... drink some water", "Looking for a doctor?", "Pet me, then book a visit"][line % 4]}</span>
                <span className="absolute -bottom-1 right-9 h-3 w-3 rotate-45 bg-white" />
              </span>
            )}
            <span className="relative block h-24 w-24">
              <span aria-hidden className="cat-hearts pointer-events-none absolute inset-0 z-10">
                {["left-0 top-6", "left-9 top-0", "right-0 top-5"].map((spot, i) => (
                  <span key={spot} className={`cat-heart absolute text-base text-pink-500 ${spot}`} style={{ animationDelay: `${i * 0.7}s` }}>{"\u2665"}</span>
                ))}
              </span>
              <span className="cat-body relative block h-full w-full">
                <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
                  <path className="cat-tail" d="M66 62C86 74 99 60 91 45" fill="none" stroke="#c4b5fd" strokeWidth="7" strokeLinecap="round" />
                  <path d="M23 36Q19 17 22 11Q30 13 42 22Z" fill="#ffffff" stroke="#c4b5fd" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M73 36Q77 17 74 11Q66 13 54 22Z" fill="#ffffff" stroke="#c4b5fd" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M25 28L24 16L34 21Z M71 28L72 16L62 21Z" fill="#f9a8d4" />
                </svg>
                <img src="/images/robot.png" alt="" className="relative h-full w-full object-contain drop-shadow-lg" />
              </span>
            </span>
          </button>
        </>
      </div>
    </MotionConfig>
  );
}
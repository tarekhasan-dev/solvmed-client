"use client";
import { useState, type FormEvent } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Bot, Send, X } from "lucide-react";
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
export default function PippaGuide({ onPick }: { onPick: (department: string) => void }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState("");
  const [reply, setReply] = useState(start);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<{ from: string; text: string; doctors?: { name: string; fee: number }[] }[]>([]);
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
                        <a href={`/doctors?search=${encodeURIComponent(d.name)}`} className="shrink-0 rounded-full bg-[#15151A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#0B6FAE]">Book Now</a>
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
        <motion.button type="button" aria-expanded={open} aria-label="Open Pippa guide" onClick={() => setOpen(!open)} animate={{ backgroundPosition: ["0% 50%", "100% 50%"] }} transition={{ duration: 4, repeat: Infinity, ease: "linear" }} whileHover={{ scale: 1.08 }} className="flex items-center gap-2 rounded-full bg-[linear-gradient(90deg,#06B6D4,#8B5CF6,#EC4899,#F97316,#06B6D4)] bg-[length:300%_100%] p-1 pr-4 text-white shadow-xl ring-2 ring-white">
          <img src="/images/robot.png" alt="" className="h-10 w-10 rounded-full bg-white object-contain p-1" />
          <span className="text-xs font-extrabold">Need help?</span>
        </motion.button>
      </div>
    </MotionConfig>
  );
}
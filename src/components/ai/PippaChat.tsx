"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Doctor = { _id: string; name: string; fee: number; rating?: number };
type Message = { from: "bot" | "user"; text: string; department?: string; urgent?: boolean; doctors?: Doctor[] };
export default function PippaChat({ onPick }: { onPick?: (department: string) => void }) {
  const [messages, setMessages] = useState<Message[]>([{ from: "bot", text: "Hello! I am Pippa. What problem are you having?" }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const send = useRef<(text: string) => void>(() => {});
  send.current = async (text: string) => {
    if (!text.trim() || busy) return;
    const next: Message[] = [...messages, { from: "user", text: text.trim() }];
    setMessages(next);
    setInput("");
    setBusy(true);
    let answer: Message;
    try {
      const res = await fetch(`${API}/api/ai/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.map(({ from, text }) => ({ from, text })) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      answer = { from: "bot", text: data.reply, department: data.department, urgent: data.urgent };
      if (data.department) {
        const found = await fetch(`${API}/api/doctors?${new URLSearchParams({ department: data.department, sort: "rating", limit: "3" })}`);
        answer.doctors = (await found.json()).doctors;
      }
    } catch (error) {
      answer = { from: "bot", text: error instanceof Error ? error.message : "Something went wrong." };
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
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [messages, busy]);
  function submit(event: FormEvent) {
    event.preventDefault();
    send.current(input);
  }
  return (
    <div className="flex h-full min-h-0 flex-col text-sm text-[#15151A]">
      <div ref={box} aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-white p-4">
        {messages.map((m, i) => (
          <div key={i} className={`w-fit max-w-[90%] rounded-2xl p-3 ${m.from === "user" ? "ml-auto bg-[#15151A] text-white" : m.urgent ? "bg-rose-50 font-semibold text-rose-700" : "bg-sky-50"}`}>
            {m.text}
            {m.doctors?.map((d) => (
              <Link key={d._id} href={`/doctors/${d._id}`} className="mt-2 block rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#0A2D4D]">{d.name} · ৳{d.fee}{d.rating ? ` · ★ ${d.rating}` : ""}</Link>
            ))}
            {m.department && (onPick
              ? <button type="button" onClick={() => onPick(m.department!)} className="mt-3 block w-full rounded-full bg-[#15151A] px-4 py-2.5 text-center text-xs font-bold text-white">Show all {m.department} doctors</button>
              : <Link href={`/doctors?department=${encodeURIComponent(m.department)}`} className="mt-3 block rounded-full bg-[#15151A] px-4 py-2.5 text-center text-xs font-bold text-white">All {m.department} doctors</Link>)}
          </div>
        ))}
        {messages.length > 1 && !busy && <button type="button" onClick={() => setMessages(messages.slice(0, 1))} className="w-full rounded-full bg-[#15151A] py-2.5 text-xs font-bold text-white">↻ Start again</button>}
        {busy && <p className="animate-pulse text-slate-400">Pippa is typing...</p>}
      </div>
      <form onSubmit={submit} className="flex gap-2 p-3">
        <input aria-label="Message" value={input} maxLength={600} onChange={(e) => setInput(e.target.value)} placeholder="Describe your symptom" className="min-w-0 flex-1 rounded-full bg-[#F2F2F4] px-4 py-2.5 outline-none" />
        <button type="submit" aria-label="Send" disabled={busy} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#15151A] text-white"><Send size={15} /></button>
      </form>
      <p className="mx-3 mb-3 rounded-xl bg-rose-50 p-2.5 text-[11px] text-rose-700">Chest pain or trouble breathing? <a href="tel:999" className="font-bold underline">Call 999</a>. This is guidance, not a diagnosis.</p>
    </div>
  );
}
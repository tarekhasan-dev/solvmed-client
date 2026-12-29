"use client";
import MembersOnly from "@/components/MembersOnly";
import { useEffect, useState } from "react";
import Link from "next/link";
import PippaChat from "@/components/ai/PippaChat";
import { Baby, Bone, Brain, HeartPulse, Phone, Sparkles, Stethoscope } from "lucide-react";
import Navbar from "@/components/home/Navbar";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Doctor = { _id: string; name: string; fee: number; rating?: number };
const departments = [
  { name: "Cardiology", icon: HeartPulse, about: "Heart and blood vessels: blood pressure, palpitations." },
  { name: "Neurology", icon: Brain, about: "Brain and nerves: headache, migraine, dizziness, numbness." },
  { name: "Pediatrics", icon: Baby, about: "Infants and children: fever, cough, growth." },
  { name: "Dermatology", icon: Sparkles, about: "Skin, hair and nails: rash, acne, itching, hair fall." },
  { name: "Orthopedics", icon: Bone, about: "Bones, joints and muscles: knee pain, back pain, injuries." },
  { name: "General Medicine", icon: Stethoscope, about: "A good first visit for fever, weakness or unclear symptoms." },
];
const tips = [
  { title: "How to book", items: ["Choose a department", "Pick a doctor", "Select date and time"] },
  { title: "Visit checklist", items: ["Old prescriptions and reports", "Current medicine list", "Allergies and symptom dates"] },
  { title: "When to call 999", items: ["Chest pain or trouble breathing", "Fainting, seizure or stroke signs", "Heavy bleeding"] },
];
export default function AiAssistantPage() {
  const [active, setActive] = useState("");
  const [query, setQuery] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [status, setStatus] = useState("");
  const current = departments.find((d) => d.name === active);
  useEffect(() => {
    if (!active) return;
    const control = new AbortController();
    setDoctors([]);
    setStatus("Loading doctors...");
    fetch(`${API}/api/doctors?${new URLSearchParams({ department: active, sort: "rating", limit: "2" })}`, { signal: control.signal })
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data) => { setDoctors(data.doctors ?? []); setStatus(data.doctors?.length ? "" : "No doctors listed yet."); })
      .catch(() => { if (!control.signal.aborted) setStatus("Could not load doctors."); });
    return () => control.abort();
  }, [active]);
  return (
    <div className="flex flex-1 flex-col text-[#0A2D4D]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-6 pt-36">
        <div className="grid items-start gap-5 lg:grid-cols-[360px_1fr]">
          <aside className="space-y-4 lg:max-h-[calc(100dvh-170px)] lg:min-h-[600px] lg:overflow-y-auto">
            <div className="rounded-[28px] bg-white p-4 shadow-xl shadow-orange-900/5">
              <h1 className="text-2xl font-extrabold">Find Care</h1>
              <p className="text-sm text-slate-500">Type a problem, or tap a department.</p>
              <input aria-label="Search by problem" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try: headache, rash, knee" className="mt-3 w-full rounded-2xl bg-slate-100 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#6d28d9]" />
              <ul className="mt-3 space-y-1.5">
                {departments.filter(({ name, about }) => `${name} ${about}`.toLowerCase().includes(query.trim().toLowerCase())).map(({ name, icon: Icon, about }) => {
                  const on = active === name;
                  const tint: Record<string, string> = { Cardiology: "bg-rose-100 text-rose-600", Neurology: "bg-violet-100 text-violet-600", Pediatrics: "bg-amber-100 text-amber-700", Dermatology: "bg-pink-100 text-pink-600", Orthopedics: "bg-teal-100 text-teal-700", "General Medicine": "bg-sky-100 text-sky-700" };
                  return (
                    <li key={name} className={`rounded-2xl border transition ${on ? "border-[#6d28d9] bg-violet-50/60" : "border-slate-100 hover:border-violet-200"}`}>
                      <button type="button" aria-expanded={on} onClick={() => setActive(on ? "" : name)} className="flex w-full items-center gap-3 p-2.5 text-left">
                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tint[name]}`}><Icon size={22} /></span>
                        <span className="min-w-0 flex-1">
                          <b className="block text-sm">{name}</b>
                          <span className="block truncate text-xs text-slate-500">{about.split(": ")[1] ?? about}</span>
                        </span>
                        <span aria-hidden className="text-lg font-bold text-[#6d28d9]">{on ? "\u2212" : "+"}</span>
                      </button>
                      {on && (
                        <div className="space-y-2 px-2.5 pb-2.5">
                          <p className="text-xs">{about}</p>
                          {status && <p className="text-xs text-slate-500">{status}</p>}
                          {doctors.map((d) => (
                            <Link key={d._id} href={`/doctors/${d._id}`} className="flex justify-between gap-3 rounded-xl bg-white px-3 py-2.5 text-xs font-bold shadow-sm">
                              <span>{d.name}</span>
                              <span className="text-[#6d28d9]">{d.rating ? `\u2605 ${d.rating}  ` : ""}{"\u09F3"}{d.fee}</span>
                            </Link>
                          ))}
                          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("pippa-ask", { detail: `Tell me about ${name}` }))} className="w-full rounded-full bg-[#0A2D4D] py-2.5 text-xs font-bold text-white">Ask Pippa about {name}</button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              {!departments.some(({ name, about }) => `${name} ${about}`.toLowerCase().includes(query.trim().toLowerCase())) && (
                <p className="mt-2 text-xs text-slate-500">No match. Describe it to Pippa in the chat.</p>
              )}
              <Link href={active ? `/doctors?department=${encodeURIComponent(active)}` : "/doctors"} className="mt-3 block rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] py-3 text-center text-sm font-bold text-white">{active ? `All ${active} doctors` : "Browse all doctors"}</Link>
            </div><div className="divide-y divide-slate-100 rounded-[28px] bg-white px-5 shadow-sm">
              {tips.map(({ title, items }) => (
                <details key={title} className="py-4">
                  <summary className="cursor-pointer text-sm font-bold">{title}</summary>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                    {items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </details>
              ))}
            </div>
            <a href="tel:999" className="flex items-center justify-center gap-2 rounded-full bg-red-50 py-3 text-sm font-bold text-red-700"><Phone size={16} /> Emergency? Call 999</a>
          </aside>
          <div className="h-[calc(100dvh-110px)] min-h-[520px] overflow-hidden rounded-[28px] bg-white shadow-xl shadow-orange-900/10 lg:h-[calc(100dvh-170px)] lg:min-h-[600px]">
            <MembersOnly><PippaChat /></MembersOnly>
          </div>
        </div>
      </main>
    </div>
  );
}
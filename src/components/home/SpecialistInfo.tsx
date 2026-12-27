"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Activity, ArrowRight, Baby, ClipboardCheck, HeartPulse, MessageSquareText, Stethoscope } from "lucide-react";
const items = [
  { icon: Stethoscope, title: "Clinical evaluation", text: "A full review of your symptoms and history before any advice.", tags: ["Symptoms", "History", "Examination"] },
  { icon: MessageSquareText, title: "Second opinion", text: "Get another view on a diagnosis, prescription or report.", tags: ["Prescription", "Reports"] },
  { icon: Activity, title: "Long-term care", text: "Regular follow-up for conditions that need ongoing attention.", tags: ["Diabetes", "Blood pressure", "Kidney"] },
  { icon: Baby, title: "Child health", text: "Consultation with a pediatric specialist for your child.", tags: ["Fever", "Growth", "Feeding"] },
  { icon: HeartPulse, title: "Heart care", text: "Meet a cardiologist about heart health and risk.", tags: ["Chest discomfort", "Blood pressure"] },
  { icon: ClipboardCheck, title: "After your check-up", text: "Understand your results and plan the next steps.", tags: ["Results", "Lifestyle"] },
];
export default function SpecialistInfo() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = useReducedMotion();
  useEffect(() => {
    if (paused || still) return;
    const timer = setTimeout(() => setActive((active + 1) % items.length), 4000);
    return () => clearTimeout(timer);
  }, [active, paused, still]);
  const { icon: Icon, title, text, tags } = items[active];
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="mt-8 grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60 md:grid-cols-[260px_1fr]">
      <div className="border-b border-slate-100 p-3 md:border-b-0 md:border-r">
        {items.map((item, i) => (
          <button key={item.title} type="button" aria-pressed={i === active} onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} className={`relative flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold transition-colors ${i === active ? "text-white" : "text-slate-600 hover:bg-slate-50"}`}>
            {i === active && <motion.span layoutId="pick" className="absolute inset-0 rounded-2xl bg-[#0A2D4D]" />}
            <item.icon size={17} className="relative" />
            <span className="relative">{item.title}</span>
          </button>
        ))}
      </div>
      <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden bg-gradient-to-br from-white to-sky-50 p-7 sm:p-10">
        <Icon aria-hidden size={220} strokeWidth={1} className="pointer-events-none absolute -bottom-8 -right-8 text-sky-100" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="relative">
            <h3 className="text-2xl font-extrabold sm:text-3xl">{title}</h3>
            <p className="mt-3 max-w-md text-sm leading-7 text-slate-600">{text}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => <span key={tag} className="rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-semibold text-[#0B6FAE]">{tag}</span>)}
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="relative mt-8 flex flex-wrap items-center gap-5">
          <Link href="/doctors" className="flex items-center gap-2 rounded-full bg-[#0B6FAE] px-6 py-3 text-sm font-bold text-white transition hover:brightness-110">Book appointment <ArrowRight size={16} /></Link>
          <a href="tel:999" className="text-sm font-bold text-rose-600">Emergency: 999</a>
        </div>
      </div>
    </div>
  );
}
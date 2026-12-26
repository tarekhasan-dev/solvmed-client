"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, Bot, Check, Clock, FileHeart, ShieldCheck } from "lucide-react";
const items = [
  { icon: ShieldCheck, title: "Verified doctors", text: "Profiles are reviewed before doctors are listed.", points: ["Department and specialty", "Location and fee", "Choose what suits you"], color: "#2563eb" },
  { icon: Clock, title: "Easy scheduling", text: "See available times and book without long queues.", points: ["Pick a date and slot", "Video or clinic visit", "Plan around your day"], color: "#6d28d9" },
  { icon: FileHeart, title: "Health records", text: "Keep your visit history together in one place.", points: ["Past visits in one account", "Bring reports to your visit", "Easy to look back"], color: "#047857" },
  { icon: Bot, title: "AI guidance", text: "Not sure where to go? Ask Pippa first.", points: ["Suggests a department", "Helps you prepare", "Guidance, not a diagnosis"], color: "#c2410c" },
];
export default function WhyChoose() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setActive((n) => (n + 1) % items.length), 3500);
    return () => clearInterval(timer);
  }, [paused]);
  return (
    <MotionConfig reducedMotion="user">
      <section id="why-choose" className="scroll-mt-24 bg-white px-5 py-16 text-[#0A2D4D]">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">Why choose SolvMed</h2>
              <p className="mt-2 text-sm text-slate-500">A simpler way to find the right doctor and keep your care organised.</p>
            </div>
            <Link href="/doctors" className="inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:scale-105">Find a Doctor <ArrowUpRight size={15} /></Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {items.map(({ icon: Icon, title, text, points, color }, i) => {
              const on = i === active;
              return (
                <motion.article key={title} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} onMouseEnter={() => { setActive(i); setPaused(true); }} onMouseLeave={() => setPaused(false)}>
                  <div className={`relative h-full overflow-hidden rounded-3xl border p-6 transition duration-500 ${on ? "-translate-y-1 shadow-2xl" : "shadow-sm"}`} style={{ borderColor: on ? color : "#e2e8f0", background: on ? `linear-gradient(135deg, ${color}18, #ffffff 65%)` : "#F4F8FB" }}>
                    {on && !paused && <motion.span key={active} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 3.5, ease: "linear" }} className="absolute inset-x-0 top-0 h-1 origin-left" style={{ background: color }} />}
                    <motion.span aria-hidden animate={on ? { scale: 1.25, rotate: 12 } : { scale: 1, rotate: 0 }} className="absolute -right-4 -top-4 opacity-10" style={{ color }}><Icon size={120} strokeWidth={1.2} /></motion.span>
                    <motion.span animate={on ? { y: [0, -7, 0], rotate: [0, -8, 8, 0] } : { y: 0, rotate: 0 }} transition={{ duration: 1.2 }} className="relative flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg" style={{ background: color }}><Icon size={22} /></motion.span>
                    <h3 className="relative mt-4 text-lg font-extrabold">{title}</h3>
                    <p className="relative mt-1 text-sm text-slate-500">{text}</p>
                    <ul className="relative mt-3 space-y-1.5">
                      {points.map((point, n) => (
                        <motion.li key={point} animate={on ? { x: [-10, 0], opacity: [0, 1] } : { x: 0, opacity: 1 }} transition={{ delay: on ? n * 0.15 : 0 }} className="flex items-center gap-2 text-xs text-slate-600">
                          <Check size={14} style={{ color }} /> {point}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
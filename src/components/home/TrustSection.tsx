"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import GlassHeart from "@/components/home/GlassHeart";
import { animate, motion, MotionConfig, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarCheck, Eye, FileHeart, Stethoscope, Target, Video } from "lucide-react";
const goals = [
  { icon: Target, title: "Our mission", text: "To help every patient reach the right doctor at the right time.", color: "#6d28d9" },
  { icon: Eye, title: "Our vision", text: "Connected healthcare where booking, care and records work together.", color: "#2563eb" },
];
const stats = [
  { value: 25, suffix: "+", label: "Years of combined expertise" },
  { value: 135, suffix: "+", label: "Specialists verified" },
  { value: 90, suffix: "%", label: "Patient satisfaction rate" },
];
const services = [
  { icon: Stethoscope, title: "Specialist search", text: "Find doctors by department, location and fee.", color: "#2563eb" },
  { icon: CalendarCheck, title: "Slot booking", text: "Check available times and reserve the one you need.", color: "#6d28d9" },
  { icon: Video, title: "Online or in person", text: "Choose a video consultation or a clinic visit.", color: "#047857" },
  { icon: FileHeart, title: "Health records", text: "Keep your visit history together in one place.", color: "#c2410c" },
];
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, delay },
});
function Count({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const run = animate(0, value, { duration: reduce ? 0 : 1.8, onUpdate: (v) => setN(Math.round(v)) });
    return () => run.stop();
  }, [seen, value, reduce]);
  return <span ref={ref}>{n}{suffix}</span>;
}
export default function TrustSection() {
  return (
    <MotionConfig reducedMotion="user">
      <section id="about" className="scroll-mt-24 overflow-hidden bg-white px-5 py-20 text-[#0A2D4D]">
        <div className="mx-auto max-w-5xl">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <motion.div {...rise()}>
              <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">Trusted medical professionals, united by one purpose</h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                SolvMed is a healthcare booking platform that connects patients with medical specialists and clinics. Search by need, choose a time and manage your visits from one account.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {goals.map(({ icon: Icon, title, text, color }, i) => (
                  <motion.div key={title} {...rise(0.2 + i * 0.15)} whileHover={{ y: -6 }} className="rounded-3xl border p-5" style={{ borderColor: `${color}33`, background: `linear-gradient(135deg, ${color}14, #ffffff)` }}>
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-md" style={{ background: color }}><Icon size={19} /></span>
                    <h3 className="mt-3 font-bold">{title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{text}</p>
                  </motion.div>
                ))}
              </div>
              <Link href="/doctors" className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1">Find a Doctor <ArrowRight size={16} /></Link>
            </motion.div>
            <div className="relative mx-auto h-[460px] w-full max-w-[480px]">
              <span className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-rose-200/70 blur-3xl" />
              <motion.div className="relative h-full w-full" animate={{ scale: [1, 1.07, 1, 1.05, 1] }} transition={{ duration: 1.2, times: [0, 0.14, 0.28, 0.42, 0.7], repeat: Infinity, repeatDelay: 0.3 }}>
                <GlassHeart />
              </motion.div>
              <svg aria-hidden viewBox="0 0 400 50" className="pointer-events-none absolute inset-x-0 bottom-0 w-full">
                <motion.path d="M0 25H140l14-18 18 36 16-30 12 12H400" fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1], opacity: [1, 1, 0] }} transition={{ duration: 2.4, repeat: Infinity }} />
              </svg>
            </div>
          </div>
          <div className="relative mt-12 overflow-hidden rounded-[32px] bg-[#EEEDFE] p-4 sm:p-6">
            <motion.span aria-hidden animate={{ x: [0, 60, 0], y: [0, 30, 0] }} transition={{ duration: 9, repeat: Infinity }} className="absolute -left-10 -top-10 h-48 w-48 rounded-full bg-[#8b5cf6]/50 blur-3xl" />
            <motion.span aria-hidden animate={{ x: [0, -70, 0], y: [0, -25, 0] }} transition={{ duration: 11, repeat: Infinity }} className="absolute -bottom-12 right-0 h-56 w-56 rounded-full bg-[#38bdf8]/50 blur-3xl" />
            <motion.span aria-hidden animate={{ x: [0, 50, -50, 0] }} transition={{ duration: 13, repeat: Infinity }} className="absolute left-1/2 top-1/3 h-40 w-40 rounded-full bg-[#f472b6]/40 blur-3xl" />
            <div className="relative grid gap-4 sm:grid-cols-3">
              {stats.map((s, i) => (
                <motion.div key={s.label} {...rise(i * 0.15)}>
                  <div className="group relative h-full overflow-hidden rounded-3xl border border-white bg-white/45 p-7 text-center shadow-lg shadow-violet-300/30 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:bg-white/70 hover:shadow-2xl">
                    <span aria-hidden className="absolute -left-1/2 top-0 h-full w-1/3 -skew-x-12 bg-white/60 opacity-0 blur-md transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
                    <p className="bg-gradient-to-r from-[#3C3489] to-[#2563eb] bg-clip-text text-5xl font-extrabold tabular-nums text-transparent"><Count value={s.value} suffix={s.suffix} /></p>
                    <span className="mx-auto mt-3 block h-1 w-10 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] transition-all duration-500 group-hover:w-24" />
                    <p className="mt-3 text-sm font-semibold text-[#3C3489]">{s.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div><div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map(({ icon: Icon, title, text }, i) => (
              <motion.div key={title} {...rise(i * 0.12)}>
                <div className="group relative h-full overflow-hidden rounded-[28px] border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-2 hover:text-white hover:shadow-2xl">
                  <span aria-hidden className="absolute inset-0 translate-y-full bg-gradient-to-br from-[#6d28d9] to-[#2563eb] transition-transform duration-500 group-hover:translate-y-0" />
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-[#6d28d9] transition group-hover:scale-110 group-hover:bg-white"><Icon size={22} /></span>
                  <h3 className="relative mt-4 text-sm font-bold">{title}</h3>
                  <p className="relative mt-1 text-xs leading-relaxed text-slate-500 group-hover:text-white/90">{text}</p>
                </div>
              </motion.div>
            ))}
          </div></div>
      </section>
    </MotionConfig>
  );
}
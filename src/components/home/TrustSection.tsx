"use client";
import Link from "next/link";
import GlassHeart from "@/components/home/GlassHeart";
import { motion, MotionConfig } from "framer-motion";
import { Activity, ArrowRight, CalendarCheck, Droplet, Eye, FileHeart, HeartPulse, Stethoscope, Target, Video } from "lucide-react";
const goals = [
  { icon: Target, title: "Our mission", text: "To help every patient reach the right doctor at the right time." },
  { icon: Eye, title: "Our vision", text: "Connected healthcare where booking, care and records work together." },
];
const stats = [["25+", "Years of combined expertise"], ["135+", "Specialists verified"], ["90%", "Patient satisfaction rate"]];
const services = [
  { icon: Stethoscope, title: "Specialist search", text: "Find doctors by department, location and fee." },
  { icon: CalendarCheck, title: "Slot booking", text: "Check available times and reserve the one you need." },
  { icon: Video, title: "Online or in person", text: "Choose a video consultation or a clinic visit." },
  { icon: FileHeart, title: "Health records", text: "Keep your visit history together in one place." },
];
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, delay },
});
export default function TrustSection() {
  return (
    <MotionConfig reducedMotion="user">
      <section id="about" className="overflow-hidden bg-white px-5 py-20 text-[#0A2D4D] sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div {...rise()}>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0B6FAE]">About SolvMed</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-[40px]">Trusted medical professionals, united by one purpose</h2>
              <p className="mt-4 leading-relaxed text-slate-600">
                SolvMed is a healthcare booking platform that connects patients with medical specialists and clinics. Search by need, choose a time and manage your visits from one account.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {goals.map(({ icon: Icon, title, text }) => (
                  <div key={title} className="rounded-3xl bg-[#EEF4F8] p-5">
                    <Icon size={22} className="text-[#0B6FAE]" />
                    <h3 className="mt-3 font-bold">{title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{text}</p>
                  </div>
                ))}
              </div>
              <Link href="/doctors" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#0A2D4D] px-7 py-3.5 text-sm font-bold text-white transition hover:-translate-y-1">Find a Doctor <ArrowRight size={16} /></Link>
            </motion.div>
            <div className="relative mx-auto h-[460px] w-full max-w-[520px]">
              <span className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-100 blur-3xl" />
              <GlassHeart />
            </div>
          </div>
          <motion.div {...rise()} className="mt-12 grid divide-y divide-white/20 rounded-3xl bg-[#0A2D4D] text-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {stats.map(([value, label]) => (
              <div key={label} className="p-6 text-center">
                <p className="text-4xl font-extrabold">{value}</p>
                <p className="mt-1 text-sm text-white/80">{label}</p>
              </div>
            ))}
          </motion.div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map(({ icon: Icon, title, text }, i) => (
              <motion.div key={title} {...rise(i * 0.12)} whileHover={{ y: -6 }} className="rounded-3xl border border-slate-200 p-6 hover:shadow-xl">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#0B6FAE]"><Icon size={22} /></span>
                <h4 className="mt-4 font-bold">{title}</h4>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
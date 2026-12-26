"use client";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, Bot, Check, Clock, FileHeart, ShieldCheck } from "lucide-react";
const items = [
  { icon: ShieldCheck, title: "Verified doctors", text: "Profiles are reviewed before doctors are listed.", points: ["Department and specialty", "Location and fee", "Choose what suits you"] },
  { icon: Clock, title: "Easy scheduling", text: "See available times and book without long queues.", points: ["Pick a date and slot", "Video or clinic visit", "Plan around your day"] },
  { icon: FileHeart, title: "Health records", text: "Keep your visit history together in one place.", points: ["Past visits in one account", "Bring reports to your visit", "Easy to look back"] },
  { icon: Bot, title: "AI guidance", text: "Not sure where to go? Ask Pippa first.", points: ["Suggests a department", "Helps you prepare", "Guidance, not a diagnosis"] },
];
export default function WhyChoose() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="overflow-hidden bg-white px-5 py-16 text-[#0A2D4D]">
        <div className="mx-auto max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0B6FAE]">Our promise</p>
              <h2 className="mt-2 text-3xl font-extrabold">Why choose SolvMed</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">A simpler way to find the right doctor and keep your care organised.</p>
            </div>
            <Link href="/doctors" className="flex items-center gap-2 rounded-full bg-[#0A2D4D] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#0B6FAE]">Find a Doctor <ArrowUpRight size={14} /></Link>
          </motion.div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {items.map(({ icon: Icon, title, text, points }, i) => (
              <motion.div key={title} initial={{ opacity: 0, x: i % 2 ? 60 : -60 }} whileInView={{ opacity: 1, x: 0 }} whileHover={{ y: -6 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 120, damping: 18, delay: i * 0.12 }} className="relative rounded-2xl border border-slate-200 bg-[#F4F8FB] p-5 transition-shadow hover:shadow-xl">
                <span className="absolute right-5 top-4 text-3xl font-extrabold text-slate-200">0{i + 1}</span>
                <motion.span initial={{ scale: 0, rotate: -90 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ type: "spring", delay: 0.3 + i * 0.12 }} className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B6FAE] text-white">
                  <Icon size={20} />
                </motion.span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm text-slate-500">{text}</p>
                <ul className="mt-3 space-y-1.5">
                  {points.map((point, j) => (
                    <motion.li key={point} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.45 + i * 0.12 + j * 0.1 }} className="flex items-center gap-2 text-xs text-slate-600">
                      <Check size={13} className="text-emerald-600" />{point}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
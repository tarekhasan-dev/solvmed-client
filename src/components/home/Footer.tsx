"use client";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { Activity, ArrowRight, Bot, CalendarCheck, CircleHelp, LogIn, MessageSquare, Phone, Route, Stethoscope, UserPlus } from "lucide-react";
const columns = [
  { title: "Help and services", links: [["How it works", "/#how-it-works", Route], ["FAQs", "/#faqs", CircleHelp], ["Contact", "/contact", MessageSquare]] },
  { title: "To explore", links: [["Find Doctors", "/doctors", Stethoscope], ["Specialties", "/#specialties", Activity], ["AI Assistant", "/ai-assistant", Bot]] },
  { title: "Your account", links: [["Login", "/login", LogIn], ["Register", "/register", UserPlus], ["Book Appointment", "/doctors", CalendarCheck]] },
] as const;
const socials = [
  ["Instagram", "https://instagram.com", "M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm0 2a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3zm5 3a5 5 0 110 10 5 5 0 010-10zm0 2a3 3 0 100 6 3 3 0 000-6z"],
  ["Facebook", "https://facebook.com", "M14 8h3V4h-3c-3 0-5 2-5 5v2H6v4h3v7h4v-7h3l1-4h-4V9c0-.6.4-1 1-1z"],
  ["X", "https://x.com", "M3 3h5l4.5 6.3L18 3h2.5l-6.8 7.8L21 21h-5l-4.9-6.8L5 21H2.5l7.4-8.4z"],
];
export default function Footer() {
  return (
    <footer className="mt-auto w-full bg-[#F5F7FC] px-5 pb-5 pt-6 text-[#0A2D4D]">
      <MotionConfig reducedMotion="user"><motion.div initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.8 }} className="mx-auto w-full max-w-[69.5rem] rounded-3xl border border-slate-300/60 bg-[#E6EEF4] px-5 py-6 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/70 pb-5">
          <div>
            <h2 className="text-base font-extrabold">Book your care instantly</h2>
            <p className="mt-0.5 text-xs text-slate-600">Find the right specialist and choose a time that suits you.</p>
          </div>
          <form action="/register" className="flex w-full max-w-xs rounded-full bg-white p-1">
            <input type="email" name="email" required placeholder="Enter your email" aria-label="Email" className="min-w-0 flex-1 bg-transparent px-3 text-xs outline-none" />
            <button type="submit" className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#0A2D4D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B6FAE]">Get started <ArrowRight size={13} /></button>
          </form>
        </div>
        <div className="grid grid-cols-2 gap-6 py-6 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <p className="flex items-center gap-2 text-lg font-extrabold">
              <img src="/images/solvmed-mark-purple.png" alt="" className="h-9 w-9 object-contain" />
              SolvMed
            </p>
            <p className="mt-3 max-w-[220px] text-xs leading-5 text-slate-600">SolvMed helps you find doctors and book visits. It does not replace professional medical advice.</p>
            <div className="mt-3 flex gap-2">
              {socials.map(([name, href, path]) => (
                <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} className="flex h-8 w-8 items-center justify-center rounded-full bg-white transition hover:-translate-y-0.5 hover:bg-[#0A2D4D] hover:text-white">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d={path} /></svg>
                </a>
              ))}
            </div>
          </div>
          {columns.map((col, i) => (
            <motion.div key={col.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 + i * 0.15 }}>
              <p className="text-[11px] font-extrabold uppercase tracking-wider">{col.title}</p>
              {col.links.map(([label, href, Icon]) => (
                <Link key={label} href={href} className="mt-3 flex w-fit items-center gap-2 whitespace-nowrap text-xs text-slate-600 transition hover:text-[#0B6FAE]">
                  <Icon size={13} className="text-[#0B6FAE]" />{label}
                </Link>
              ))}
            </motion.div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300/70 pt-4 text-[11px] text-slate-600">
          <p>&copy; 2026 SolvMed. All rights reserved.</p>
          <p><Link href="/privacy" className="underline hover:text-[#0B6FAE]">Privacy Policy</Link> &bull; <Link href="/terms" className="underline hover:text-[#0B6FAE]">Terms of Service</Link></p>
          <a href="tel:999" className="flex items-center gap-1.5 hover:text-rose-700"><Phone size={12} /> Emergency <strong>999</strong></a>
          <p>Developed by <strong>Tarek Hasan</strong></p>
        </div>
      </motion.div></MotionConfig>
    </footer>
  );
}
export { Footer };
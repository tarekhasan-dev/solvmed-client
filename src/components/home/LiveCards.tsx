"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CalendarCheck, Star, Stethoscope } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
type Doctor = { _id: string; name: string; department: string; fee?: number; rating?: number; chamber?: { days: number[]; time: string } };
export default function LiveCards() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const load = () =>
      fetch(`${API}/api/doctors?limit=50`, { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => setDoctors(data.doctors ?? []))
        .catch(() => {});
    load();
    const refresh = setInterval(load, 30000);
    const rotate = setInterval(() => setTick((n) => n + 1), 3500);
    return () => {
      clearInterval(refresh);
      clearInterval(rotate);
    };
  }, []);
  if (!doctors.length) return null;
  const departments = [...new Set(doctors.map((d) => d.department))];
  const department = departments[tick % departments.length];
  const count = doctors.filter((d) => d.department === department).length;
  const doctor = doctors[tick % doctors.length];
  const best = [...doctors].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 5);
  const star = best[tick % best.length];
  const cards = [
    { label: "Departments", icon: Stethoscope, color: "from-[#10b981] to-[#047857]", soft: "from-emerald-100", href: `/doctors?department=${encodeURIComponent(department)}`, title: department, value: `${count}`, unit: count > 1 ? "doctors" : "doctor", note: `${doctors.length} doctors in total`, action: "Explore" },
    { label: "Booking", icon: CalendarCheck, color: "from-[#fb923c] to-[#ea580c]", soft: "from-orange-100", href: `/doctors/${doctor._id}`, title: doctor.name, value: doctor.fee ? `\u09F3${doctor.fee}` : "Book", unit: doctor.fee ? "fee" : "now", note: doctor.chamber ? `${doctor.chamber.days.map((n) => week[n]).join(", ")} \u00B7 ${doctor.chamber.time}` : "See profile for time", action: "Book" },
    { label: "Top rated", icon: Star, color: "from-[#3b82f6] to-[#1d4ed8]", soft: "from-blue-100", href: `/doctors/${star._id}`, title: star.name, value: star.rating ? star.rating.toFixed(1) : "New", unit: star.rating ? "\u2605" : "", note: star.department, action: "Profile" },
  ];
  return (
    <div className="mt-4 grid w-[440px] max-w-[92vw] shrink-0 grid-cols-3 gap-3 text-left">
      {cards.map(({ label, icon: Icon, color, soft, href, title, value, unit, note, action }, i) => (
        <Link key={i} href={href} className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white bg-gradient-to-b to-white p-3 shadow-[0_14px_35px_rgba(15,42,74,0.12)] ring-1 ring-slate-100 transition duration-300 hover:-translate-y-2 hover:shadow-[0_22px_45px_rgba(15,42,74,0.2)] ${soft}`}>
          <span aria-hidden className={`absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br opacity-20 blur-xl ${color}`} />
          <span className="relative flex items-center justify-between">
            <span className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md transition group-hover:rotate-6 ${color}`}>
              <Icon size={18} />
            </span>
            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-600">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Live
            </span>
          </span>
          <span className="mt-3 block text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</span>
          <span className="block h-[112px] overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={`${title}-${note}`} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.3, delay: i * 0.1 }} className="block">
                <span className="mt-1 line-clamp-2 min-h-[32px] text-[13px] font-extrabold leading-tight text-[#0A2D4D]">{title}</span>
                <span className="mt-1.5 flex items-baseline gap-1">
                  <span className={`bg-gradient-to-br bg-clip-text text-2xl font-extrabold text-transparent ${color}`}>{value}</span>
                  <span className="text-[10px] font-semibold text-slate-400">{unit}</span>
                </span>
                <span className="mt-1 block text-[10px] leading-snug text-slate-500">{note}</span>
              </motion.span>
            </AnimatePresence>
          </span>
          <span className={`mt-2 flex items-center justify-center gap-1 rounded-full bg-gradient-to-r py-1.5 text-[11px] font-bold text-white ${color}`}>
            {action} <ArrowUpRight size={12} />
          </span>
        </Link>
      ))}
    </div>
  );
}
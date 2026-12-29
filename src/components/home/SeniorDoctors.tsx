"use client";
import MembersOnly from "@/components/MembersOnly";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import LiveCards from "@/components/home/LiveCards";
import PippaBuddy from "@/components/home/PippaBuddy";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Doctor = { _id: string; name: string; department: string; experience?: number };
const colored: Record<string, string> = {"Dr. Mahbub Alam":"/images/doctors/mahbub-alam.jpg","Dr. Farzana Haque":"/images/doctors/farzana-haque.jpg"};
const file = (name: string) => colored[name] || `/images/doctors/${name.toLowerCase().replace(/^dr[.\s_-]*/, "").trim().replace(/[^a-z0-9]+/g, "-")}.jpg`;
const clean = (name: string) => name.replace(/^Dr\.?\s*/i, "");
type PhotoProps = { doctor: Doctor; active: boolean; tint?: boolean; className: string; onTap: () => void; onHover: (on: boolean) => void };
function Photo({ doctor, active, tint, className, onTap, onHover }: PhotoProps) {
  return (
    <button type="button" onClick={onTap} onPointerEnter={(e) => { if (e.pointerType === "mouse") onHover(true); }} onPointerLeave={() => onHover(false)} aria-label={`Show details of ${doctor.name}`} className={`absolute z-10 cursor-pointer overflow-hidden rounded-2xl bg-white shadow-xl ring-4 ring-white ${className}`} style={{ isolation: "isolate" }}>
      <img src={file(doctor.name)} alt={doctor.name} className="h-full w-full object-cover object-top" style={{ filter: active ? "none" : "grayscale(1) contrast(1.1)", transition: "filter 0.4s" }} />
      {tint && <span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(135deg, #fbcfe8, #ddd6fe)", mixBlendMode: "multiply", opacity: active ? 0 : 0.9, transition: "opacity 0.4s" }} />}
    </button>
  );
}
function Name({ doctor, active, className }: { doctor: Doctor; active: boolean; className: string }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 3500);
    return () => clearInterval(timer);
  }, []);
  const info = [doctor.department, `${doctor.experience ?? 0}+ years experience`, "Online & clinic visit"];
  return (
    <div className={`absolute z-20 ${className}`}>
      {clean(doctor.name).split(" ").map((word, i) => (
        <p key={i} className="text-2xl font-extrabold uppercase leading-none tracking-tight text-[#0A2D4D] sm:text-4xl">{word}</p>
      ))}
      <span className={`mt-2 block h-1 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] transition-all duration-500 ${active ? "w-24" : "w-10"}`} />
      <div className="mt-2 h-10 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={tick % info.length} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.3 }} className="text-[11px] font-semibold text-slate-600 sm:text-sm">
            {info[tick % info.length]}
          </motion.p>
        </AnimatePresence>
      </div>
      <Link href={`/doctors/${doctor._id}`} className="text-[11px] font-bold text-[#2563eb] underline sm:text-xs">View profile</Link>
    </div>
  );
}export default function SeniorDoctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [tapped, setTapped] = useState("");
  const [hovered, setHovered] = useState("");
  const [picked, setPicked] = useState("");
  useEffect(() => {
    fetch(`${API}/api/doctors?limit=50`)
      .then((res) => res.json())
      .then((data) => setDoctors([...(data.doctors ?? [])].sort((a: Doctor, b: Doctor) => (b.experience ?? 0) - (a.experience ?? 0)).slice(0, 2)))
      .catch(() => {});
  }, []);
  if (doctors.length < 2) return null;
  const [first, second] = doctors;
  const isActive = (id: string) => (hovered ? hovered === id : tapped === id);
  const controls = (id: string) => ({
    active: isActive(id),
    onTap: () => { setPicked(id); setTapped(tapped === id ? "" : id); },
    onHover: (on: boolean) => { if (on) setPicked(id); setHovered(on ? id : ""); },
  });
  return (
    <div className="my-10 grid w-full items-center gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-3xl bg-gradient-to-br from-slate-100 via-violet-50 to-blue-100">
        <Photo doctor={first} {...controls(first._id)} className="left-[4%] top-[5%] h-[58%] w-[46%]" />
        <Photo doctor={second} {...controls(second._id)} tint className="bottom-[5%] right-[4%] h-[56%] w-[46%]" />
        <Name doctor={first} active={isActive(first._id)} className="right-[4%] top-[5%] w-[43%]" />
        <Name doctor={second} active={isActive(second._id)} className="bottom-[5%] left-[5%] w-[43%]" />
      </div>
      <div className="relative mx-auto flex w-full max-w-[370px] flex-col items-center bg-transparent py-0 text-center">
        {[first].map((d) => (
          <div key={d._id} className="flex w-full flex-col items-center">
            <MembersOnly><PippaBuddy src="/images/robot.png" /></MembersOnly>
            <LiveCards />
          </div>
        ))}
      </div></div>
  );
}
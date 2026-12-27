"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { Activity, ArrowRight, Baby, Bone, Brain, CalendarPlus, HeartPulse, Phone, Sparkles, Star, Stethoscope, Thermometer, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prettyName } from "@/lib/displayName";
import PatientSmart from "@/components/dashboard/PatientSmart";
import PatientInfo from "@/components/dashboard/PatientInfo";
const symptoms = [
  { label: "Chest discomfort", department: "Cardiology", icon: HeartPulse, color: "bg-rose-50 text-rose-600" },
  { label: "Headache", department: "Neurology", icon: Brain, color: "bg-violet-50 text-violet-600" },
  { label: "Fever or cough", department: "General Medicine", icon: Thermometer, color: "bg-amber-50 text-amber-600" },
  { label: "Skin problem", department: "Dermatology", icon: Sparkles, color: "bg-pink-50 text-pink-600" },
  { label: "Joint or back pain", department: "Orthopedics", icon: Bone, color: "bg-sky-50 text-sky-600" },
  { label: "Child's health", department: "Pediatrics", icon: Baby, color: "bg-emerald-50 text-emerald-600" },
];
const fields = [["profileImage", "Photo"], ["phone", "Phone"], ["dob", "Date of birth"], ["gender", "Gender"], ["address", "Address"], ["occupation", "Occupation"]];
const card = "rounded-3xl border border-slate-100 bg-white p-6 shadow-sm";
const input = "w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#0B6FAE]";
type Doctor = { _id: string; name: string; department: string; fee: number; rating?: number };
export default function PatientDashboard() {
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [greeting, setGreeting] = useState("Welcome");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");
    getCurrentUser().then((r) => r.user && setUser(r.user as unknown as Record<string, unknown>)).catch(() => {});
    fetch("http://localhost:5000/api/doctors?limit=3&sort=rating").then((r) => r.json()).then((d) => setDoctors(d.doctors ?? [])).catch(() => {});
  }, []);
  const missing = fields.filter(([key]) => !user?.[key]);
  const percent = user ? Math.round(((fields.length - missing.length) / fields.length) * 100) : 0;
  const name = user ? prettyName(String(user.name)) : "";
  const metres = Number(height) / 100;
  const bmi = Number(weight) > 0 && metres > 0.5 ? Number(weight) / (metres * metres) : 0;
  const level = bmi < 18.5 ? "Underweight range" : bmi < 25 ? "Healthy range" : bmi < 30 ? "Overweight range" : "Obesity range";
  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6 text-[#0A2D4D]">
        <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="relative flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0A2D4D] via-[#0B4F7E] to-[#0B84C6] p-8 text-white shadow-xl">
          <motion.span aria-hidden animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 7, repeat: Infinity }} className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <div className="relative">
            <p className="text-sm text-white/75">{greeting}</p>
            <h1 className="mt-1 text-3xl font-extrabold">{name || "Patient"}</h1>
            <p className="mt-2 max-w-md text-sm text-white/85">Your health space: find a specialist, check your numbers and keep your details ready.</p>
            <Link href="/doctors" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#0A2D4D] transition hover:-translate-y-0.5"><CalendarPlus size={17} /> Book a visit</Link>
          </div>
          <div className="relative flex items-center gap-4 rounded-3xl bg-white/10 p-5">
            <div className="flex h-24 w-24 items-center justify-center rounded-full" style={{ background: `conic-gradient(#34d399 ${percent * 3.6}deg, rgba(255,255,255,0.2) 0)` }}>
              <span className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#0A2D4D] text-xl font-extrabold">{percent}%</span>
            </div>
            <div className="max-w-[180px]">
              <p className="font-bold">Profile strength</p>
              <p className="mt-1 text-xs text-white/75">{missing.length ? `Add: ${missing.map((m) => m[1]).join(", ")}` : "All set for your next visit."}</p>
              <Link href="/dashboard/patient/profile" className="mt-2 inline-flex items-center gap-1 text-xs font-bold">Update profile <ArrowRight size={13} /></Link>
            </div>
          </div>
        </motion.section>
        <PatientSmart />

        <section className={card}>
          <h2 className="text-lg font-extrabold">What is bothering you today?</h2>
          <p className="text-sm text-slate-500">Pick one to see doctors in that department. This is not a diagnosis.</p>
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {symptoms.map(({ label, department, icon: Icon, color }) => (
              <motion.div key={label} whileHover={{ y: -6 }} className="h-full">
                <Link href={`/doctors?department=${encodeURIComponent(department)}`} className="flex h-full flex-col items-center rounded-2xl border border-slate-100 p-4 text-center hover:shadow-lg">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}><Icon size={22} /></span>
                  <span className="mt-3 text-sm font-bold">{label}</span>
                  <span className="mt-1 text-[11px] text-slate-500">{department}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <section className={card}>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold"><Stethoscope size={19} /> Top rated doctors</h2>
              <Link href="/doctors" className="text-xs font-bold text-[#0B6FAE]">View all</Link>
            </div>
            <div className="mt-4 space-y-3">
              {doctors.map((d) => (
                <div key={d._id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0B6FAE]"><UserRound size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{d.name}</p>
                    <p className="text-xs text-slate-500">{d.department} · ৳{d.fee}</p>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-bold"><Star size={13} className="text-amber-500" />{d.rating?.toFixed(1)}</span>
                </div>
              ))}
              {!doctors.length && <p className="py-6 text-center text-sm text-slate-500">No doctors to show right now.</p>}
            </div>
          </section>
          <section className={card}>
            <h2 className="flex items-center gap-2 text-lg font-extrabold"><Activity size={19} /> BMI check</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <input type="number" min="1" aria-label="Weight in kg" placeholder="Weight (kg)" value={weight} onChange={(e) => setWeight(e.target.value)} className={input} />
              <input type="number" min="1" aria-label="Height in cm" placeholder="Height (cm)" value={height} onChange={(e) => setHeight(e.target.value)} className={input} />
            </div>
            <div className="mt-4 rounded-2xl bg-sky-50 p-5 text-center">
              <p className="text-4xl font-extrabold">{bmi ? bmi.toFixed(1) : "--"}</p>
              <p className="mt-1 text-sm font-semibold text-[#0B6FAE]">{bmi ? level : "Enter weight and height"}</p>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">A general guide for adults only. Ask a doctor about your own health.</p>
          </section>
        </div>
        <PatientInfo />

        <a href="tel:999" className="flex items-center gap-4 rounded-3xl border border-rose-100 bg-rose-50 p-5 text-rose-700">
          <Phone size={24} />
          <span><strong className="block">Medical emergency?</strong><span className="text-sm">Call 999 or go to the nearest hospital. Do not wait for an online booking.</span></span>
        </a>
      </div>
    </MotionConfig>
  );
}
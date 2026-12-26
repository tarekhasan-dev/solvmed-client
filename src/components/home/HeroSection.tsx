import Link from "next/link";
import RainbowTitle from "@/components/home/RainbowTitle";
import Navbar from "@/components/home/Navbar";
import { ArrowRight, Check, HeartPulse, Star } from "lucide-react";
const stats = [
  { value: "14,250+", label: "Patients Served", note: "Across all services" },
  { value: "416", label: "Verified Specialists", note: "BMDC Verified & Audited" },
  { value: "14", label: "Core Specialties", note: "Cardiology to General Medicine" },
  { value: "99.4%", label: "Patient Satisfaction", note: "★★★★★" },
];
export default function HeroSection() {
  return (
    <section id="home" className="relative overflow-hidden bg-gradient-to-br from-[#88A6B9] via-[#6F8FA5] to-[#56748B] text-white">
      <Navbar />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-8 px-5 pt-36 sm:px-8 lg:min-h-[780px] lg:grid-cols-[1fr_300px] lg:pb-10">
        <img src="/images/home/hero-doctor.webp" alt="SolvMed doctor" className="pointer-events-none absolute bottom-0 left-[57%] hidden h-[600px] w-auto max-w-none -translate-x-1/2 object-contain lg:block" />
        <div className="relative z-10 max-w-[560px]">
          <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase backdrop-blur">
            <span className="flex items-center gap-1"><Check size={13} /> BMDC Verified Platform</span>
            <span>12,400+ Appointments Booked</span>
            <span className="flex items-center gap-1"><Star size={12} fill="currentColor" /> 4.9 Rating</span>
          </div>
          <RainbowTitle className="mt-5 text-[64px] font-extrabold leading-none sm:text-[96px] xl:text-[124px]" />
          <h2 className="mt-2 text-2xl font-bold sm:text-[34px]">Healthcare, Connected.</h2>
          <p className="mt-4 max-w-[440px] text-[16px] leading-relaxed text-white/90">
            Together, advancing healthcare through verified specialists, AI triage, and instant appointment booking.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/doctors" className="flex items-center gap-2 rounded-full bg-[#0A2D4D] px-6 py-3 text-sm font-bold shadow-lg transition hover:-translate-y-0.5">Find a Doctor <ArrowRight size={16} /></Link>
            <Link href="/#specialties" className="rounded-full border border-white/40 bg-white/15 px-6 py-3 text-sm font-bold backdrop-blur transition hover:bg-white/25">Explore Specialties</Link>
          </div>
          <div className="mt-5 flex flex-wrap gap-4 text-[12px] text-white/85">
            {["BMDC Verified Doctors", "24/7 AI Triage", "Instant Slots"].map((t) => (
              <span key={t} className="flex items-center gap-1.5"><Check size={13} />{t}</span>
            ))}
          </div>
          <div className="mt-8 flex w-full max-w-[320px] items-center gap-3 rounded-2xl bg-white/80 p-3 text-[#0A2D4D] shadow-xl backdrop-blur">
            <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-[#0B6FAE]"><HeartPulse size={30} /></span>
            <div>
              <p className="text-[12.5px] font-semibold leading-snug">Trusted healthcare services for healthier, happier lives</p>
              <Link href="/#about" className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold">Learn More <ArrowRight size={12} /></Link>
            </div>
          </div>
        </div>
        <div className="relative z-10">
          <p className="text-[13.5px] leading-relaxed text-white/90">At our healthcare center, we are committed to delivering advanced medical care that places your health, comfort, and long-term wellbeing at the heart of everything we do.</p>
          <Link href="/#about" className="mt-3 inline-flex items-center gap-2 text-[13px] font-bold">Explore more <ArrowRight size={15} /></Link>
          <div className="stats-ticker mt-6 divide-y divide-white/20 rounded-3xl border border-white/30 bg-white/10 px-5 py-1 shadow-2xl backdrop-blur-md">
            {[...stats, ...stats].map((s, i) => (
              <div key={i} aria-hidden={i >= stats.length} className="py-3.5">
                <p className="flex items-baseline gap-2"><span className="text-2xl font-extrabold">{s.value}</span><span className="text-[13px] font-semibold">{s.label}</span></p>
                <p className="text-[11.5px] text-white/75">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
        <img src="/images/home/hero-doctor.webp" alt="SolvMed doctor" className="relative mx-auto max-h-[460px] w-auto self-end lg:hidden" />
      </div>
    </section>
  );
}
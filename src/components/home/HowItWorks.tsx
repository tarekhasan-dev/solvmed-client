"use client";
import { useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, CalendarCheck, ChevronLeft, ChevronRight, Search, Stethoscope } from "lucide-react";
const doctors = [
  { name: "Dr. Tanvir Ahmed", field: "Cardiology", image: "/images/doctors/doctor-1.jpg" },
  { name: "Dr. Mahmudul Karim", field: "Neurology", image: "/images/doctors/doctor-2.jpg" },
  { name: "Dr. Nusrat Jahan", field: "Pediatrics", image: "/images/doctors/doctor-3.jpg" },
  { name: "Dr. Farzana Rahman", field: "Orthopedics", image: "/images/doctors/doctor-4.jpg" },
];
const steps = [
  { icon: Search, title: "Choose a specialist", text: "Browse doctors by department." },
  { icon: CalendarCheck, title: "Schedule a visit", text: "Select a date and time that suit you." },
  { icon: Stethoscope, title: "Receive care", text: "Consult online or at the clinic." },
];
export default function HowItWorks() {
  const [active, setActive] = useState(0);
  return (
    <MotionConfig reducedMotion="user">
      <section data-compact="doctors" id="how-it-works" className="bg-white px-5 py-16 text-[#0A2D4D]">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">Expert care in three simple steps</h2>
              <p className="mt-2 text-sm text-slate-500">Find the right specialist, reserve a convenient time and consult with confidence.</p>
            </div>
            <Link href="/doctors" className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0A2D4D] px-5 py-2.5 text-xs font-bold text-white">View All Doctors <ArrowUpRight size={15} /></Link>
          </div>
          <div className="relative mt-8">
            <button type="button" aria-label="Previous doctor" onClick={() => setActive((active + doctors.length - 1) % doctors.length)} className="absolute -left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0A2D4D] shadow-xl transition hover:bg-[#0A2D4D] hover:text-white md:-left-5"><ChevronLeft size={20} /></button>
            <button type="button" aria-label="Next doctor" onClick={() => setActive((active + 1) % doctors.length)} className="absolute -right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0A2D4D] shadow-xl transition hover:bg-[#0A2D4D] hover:text-white md:-right-5"><ChevronRight size={20} /></button><div className="grid grid-cols-2 gap-3 md:flex md:h-[380px]">
            {doctors.map((doctor, i) => (
              <motion.button
                key={doctor.image}
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.12 }}
                style={{ flexGrow: i === active ? 1.7 : 1 }}
                className="relative h-72 min-w-0 overflow-hidden rounded-2xl bg-slate-700 text-left [transition-property:flex-grow] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:h-full md:basis-0"
              >
                <span role="img" aria-label={doctor.name} style={{ backgroundImage: `url(${doctor.image})` }} className={`absolute inset-0 bg-cover bg-top transition-all duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:left-1/2 md:right-auto md:w-[360px] md:-translate-x-1/2 ${i === active ? "scale-105 grayscale-0 brightness-100" : "scale-100 grayscale brightness-90"}`} />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 rounded-md bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">{doctor.field}</span>
                <span className="absolute bottom-4 left-4 right-4 text-sm font-bold text-white">{doctor.name}</span>
              </motion.button>
            ))}
          </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="flex items-center gap-3 rounded-2xl bg-[#F4F8FB] p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0A2D4D] text-white"><Icon size={18} /></span>
                <div>
                  <h3 className="text-sm font-bold">{i + 1}. {title}</h3>
                  <p className="text-xs text-slate-500">{text}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <p className="mt-4 text-right text-[11px] text-slate-400">Sample profiles for demonstration</p>
        </div>
      </section>
    </MotionConfig>
  );
}
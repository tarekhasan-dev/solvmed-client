"use client";
import SeniorDoctors from "@/components/home/SeniorDoctors";

import Link from "next/link";
import DoctorSlider from "@/components/home/DoctorSlider";
import ViewAllButton from "@/components/home/ViewAllButton";
import SpecialistInfo from "@/components/home/SpecialistInfo";
import SymptomFinder from "@/components/home/SymptomFinder";
import { motion, MotionConfig } from "framer-motion";
import { CalendarCheck, Search, Stethoscope } from "lucide-react";
const steps = [
  { icon: Search, title: "Choose a specialist", text: "Browse doctors by department." },
  { icon: CalendarCheck, title: "Schedule a visit", text: "Select a date and time that suit you." },
  { icon: Stethoscope, title: "Receive care", text: "Consult online or at the clinic." },
];
export default function HowItWorks() {
  return (
    <MotionConfig reducedMotion="user">
      <section data-compact="doctors" id="how-it-works" className="bg-white px-5 py-16 text-[#0A2D4D]">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">Expert care in three simple steps</h2>
              <p className="mt-2 text-sm text-slate-500">Find the right specialist, reserve a convenient time and consult with confidence.</p>
            </div>
            <ViewAllButton />
          </div>
<SeniorDoctors />
          <DoctorSlider />
          <SpecialistInfo />
          <SymptomFinder />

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
        </div>
      </section>
    </MotionConfig>
  );
}
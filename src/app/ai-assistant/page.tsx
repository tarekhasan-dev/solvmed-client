"use client";
import PippaChat from "@/components/ai/PippaChat";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { Baby, Bone, Brain, HeartPulse, Sparkles, Stethoscope } from "lucide-react";
import Navbar from "@/components/home/Navbar";
const departments = [
  { name: "Cardiology", icon: HeartPulse, about: "Heart and blood vessel care, such as blood pressure and palpitations." },
  { name: "Neurology", icon: Brain, about: "Brain and nerve care, such as headache, migraine, dizziness and numbness." },
  { name: "Pediatrics", icon: Baby, about: "Health care for infants and children, including fever, cough and growth." },
  { name: "Dermatology", icon: Sparkles, about: "Skin, hair and nail care, such as rash, acne, itching and hair fall." },
  { name: "Orthopedics", icon: Bone, about: "Bone, joint and muscle care, such as knee pain, back pain and injuries." },
  { name: "General Medicine", icon: Stethoscope, about: "A good first visit for fever, cough, weakness, stomach problems or unclear symptoms." },
];
export default function AiAssistantPage() {

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-1 flex-col bg-[#F2F2F4] text-[#15151A]">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-36">
          <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
            <motion.aside initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="rounded-[32px] bg-white p-6 shadow-xl">
              <h1 className="text-3xl font-extrabold">Find Care</h1>
              <p className="mt-1 text-sm text-slate-500">Tap a department to learn what it treats.</p>
              <div className="mt-5 grid grid-cols-3 gap-4">
                {departments.map(({ name, icon: Icon, about }) => (
                  <motion.button key={name} type="button" whileHover={{ y: -4 }} whileTap={{ scale: 0.94 }} onClick={() => window.dispatchEvent(new CustomEvent("pippa-ask", { detail: `Tell me about ${name}` }))} className="flex flex-col items-center gap-2">
                    <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#F2F2F4] transition hover:bg-[#15151A] hover:text-white"><Icon size={28} strokeWidth={1.5} /></span>
                    <span className="text-center text-[11px] font-semibold leading-tight">{name}</span>
                  </motion.button>
                ))}
              </div>
              <Link href="/doctors" className="mt-6 block rounded-full bg-[#15151A] py-3.5 text-center text-sm font-bold text-white">Browse all doctors</Link>
            </motion.aside>
            <section className="h-[620px] overflow-hidden rounded-[32px] bg-white shadow-xl"><PippaChat /></section>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              { title: "How to book", items: ["Choose a department", "Pick a doctor", "Select date and time"] },
              { title: "Visit checklist", items: ["Old prescriptions and reports", "Current medicine list", "Allergies and symptom dates"] },
              { title: "Call 999 for", items: ["Chest pain or trouble breathing", "Fainting, seizure or stroke signs", "Heavy bleeding"] },
            ].map(({ title, items }) => (
              <div key={title} className="rounded-3xl bg-white p-5 shadow-sm">
                <h3 className="font-bold">{title}</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  {items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
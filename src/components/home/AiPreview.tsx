"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, Bot, Sparkles } from "lucide-react";
const samples = [
  { chip: "Skin rash", question: "I have had a skin rash for a few days. Which doctor should I see?", answer: "A dermatologist is a good place to start. You can check available slots and book a visit." },
  { chip: "Knee pain", question: "My knee hurts when I walk. Which department is right?", answer: "Orthopedics handles bone and joint problems. A doctor can examine your knee." },
  { chip: "Child's cough", question: "My child has a cough. Whom should I book?", answer: "A pediatrician is the right choice. If breathing is difficult, go to a hospital immediately." },
];
export default function AiPreview() {
  const [active, setActive] = useState(0);
  const [typing, setTyping] = useState(true);
  const sample = samples[active];
  useEffect(() => {
    setTyping(true);
    const timer = setTimeout(() => setTyping(false), 1400);
    return () => clearTimeout(timer);
  }, [active]);
  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="relative max-w-sm overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B6FAE] to-[#0A2D4D] p-5 text-white shadow-xl">
        <motion.span aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sky-300/30 blur-3xl" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 5, repeat: Infinity }} />
        <div className="relative flex items-center gap-3">
          <motion.span animate={{ y: [0, -4, 0] }} transition={{ duration: 2.4, repeat: Infinity }} className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#0B6FAE]"><Bot size={24} /></motion.span>
          <div>
            <p className="flex items-center gap-1.5 text-sm font-bold">AI Assistant <Sparkles size={14} /></p>
            <p className="text-[11px] text-white/70">Preview with sample answers</p>
          </div>
        </div>
        <div className="relative mt-4 min-h-[170px] space-y-3 text-xs leading-relaxed">
          <motion.p key={`question-${active}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="ml-8 rounded-2xl rounded-br-sm bg-white/15 p-3">{sample.question}</motion.p>
          {typing ? (
            <div className="flex w-fit gap-1 rounded-2xl rounded-bl-sm bg-white p-3">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-[#0B6FAE]" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }} />
              ))}
            </div>
          ) : (
            <motion.p key={`answer-${active}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mr-8 rounded-2xl rounded-bl-sm bg-white p-3 text-[#0A2D4D]">{sample.answer}</motion.p>
          )}
        </div>
        <div className="relative mt-3 flex flex-wrap gap-2">
          {samples.map(({ chip }, i) => (
            <button key={chip} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${i === active ? "bg-white text-[#0A2D4D]" : "border border-white/30 hover:bg-white/10"}`}>{chip}</button>
          ))}
        </div>
        <Link href="/ai-assistant" className="relative mt-4 flex items-center justify-center gap-2 rounded-full bg-sky-300 px-5 py-2.5 text-xs font-bold text-[#0A2D4D] transition hover:bg-white">Open AI Assistant <ArrowUpRight size={15} /></Link>
        <p className="relative mt-3 text-center text-[10px] text-white/60">Guidance only, not a diagnosis.</p>
      </motion.div>
    </MotionConfig>
  );
}
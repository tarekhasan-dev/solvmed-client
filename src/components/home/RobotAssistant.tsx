"use client";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, CalendarCheck, ClipboardList, MessageCircle, Stethoscope } from "lucide-react";
const tiles = [
  { icon: Stethoscope, title: "Department guide", text: "Find where to go", color: "bg-[#8E4FD0]" },
  { icon: CalendarCheck, title: "Booking help", text: "Pick a doctor and slot", color: "bg-[#C2527F]" },
  { icon: ClipboardList, title: "Visit checklist", text: "Reports and medicines", color: "bg-[#0B6FAE]" },
];
export default function RobotAssistant() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-xs text-center text-[#14142B]">
        <img src="/images/robot.png" alt="Pippa, the assistant robot" className="mx-auto h-40 w-full object-contain" />
        <h3 className="mt-2 text-lg leading-snug">Hello! I am Pippa<br /><span className="font-extrabold">How can I help you today?</span></h3>
        <div className="mt-4 grid grid-cols-3 gap-2 text-left">
          {tiles.map(({ icon: Icon, title, text, color }, i) => (
            <motion.div key={title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} whileHover={{ y: -4 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} className={`rounded-xl p-2 text-white ${color}`}>
              <Icon size={14} />
              <p className="mt-1.5 text-[10px] font-bold leading-tight">{title}</p>
              <p className="mt-0.5 text-[9px] leading-tight text-white/80">{text}</p>
            </motion.div>
          ))}
        </div>
        <Link href="/ai-assistant" className="mx-auto mt-3 flex w-fit items-center gap-1.5 rounded-full bg-[#14142B] px-5 py-2.5 text-xs font-bold text-white"><MessageCircle size={14} /> Chat with Pippa <ArrowUpRight size={14} /></Link>
      </div>
    </MotionConfig>
  );
}
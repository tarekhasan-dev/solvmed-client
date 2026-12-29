"use client";
import MembersOnly from "@/components/MembersOnly";
import WhyChoose from "@/components/home/WhyChoose";


import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, Clock, FileHeart, ShieldCheck } from "lucide-react";
import HowItWorks from "./HowItWorks";
import AiPreview from "./AiPreview";
import GlowCard from "./GlowCard";
import RobotAssistant from "./RobotAssistant";
import ColorTitle from "./ColorTitle";
const features = [
  { icon: ShieldCheck, title: "Verified doctors", text: "Profiles are reviewed before doctors are listed." },
  { icon: Clock, title: "Easy scheduling", text: "See available times and book without long queues." },
  { icon: FileHeart, title: "Health records", text: "Keep your visit history together in one place." },
];
const label = "text-xs font-bold uppercase tracking-[0.2em] text-[#0B6FAE]";
export default function MoreSections() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="text-[#0A2D4D]">
        <HowItWorks />
        <WhyChoose />
        <section id="faqs" className="bg-[#F4F8FB] px-5 py-10">
          <div className="mx-auto grid max-w-4xl items-center gap-8 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <p className={label}>Help centre</p>
              <ColorTitle />
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">Ask the AI Assistant which department to visit.</p>
              <GlowCard className="mt-6 rounded-[27px]"><AiPreview /></GlowCard>
              <div className="mt-6 max-w-sm rounded-2xl border border-rose-100 bg-rose-50 p-5">
                <p className="text-sm font-bold text-rose-700">Medical emergency?</p>
                <p className="mt-1 text-sm text-rose-700">Call 999 or go to the nearest hospital.</p>
              </div>
            </div>
            <MembersOnly><RobotAssistant /></MembersOnly>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
"use client";
import type { ReactNode } from "react";
import { motion, MotionConfig } from "framer-motion";
export default function GlowCard({ children, className, delay = 0 }: { children: ReactNode; className: string; delay?: number }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={{ opacity: 0, y: 50, scale: 0.95 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 120, damping: 18, delay }} className={`relative w-full max-w-sm overflow-hidden p-[3px] shadow-xl ${className}`}>
        <motion.span aria-hidden className="absolute left-1/2 top-1/2 -ml-[700px] -mt-[700px] h-[1400px] w-[1400px]" style={{ background: "conic-gradient(#38BDF8, #8B5CF6, #F43F5E, #E2E8F0 55%, #E2E8F0 80%, #38BDF8)" }} animate={{ rotate: 360 }} transition={{ duration: 7, repeat: Infinity, ease: "linear" }} />
        <div className="relative">{children}</div>
      </motion.div>
    </MotionConfig>
  );
}
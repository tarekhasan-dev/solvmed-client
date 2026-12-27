"use client";
import { motion, useReducedMotion } from "framer-motion";
export default function RainbowTitle({ className }: { className: string }) {
  const still = useReducedMotion();
  return (
    <motion.h1
      aria-label="SOLVMED"
      initial={still ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`w-fit whitespace-nowrap tracking-[-0.04em] ${className}`}
    >
      <span aria-hidden className="block pr-[0.05em]">
        <span className="text-[#0A2D4D]">SOLV</span>
        <span className="text-[#0B6FAE]">MED</span>
      </span>
      <span aria-hidden className="mt-[0.08em] block h-1 w-[0.9em] rounded-full bg-[#0B6FAE]" />
    </motion.h1>
  );
}
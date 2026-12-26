"use client";
import { motion, MotionConfig } from "framer-motion";
const colors = ["#F43F5E", "#F97316", "#D9A400", "#16A34A", "#0891B2", "#8B5CF6", "#3B82F6"];
const words = "Frequently asked questions".split(" ");
export default function ColorTitle() {
  return (
    <MotionConfig reducedMotion="user">
      <h2 aria-label={words.join(" ")} className="mt-3 text-3xl font-extrabold leading-tight">
        {words.map((word, w) => {
          const start = words.slice(0, w).join("").length;
          return (
            <span key={word} aria-hidden className="mr-[0.25em] inline-block whitespace-nowrap">
              {word.split("").map((letter, i) => (
                <motion.span key={i} className="inline-block" style={{ color: colors[(start + i) % colors.length] }} initial={{ opacity: 0, y: -40, rotate: -20 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: (start + i) * 0.05 }}>
                  <motion.span className="inline-block" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 2.5, delay: 2 + (start + i) * 0.07, ease: "easeInOut" }}>{letter}</motion.span>
                </motion.span>
              ))}
            </span>
          );
        })}
      </h2>
    </MotionConfig>
  );
}
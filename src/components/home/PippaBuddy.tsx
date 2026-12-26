"use client";
import { useEffect, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
const lines = [
  "Hello! I am Pippa. How can I help you today?",
  "I have a stethoscope but no ears!",
  "Beep boop! Did you skip breakfast again?",
  "Googling symptoms is not a medical degree.",
  "Coffee says it counts as water. Coffee is lying.",
  "Idea: write your symptoms down before the visit.",
  "Idea: carry your old reports and medicine list.",
];
const tricks = [
  { rotate: [0, -14, -14, 14, 14, 0] },
  { rotate: [0, 90, 90, 180, 180, 270, 270, 360] },
  { x: [0, -22, -22, 22, 22, 0] },
  { y: [0, -22, -22, 4, 0] },
  { x: [0, -4, 4, -4, 4, -4, 4, 0] },
  { scaleY: [1, 0.85, 0.85, 1.1, 1], scaleX: [1, 1.12, 1.12, 0.94, 1] },
];
export default function PippaBuddy({ src }: { src: string }) {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const controls = useAnimationControls();
  const line = lines[index];
  const talking = count < line.length;
  const video = /\.(webm|mp4)$/.test(src);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (talking) {
        setCount(count + 1);
      } else {
        setIndex((index + 1) % lines.length);
        setCount(0);
      }
    }, talking ? 45 : 3200);
    return () => clearTimeout(timer);
  }, [count, index, talking]);
  useEffect(() => {
    const timer = setInterval(() => {
      controls.start({ ...tricks[Math.floor(Math.random() * tricks.length)], transition: { duration: 1.6, ease: "linear" } });
    }, 4000);
    return () => clearInterval(timer);
  }, [controls]);
  return (
    <div className="pointer-events-none flex select-none flex-col items-center">
      <div className="relative z-10 flex min-h-[72px] w-[300px] items-center justify-center rounded-2xl border border-violet-100 bg-white px-4 py-3 text-center text-sm font-bold text-[#15152e] shadow-lg">
        <span>
          {line.slice(0, count)}
          {talking && <span className="ml-0.5 animate-pulse">|</span>}
        </span>
        <span aria-hidden className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-violet-100 bg-white" />
      </div>
      <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} className="my-5">
        <motion.div animate={controls}>
          <motion.div animate={talking ? { scaleY: [1, 1.05, 0.97, 1], scaleX: [1, 0.97, 1.03, 1] } : { scaleY: 1, scaleX: 1 }} transition={talking ? { duration: 0.35, repeat: Infinity } : { duration: 0.2 }}>
            {video ? <video src={src} autoPlay loop muted playsInline className="h-44 w-44 scale-[1.7] object-contain" /> : <img src={src} alt="Pippa" draggable={false} className="h-44 w-44 scale-[1.7] object-contain" />}
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.span aria-hidden animate={{ scaleX: [1, 0.75, 1], opacity: [0.35, 0.2, 0.35] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} className="mb-3 h-2 w-24 rounded-full bg-slate-400 blur-sm" />
    </div>
  );
}
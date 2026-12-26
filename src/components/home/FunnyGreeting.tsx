"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
const jokes = [
  ["Hello! I am Pippa", "I have a stethoscope but no ears!"],
  ["Beep boop! Pippa here", "Did you skip breakfast again?"],
  ["Doctor Pippa? Not yet!", "I failed the handwriting test. It was too neat."],
  ["Pippa's health tip", "Googling symptoms is not a medical degree."],
  ["Psst, water check!", "Coffee says it counts. Coffee is lying."],
  ["I am very brave", "Unless someone says low battery."],
];
export default function FunnyGreeting() {
  const [index, setIndex] = useState(0);
  const [title, joke] = jokes[index];
  useEffect(() => {
    const timer = setInterval(() => setIndex((n) => (n + 1) % jokes.length), 4000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex h-[84px] w-full items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={index} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.35 }}>
          <p className="text-base text-[#15152e]">{title}</p>
          <p className="text-lg font-extrabold leading-snug text-[#15152e]">{joke}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
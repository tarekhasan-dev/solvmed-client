"use client";
import { motion, MotionConfig } from "framer-motion";
const CYCLE = 5;
const loop = { duration: CYCLE, repeat: Infinity };
const heartbeat = { ...loop, ease: "easeInOut" as const, times: [0, 0.14, 0.28, 0.4, 0.56, 1] };
const firstWave = { ...loop, ease: "linear" as const, times: [0, 0.14, 0.45, 0.9, 1] };
const secondWave = { ...loop, ease: "linear" as const, times: [0, 0.4, 0.65, 0.98, 1] };
const waves = [
  "M200 230C150 200 120 250 70 210S-10 180 -60 195",
  "M200 250C140 280 110 230 60 280S-20 300 -60 290",
  "M200 210C160 140 100 150 70 100S-10 40 -50 40",
  "M200 230C250 200 290 250 335 210S410 180 460 195",
  "M200 250C260 280 290 230 340 280S420 300 460 290",
  "M200 210C240 140 300 150 330 100S410 40 450 40",
];
const dots = Array.from({ length: 28 }, (_, i) => {
  const far = 190 + (i % 5) * 16;
  return { x: Math.round(Math.cos(i * 2.4) * far), y: Math.round(Math.sin(i * 2.4) * far), r: 1.5 + (i % 3) };
});
const fade = "radial-gradient(closest-side, #000 75%, transparent)";
export default function GlassHeart() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="absolute inset-0">
        <svg viewBox="-70 -80 540 600" aria-hidden className="pointer-events-none absolute -inset-[38%] h-[176%] w-[176%]" style={{ maskImage: fade, WebkitMaskImage: fade }}>
          <g fill="none" strokeLinecap="round">
            {waves.map((d) => (
              <g key={d}>
                <path d={d} stroke="#E0313F" strokeWidth="1" opacity="0.15" />
                <motion.path d={d} stroke="#FF3B4E" strokeWidth="2.5" animate={{ pathLength: [0, 0, 0.65, 1, 1], opacity: [0, 0.9, 0.6, 0, 0] }} transition={firstWave} />
              </g>
            ))}
          </g>
          {[firstWave, secondWave].map((timing, i) => (
            <motion.circle key={i} cx="200" cy="230" r="60" opacity="0" fill="none" stroke="#FF4D5E" strokeWidth="2" animate={{ r: [60, 60, 170, 268, 268], opacity: [0, 0.7, 0.35, 0, 0] }} transition={timing} />
          ))}
          {dots.map((d, i) => (
            <motion.circle key={i} cx="200" cy="230" r={d.r} opacity="0" fill="#E0313F" animate={{ x: [d.x * 0.4, d.x * 0.4, d.x * 0.75, d.x, d.x], y: [d.y * 0.4, d.y * 0.4, d.y * 0.75, d.y, d.y], opacity: [0, 0.9, 0.6, 0, 0] }} transition={firstWave} />
          ))}
        </svg>
        <motion.span aria-hidden className="absolute left-1/2 top-1/2 -ml-28 -mt-28 h-56 w-56 rounded-full bg-red-500/30 blur-3xl" animate={{ scale: [0.9, 1.3, 0.95, 1.15, 0.9, 0.9], opacity: [0.5, 1, 0.6, 0.85, 0.5, 0.5] }} transition={heartbeat} />
        <motion.img src="/images/home/heart-glass.png" alt="Beating glass heart" className="absolute inset-0 m-auto h-[64%] w-[64%] object-contain drop-shadow-[0_28px_26px_rgba(160,20,30,0.35)]" animate={{ scale: [1, 1.08, 1, 1.04, 1, 1] }} transition={heartbeat} />
      </div>
    </MotionConfig>
  );
}
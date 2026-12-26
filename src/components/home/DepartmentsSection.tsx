"use client";
import { useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, Baby, Bone, Brain, HeartPulse, Sparkles } from "lucide-react";
import { homeImages } from "./homeImages";
const departments = [
  { name: "Cardiology", icon: HeartPulse, text: "Care for your heart and blood vessels." },
  { name: "Neurology", icon: Brain, text: "Care for the brain, spine and nerves." },
  { name: "Pediatrics", icon: Baby, text: "Health care for infants and children." },
  { name: "Dermatology", icon: Sparkles, text: "Care for skin, hair and nails." },
  { name: "Orthopedics", icon: Bone, text: "Care for bones, joints and muscles." },
];
export default function DepartmentsSection() {
  const [active, setActive] = useState(0);
  const current = departments[active];
  const Icon = current.icon;
  const images = homeImages.departments[current.name] ?? [null, null, null];
  return (
    <MotionConfig reducedMotion="user">
      <section id="specialties" className="relative scroll-mt-24 overflow-hidden bg-[#F4F8FB] px-5 py-14 text-[#0A2D4D] sm:px-8">
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap text-[9vw] font-extrabold uppercase leading-none text-[#0A2D4D]/[0.04]">{current.name}</span>
        <span aria-hidden className="pointer-events-none absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="relative mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#0B6FAE]">Healthcare services</p>
          <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">One place for every kind of care</h2>
          <div className="mt-8 grid gap-5 lg:grid-cols-[190px_1fr]">
            <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
              {departments.map(({ name }, i) => (
                <button key={name} type="button" aria-pressed={i === active} onClick={() => { setActive(i); }} className={`relative flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-semibold transition ${i === active ? "text-white" : "text-slate-500 hover:bg-white hover:text-[#0A2D4D]"}`}>
                  {i === active && <motion.span layoutId="department-pill" className="absolute inset-0 rounded-xl bg-[#0A2D4D]" />}
                  <span className="relative text-xs opacity-60">0{i + 1}</span>
                  <span className="relative">{name}</span>
                </button>
              ))}
            </div>
            <div>
              <Gallery key={`gallery-${current.name}`} name={current.name} images={[...images]} />

              <motion.div key={current.name} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="mt-3 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white shadow-sm p-4 backdrop-blur sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-[#0B6FAE]"><Icon size={20} /></span>
                  <div>
                    <h3 className="text-base font-bold">{current.name}</h3>
                    <p className="text-xs text-slate-500">{current.text}</p>
                  </div>
                </div>
                <Link href="/doctors" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0B6FAE] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#0A2D4D]">Find a Doctor <ArrowUpRight size={16} /></Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}function Gallery({ name, images }: { name: string; images: (string | null)[] }) {
  const [ratios, setRatios] = useState<Record<string, number>>({});
  function measure(img: HTMLImageElement | null) {
    if (!img || !img.complete || !img.naturalHeight) return;
    const src = img.getAttribute("src") ?? "";
    const ratio = img.naturalWidth / img.naturalHeight;
    setRatios((old) => (old[src] === ratio ? old : { ...old, [src]: ratio }));
  }
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      {images.map((src, i) =>
        src ? (
          <div key={src} style={{ flexGrow: ratios[src] ?? 1.5 }} className="min-w-0 overflow-hidden rounded-2xl shadow-md sm:basis-0">
            <img ref={measure} onLoad={(e) => measure(e.currentTarget)} src={src} alt={`${name} department ${i + 1}`} className="block h-auto w-full transition duration-500 hover:scale-105" />
          </div>
        ) : null,
      )}
    </div>
  );
}
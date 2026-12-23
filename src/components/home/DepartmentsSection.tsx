"use client";
import { useState } from "react";
import {
  Baby,
  Bone,
  Brain,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Sparkles,
} from "lucide-react";
import HomeImage from "./HomeImage";
import { homeImages } from "./homeImages";
const departments = [
  { name: "Cardiology", icon: HeartPulse },
  { name: "Neurology", icon: Brain },
  { name: "Pediatrics", icon: Baby },
  { name: "Dermatology", icon: Sparkles },
  { name: "Orthopedics", icon: Bone },
];
const tones = [
  "from-[#CFE0EA] to-[#8FB0C5]",
  "from-[#D9E6EF] to-[#A5BFD0]",
  "from-[#C6D9E6] to-[#7FA2BA]",
];
export default function DepartmentsSection() {
  const [active, setActive] = useState(0);
  const current = departments[active];
  const images = homeImages.departments[current.name] ?? [null, null, null];
  function cycle(direction: 1 | -1) {
    setActive((active + direction + departments.length) % departments.length);
  }
  return (
    <section id="specialties" className="scroll-mt-24 bg-[#EEF3F8]">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-24">
        {/* Left */}
        <div className="flex flex-col justify-between lg:col-span-4">
          <div>
            <p className="text-[13px] text-slate-600">Healthcare services</p>
            <h2 className="mt-8 text-[clamp(28px,2.8vw,42px)] font-medium leading-tight tracking-tight text-[#0A2D4D]">
              Medicine department doctor availability and schedule
            </h2>
            <p className="mt-5 max-w-[340px] text-[13px] leading-relaxed text-slate-600">
              Advanced medical imaging services using safe, high-precision
              technology to support accurate, timely diagnoses and improved
              clinical decision-making and quality outcomes.
            </p>
            <div className="mt-6 border-t border-slate-300/70" />
          </div>
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous department"
              onClick={() => cycle(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-400 text-[#0A2D4D] transition hover:border-[#0A2D4D]"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next department"
              onClick={() => cycle(1)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0A2D4D] text-white transition hover:bg-[#061D33]"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        {/* Right */}
        <div className="lg:col-span-8">
          <div className="mb-5 flex flex-wrap gap-2.5">
            {departments.map((dept, index) => (
              <button
                key={dept.name}
                type="button"
                onClick={() => setActive(index)}
                className={`rounded-md px-5 py-2.5 text-[13px] font-medium transition ${
                  index === active
                    ? "bg-[#0A2D4D] text-white"
                    : "bg-white text-[#0A2D4D] hover:bg-slate-50"
                }`}
              >
                {dept.name}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <HomeImage
                key={`${current.name}-${i}`}
                src={images[i] ?? null}
                alt={`${current.name} department ${i + 1}`}
                icon={current.icon}
                tone={tones[i]}
                className="aspect-[3/4] rounded-xl sm:aspect-[0.64/1]"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

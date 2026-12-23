import Link from "next/link";
import { FlaskConical, Play, Stethoscope } from "lucide-react";
import HomeImage from "./HomeImage";
import { homeImages } from "./homeImages";
export default function TrustSection() {
  return (
    <section id="about" className="bg-white">
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-0">
          {/* Big number */}
          <div className="flex items-center justify-center py-6">
            <div className="relative">
              <span className="rounded-full bg-[#EEF3F8] px-4 py-1.5 text-[11px] font-medium text-slate-600 lg:absolute lg:-left-[110px] lg:top-[62%]">
                medical expertise
              </span>
              <span className="mt-3 block text-[clamp(96px,12vw,176px)] font-medium leading-none tracking-tight text-[#0A2D4D]">
                25+
              </span>
              <span className="absolute -top-2 right-0 rounded-full bg-[#EEF3F8] px-4 py-1.5 text-[11px] font-medium text-slate-600 lg:-right-[70px] lg:-top-6">
                Years of combined
              </span>
            </div>
          </div>
          {/* Narrative */}
          <div className="lg:border-l lg:border-slate-200 lg:pl-14">
            <h2 className="text-[clamp(24px,2.6vw,38px)] font-medium leading-snug tracking-tight text-[#0A2D4D]">
              Trusted medical professionals united by one purpose â€” delivering
              compassionate, quality healthcare.
            </h2>
            <p className="mt-5 max-w-[560px] text-[14px] leading-relaxed text-slate-600">
              We bring together experienced doctors, skilled nurses, and
              dedicated healthcare staff to provide accurate diagnosis,
              personalized treatment, and patient-centered care in a safe,
              modern clinical environment.
            </p>
            <Link
              href="/doctors"
              className="mt-7 inline-block rounded-md bg-[#0A2D4D] px-6 py-3 text-[13px] font-semibold text-white transition hover:bg-[#061D33]"
            >
              Find a Doctor
            </Link>
          </div>
        </div>
        <div className="mt-14 border-t border-slate-200 pt-12 lg:mt-16">
          <div className="grid items-center gap-6 lg:grid-cols-5">
            {/* Video */}
            <div className="relative lg:col-span-2">
              <HomeImage
                src={homeImages.video}
                alt="Doctors reviewing a scan"
                icon={Stethoscope}
                tone="from-[#B9CBD8] to-[#7F9BAE]"
                className="aspect-[2.1/1] rounded-xl"
              />
              <button
                type="button"
                aria-label="Play overview video"
                className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0A2D4D] shadow-lg transition hover:scale-105"
              >
                <Play size={18} className="ml-0.5 fill-current" />
              </button>
            </div>
            {/* Lab + stats */}
            <div className="flex flex-col gap-5 rounded-2xl bg-[#F4F7FA] p-3 sm:flex-row sm:items-center lg:col-span-3">
              <HomeImage
                src={homeImages.lab}
                alt="Diagnostic laboratory"
                icon={FlaskConical}
                tone="from-[#BFE0EE] to-[#7FBBD6]"
                className="h-40 w-full shrink-0 rounded-xl sm:w-[190px]"
              />
              <div className="grid flex-1 grid-cols-2 gap-6 px-2 sm:px-6">
                <div>
                  <p className="text-[clamp(28px,2.8vw,40px)] font-medium text-[#0A2D4D]">
                    90%
                  </p>
                  <p className="mt-1 max-w-[110px] text-[12px] leading-snug text-slate-600">
                    Patient satisfaction rate
                  </p>
                </div>
                <div>
                  <p className="text-[clamp(28px,2.8vw,40px)] font-medium text-[#0A2D4D]">
                    135+
                  </p>
                  <p className="mt-1 max-w-[110px] text-[12px] leading-snug text-slate-600">
                    Specialists verified
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

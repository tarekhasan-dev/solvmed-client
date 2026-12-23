import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Navbar from "./Navbar";
import HomeImage from "./HomeImage";
import DoctorIllustration from "./DoctorIllustration";
import { homeImages } from "./homeImages";
const avatars = [
  { text: "SA", className: "bg-[#F1D6C3] text-[#0A2D4D]" },
  { text: "MH", className: "bg-[#0A2D4D] text-white" },
  { text: "NJ", className: "bg-[#CFE0EA] text-[#0A2D4D]" },
];
export default function HeroSection() {
  return (
    <section id="home" className="relative overflow-hidden bg-[linear-gradient(135deg,#86A5B9_0%,#7596AB_50%,#6A8BA0_100%)] text-white">
      <Navbar />
      <div className="relative mx-auto min-h-[680px] max-w-[1400px] px-5 pt-[120px] sm:px-8 lg:min-h-[700px] lg:pt-0">
        {/* Left column */}
        <div className="relative z-20 lg:absolute lg:bottom-0 lg:left-8 lg:top-0 lg:flex lg:w-[46%] lg:flex-col lg:justify-between lg:pb-9 lg:pt-[190px]">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex -space-x-2">
                {avatars.map((a) => (
                  <span
                    key={a.text}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#7C9CB0] text-[9px] font-bold ${a.className}`}
                  >
                    {a.text}
                  </span>
                ))}
              </div>
              <span className="text-[12px] font-medium text-white/90">
                10,000+ Satisfied Patients
              </span>
            </div>
            <h1 className="whitespace-nowrap text-[clamp(56px,9.4vw,136px)] font-medium leading-[0.95] tracking-tight">
              SOLVMED
            </h1>
            <p className="mt-6 max-w-[430px] text-[clamp(15px,1.3vw,19px)] leading-relaxed text-white/90">
              Together, advancing healthcare through verified specialists, AI
              triage, and instant appointment booking.
            </p>
            <Link
              href="/doctors"
              className="mt-7 inline-block rounded-md bg-[#0A2D4D] px-6 py-3 text-[13px] font-semibold text-white transition hover:bg-[#061D33]"
            >
              Explore more
            </Link>
          </div>
          <div className="mt-10 flex w-full max-w-[330px] items-center gap-3 rounded-xl bg-white p-2.5 text-[#0A2D4D] shadow-lg lg:mt-0">
            <HomeImage
              src={homeImages.heroCard}
              alt="Consultation preview"
              className="h-[72px] w-[96px] shrink-0 rounded-lg"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium leading-snug">
                Trusted healthcare services for healthier, happier lives
              </p>
              <Link
                href="/about"
                aria-label="Learn more"
                className="ml-auto mt-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#0A2D4D] text-white"
              >
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
        {/* Doctor */}
        <div className="relative z-0 mx-auto mt-8 h-[400px] w-[310px] lg:absolute lg:bottom-0 lg:left-[58%] lg:mt-0 lg:h-[96%] lg:w-[46%] lg:-translate-x-1/2">
          {homeImages.heroDoctor ? (
            <Image
              src={homeImages.heroDoctor}
              alt="SolvMed verified doctor"
              fill
              priority
              sizes="(max-width: 1024px) 310px, 40vw"
              className="object-contain object-bottom scale-[1.12] origin-bottom"
            />
          ) : (
            <DoctorIllustration />
          )}
        </div>
        {/* Right paragraph */}
        <div className="relative z-20 mt-8 max-w-[360px] pb-10 lg:absolute lg:right-8 lg:top-[190px] lg:mt-0 lg:w-[24%] lg:pb-0">
          <p className="text-[13px] leading-relaxed text-white/90">
            At our healthcare center, we are committed to delivering advanced
            medical care that places your health, comfort, and long-term
            wellbeing at the heart of everything we do.
          </p>
          <Link
            href="/about"
            className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-white hover:underline"
          >
            Explore more
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}

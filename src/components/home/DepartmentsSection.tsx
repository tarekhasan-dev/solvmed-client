import Link from "next/link";
import { ArrowUpRight, Baby, Bone, Brain, HeartPulse, Sparkles } from "lucide-react";
import { homeImages } from "./homeImages";
const departments = [
  { name: "Cardiology", icon: HeartPulse, text: "Care for your heart and blood vessels." },
  { name: "Neurology", icon: Brain, text: "Care for the brain, spine and nerves." },
  { name: "Pediatrics", icon: Baby, text: "Health care for infants and children." },
  { name: "Dermatology", icon: Sparkles, text: "Care for skin, hair and nails." },
  { name: "Orthopedics", icon: Bone, text: "Care for bones, joints and muscles." },
];
const href = (name: string) => `/doctors?department=${encodeURIComponent(name)}`;
export default function DepartmentsSection() {
  const photos = departments.flatMap(({ name }) =>
    [...(homeImages.departments[name] ?? [])].flatMap((src) => (src ? [{ name, src: String(src) }] : [])),
  );
  return (
    <section id="specialties" className="relative scroll-mt-24 overflow-hidden bg-[#F4F8FB] px-5 py-16 text-[#0A2D4D]">
      <style>{`
        @keyframes dept-slide { to { transform: translateX(-50%); } }
        .dept-row { overflow: hidden; mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
        .dept-track { display: flex; width: max-content; animation: dept-slide 45s linear infinite; }
        .dept-reverse { animation-direction: reverse; }
        .dept-row:hover .dept-track, .dept-row:focus-within .dept-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .dept-row { overflow-x: auto; } .dept-track { animation: none; } }
      `}</style>
      <span aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-72 w-[700px] -translate-x-1/2 rounded-full bg-sky-300/25 blur-3xl" />
      <div className="relative mx-auto max-w-5xl text-center">
        <h2 className="text-2xl font-extrabold sm:text-4xl">One place for <span className="text-[#6d28d9]">every kind of care</span></h2>
        <p className="mt-3 text-sm text-slate-500">Pick a department and meet its specialists.</p>
      </div>
      <div className="dept-row relative mx-auto mt-10 max-w-5xl">
        <div className="dept-track">
          {[...photos, ...photos].map((p, i) => (
            <Link key={i} href={href(p.name)} aria-hidden={i >= photos.length} tabIndex={i >= photos.length ? -1 : 0} className="group relative mr-4 block h-40 w-64 shrink-0 overflow-hidden rounded-2xl border border-slate-200 text-white shadow-md">
              <img src={p.src} alt={`${p.name} care`} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
              <span className="absolute bottom-2 left-2 rounded-full bg-[#0A2D4D]/85 px-3 py-1 text-[11px] font-bold">{p.name}</span>
            </Link>
          ))}
        </div>
      </div>
      <div className="dept-row relative mx-auto mt-5 max-w-5xl">
        <div className="dept-track dept-reverse">
          {[0, 1, 2, 3].flatMap((copy) =>
            departments.map(({ name, icon: Icon, text }) => (
              <Link key={`${copy}-${name}`} href={href(name)} aria-hidden={copy > 0} tabIndex={copy > 0 ? -1 : 0} className="group mr-4 flex w-72 shrink-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#6d28d9]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0B6FAE]"><Icon size={22} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{name}</span>
                  <span className="block text-[11px] text-slate-500">{text}</span>
                </span>
                <ArrowUpRight size={16} className="shrink-0 text-slate-500 group-hover:text-[#6d28d9]" />
              </Link>
            )),
          )}
        </div>
      </div>
      <div className="relative mt-10 text-center">
        <Link href="/doctors" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] px-6 py-3 text-sm font-bold text-white transition hover:opacity-90">Find a Doctor <ArrowUpRight size={16} /></Link>
      </div>
    </section>
  );
}
"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
type Doctor = { _id: string; name: string; department: string; experience?: number; fee?: number; rating?: number; location?: string; photo?: string; chamber?: { name: string; days: number[]; time: string } };
const file = (name: string) => `/images/doctors/${name.toLowerCase().replace(/^dr[.\s_-]*/, "").trim().replace(/[^a-z0-9]+/g, "-")}.jpg`;
const ease = "duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
export default function DoctorSlider() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [start, setStart] = useState(0);
  const [active, setActive] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const stop = () => clearTimeout(timer.current);
  const hover = (i: number) => { stop(); timer.current = setTimeout(() => setActive(i), 120); };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    fetch(`${API}/api/doctors?limit=50`)
      .then((res) => res.json())
      .then((data) => {
        const all: Doctor[] = data.doctors ?? [];
        const seniors = [...all].sort((a, b) => (b.experience ?? 0) - (a.experience ?? 0)).slice(0, 2).map((d) => file(d.name));
        setDoctors(all.filter((d, i) => !seniors.includes(file(d.name)) && all.findIndex((x) => file(x.name) === file(d.name)) === i));
      })
      .catch(() => {});
  }, []);
  if (!doctors.length) return null;
  const size = 4;
  const visible = doctors.slice(start, start + size);
  const next = () => {
    stop();
    if (active < visible.length - 1) setActive(active + 1);
    else if (start + size < doctors.length) { setStart(start + size); setActive(0); }
  };
  const previous = () => {
    stop();
    if (active > 0) setActive(active - 1);
    else if (start > 0) { setStart(start - size); setActive(size - 1); }
  };
  const arrow = "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0A2D4D] shadow-lg ring-1 ring-slate-100 transition hover:bg-[#0A2D4D] hover:text-white disabled:pointer-events-none disabled:opacity-0";
  return (
    <div className="relative mt-8">
      <button type="button" aria-label="Previous doctor" onClick={previous} disabled={start === 0 && active === 0} className={`${arrow} -left-3 lg:-left-14`}><ChevronLeft size={18} /></button>
      <button type="button" aria-label="Next doctor" onClick={next} disabled={start + active >= doctors.length - 1} className={`${arrow} -right-3 lg:-right-14`}><ChevronRight size={18} /></button>
      <div className="grid grid-cols-2 gap-4 md:flex md:h-[310px]">
        {visible.map((d, i) => {
          const on = i === active;
          const stats = [
            { label: "Experience", value: d.experience ? `${d.experience}+ yrs` : "-" },
            { label: "Fee", value: d.fee ? `\u09F3${d.fee}` : "-" },
            { label: "Rating", value: d.rating ? `\u2605 ${d.rating.toFixed(1)}` : "New" },
          ];
          return (
            <div key={d._id} onClick={() => { stop(); setActive(i); }} onMouseEnter={() => hover(i)} onMouseLeave={stop} style={{ flexGrow: on ? 3.2 : 1 }} className={`group relative min-w-0 cursor-pointer overflow-hidden rounded-3xl bg-white ring-1 transition-all ${ease} md:h-full md:basis-0 ${on ? "col-span-2 h-80 shadow-xl shadow-violet-200/60 ring-violet-200" : "h-64 shadow-md ring-slate-200/70"}`}>
              <div className={`absolute inset-y-0 left-0 overflow-hidden bg-slate-100 transition-all ${ease} md:w-[160px] lg:w-[200px] ${on ? "w-[40%]" : "w-full md:-translate-x-[25px] lg:-translate-x-[22px]"}`}>
                <img src={file(d.name)} alt={d.name} onError={(e) => { if (d.photo && e.currentTarget.src !== d.photo) e.currentTarget.src = d.photo; }} className={`h-full w-full object-cover object-top transition-all ${ease} group-hover:scale-105 ${on ? "" : "grayscale-[70%]"}`} />
              </div>
              <span className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A2D4D] via-[#0A2D4D]/70 to-transparent p-3 pt-12 text-white transition-opacity duration-300 ${on ? "opacity-0" : "opacity-100 delay-300"}`}>
                <span className="block truncate text-sm font-bold">{d.name}</span>
                <span className="mt-1 inline-block max-w-full truncate rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm">{d.department}</span>
              </span>
              <div className={`absolute inset-y-0 left-[40%] flex w-[60%] flex-col p-4 text-[#0A2D4D] transition-all duration-500 ease-out md:left-[160px] md:w-[190px] lg:left-[200px] lg:w-[300px] ${on ? "visible translate-x-0 opacity-100 delay-200" : "invisible translate-x-4 opacity-0"}`}>
                <p className="truncate text-lg font-extrabold leading-tight">{d.name}</p>
                <p className="text-xs font-semibold text-[#6d28d9]">{d.department}</p>
                {d.location && <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500"><MapPin size={12} className="shrink-0" /> <span className="truncate">{d.location}</span></p>}
                <dl className="mt-3 grid grid-cols-3 gap-1.5">
                  {stats.map((s) => (
                    <div key={s.label} className="rounded-xl bg-slate-50 px-1 py-1.5 text-center">
                      <dt className="text-[10px] text-slate-400">{s.label}</dt>
                      <dd className="truncate text-xs font-extrabold">{s.value}</dd>
                    </div>
                  ))}
                </dl>
                {d.chamber && (
                  <div className="mt-2 rounded-xl border border-slate-100 p-2 text-[11px] text-slate-500">
                    <p className="truncate font-bold text-[#0A2D4D]">{d.chamber.name}</p>
                    <p className="truncate">{d.chamber.time}</p>
                    <p className="mt-1 flex flex-wrap gap-1">
                      {d.chamber.days.map((n) => <span key={n} className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-[#6d28d9]">{week[n]}</span>)}
                    </p>
                  </div>
                )}
                <Link href={`/doctors/${d._id}`} className="mt-auto rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] py-2.5 text-center text-xs font-bold text-white shadow-md transition hover:shadow-lg hover:brightness-110">Book Visit</Link>
              </div>
            </div>
          );
        })}
        {Array.from({ length: size - visible.length }, (_, i) => <div key={i} className="hidden md:block md:flex-1 md:basis-0" />)}
      </div>
    </div>
  );
}
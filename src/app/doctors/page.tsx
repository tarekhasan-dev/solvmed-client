"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast as notify } from "sonner";
import { motion, MotionConfig } from "framer-motion";
import { BadgeCheck, Briefcase, CalendarDays, Baby, Bone, Brain, HeartPulse, MapPin, Search, Sparkles, Star, Stethoscope } from "lucide-react";
import Navbar from "@/components/home/Navbar";
const photos: Record<string, string> = { "nusrat-karim": "/images/doctors/nusrat-karim.jpg", "mahbub-alam": "/images/doctors/mahbub-alam.jpg", "arif-mahmud": "/images/doctors/arif-mahmud.jpg", "kazi-rafiq": "/images/doctors/kazi-rafiq.jpg", "doctor-3": "/images/doctors/doctor-3.jpg", "doctor-2": "/images/doctors/doctor-2.jpg", "farzana-haque": "/images/doctors/farzana-haque.jpg", "sadia-rahman": "/images/doctors/sadia-rahman.jpg", "shafiq-chowdhury": "/images/doctors/shafiq-chowdhury.jpg", "sharmin-akter": "/images/doctors/sharmin-akter.jpg", "doctor-1": "/images/doctors/doctor-1.jpg", "doctor-4": "/images/doctors/doctor-4.jpg", "tanvir-ahmed": "/images/doctors/tanvir-ahmed.jpg", "rumana-islam": "/images/doctors/rumana-islam.jpg", "imran-hossain": "/images/doctors/imran-hossain.jpg", "lamia-sultana": "/images/doctors/lamia-sultana.jpg" };
const API = `${(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "")}/api/doctors`;
const departments = [
  { name: "Cardiology", icon: HeartPulse },
  { name: "Neurology", icon: Brain },
  { name: "Pediatrics", icon: Baby },
  { name: "Dermatology", icon: Sparkles },
  { name: "Orthopedics", icon: Bone },
  { name: "General Medicine", icon: Stethoscope },
];
const empty = { search: "", department: "", location: "", minFee: "", maxFee: "", sort: "rating" };
const field = "w-full rounded-full border border-slate-200 bg-white px-4 py-3 text-sm text-[#15151A] outline-none focus:border-[#15151A]";
type Doctor = { chamber?: { name: string; days: number[]; time: string; slots: string[] }; _id: string; name: string; department: string; location?: string; fee: number; rating?: number; experience?: number; photo?: string };
export default function DoctorsPage() {
  const [filters, setFilters] = useState(empty);
  const [page, setPage] = useState(1);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const set = (key: keyof typeof empty, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };
  useEffect(() => {
    const pick = (e: Event) => set("department", (e as CustomEvent<string>).detail);
    window.addEventListener("pippa-pick", pick);
    return () => { window.removeEventListener("pippa-pick", pick); };
  }, []);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setFilters((f) => ({ ...f, search: q.get("search") ?? "", department: q.get("department") ?? "" }));
  }, []);
  useEffect(() => {
    const control = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setToast("");
      const query = new URLSearchParams({ page: String(page), limit: "12" });
      Object.entries(filters).forEach(([k, v]) => v && query.set(k, v));
      try {
        const res = await fetch(`${API}?${query}`, { signal: control.signal });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setDoctors(data.doctors ?? []);
        setTotal(data.total ?? 0);
        setPages(data.totalPages ?? 1);
      } catch {
        if (control.signal.aborted) return;
        setDoctors([]);
        setTotal(0);
        notify.error("Could not load doctors. Please try again.");
      }
      if (!control.signal.aborted) setLoading(false);
    }, 350);
    return () => { clearTimeout(timer); control.abort(); };
  }, [filters, page]);
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-1 flex-col bg-[#F2F2F4]">
        <Navbar />
        <main className="flex-1 px-4 pb-20 pt-36 text-[#15151A] sm:px-6">
          <div className="mx-auto grid max-w-7xl items-start gap-6 lg:grid-cols-[360px_1fr]">
            <motion.aside initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="rounded-[32px] bg-white p-6 shadow-xl lg:sticky lg:top-6">
              <h1 className="text-3xl font-extrabold">Find Care</h1>
              <p className="mt-1 text-sm text-slate-500">Find the right specialist for you.</p>
              <div className="mt-5 space-y-3">
                <label className="relative block">
                  <Search size={16} className="absolute left-4 top-3.5 text-slate-400" />
                  <input aria-label="Search" className={`${field} pl-11`} placeholder="Doctor name or condition" value={filters.search} onChange={(e) => set("search", e.target.value)} />
                </label>
                <label className="relative block">
                  <MapPin size={16} className="absolute left-4 top-3.5 text-slate-400" />
                  <input aria-label="Location" className={`${field} pl-11`} placeholder="Location" value={filters.location} onChange={(e) => set("location", e.target.value)} />
                </label>
                <select aria-label="Sort by" className={field} value={filters.sort} onChange={(e) => set("sort", e.target.value)}>
                  <option value="rating">Top rated</option>
                  <option value="fee_asc">Fee: low to high</option>
                  <option value="fee_desc">Fee: high to low</option>
                  <option value="experience">Most experienced</option>
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input aria-label="Minimum fee" type="number" min="0" className={field} placeholder="Min fee" value={filters.minFee} onChange={(e) => set("minFee", e.target.value)} />
                  <input aria-label="Maximum fee" type="number" min="0" className={field} placeholder="Max fee" value={filters.maxFee} onChange={(e) => set("maxFee", e.target.value)} />
                </div>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {departments.map(({ name, icon: Icon }) => {
                  const on = filters.department === name;
                  return (
                    <motion.button key={name} type="button" aria-pressed={on} whileHover={{ y: -4 }} whileTap={{ scale: 0.94 }} onClick={() => set("department", on ? "" : name)} className="flex flex-col items-center gap-2">
                      <span className={`flex h-[72px] w-[72px] items-center justify-center rounded-full transition ${on ? "bg-[#15151A] text-white shadow-lg" : "bg-[#F2F2F4]"}`}><Icon size={28} strokeWidth={1.5} /></span>
                      <span className="text-center text-[11px] font-semibold leading-tight">{name}</span>
                    </motion.button>
                  );
                })}
              </div>
              <button type="button" onClick={() => { setFilters(empty); setPage(1); }} className="mt-6 w-full rounded-full bg-[#15151A] py-3.5 text-sm font-bold text-white transition hover:bg-black">Clear filters</button>
            </motion.aside>
            <section>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-2xl font-extrabold">Find Doctor</h2>
                <p className="rounded-full bg-white px-4 py-2 text-xs font-bold shadow-sm">{loading ? "Searching..." : `${total} doctors found`}</p>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {loading
                  ? [1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-96 animate-pulse rounded-[28px] bg-slate-200" />)
                  : doctors.map((d, i) => (
                    <motion.article key={d._id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -6 }} className="group flex flex-col rounded-[36px] bg-white p-2 shadow-[0_12px_40px_rgba(15,42,74,0.14)] ring-1 ring-slate-100">
                      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[28px] bg-[#E9ECF2] text-slate-400">
                        <Stethoscope size={60} strokeWidth={1.2} />
                        <img src={photos[d.name.toLowerCase().replace(/^dr[.\s_-]*/, "").trim().replace(/[^a-z0-9]+/g, "-")] || d.photo} alt={d.name} onError={(e) => { e.currentTarget.style.display = "none"; }} className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105 [&:not([src])]:hidden" />
                      </div>
                      <div className="flex flex-1 flex-col px-3 pb-2 pt-3 text-[#0B1B33]">
                        <p className="flex items-center gap-4 text-xs font-semibold text-slate-600">
                          <span className="flex items-center gap-1"><Star size={13} className="fill-amber-400 text-amber-400" /> {d.rating ? d.rating.toFixed(1) : "New"}</span>
                          {d.experience ? <span className="flex items-center gap-1"><Briefcase size={13} /> {d.experience}+ years</span> : null}
                          <span>&#2547;{d.fee}</span>
                        </p>
                        <h3 className="mt-2 flex items-center gap-2 text-xl font-extrabold">
                          <span className="truncate">{d.name}</span>
                          <BadgeCheck size={20} className="shrink-0 fill-[#2563eb] text-white" />
                        </h3>
                        <p className="mt-1 text-sm text-slate-700">{d.department} specialist{d.location ? ` in ${d.location}` : ""}.</p>
                        {d.chamber && (
                          <div className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-600">
                            <p className="font-extrabold text-[#0B1B33]">{d.chamber.name}</p>
                            <p>{d.chamber.days.map((n) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][n]).join(", ")}</p>
                            <p>{d.chamber.time}</p>
                          </div>
                        )}
                        <div className="mt-auto pt-4">
                          <Link href={`/doctors/${d._id}`} className="mx-auto flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-bold shadow-sm transition hover:bg-[#0B1B33] hover:text-white"><CalendarDays size={16} /> Book an Appointment</Link>
                        </div>
                      </div>
                    </motion.article>
                  ))}
              </div>
              {!loading && !doctors.length && <p className="rounded-[28px] bg-white py-16 text-center text-slate-500">No doctors match these filters.</p>}
              {pages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-4 text-sm font-bold">
                  <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full bg-white px-5 py-2.5 shadow disabled:opacity-40">Previous</button>
                  <span>Page {page} of {pages}</span>
                  <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded-full bg-white px-5 py-2.5 shadow disabled:opacity-40">Next</button>
                </div>
              )}
            </section>
          </div>
          {toast && <div role="alert" className="fixed bottom-6 right-6 z-[90] rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-xl">{toast}</div>}
        </main>
      </div>
    </MotionConfig>
  );
}
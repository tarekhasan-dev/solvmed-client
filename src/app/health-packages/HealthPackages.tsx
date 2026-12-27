"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Activity, CalendarCheck, CheckCircle2, Droplets, HeartPulse, Search, Users, X } from "lucide-react";
import { BadgeCheck, FileText, FlaskConical } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import PackageBooking from "./PackageBooking";
import PackageDetails from "./PackageDetails";
const icons = { Executive: HeartPulse, Diabetic: Droplets, Family: Users, "Full Body": Activity };
type Pack = { id: number; name: string; group: keyof typeof icons; price: number; old: number; image: string };
const packs: Pack[] = [
  { id: 1, name: "Executive Basic Check Up (Male)", group: "Executive", price: 6000, old: 6650, image: "" },
  { id: 2, name: "Diabetic Check-up", group: "Diabetic", price: 500, old: 0, image: "" },
  { id: 3, name: "Family Health Screening", group: "Family", price: 9000, old: 0, image: "" },
  { id: 4, name: "Executive Health Check-up for Female", group: "Executive", price: 6600, old: 0, image: "" },
  { id: 5, name: "Executive Health Check-up for Female", group: "Executive", price: 8900, old: 0, image: "" },
  { id: 6, name: "Executive Health Check-up for Female", group: "Executive", price: 9900, old: 0, image: "" },
  { id: 7, name: "Full Body Check-up", group: "Full Body", price: 6000, old: 0, image: "" },
  { id: 8, name: "Full Body Health Check", group: "Full Body", price: 8000, old: 0, image: "" },
  { id: 9, name: "Family Health Screening", group: "Family", price: 8900, old: 0, image: "" },
];
const colors = { Executive: "bg-[#0A2D4D]", Diabetic: "bg-orange-600", Family: "bg-violet-700", "Full Body": "bg-emerald-700" };
const taka = (n: number) => `৳${n.toLocaleString("en-US")}`;
export default function HealthPackages({ embedded = false }: { embedded?: boolean }) {
  const [group, setGroup] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("default");
  const [open, setOpen] = useState<{ pack: Pack; book: boolean } | null>(null);
  const [message, setMessage] = useState("");
  const shown = packs
    .filter((p) => (group === "All" || p.group === group) && p.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : a.id - b.id));
  const show = (pack: Pack, book: boolean) => {
    setMessage("");
    setOpen({ pack, book });
  };
  return (
    <section id="health-packages" className="mx-auto max-w-5xl px-4 py-10 text-[#0A2D4D]">
      {!embedded && <Link href="/" className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold shadow-sm transition hover:bg-slate-50">&larr; Back to Home</Link>}
      <header className="text-center">
        <h1 className="text-3xl font-extrabold">Health Packages</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">Pre-employment, executive, diabetic and full body screening packages for you and your family.</p>
      </header>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {["All", ...Object.keys(icons)].map((g) => (
            <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)} className={`rounded-full border px-4 py-2 text-sm font-bold ${group === g ? "border-[#0A2D4D] bg-sky-50" : "border-slate-200 text-slate-500"}`}>{g}</button>
          ))}
        </div>
        <label className="ml-auto flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
          <Search size={16} className="text-slate-400" />
          <input aria-label="Search packages" placeholder="Search package..." value={query} onChange={(e) => setQuery(e.target.value)} className="py-2.5 text-sm outline-none" />
        </label>
        <select aria-label="Sort packages" value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm">
          <option value="default">Default order</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((p) => {
          const Icon = icons[p.group];
          return (
            <article key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
              <div className={`flex min-h-[72px] items-center gap-2.5 p-3 text-white ${colors[p.group]}`}>
                {p.image ? (
                  <img src={p.image} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20"><Icon size={20} /></span>
                )}
                <h2 className="text-sm font-extrabold leading-tight">{p.name}</h2>
              </div>
              <dl className="flex-1 divide-y divide-slate-100 px-3 text-xs">
                <div className="flex items-center justify-between py-2">
                  <dt className="text-slate-500">Price</dt>
                  <dd className="text-base font-extrabold text-emerald-700">
                    {p.old > p.price && <span className="mr-1.5 text-xs font-normal text-rose-500 line-through">{taka(p.old)}</span>}
                    {taka(p.price)}
                  </dd>
                </div>
                {[["Category", p.group], ["Lab panels", "Complete"], ["Report", "Online"]].map(([label, value]) => (
                  <div key={label} className="flex justify-between py-2">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex gap-2 border-t border-slate-100 p-3">
                <button type="button" onClick={() => show(p, true)} className={`flex-1 rounded-lg py-2 text-xs font-bold text-white ${colors[p.group]}`}>Book Now</button>
                <button type="button" onClick={() => show(p, false)} className="rounded-lg border border-slate-200 px-3 text-xs font-bold">Details</button>
              </div>
            </article>
          );
        })}
      </div>
      {!shown.length && <p className="mt-10 text-center text-sm text-slate-500">No package found.</p>}
      {open && !open.book && <PackageDetails pack={open.pack} onClose={() => setOpen(null)} onBook={() => show(open.pack, true)} />}
      {open && open.book && <PackageBooking key={open.pack.id} pack={open.pack} color={colors[open.pack.group]} onClose={() => setOpen(null)} />}
    </section>
  );
}
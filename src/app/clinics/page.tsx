"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { LayerGroup, Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed, Search, X } from "lucide-react";
import Navbar from "@/components/home/Navbar";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const weekOrder = [6, 0, 1, 2, 3, 4, 5]; // week starts on Saturday
// Approximate centre of each area, not the exact chamber address.
const places: Record<string, [number, number]> = { Gulshan: [23.7925, 90.4078], Dhanmondi: [23.7461, 90.3742], Mohammadpur: [23.7658, 90.3589], Banani: [23.794, 90.4018], Uttara: [23.8759, 90.3795], Mirpur: [23.8069, 90.3687] };
type Doctor = { _id: string; name: string; department: string; fee?: number; rating?: number; experience?: number; photo?: string; chamber?: { name: string; days: number[]; time: string } };
const photo = (name: string) => `/images/doctors/${name.toLowerCase().replace(/^dr[.\s_-]*/, "").trim().replace(/[^a-z0-9]+/g, "-")}.jpg`;
const areaOf = (name: string) => name.split(",").pop()!.trim();
const loadLeaflet = () => import("leaflet").then((m) => (m as unknown as { default?: typeof m }).default ?? m);
function km([a, b]: [number, number], [c, d]: [number, number]) {
  const r = Math.PI / 180;
  const h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const dhakaNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
function nextVisit(team: Doctor[]) {
  const now = dhakaNow();
  const minute = now.getHours() * 60 + now.getMinutes();
  for (let n = 0; n <= 7; n++) {
    const weekday = (now.getDay() + n) % 7;
    for (const d of team) {
      if (!d.chamber?.days.includes(weekday)) continue;
      const [from, to] = [...d.chamber.time.matchAll(/(\d+):(\d+)\s*([AP]M)/gi)].map((m) => ((+m[1] % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + +m[2]);
      if (n === 0 && minute >= to) continue;
      if (n === 0 && minute >= from) return { label: "Open now", open: true };
      if (n === 0 && team.some((x) => x !== d && x.chamber?.days.includes(weekday))) {
        const openToo = team.some((x) => {
          if (!x.chamber?.days.includes(weekday)) return false;
          const [a, b] = [...x.chamber.time.matchAll(/(\d+):(\d+)\s*([AP]M)/gi)].map((m) => ((+m[1] % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + +m[2]);
          return minute >= a && minute < b;
        });
        if (openToo) return { label: "Open now", open: true };
      }
      return { label: n === 0 ? "Today" : n === 1 ? "Tomorrow" : week[weekday], open: false };
    }
  }
  return { label: "No schedule", open: false };
}
export default function ClinicsPage() {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const pins = useRef<LayerGroup | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [day, setDay] = useState<number | null>(null);
  const [selected, setSelected] = useState("");
  const [me, setMe] = useState<[number, number] | null>(null);
  const [note, setNote] = useState("");
  useEffect(() => {
    fetch(`${API}/api/doctors?limit=50`)
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data) => setDoctors(data.doctors ?? []))
      .catch(() => setNote("Could not load clinics. Please reload the page."))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    let cancelled = false;
    loadLeaflet().then((L) => {
      if (cancelled || !box.current) return;
      map.current = L.map(box.current, { zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, boxZoom: false, keyboard: false }).setView([23.81, 90.39], 12);
      
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors" }).addTo(map.current);
      pins.current = L.layerGroup().addTo(map.current);
      setReady(true);
    });
    return () => { cancelled = true; map.current?.remove(); map.current = null; };
  }, []);
  const departments = [...new Set(doctors.map((d) => d.department))].sort();
  const query = search.trim().toLowerCase();
  const list = [...new Set(doctors.flatMap((d) => (d.chamber ? [d.chamber.name] : [])))]
    .sort()
    .map((name) => {
      const team = doctors.filter((d) => d.chamber?.name === name && (!department || d.department === department) && (day === null || d.chamber.days.includes(day)));
      const point = places[areaOf(name)];
      return { name, area: areaOf(name), team, point, distance: me && point ? km(me, point) : null };
    })
    .filter((c) => c.team.length && `${c.name} ${c.team.map((d) => d.name).join(" ")}`.toLowerCase().includes(query))
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  const current = list.find((c) => c.name === selected);
  const key = list.map((c) => c.name).join("|");
  useEffect(() => {
    if (!ready) return;
    loadLeaflet().then((L) => {
      pins.current?.clearLayers();
      list.forEach((c) => {
        if (!c.point || !pins.current) return;
        const on = c.name === selected;
        // Pins show the area name, so no A/B/C lookup is needed.
        const icon = L.divIcon({ className: "", iconSize: [0, 0], html: `<span style="position:absolute;transform:translate(-50%,-100%);white-space:nowrap;padding:6px 12px;border-radius:99px;border:2px solid #fff;box-shadow:0 6px 16px rgba(10,45,77,.35);font-weight:700;font-size:12px;color:#fff;background:${on ? "#6d28d9" : "#0A2D4D"}">${c.area}</span>` });
        L.marker(c.point, { icon, title: c.name, zIndexOffset: on ? 1000 : 0, interactive: false, keyboard: false }).addTo(pins.current);
      });
    });
  }, [ready, key, selected]);
  // Fit every clinic in view, or move to the chosen one without hiding it behind the panel.
  useEffect(() => {
    if (!ready) return;
    loadLeaflet().then((L) => {
      const points = current?.point ? [current.point] : list.flatMap((c) => (c.point ? [c.point] : []));
      if (!points.length) return;
      const wide = window.innerWidth >= 1024;
      map.current?.flyToBounds(L.latLngBounds(points), {
        paddingTopLeft: [50, 60],
        paddingBottomRight: current ? (wide ? [370, 40] : [40, 300]) : [50, 40],
        maxZoom: 14,
        duration: 0.7,
      });
    });
  }, [ready, key, selected]);
  function locate() {
    if (!navigator.geolocation) return setNote("Your browser cannot share a location.");
    navigator.geolocation.getCurrentPosition(
      (p) => { setMe([p.coords.latitude, p.coords.longitude]); setNote(""); },
      () => setNote("Allow location access to sort clinics by distance."),
    );
  }
  const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-[#6d28d9] ${on ? "bg-[#6d28d9] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-violet-300"}`;
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[radial-gradient(at_10%_10%,#e9e1ff_0,transparent_45%),radial-gradient(at_90%_20%,#d3f1f5_0,transparent_45%),radial-gradient(at_60%_100%,#dbe7ff_0,transparent_50%)] bg-[#f7f9fd] px-4 pb-4 pt-36 text-[#0A2D4D]">
        <div className="mx-auto w-full max-w-[1400px]">
          <div className="mb-4 rounded-3xl bg-white/90 p-4 shadow-lg shadow-indigo-900/5 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">Our clinics in Dhaka</h1>
                <p className="text-sm text-slate-500">See which doctor is available, and book your visit.</p>
              </div>
              <select aria-label="Department" value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-bold text-[#0A2D4D] outline-none focus:ring-2 focus:ring-[#6d28d9] sm:w-64">
                <option value="">All departments</option>
                {departments.map((name) => <option key={name}>{name}</option>)}
              </select>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2 md:grid-cols-8" role="group" aria-label="Visiting day">
              {ready && [null, 0, 1, 2, 3, 4, 5, 6].map((offset) => {
                const date = dhakaNow();
                if (offset !== null) date.setDate(date.getDate() + offset);
                const value = offset === null ? null : date.getDay();
                const on = day === value;
                return (
                  <button key={offset ?? "any"} type="button" aria-pressed={on} onClick={() => setDay(value)} className={`rounded-2xl py-2.5 text-center transition ${on ? "bg-gradient-to-br from-[#6d28d9] to-[#2563eb] text-white shadow-md" : "bg-slate-50 hover:bg-violet-50"}`}>
                    <span className="block text-xs opacity-75">{offset === null ? "All week" : offset === 0 ? "Today" : week[date.getDay()]}</span>
                    <span className="block text-base font-extrabold">{offset === null ? "Any day" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                  </button>
                );
              })}
            </div>
          </div><div className="grid gap-4 lg:h-[600px] lg:grid-cols-[320px_1fr]">
            <aside className="flex min-h-0 flex-col rounded-3xl bg-white/85 p-3 shadow-xl shadow-indigo-900/5">
              <label className="relative block">
                <Search size={15} className="absolute left-3 top-3.5 text-slate-400" />
                <input aria-label="Search by area or doctor" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Area or doctor name" className="w-full rounded-2xl bg-slate-100 py-3 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-[#6d28d9]" />
              </label>
              <div className="flex items-center justify-between px-1 py-3 text-xs">
                <span className="font-bold">{loading ? "Loading clinics" : `${list.length} clinics`}</span>
                <button type="button" onClick={locate} className="flex items-center gap-1.5 font-bold text-[#6d28d9]"><LocateFixed size={14} /> {me ? "Sorted by distance" : "Sort by distance"}</button>
              </div>
              {note && <p role="alert" className="px-1 pb-2 text-xs text-rose-600">{note}</p>}
              <ul className="max-h-[360px] flex-1 space-y-2 overflow-y-auto lg:max-h-none">
                {list.map((c) => (
                  <li key={c.name}>
                    <button type="button" aria-pressed={selected === c.name} onClick={() => setSelected(c.name)} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${selected === c.name ? "bg-[#0A2D4D] text-white" : "hover:bg-violet-50"}`}>
                      <span className="flex shrink-0 -space-x-3">
                        {c.team.slice(0, 2).map((d) => (
                          <img key={d._id} src={photo(d.name)} alt="" onError={(e) => { if (d.photo && e.currentTarget.src !== d.photo) e.currentTarget.src = d.photo; }} className="h-11 w-11 rounded-full border-2 border-white bg-slate-200 object-cover object-top" />
                        ))}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{c.area}</span>
                        <span className="block truncate text-xs opacity-70">{[...new Set(c.team.map((d) => d.department))].join(", ")}</span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1"><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${nextVisit(c.team).open ? "bg-emerald-100 text-emerald-700" : "bg-violet-100 text-violet-700"}`}>{nextVisit(c.team).label}</span>{c.distance !== null && <span className="text-xs font-bold">{c.distance.toFixed(1)} km</span>}</span>
                    </button>
                  </li>
                ))}
                {!loading && !list.length && <li className="p-4 text-center text-sm text-slate-500">No clinic matches. Try another day or department.</li>}
              </ul>
            </aside>
            <div className="relative isolate h-[520px] overflow-hidden rounded-3xl shadow-xl shadow-indigo-900/10 ring-4 ring-white lg:h-full">
              <div ref={box} className="h-full w-full [&_.leaflet-tile]:saturate-[.7]" />
              {current && (
                <section aria-label={current.name} className="absolute inset-x-3 bottom-3 z-[1000] max-h-[65%] overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl lg:inset-x-auto lg:right-3 lg:top-3 lg:max-h-none lg:w-[340px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-extrabold">{current.name}</h2>
                      {current.point && <a href={`https://www.google.com/maps/search/?api=1&query=${current.point.join(",")}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#2563eb] underline">View area in Google Maps</a>}
                    </div>
                    <button type="button" aria-label="Close" onClick={() => setSelected("")} className="rounded-full bg-slate-100 p-2"><X size={14} /></button>
                  </div>
                  <ul className="mt-3 divide-y divide-slate-100">
                    {current.team.map((d) => (
                      <li key={d._id} className="py-4">
                        <div className="flex gap-3">
                          <img src={photo(d.name)} alt={d.name} onError={(e) => { if (d.photo && e.currentTarget.src !== d.photo) e.currentTarget.src = d.photo; }} className="h-20 w-20 shrink-0 rounded-2xl bg-slate-200 object-cover object-top" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold">{d.name}</p>
                            <p className="text-xs text-[#6d28d9]">{d.department}{d.experience ? `, ${d.experience}+ years` : ""}</p>
                            {d.rating ? <p className="text-xs text-amber-600">{"\u2605 "}{d.rating.toFixed(1)}</p> : null}
                            {d.fee ? <p className="text-xs font-bold">Fee {"\u09F3"}{d.fee}</p> : null}
                          </div>
                        </div>
                        <div className="mt-3 flex gap-1" aria-label={`Visits on ${d.chamber!.days.map((n) => week[n]).join(", ")}`}>
                          {weekOrder.map((n) => (
                            <span key={n} aria-hidden className={`flex-1 rounded-lg py-1 text-center text-[10px] font-bold ${d.chamber!.days.includes(n) ? "bg-violet-100 text-[#6d28d9]" : "text-slate-300"}`}>{week[n]}</span>
                          ))}
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-xs text-slate-500"><b className="block text-[#0A2D4D]">{nextVisit([d]).label}</b>{d.chamber!.time}</span>
                          <Link href={`/doctors/${d._id}`} className="rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] px-4 py-2 text-xs font-bold text-white">View and book</Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
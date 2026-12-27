"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CalendarPlus, Check, Download, Pencil, Plus, RotateCcw, Search, Trash2, X } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import BookingForm from "@/components/dashboard/BookingForm";
type Visit = { id: string; name: string; date: string; time: string; type: string; note?: string };
const tabs = [
  ["All", "bg-[#0A2D4D]"],
  ["Planned", "bg-amber-500"],
  ["Completed", "bg-emerald-500"],
  ["Cancelled", "bg-rose-500"],
];
const input = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal outline-none focus:border-[#0B6FAE]";
const action = "flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50";
const navy = { background: "#0A2D4D", boxShadow: "none" };
const clock = (time: string) => new Date(`2000-01-01T${time}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const part = (date: string, options: Intl.DateTimeFormatOptions) => new Date(`${date}T00:00`).toLocaleDateString("en-US", options);
export default function Appointments() {
  const [key, setKey] = useState("");
  const [visits, setVisits] = useState<Visit[]>([]);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<Visit | "new" | null>(null);
  const [removed, setRemoved] = useState<Visit | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    getCurrentUser()
      .then((r) => {
        if (!r.user) return;
        const k = `solvmed_${r.user.email}_appointments`;
        setKey(k);
        try {
          setVisits(JSON.parse(localStorage.getItem(k) ?? "[]"));
        } catch {
          setVisits([]);
        }
      })
      .catch(() => {});
  }, []);
  if (!key) return <p className="p-10 text-center text-sm text-slate-500">Loading...</p>;
  const today = new Date().toLocaleDateString("en-CA");
  const editing = form === "new" ? null : form;
  const save = (next: Visit[]) => {
    setVisits(next);
    localStorage.setItem(key, JSON.stringify(next));
  };
  const update = (id: string, type: string) => save(visits.map((v) => (v.id === id ? { ...v, type } : v)));
  const open = (value: Visit | "new" | null) => {
    setError("");
    setForm(value);
  };
  const toCalendar = (v: Visit) => {
    const clean = (text: string) => text.replace(/[\\;,]/g, "\\$&");
    const start = `${v.date.replace(/-/g, "")}T${v.time.replace(":", "")}00`;
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
    const file = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//SolvMed//EN",
      "BEGIN:VEVENT",
      `UID:${v.id}@solvmed`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${start}`,
      "DURATION:PT1H",
      `SUMMARY:${clean(`Visit: ${v.name}`)}`,
      `DESCRIPTION:${clean(v.note ?? "")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
    link.download = "visit.ics";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const upcoming = (v: Visit) => v.type === "Planned" && v.date >= today;
  const stamp = (v: Visit) => v.date + v.time;
  const sorted = [...visits].sort((a, b) => {
    if (upcoming(a) !== upcoming(b)) return upcoming(a) ? -1 : 1;
    return upcoming(a) ? stamp(a).localeCompare(stamp(b)) : stamp(b).localeCompare(stamp(a));
  });
  const nextId = sorted.find(upcoming)?.id;
  const shown = sorted.filter((v) => (filter === "All" || v.type === filter) && `${v.name} ${v.note ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const count = (type: string) => visits.filter((v) => type === "All" || v.type === type).length;
  const when = (date: string) => {
    const days = Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
    if (days < 0) return "Date passed";
    if (days === 0) return "Today";
    return days === 1 ? "Tomorrow" : `In ${days} days`;
  };
  return (
    <div className="space-y-4 text-[#0A2D4D]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map(([type, color]) => (
            <button key={type} type="button" aria-pressed={filter === type} onClick={() => setFilter(type)} className={`flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-bold ${filter === type ? "border-[#0A2D4D] ring-1 ring-[#0A2D4D]" : "border-slate-200 text-slate-500"}`}>
              <span className={`h-2 w-2 rounded-full ${color}`} />
              {type}
              <span className="text-[#0A2D4D]">{count(type)}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/doctors" className={`${action} bg-white text-sm`}><Search size={15} /> Find a doctor</Link>
          <button type="button" style={navy} onClick={() => open(form ? null : "new")} className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white">
            {form ? <X size={16} /> : <Plus size={16} />}
            {form ? "Close" : "Add visit"}
          </button>
        </div>
      </div>
      {form && (<BookingForm key={editing?.id ?? "new"} initial={editing} visits={visits} today={today} onSave={(...items) => { save(editing ? visits.map((v) => (v.id === items[0].id ? items[0] : v)) : [...visits, ...items]); open(null); }} />)}
      {visits.length > 0 && (
        <input aria-label="Search visits" placeholder="Search by doctor, clinic or reason..." value={query} onChange={(e) => setQuery(e.target.value)} className={input} />
      )}
      {removed && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          <span>Visit deleted</span>
          <button type="button" onClick={() => { save([...visits, removed]); setRemoved(null); }} className="font-bold text-[#0B6FAE]">Undo</button>
        </div>
      )}
      {shown.map((v) => (
        <div key={v.id} className={`flex flex-wrap items-center gap-4 rounded-2xl border bg-white p-4 ${v.id === nextId ? "border-[#0B6FAE]" : "border-slate-200"}`}>
          <div className="w-16 rounded-xl bg-slate-50 py-2 text-center">
            <span className="block text-2xl font-extrabold">{v.date.slice(8)}</span>
            <span className="text-[11px] font-bold uppercase text-slate-500">{part(v.date, { month: "short" })}</span>
          </div>
          <div className="min-w-0 flex-1 basis-48">
            <p className="truncate font-bold">{v.name}</p>
            <p className="text-sm text-slate-500">{part(v.date, { weekday: "long" })}, {clock(v.time)}</p>
            {v.note && <p className="text-sm text-slate-500">{v.note}</p>}
            <p className="mt-1 flex items-center gap-2 text-xs font-bold">
              <span className={`h-2 w-2 rounded-full ${tabs.find(([type]) => type === v.type)?.[1]}`} />
              {v.type === "Planned" ? when(v.date) : v.type}
              {v.id === nextId && <span className="text-[#0B6FAE]">- Next visit</span>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {v.type === "Planned" ? (
              <>
                {v.date >= today && <button type="button" onClick={() => toCalendar(v)} className={action}><Download size={14} /> Calendar</button>}
                <button type="button" onClick={() => update(v.id, "Completed")} className={action}><Check size={14} /> Done</button>
                <button type="button" onClick={() => update(v.id, "Cancelled")} className={action}><X size={14} /> Cancel</button>
              </>
            ) : (
              <button type="button" onClick={() => update(v.id, "Planned")} className={action}><RotateCcw size={14} /> Restore</button>
            )}
            <button type="button" aria-label={`Edit ${v.name}`} onClick={() => open(v)} className={action}><Pencil size={14} /></button>
            <button type="button" aria-label={`Delete ${v.name}`} onClick={() => { setRemoved(v); save(visits.filter((x) => x.id !== v.id)); if (editing?.id === v.id) open(null); }} className={`${action} text-rose-600`}><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
      {!form && !shown.length && (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center">
          <CalendarPlus className="mx-auto text-slate-400" size={32} />
          <p className="mt-3 font-bold">{visits.length ? "No matching visits" : "No visits yet"}</p>
        </div>
      )}
      <p className="text-center text-xs text-slate-500">Saved only on this browser. This planner does not book a visit with a doctor.</p>
    </div>
  );
}
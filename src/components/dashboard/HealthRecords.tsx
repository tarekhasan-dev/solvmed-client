"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Activity, CalendarClock, Check, Download, FileHeart, FlaskConical, Layers, Pill, Scissors, Search, Syringe, Trash2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { toast } from "sonner";
type Row = Record<string, string>;
const types = [
  { name: "Lab report", icon: FlaskConical, tone: "bg-sky-100 text-sky-700", bar: "bg-sky-500", tip: "Blood, urine, X-ray and scan results" },
  { name: "Prescription", icon: Pill, tone: "bg-violet-100 text-violet-700", bar: "bg-violet-500", tip: "Medicines and advice from your doctor" },
  { name: "Vaccine", icon: Syringe, tone: "bg-emerald-100 text-emerald-700", bar: "bg-emerald-500", tip: "Dose name and date of each shot" },
  { name: "Surgery", icon: Scissors, tone: "bg-rose-100 text-rose-700", bar: "bg-rose-500", tip: "Operations and discharge papers" },
  { name: "Other", icon: Layers, tone: "bg-amber-100 text-amber-700", bar: "bg-amber-500", tip: "Allergies and anything else" },
];
const card = "rounded-3xl border border-slate-100 bg-white p-5 shadow-sm";
const field = "mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-violet-300";
export default function HealthRecords() {
  const [email, setEmail] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  useEffect(() => {
    getCurrentUser().then((r) => {
      if (!r.user) return;
      setEmail(r.user.email);
      try { setRows(JSON.parse(localStorage.getItem(`solvmed_${r.user.email}_records`) ?? "[]")); } catch {}
    }).catch(() => {});
  }, []);
  const save = (next: Row[]) => {
    setRows(next);
    localStorage.setItem(`solvmed_${email}_records`, JSON.stringify(next));
  };
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const row = Object.fromEntries(new FormData(e.currentTarget)) as Row;
    save([...rows, { ...row, id: String(Date.now()) }]);
    e.currentTarget.reset();
  };
  const exportData = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }));
    link.download = "records.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  if (!email) return <p className="p-10 text-center text-sm text-slate-500">Loading...</p>;
  const count = (name: string) => rows.filter((r) => r.type === name).length;
  const sorted = [...rows].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const shown = sorted.filter((r) => (filter === "All" || r.type === filter) && `${r.name} ${r.type} ${r.info} ${r.date}`.toLowerCase().includes(query.toLowerCase()));
  const years = [...new Set(shown.map((r) => r.date.slice(0, 4)))];
  const covered = types.filter((t) => count(t.name) > 0).length;
  const score = Math.round((covered / types.length) * 100);
  const stats = [
    { label: "Total records", value: rows.length, icon: FileHeart },
    { label: "Latest record", value: sorted[0]?.date ?? "None", icon: CalendarClock },
    { label: "Added this year", value: rows.filter((r) => r.date?.startsWith(String(new Date().getFullYear()))).length, icon: Activity },
    { label: "File completeness", value: `${score}%`, icon: Check },
  ];
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 text-[#0A2D4D]">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] bg-gradient-to-br from-[#0A2D4D] via-[#1e3a8a] to-[#6d28d9] p-7 text-white shadow-lg">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-extrabold"><FileHeart /> Health Records</h1>
          <p className="mt-2 text-sm text-white/80">Your reports, prescriptions and vaccines in one timeline. Saved only on this browser.</p>
        </div>
        <button type="button" onClick={exportData} className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0A2D4D]"><Download size={16} /> Export</button>
      </header>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className={card}>
            <Icon size={18} className="text-violet-600" />
            <p className="mt-3 text-2xl font-extrabold">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {types.map(({ name, icon: Icon, tone }) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(filter === name ? "All" : name)} className={`flex items-center gap-3 rounded-2xl border bg-white p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md ${filter === name ? "border-violet-500 ring-2 ring-violet-200" : "border-slate-100"}`}>
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon size={18} /></span>
            <span><strong className="block text-lg leading-none">{count(name)}</strong><span className="text-[11px] text-slate-500">{name}</span></span>
          </button>
        ))}
      </div>
      <div className="grid items-start gap-5 grid-cols-1">
        <section className="space-y-4">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="search" name="record-search" autoComplete="off" aria-label="Search records" placeholder="Search by title, note or date" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-violet-300" />
          </div>
          {years.map((year) => (
            <div key={year}>
              <p className="mb-2 text-sm font-extrabold text-slate-500">{year}</p>
              <div className="space-y-3 border-l-2 border-violet-200 pl-4">
                {shown.filter((r) => r.date.startsWith(year)).map((r) => {
                  const type = types.find((t) => t.name === r.type) ?? types[4];
                  const Icon = type.icon;
                  return (
                    <article key={r.id} className={`${card} flex items-start gap-4`}>
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${type.tone}`}><Icon size={19} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold break-words">{r.name}</p>
                        <p className="text-xs text-slate-500">{r.type} {"\u00B7"} {r.date}</p>
                        {r.info && <p className="mt-2 rounded-xl bg-slate-50 p-3 text-sm break-words">{r.info}</p>}
                      </div>
                      <button type="button" aria-label={`Delete ${r.name}`} onClick={() => toast(`Delete ${r.name}?`, { action: { label: "Delete", onClick: () => save(rows.filter((x) => x.id !== r.id)) } })} className="rounded-full p-2 text-red-500 hover:bg-red-50"><Trash2 size={17} /></button>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
          {!shown.length && <p className={`${card} py-12 text-center text-sm text-slate-500`}>{rows.length ? "No record matches your search." : "No records yet. Add your first one from the form."}</p>}
        </section>
        <aside className="order-first space-y-5">
          <form onSubmit={add} className={`${card} grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-3`}>
            <h2 className="font-extrabold sm:col-span-2 lg:col-span-3">Add a record</h2>
            <label className="block text-xs font-bold">Title<input name="name" required autoComplete="off" placeholder="CBC test" className={field} /></label>
            <label className="block text-xs font-bold">Date<input name="date" type="date" required className={field} /></label>
            <label className="block text-xs font-bold">Type<select name="type" className={field}>{types.map((t) => <option key={t.name}>{t.name}</option>)}</select></label>
            <label className="block text-xs font-bold sm:col-span-2 lg:col-span-3">Notes<textarea name="info" rows={2} placeholder="Doctor, result or medicine" className={field} /></label>
            <button type="submit" className="w-full sm:col-span-2 lg:col-span-3 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] py-3 text-sm font-bold text-white">Add record</button>
          </form>
          <div className={card}>
            <h2 className="font-extrabold">What to keep</h2>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-[#6d28d9] to-[#10b981]" style={{ width: `${score}%` }} /></div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {types.map(({ name, tip, bar }) => (
                <li key={name} className="flex gap-3">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${count(name) ? `${bar} text-white` : "border border-slate-300"}`}>{count(name) > 0 && <Check size={12} />}</span>
                  <span><strong className="block text-xs">{name}</strong><span className="text-[11px] text-slate-500">{tip}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
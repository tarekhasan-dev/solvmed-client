"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Bell, CalendarDays, Download, FileHeart, Settings, Trash2, Users, Wallet } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
type Row = Record<string, string>;
type Field = [key: string, label: string, type: string, options?: string[]];
const views = {
  appointments: { title: "My Appointments", icon: CalendarDays, note: "Your personal visit planner. Adding a visit here does not book it with a doctor.", fields: [["name", "Doctor or clinic", "text"], ["date", "Date", "date"], ["time", "Time", "time"], ["type", "Status", "select", ["Planned", "Completed", "Cancelled"]]] },
  records: { title: "Health Records", icon: FileHeart, note: "Keep a short history of reports, prescriptions and vaccines.", fields: [["name", "Title", "text"], ["date", "Date", "date"], ["type", "Type", "select", ["Lab report", "Prescription", "Vaccine", "Surgery", "Other"]], ["info", "Notes", "text"]] },
  family: { title: "Family Members", icon: Users, note: "Keep the key health details of your family in one place.", fields: [["name", "Name", "text"], ["type", "Relation", "select", ["Father", "Mother", "Spouse", "Child", "Sibling", "Other"]], ["date", "Date of birth", "date"], ["info", "Blood group or allergy", "text"]] },
  payments: { title: "Payment History", icon: Wallet, note: "Your own record of medical spending. These are not verified payment receipts.", fields: [["name", "Paid to", "text"], ["date", "Date", "date"], ["amount", "Amount (BDT)", "number"], ["type", "Category", "select", ["Consultation", "Test", "Medicine", "Other"]]] },
} satisfies Record<string, { title: string; icon: typeof Bell; note: string; fields: Field[] }>;
export type View = keyof typeof views | "notifications" | "settings";
const card = "rounded-3xl border border-slate-100 bg-white p-6 shadow-sm";
const input = "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm";
const button = "rounded-full bg-[#0A2D4D] px-6 py-3 text-sm font-bold text-white";
const today = () => new Date().toLocaleDateString("en-CA");
export default function PatientPages({ view }: { view: View }) {
  const [email, setEmail] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [all, setAll] = useState<Record<string, Row[]>>({});
  const [query, setQuery] = useState("");
  const [sure, setSure] = useState(false);
  const key = (name: string) => `solvmed_${email}_${name}`;
  const read = (name: string): Row[] => {
    try { return JSON.parse(localStorage.getItem(key(name)) ?? "[]"); } catch { return []; }
  };
  useEffect(() => {
    getCurrentUser().then((r) => r.user && setEmail(r.user.email)).catch(() => {});
  }, []);
  useEffect(() => {
    if (!email) return;
    setRows(read(view));
    setAll(Object.fromEntries(Object.keys(views).map((name) => [name, read(name)])));
  }, [email, view]);
  const save = (next: Row[]) => {
    setRows(next);
    localStorage.setItem(key(view), JSON.stringify(next));
  };
  const download = (data: unknown, name: string) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    link.download = `${name}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  if (!email) return <p className="p-10 text-center text-sm text-slate-500">Loading...</p>;
  const next = (all.appointments ?? []).filter((r) => r.type === "Planned" && r.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  if (view === "notifications" || view === "settings") {
    const Icon = view === "settings" ? Settings : Bell;
    const alerts = [
      ...next.slice(0, 3).map((r) => [`Upcoming visit: ${r.name}`, `${r.date} at ${r.time}`, "appointments"]),
      ...(all.records?.length ? [] : [["Add your health records", "Your doctor can understand your history faster.", "records"]]),
      ...(all.family?.length ? [] : [["Add your family members", "Keep their blood group and allergies handy.", "family"]]),
    ];
    return (
      <div className="space-y-5 text-[#0A2D4D]">
        <h1 className="flex items-center gap-3 text-3xl font-extrabold"><Icon /> {view === "settings" ? "Account Settings" : "Notifications"}</h1>
        {view === "notifications" ? (
          alerts.length ? alerts.map(([title, text, to]) => (
            <Link key={title} href={`/dashboard/patient/${to}`} className={`${card} block hover:shadow-lg`}>
              <strong>{title}</strong>
              <p className="mt-1 text-sm text-slate-500">{text}</p>
            </Link>
          )) : <p className={card}>You are all caught up.</p>
        ) : (
          <>
            <section className={card}>
              <h2 className="font-bold">Profile and password</h2>
              <p className="mt-1 text-sm text-slate-500">Signed in as {email}</p>
              <Link href="/dashboard/patient/profile" className={`${button} mt-4 inline-block`}>Manage profile</Link>
            </section>
            <section className={card}>
              <h2 className="font-bold">Your data on this browser</h2>
              <p className="mt-1 text-sm text-slate-500">Visits, records, family and expenses are stored only on this device.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={() => download(all, "solvmed-data")} className={button}>Download my data</button>
                <button type="button" onClick={() => {
                  if (!sure) return setSure(true);
                  Object.keys(views).forEach((name) => localStorage.removeItem(key(name)));
                  setAll({});
                  setSure(false);
                }} className="rounded-full bg-red-50 px-6 py-3 text-sm font-bold text-red-600">{sure ? "Click again to delete" : "Delete this data"}</button>
              </div>
            </section>
          </>
        )}
      </div>
    );
  }
  const { title, icon: Icon, note, fields } = views[view];
  const shown = rows.filter((r) => Object.values(r).join(" ").toLowerCase().includes(query.toLowerCase())).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const month = rows.filter((r) => r.date?.startsWith(today().slice(0, 7)));
  const sum = (list: Row[]) => `৳${list.reduce((n, r) => n + Number(r.amount || 0), 0)}`;
  const stats = view === "payments" ? [["Total spent", sum(rows)], ["This month", sum(month)], ["Entries", rows.length]]
    : view === "appointments" ? [["Upcoming", next.length], ["Completed", rows.filter((r) => r.type === "Completed").length], ["Next visit", next[0]?.date ?? "None"]]
    : [["Total", rows.length], ["Shown", shown.length], ["Types", new Set(rows.map((r) => r.type)).size]];
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const row = Object.fromEntries(new FormData(e.currentTarget)) as Row;
    save([...rows, { ...row, id: String(Date.now()) }]);
    e.currentTarget.reset();
  };
  return (
    <div className="space-y-5 text-[#0A2D4D]">
      <header className="rounded-[32px] bg-gradient-to-br from-[#0A2D4D] to-[#0B84C6] p-7 text-white">
        <h1 className="flex items-center gap-3 text-3xl font-extrabold"><Icon /> {title}</h1>
        <p className="mt-2 text-sm text-white/85">{note}</p>
        {view === "appointments" && <Link href="/doctors" className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0A2D4D]">Find a doctor</Link>}
      </header>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className={card}><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-2xl font-extrabold">{value}</p></div>
        ))}
      </div>
      <form onSubmit={add} className={`${card} grid gap-3 sm:grid-cols-2`}>
        {(fields as Field[]).map(([name, label, type, options]) => (
          <label key={name} className="text-xs font-bold">{label}
            {options ? <select name={name} className={`${input} mt-1`}>{options.map((o) => <option key={o}>{o}</option>)}</select>
              : <input name={name} type={type} min={type === "number" ? 0 : undefined} required={name !== "info"} className={`${input} mt-1`} />}
          </label>
        ))}
        <button type="submit" className={`${button} sm:col-span-2`}>Add</button>
      </form>
      <div className="flex gap-3">
        <input aria-label="Search" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} className={input} />
        <button type="button" onClick={() => download(rows, view)} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold"><Download size={16} /> Export</button>
      </div>
      {shown.map((r) => (
        <div key={r.id} className={`${card} flex items-center gap-4`}>
          <div className="min-w-0 flex-1">
            <p className="font-bold">{r.name} <span className="ml-2 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] text-[#0B6FAE]">{r.type}</span></p>
            <p className="mt-1 text-sm text-slate-500">{[r.date, r.time, r.amount && `৳${r.amount}`, r.info].filter(Boolean).join(" · ")}</p>
          </div>
          {view === "appointments" && r.type === "Planned" && <button type="button" onClick={() => save(rows.map((x) => (x.id === r.id ? { ...x, type: "Cancelled" } : x)))} className="text-xs font-bold text-amber-600">Cancel</button>}
          <button type="button" aria-label={`Delete ${r.name}`} onClick={() => save(rows.filter((x) => x.id !== r.id))} className="text-red-500"><Trash2 size={17} /></button>
        </div>
      ))}
      {!shown.length && <p className={`${card} text-center text-sm text-slate-500`}>Nothing here yet.</p>}
    </div>
  );
}
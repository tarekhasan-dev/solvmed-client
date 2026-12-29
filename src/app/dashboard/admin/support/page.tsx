"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, Inbox, Mail, Phone, RefreshCw, Search } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Ticket = { _id: string; name: string; email: string; phone?: string; subject: string; message: string; status: string; category?: string; priority?: string; contactBy?: string; bookingId?: string; visitDate?: string; note?: string; createdAt: string };
const statuses = ["Open", "In Progress", "Resolved"];
const tone: Record<string, string> = { Open: "bg-amber-100 text-amber-800", "In Progress": "bg-sky-100 text-sky-800", Resolved: "bg-emerald-100 text-emerald-800" };
const code = (id: string) => id.slice(-6).toUpperCase();
const when = (value: string) => new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
async function call(path: string, method = "GET", body?: object) {
  const res = await fetch(API + "/api/tickets" + path, { method, cache: "no-store", headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("solvmed_token") }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
export default function SupportTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState("");
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Loading...");
  const load = useCallback(async () => {
    try {
      const data = await call("");
      setTickets(data.tickets);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load tickets.");
    }
  }, []);
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [load]);
  async function update(id: string, body: { status?: string; note?: string }) {
    setBusy(true);
    try {
      const data = await call("/" + id, "PATCH", body);
      setTickets((list) => list.map((t) => (t._id === id ? data.ticket : t)));
      toast.success(body.status ? "Marked " + body.status : "Note saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update.");
    } finally {
      setBusy(false);
    }
  }
  const count = (status: string) => tickets.filter((t) => t.status === status).length;
  const shown = tickets.filter((t) => (filter === "All" || t.status === filter) && [code(t._id), t.name, t.email, t.subject, t.message, t.category].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const current = tickets.find((t) => t._id === selected);
  const stats = [
    { label: "Total", value: tickets.length, Icon: Inbox, color: "#6d28d9" },
    { label: "Open", value: count("Open"), Icon: Clock, color: "#b45309" },
    { label: "Urgent pending", value: tickets.filter((t) => t.priority === "Urgent" && t.status !== "Resolved").length, Icon: AlertTriangle, color: "#dc2626" },
    { label: "Resolved", value: count("Resolved"), Icon: CheckCircle2, color: "#047857" },
  ];
  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-5 text-[#0A2D4D]">
      <header className="flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-[#0A2D4D] to-[#6d28d9] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <h1 className="text-2xl font-extrabold !text-white sm:text-3xl">Support Tickets</h1>
          <p className="mt-1 text-sm text-white/75">Complaints and messages from your users.</p>
        </div>
        <button type="button" onClick={load} className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0A2D4D]"><RefreshCw size={16} /> Refresh</button>
      </header>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, Icon, color }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <Icon size={20} style={{ color }} />
            <p className="mt-3 text-2xl font-extrabold">{value}</p>
            <p className="text-xs font-semibold text-slate-500">{label}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <Search size={16} className="shrink-0 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search tickets" placeholder="Search name, email, ticket number..." className="w-full min-w-0 text-sm outline-none" style={{ border: 0, background: "transparent", boxShadow: "none" }} />
        </label>
        <div className="flex flex-wrap gap-2">
          {["All", ...statuses].map((s) => (
            <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)} className={"rounded-full px-4 py-2 text-xs font-bold " + (filter === s ? "bg-[#0A2D4D] text-white" : "border border-slate-200 bg-white")}>{s}</button>
          ))}
        </div>
      </div>
      {message && <p role="status" className="rounded-3xl bg-white p-5 text-center text-sm text-slate-500">{message}</p>}
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div className={"min-w-0 space-y-3 lg:max-h-[640px] lg:overflow-y-auto " + (current ? "hidden lg:block" : "")}>
          {!message && !shown.length && <p className="rounded-3xl bg-white p-6 text-center text-sm text-slate-500">No tickets found.</p>}
          {shown.map((t) => (
            <button key={t._id} type="button" aria-pressed={selected === t._id} onClick={() => { setSelected(t._id); setNote(t.note ?? ""); }} className={"block w-full rounded-2xl border bg-white p-4 text-left transition hover:shadow-md " + (selected === t._id ? "border-violet-600 ring-2 ring-violet-100" : "border-slate-200")}>
              <span className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-400">#{code(t._id)}</span>
                <span className="flex gap-1">
                  {t.priority === "Urgent" && <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">Urgent</span>}
                  <span className={"rounded-full px-2 py-0.5 text-[10px] font-bold " + (tone[t.status] ?? "")}>{t.status}</span>
                </span>
              </span>
              <span className="mt-2 block break-words text-sm font-extrabold">{t.subject}</span>
              <span className="mt-1 block truncate text-xs text-slate-500">{t.name} | {when(t.createdAt)}</span>
            </button>
          ))}
        </div>
        <section className={"min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 " + (current ? "" : "hidden lg:block")}>
          {!current ? (
            <p className="py-16 text-center text-sm text-slate-500">Select a ticket to read it.</p>
          ) : (
            <div className="space-y-4">
              <button type="button" onClick={() => setSelected("")} className="flex items-center gap-1 text-xs font-bold text-violet-700 lg:hidden"><ArrowLeft size={14} /> Back to list</button>
              <div>
                <p className="text-xs font-bold text-slate-400">#{code(current._id)} | {current.category || "General"} | {when(current.createdAt)}</p>
                <h2 className="mt-1 break-words text-lg font-extrabold">{current.subject}</h2>
              </div>
              <p className="whitespace-pre-wrap break-words rounded-2xl bg-slate-50 p-4 text-sm leading-6">{current.message}</p>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                {[["Name", current.name], ["Email", current.email], ["Phone", current.phone], ["Reply by", current.contactBy], ["Booking ID", current.bookingId], ["Visit date", current.visitDate]].filter(([, value]) => value).map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-[11px] text-slate-500">{label}</dt>
                    <dd className="break-words font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-2">
                <a href={"mailto:" + current.email + "?subject=" + encodeURIComponent("SolvMed ticket " + code(current._id) + ": " + current.subject)} className="flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white"><Mail size={14} /> Reply by email</a>
                {current.phone && <a href={"tel:" + current.phone} className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold"><Phone size={14} /> Call</a>}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500">Status</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {statuses.map((s) => (
                    <button key={s} type="button" disabled={busy || current.status === s} onClick={() => update(current._id, { status: s })} className={"rounded-full px-4 py-2 text-xs font-bold " + (current.status === s ? tone[s] : "border border-slate-200")}>{s}</button>
                  ))}
                </div>
              </div>
              <label className="block text-xs font-bold text-slate-500">Private admin note
                <textarea rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 p-3 text-sm font-normal text-[#0A2D4D] outline-none" />
              </label>
              <button type="button" disabled={busy} onClick={() => update(current._id, { note })} className="w-full rounded-xl bg-[#0A2D4D] py-3 text-sm font-bold text-white disabled:opacity-50">Save note</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

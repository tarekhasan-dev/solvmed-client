"use client";
import { useCallback, useEffect, useState } from "react";
import { Download, LogIn, LogOut, Pause, Play, Search, ShieldAlert, UserPlus, Users } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Log = { _id: string; action: string; name?: string; email: string; role?: string; ip?: string; device?: string; createdAt: string };
type Person = { _id: string; name: string; role: string; at: string };
const kinds: Record<string, { Icon: typeof LogIn; tone: string }> = {
  Login: { Icon: LogIn, tone: "bg-emerald-100 text-emerald-700" },
  Logout: { Icon: LogOut, tone: "bg-slate-100 text-slate-600" },
  Register: { Icon: UserPlus, tone: "bg-violet-100 text-violet-700" },
  "Failed login": { Icon: ShieldAlert, tone: "bg-red-100 text-red-700" },
};
const when = (value: string) => new Date(value).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
export default function ActivityLogs() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [signedIn, setSignedIn] = useState<Person[]>([]);
  const [today, setToday] = useState<Record<string, number>>({});
  const [action, setAction] = useState("All");
  const [role, setRole] = useState("All");
  const [query, setQuery] = useState("");
  const [live, setLive] = useState(true);
  const [message, setMessage] = useState("Loading...");
  const load = useCallback(async () => {
    try {
      const res = await fetch(API + "/api/logs", { cache: "no-store", headers: { Authorization: "Bearer " + localStorage.getItem("solvmed_token") } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not load logs.");
      setLogs(data.logs);
      setSignedIn(data.signedIn);
      setToday(data.today);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load logs.");
    }
  }, []);
  useEffect(() => {
    load();
    if (!live) return;
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load, live]);
  const shown = logs.filter((l) => (action === "All" || l.action === action) && (role === "All" || l.role === role) && [l.name, l.email, l.ip, l.device].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  function download() {
    const cell = (value = "") => '"' + (/^[=+\-@]/.test(value) ? "'" + value : value).replace(/"/g, '""') + '"';
    const rows = [["Time", "Action", "Name", "Email", "Role", "IP", "Device"], ...shown.map((l) => [when(l.createdAt), l.action, l.name, l.email, l.role, l.ip, l.device])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((v) => cell(v)).join(",")).join("\n")], { type: "text/csv;charset=utf-8" }));
    link.download = "activity-logs.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  const stats = [
    { label: "Signed in", value: signedIn.length, Icon: Users, color: "#6d28d9" },
    { label: "Logins today", value: today.Login ?? 0, Icon: LogIn, color: "#047857" },
    { label: "Logouts today", value: today.Logout ?? 0, Icon: LogOut, color: "#475569" },
    { label: "Failed today", value: today["Failed login"] ?? 0, Icon: ShieldAlert, color: "#dc2626" },
  ];
  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-5 text-[#0A2D4D]">
      <header className="flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-[#0A2D4D] to-[#6d28d9] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <h1 className="text-2xl font-extrabold !text-white sm:text-3xl">System Logs & Audit</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-white/75"><span className={"h-2 w-2 rounded-full " + (live ? "animate-pulse bg-emerald-400" : "bg-slate-400")} /> {live ? "Live, updates every 5 seconds" : "Paused"}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setLive(!live)} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold">{live ? <Pause size={15} /> : <Play size={15} />} {live ? "Pause" : "Resume"}</button>
          <button type="button" onClick={download} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#0A2D4D]"><Download size={15} /> Export</button>
        </div>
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
      {signedIn.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-extrabold">Signed in and not logged out</h2>
          <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
            {signedIn.map((p) => (
              <button key={p._id} type="button" onClick={() => setQuery(p._id)} className="flex shrink-0 items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2 text-left">
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#0A2D4D] text-sm font-bold text-white">{p.name?.charAt(0).toUpperCase()}<span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" /></span>
                <span>
                  <span className="block text-xs font-bold">{p.name}</span>
                  <span className="block text-[11px] capitalize text-slate-500">{p.role} | {when(p.at)}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <Search size={16} className="shrink-0 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search logs" placeholder="Search name, email, IP, device..." className="w-full min-w-0 text-sm outline-none" style={{ border: 0, background: "transparent", boxShadow: "none" }} />
          </label>
          <select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold">
            {["All", "patient", "doctor", "admin"].map((r) => <option key={r} value={r}>{r === "All" ? "All roles" : r}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {["All", ...Object.keys(kinds)].map((k) => (
            <button key={k} type="button" aria-pressed={action === k} onClick={() => setAction(k)} className={"rounded-full px-4 py-2 text-xs font-bold " + (action === k ? "bg-[#0A2D4D] text-white" : "border border-slate-200 bg-white")}>{k}</button>
          ))}
        </div>
      </div>
      {message && <p role="status" className="rounded-3xl bg-white p-5 text-center text-sm text-slate-500">{message}</p>}
      {!message && !shown.length && <p className="rounded-3xl bg-white p-6 text-center text-sm text-slate-500">No activity found.</p>}
      <div className="space-y-2">
        {shown.map((l) => {
          const { Icon, tone } = kinds[l.action] ?? kinds.Logout;
          return (
            <article key={l._id} className="grid gap-2 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[150px_1fr_1fr_150px] md:items-center">
              <span className={"flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold " + tone}><Icon size={13} /> {l.action}</span>
              <span className="min-w-0">
                <span className="block text-sm font-extrabold">{l.name || "Unknown user"} <span className="text-[11px] font-semibold capitalize text-slate-400">{l.role}</span></span>
                <span className="block break-all text-xs text-slate-500">{l.email}</span>
              </span>
              <span className="min-w-0 break-words text-xs text-slate-500">{l.device} | IP {l.ip}</span>
              <span className="text-xs font-bold md:text-right">{when(l.createdAt)}</span>
            </article>
          );
        })}
      </div>
    </div>
  );
}

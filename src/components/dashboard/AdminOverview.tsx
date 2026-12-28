"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarCheck, Download, RefreshCw, Search, ShieldAlert, Stethoscope, Users, Wallet } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const box = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm";
const colors: Record<string, string> = { Pending: "#C08A2E", Confirmed: "#1F5F8B", Completed: "#2F7D62", Cancelled: "#94A3B8", Rejected: "#A8434F" };
const money = (n: number) => "BDT " + Number(n || 0).toLocaleString("en-US");
async function call(path: string, method = "GET", body?: object) {
  const res = await fetch(API + "/api/admin" + path, { method, cache: "no-store", headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("solvmed_token") }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
export default function AdminOverview() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [metric, setMetric] = useState<"revenue" | "appointments">("revenue");
  const [query, setQuery] = useState("");
  const load = useCallback(async () => {
    setBusy(true);
    try {
      const [stats, u, d, p] = await Promise.all([call("/stats"), call("/users"), call("/doctors"), call("/payments")]);
      setData({ stats, users: u.users, doctors: d.doctors, payments: p.payments, at: new Date() });
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load.");
    }
    setBusy(false);
  }, []);
  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, [load]);
  if (!data) return <p className="p-10 text-center text-sm text-slate-500">{error || "Loading..."}</p>;
  const { stats, users, doctors, payments } = data;
  const paid = payments.filter((p: any) => p.status === "Paid");
  const pending = doctors.filter((d: any) => !d.isVerified);
  const max = Math.max(1, ...stats.monthly.map((m: any) => m[metric]));
  const change = (key: string) => {
    const [before, now] = stats.monthly.slice(-2).map((m: any) => m[key]);
    return before ? `${now >= before ? "+" : ""}${Math.round(((now - before) / before) * 100)}% vs last month` : "This month: " + now;
  };
  const statuses = Object.entries(stats.byStatus) as [string, number][];
  let angle = 0;
  const donut = statuses.map(([name, count]) => {
    const start = angle;
    angle += (count / Math.max(1, stats.appointments)) * 360;
    return `${colors[name] ?? "#6366f1"} ${start}deg ${angle}deg`;
  }).join(", ");
  const earned: Record<string, number> = {};
  for (const p of paid) {
    const name = p.appointment?.doctor?.user?.name ?? "Doctor";
    earned[name] = (earned[name] ?? 0) + Number(p.amount);
  }
  const top = Object.entries(earned).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const q = query.trim().toLowerCase();
  const found = q ? users.filter((u: any) => `${u.name} ${u.email}`.toLowerCase().includes(q)).slice(0, 5) : [];
  async function update(path: string, body: object) {
    try {
      await call(path, "PATCH", body);
      toast.success("Updated");
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update.");
    }
  }
  const ask = (text: string, run: () => void) => toast(text, { action: { label: "Yes", onClick: run } });
  function exportCsv() {
    const cell = (v: unknown) => {
      const text = String(v ?? "");
      return `"${(/^[=+\-@]/.test(text) ? "'" + text : text).replace(/"/g, '""')}"`;
    };
    const rows = [["Transaction", "Patient", "Doctor", "Amount", "Status", "Date"], ...payments.map((p: any) => [p.transactionId, p.appointment?.patient?.name, p.appointment?.doctor?.user?.name, p.amount, p.status, String(p.paidAt || p.createdAt).slice(0, 10)])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    link.download = "solvmed-transactions.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  const cards = [
    { label: "Revenue", value: money(stats.revenue), note: change("revenue"), icon: Wallet, href: "payments", tone: "bg-sky-50 text-[#1F5F8B]" },
    { label: "Appointments", value: stats.appointments, note: change("appointments"), icon: CalendarCheck, href: "reports", tone: "bg-sky-50 text-[#1F5F8B]" },
    { label: "Users", value: stats.users, note: users.filter((u: any) => !u.isActive).length + " suspended", icon: Users, href: "users", tone: "bg-sky-50 text-[#1F5F8B]" },
    { label: "Doctors", value: stats.doctors, note: pending.length + " waiting for review", icon: Stethoscope, href: "doctors", tone: "bg-sky-50 text-[#1F5F8B]" },
  ];
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 text-[#0A2D4D]">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#0F2A43] p-6 text-white">
        <div>
          <h1 className="text-2xl font-extrabold">Admin control center</h1>
          <p className="text-xs text-white/70">Updated {data.at.toLocaleTimeString()}. Refreshes every minute.</p>
          {error && <p role="alert" className="mt-1 text-xs font-bold text-amber-300">{error}</p>}
        </div>
        <div className="flex gap-2 text-xs font-bold">
          <button type="button" onClick={load} disabled={busy} className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5"><RefreshCw size={14} className={busy ? "animate-spin" : ""} /> Refresh</button>
          <button type="button" onClick={exportCsv} className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[#0A2D4D]"><Download size={14} /> Export CSV</button>
        </div>
      </div>
      <div className="relative">
        <Search size={16} className="absolute left-4 top-3.5 text-slate-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a user by name or email" aria-label="Find a user" className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm" />
        {q && (
          <div className="mt-2 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-4">
            {!found.length && <p className="py-3 text-sm text-slate-500">No user found.</p>}
            {found.map((u: any) => (
              <div key={u._id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0"><p className="text-sm font-bold">{u.name} <span className="text-xs font-normal text-slate-500">({u.role})</span></p><p className="truncate text-xs text-slate-500">{u.email}</p></div>
                <button type="button" onClick={() => ask(`${u.isActive ? "Suspend" : "Activate"} ${u.name}?`, () => update("/users/" + u._id, { isActive: !u.isActive }))} className={`rounded-xl px-4 py-2 text-xs font-bold ${u.isActive ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>{u.isActive ? "Suspend" : "Activate"}</button>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, note, icon: Icon, href, tone }) => (
          <Link key={label} href={"/dashboard/admin/" + href} className={`rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#1F5F8B] hover:shadow-md`}>
            <div className="flex items-center justify-between text-xs font-bold">{label}<span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}><Icon size={18} /></span></div>
            <p className="mt-3 text-2xl font-extrabold">{value}</p>
            <p className="mt-1 text-[11px] text-slate-500">{note}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section className={box}>
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Last 6 months</h2>
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              {(["revenue", "appointments"] as const).map((key) => <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)} className={`rounded-lg px-3 py-1.5 capitalize ${metric === key ? "bg-white shadow" : "text-slate-500"}`}>{key}</button>)}
            </div>
          </div>
          <div className="mt-5 flex h-52 items-end gap-3">
            {stats.monthly.map((m: any) => (
              <div key={m.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[11px] font-bold">{m[metric]}</span>
                <div className="w-full rounded-t-xl bg-[#1F5F8B] transition-all duration-700" style={{ height: `${Math.max(1, (m[metric] / max) * 75)}%` }} />
                <span className="text-[11px] text-slate-500">{m.month.slice(5)}/{m.month.slice(2, 4)}</span>
              </div>
            ))}
          </div>
        </section>
        <section className={box}>
          <h2 className="font-extrabold">Appointment status</h2>
          <div className="mx-auto mt-4 flex h-36 w-36 items-center justify-center rounded-full" style={{ background: donut ? `conic-gradient(${donut})` : "#e2e8f0" }}>
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-2xl font-extrabold">{stats.appointments}</span>
          </div>
          {statuses.map(([name, count]) => <p key={name} className="mt-2 flex items-center justify-between text-xs"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: colors[name] }} />{name}</span><b>{count}</b></p>)}
        </section>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={box}>
          <h2 className="flex items-center gap-2 font-extrabold"><ShieldAlert size={17} className="text-[#1F5F8B]" /> Doctor approvals</h2>
          {!pending.length && <p className="mt-3 text-sm text-slate-500">All doctors are verified.</p>}
          {pending.slice(0, 5).map((d: any) => (
            <div key={d._id} className="mt-3 flex items-center justify-between gap-2">
              <div className="min-w-0"><p className="truncate text-sm font-bold">{d.user?.name}</p><p className="truncate text-xs text-slate-500">{d.department} | {d.licenseNumber}</p></div>
              <button type="button" onClick={() => ask(`Verify ${d.user?.name}?`, () => update("/doctors/" + d._id, { isVerified: true }))} className="rounded-xl bg-[#0F2A43] px-3 py-2 text-xs font-bold text-white">Verify</button>
            </div>
          ))}
        </section>
        <section className={box}>
          <h2 className="font-extrabold">Top earning doctors</h2>
          {!top.length && <p className="mt-3 text-sm text-slate-500">No paid visits yet.</p>}
          {top.map(([name, amount]) => (
            <div key={name} className="mt-3 text-xs">
              <p className="flex justify-between gap-2"><span>{name}</span><b>{money(amount)}</b></p>
              <div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#1F5F8B]" style={{ width: `${(amount / top[0][1]) * 100}%` }} /></div>
            </div>
          ))}
        </section>
        <section className={box}>
          <h2 className="font-extrabold">Recent transactions</h2>
          {!payments.length && <p className="mt-3 text-sm text-slate-500">No transactions yet.</p>}
          {payments.slice(0, 5).map((p: any) => (
            <div key={p._id} className="mt-3 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0"><p className="truncate font-bold">{p.appointment?.patient?.name ?? "Patient"}</p><p className={p.status === "Paid" ? "text-emerald-600" : "text-slate-500"}>{p.status}</p></div>
              <b>{money(p.amount)}</b>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
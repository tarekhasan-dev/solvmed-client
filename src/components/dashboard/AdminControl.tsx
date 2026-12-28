"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CalendarDays, CreditCard, LayoutGrid, RefreshCw, Search, ShieldCheck, Stethoscope, Users } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const tabs = [
  { name: "Users", icon: Users },
  { name: "Doctors", icon: Stethoscope },
  { name: "Appointments", icon: CalendarDays },
  { name: "Payments", icon: CreditCard },
];
const card = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm";
const btn = "rounded-xl px-3 py-2 text-xs font-bold";
const good = ["Paid", "Confirmed", "Completed", "Active", "Verified"];
const Badge = ({ text }: { text: string }) => <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${good.includes(text) ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{text}</span>;
async function call(path: string, method = "GET", body?: object) {
  const res = await fetch(API + "/api" + path, { method, cache: "no-store", headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("solvmed_token") }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
export default function AdminControl() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Users");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(0);
  const load = useCallback(async () => {
    try {
      const [u, d, p, a] = await Promise.all([call("/admin/users"), call("/admin/doctors"), call("/admin/payments"), call("/appointments")]);
      setData({ users: u.users, doctors: d.doctors, payments: p.payments, appointments: a.appointments });
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load.");
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  if (!data) return <p className={card + " text-center text-sm text-slate-500"}>{error || "Loading control center..."}</p>;
  const { users, doctors, payments, appointments } = data;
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
  const open = (name: string, next = "All") => { setTab(name); setFilter(next); setQuery(""); setPage(0); };
  const rows: any[] =
    tab === "Users" ? users.map((u: any) => ({ id: u._id, title: u.name, sub: u.email, status: u.isActive ? "Active" : "Suspended", group: u.role, raw: u }))
    : tab === "Doctors" ? doctors.map((d: any) => ({ id: d._id, title: d.user?.name ?? "Unknown", sub: `${d.department} | License: ${d.licenseNumber} | Fee: BDT ${d.consultationFee}`, status: d.isVerified ? "Verified" : "Pending", group: d.department, raw: d }))
    : tab === "Appointments" ? appointments.map((a: any) => ({ id: a.id, title: `${a.patient} with ${a.doctor}`, sub: `${a.date} at ${a.timeSlot} | BDT ${a.fee} | Payment: ${a.paymentStatus}`, status: a.status, group: a.status }))
    : tab === "Payments" ? payments.map((p: any) => ({ id: p._id, title: `${p.appointment?.patient?.name ?? "Patient"} to ${p.appointment?.doctor?.user?.name ?? "Doctor"}`, sub: `${p.transactionId} | BDT ${p.amount} | ${String(p.paidAt || p.createdAt).slice(0, 10)}`, status: p.status, group: p.status }))
    : [];
  const filters = ["All", ...Array.from(new Set<string>(rows.map((r) => r.group)))];
  const found = rows.filter((r) => (filter === "All" || r.group === filter) && `${r.title} ${r.sub}`.toLowerCase().includes(query.toLowerCase()));
  const pages = Math.max(1, Math.ceil(found.length / 8));
  const current = Math.min(page, pages - 1);
  const summary = [
    { label: "Active users", value: users.filter((u: any) => u.isActive).length, total: users.length, tab: "Users" },
    { label: "Verified doctors", value: doctors.filter((d: any) => d.isVerified).length, total: doctors.length, tab: "Doctors" },
    { label: "Handled appointments", value: appointments.filter((a: any) => a.status !== "Pending").length, total: appointments.length, tab: "Appointments" },
    { label: "Successful payments", value: payments.filter((p: any) => p.status === "Paid").length, total: payments.length, tab: "Payments" },
  ];
  const recent = [...appointments].sort((a: any, b: any) => String(b.bookedAt).localeCompare(String(a.bookedAt))).slice(0, 6);
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 text-[#0A2D4D]">
      <div className="flex justify-end"><button type="button" onClick={load} className={btn + " flex items-center gap-2 border border-slate-200 bg-white"}><RefreshCw size={14} /> Refresh</button></div>
      {error && <p role="alert" className="text-sm font-bold text-rose-600">{error}</p>}
      <div className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2">
        {tabs.map(({ name, icon: Icon }) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => open(name)} className={btn + " flex flex-1 items-center justify-center gap-2 whitespace-nowrap " + (tab === name ? "bg-[#0F2A43] text-white" : "text-slate-600 hover:bg-slate-50")}><Icon size={15} /> {name}</button>
        ))}
      </div>
      {tab === "Summary" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {summary.map((s) => (
              <button key={s.label} type="button" onClick={() => open(s.tab)} className={card + " text-left hover:border-[#1F5F8B]"}>
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="mt-1 text-2xl font-extrabold">{s.value}<span className="text-sm font-normal text-slate-400"> / {s.total}</span></p>
                <div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#1F5F8B]" style={{ width: (s.total ? (s.value / s.total) * 100 : 0) + "%" }} /></div>
              </button>
            ))}
          </div>
          <section className={card}>
            <h3 className="font-extrabold">Latest bookings</h3>
            {!recent.length && <p className="mt-3 text-sm text-slate-500">No bookings yet.</p>}
            <div className="divide-y divide-slate-100">
              {recent.map((a: any) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-sm font-bold">{a.patient} with {a.doctor}</p>
                    <p className="text-xs text-slate-500">Visit: {a.date} at {a.timeSlot}{a.bookedAt ? ` | Booked: ${new Date(a.bookedAt).toLocaleDateString("en-GB")}` : ""}</p>
                  </div>
                  <Badge text={a.status} />
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className={card}>
          <div className="flex flex-wrap gap-2">
            <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3">
              <Search size={15} className="text-slate-400" />
              <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder={"Search " + tab.toLowerCase()} aria-label="Search" className="w-full py-2.5 text-sm outline-none" />
            </label>
            <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(0); }} aria-label="Filter" className="rounded-xl border border-slate-200 px-3 text-xs font-bold">
              {filters.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          {!found.length && <p className="py-8 text-center text-sm text-slate-500">Nothing found.</p>}
          <div className="divide-y divide-slate-100">
            {found.slice(current * 8, current * 8 + 8).map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-[200px] flex-1">
                  <p className="text-sm font-bold">{r.title}</p>
                  <p className="break-all text-xs text-slate-500">{r.sub}</p>
                </div>
                <Badge text={r.status} />
                {tab === "Users" && (
                  <>
                    <select value={r.raw.role} aria-label="Role" onChange={(e) => { const role = e.target.value; ask(`Change ${r.title} to ${role}?`, () => update("/admin/users/" + r.id, { role })); }} className="rounded-xl border border-slate-200 px-2 py-2 text-xs font-bold">
                      <option value="patient">patient</option>
                      <option value="doctor">doctor</option>
                      <option value="admin">admin</option>
                    </select>
                    <button type="button" onClick={() => ask(`${r.raw.isActive ? "Suspend" : "Activate"} ${r.title}?`, () => update("/admin/users/" + r.id, { isActive: !r.raw.isActive }))} className={btn + (r.raw.isActive ? " bg-rose-50 text-rose-700" : " bg-emerald-50 text-emerald-700")}>{r.raw.isActive ? "Suspend" : "Activate"}</button>
                  </>
                )}
                {tab === "Doctors" && <button type="button" onClick={() => ask(`${r.raw.isVerified ? "Unverify" : "Verify"} ${r.title}?`, () => update("/admin/doctors/" + r.id, { isVerified: !r.raw.isVerified }))} className={btn + " bg-[#0F2A43] text-white"}>{r.raw.isVerified ? "Unverify" : "Verify"}</button>}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-500">{found.length} results | Page {current + 1} of {pages}</span>
            <div className="flex gap-2">
              <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)} className={btn + " border border-slate-200 disabled:opacity-40"}>Previous</button>
              <button type="button" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className={btn + " border border-slate-200 disabled:opacity-40"}>Next</button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
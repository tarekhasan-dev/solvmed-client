"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type View = "overview" | "reports" | "users" | "doctors" | "payments";
const titles = { overview: "Admin Dashboard", reports: "Reports & Analytics", users: "User Management", doctors: "Doctor Management", payments: "Transactions" };
const box = "rounded-3xl border border-slate-200 bg-white p-5";
const row = box + " flex flex-col gap-3 sm:flex-row sm:items-center";
const button = "rounded-xl px-4 py-2 text-xs font-bold";
async function call(path: string, method = "GET", body?: object) {
  const res = await fetch(API + "/api/admin" + path, { method, cache: "no-store", headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("solvmed_token") }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
export default function AdminPanel({ view }: { view: View }) {
  const [data, setData] = useState<any>(null);
  const [message, setMessage] = useState("Loading...");
  const [query, setQuery] = useState("");
  const path = view === "overview" || view === "reports" ? "/stats" : "/" + view;
  const load = useCallback(async () => {
    try {
      setData(await call(path));
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load.");
    }
  }, [path]);
  useEffect(() => { load(); }, [load]);
  async function change(target: string, body: object) {
    try {
      await call(target, "PATCH", body);
      toast.success("Updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update.");
    }
    load();
  }
  const ask = (text: string, action: () => void) => toast(text, { action: { label: "Yes", onClick: action } });
  const found = (...values: string[]) => values.join(" ").toLowerCase().includes(query.toLowerCase());
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 text-[#0A2D4D]">
      <h1 className="text-2xl font-extrabold">{titles[view]}</h1>
      {message && <p className="text-center text-slate-500">{message}</p>}
      {(view === "users" || view === "doctors") && <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email" aria-label="Search" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm" />}
      {data?.monthly && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[["Users", data.users], ["Doctors", data.doctors], ["Pending doctors", data.pending], ["Appointments", data.appointments], ["Revenue (BDT)", data.revenue]].map(([label, value]) => (
              <div key={label} className={box}>
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 text-xl font-extrabold">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {(["revenue", "appointments"] as const).map((key) => {
              const max = Math.max(1, ...data.monthly.map((m: any) => m[key]));
              return (
                <section key={key} className={box}>
                  <h2 className="font-extrabold capitalize">Monthly {key}</h2>
                  <div className="mt-4 flex h-44 items-end gap-2">
                    {data.monthly.map((m: any) => (
                      <div key={m.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                        <span className="text-[11px] font-bold">{m[key]}</span>
                        <div className="w-full rounded-t-lg bg-violet-600" style={{ height: (m[key] / max) * 70 + "%" }} />
                        <span className="text-[11px] text-slate-500">{m.month.slice(5)}/{m.month.slice(2, 4)}</span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
          <div className={box + " flex flex-wrap gap-2"}>
            {Object.entries(data.byStatus).map(([status, count]) => <span key={status} className="rounded-full bg-slate-100 px-4 py-2 text-xs font-bold">{status}: {String(count)}</span>)}
          </div>
          {view === "overview" && (
            <div className="flex flex-wrap gap-2">
              {(["doctors", "users", "payments"] as const).map((name) => <Link key={name} href={"/dashboard/admin/" + name} className={button + " bg-[#0A2D4D] text-white"}>{titles[name]}</Link>)}
            </div>
          )}
        </>
      )}
      {data?.users && Array.isArray(data.users) && data.users.filter((u: any) => found(u.name, u.email)).map((u: any) => (
        <div key={u._id} className={row}>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold">{u.name}</p>
            <p className="break-all text-xs text-slate-500">{u.email}</p>
          </div>
          <select value={u.role} aria-label="Role" onChange={(e) => { const role = e.target.value; ask("Change role to " + role + "?", () => change("/users/" + u._id, { role })); }} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">
            <option value="patient">patient</option>
            <option value="doctor">doctor</option>
            <option value="admin">admin</option>
          </select>
          <button type="button" onClick={() => ask((u.isActive ? "Suspend " : "Activate ") + u.name + "?", () => change("/users/" + u._id, { isActive: !u.isActive }))} className={button + (u.isActive ? " bg-rose-50 text-rose-700" : " bg-emerald-50 text-emerald-700")}>{u.isActive ? "Suspend" : "Activate"}</button>
        </div>
      ))}
      {data?.doctors && Array.isArray(data.doctors) && data.doctors.filter((d: any) => found(d.user?.name ?? "", d.user?.email ?? "")).map((d: any) => (
        <div key={d._id} className={row}>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold">{d.user?.name ?? "Unknown"}</p>
            <p className="text-xs text-slate-500">{d.department} | License: {d.licenseNumber}</p>
          </div>
          <span className={"text-xs font-bold " + (d.isVerified ? "text-emerald-600" : "text-amber-600")}>{d.isVerified ? "Verified" : "Pending"}</span>
          <button type="button" onClick={() => ask((d.isVerified ? "Remove verification?" : "Verify this doctor?"), () => change("/doctors/" + d._id, { isVerified: !d.isVerified }))} className={button + " bg-sky-50 text-sky-700"}>{d.isVerified ? "Unverify" : "Verify"}</button>
        </div>
      ))}
      {data?.payments && data.payments.map((p: any) => (
        <div key={p._id} className={row}>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold">{p.appointment?.patient?.name ?? "Patient"} to {p.appointment?.doctor?.user?.name ?? "Doctor"}</p>
            <p className="break-all text-xs text-slate-500">{p.transactionId} | {new Date(p.paidAt || p.createdAt).toLocaleDateString("en-GB")}</p>
          </div>
          <span className="text-xs font-bold">{p.status}</span>
          <p className="font-extrabold">BDT {p.amount}</p>
        </div>
      ))}
    </div>
  );
}

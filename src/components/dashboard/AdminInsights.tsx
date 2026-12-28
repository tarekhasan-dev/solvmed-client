"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const box = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm";
const money = (n: number) => "BDT " + Math.round(n || 0).toLocaleString("en-US");
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
const count = (list: any[], key: string) => list.reduce<Record<string, number>>((sum, item) => ({ ...sum, [item[key]]: (sum[item[key]] ?? 0) + 1 }), {});
async function get(path: string) {
  const res = await fetch(API + "/api/admin" + path, { cache: "no-store", headers: { Authorization: "Bearer " + localStorage.getItem("solvmed_token") } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}
function Bars({ title, rows, total }: { title: string; rows: [string, number][]; total: number }) {
  return (
    <section className={box}>
      <h2 className="font-extrabold">{title}</h2>
      {!rows.length && <p className="mt-3 text-sm text-slate-500">No data yet.</p>}
      {rows.map(([name, value]) => (
        <div key={name} className="mt-3 text-xs">
          <p className="flex justify-between gap-2 capitalize"><span>{name}</span><b>{value} ({percent(value, total)}%)</b></p>
          <div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#1F5F8B]" style={{ width: percent(value, total) + "%" }} /></div>
        </div>
      ))}
    </section>
  );
}
export default function AdminInsights() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([get("/stats"), get("/users"), get("/doctors"), get("/payments")])
      .then(([stats, u, d, p]) => setData({ stats, users: u.users, doctors: d.doctors, payments: p.payments }))
      .catch((e) => setError(e.message || "Could not load insights."));
  }, []);
  if (!data) return <p className="text-center text-sm text-slate-500">{error || "Loading insights..."}</p>;
  const { stats, users, doctors, payments } = data;
  const paid = payments.filter((p: any) => p.status === "Paid");
  const paidTotal = paid.reduce((sum: number, p: any) => sum + Number(p.amount), 0);
  const fees = doctors.map((d: any) => Number(d.consultationFee)).filter(Boolean);
  const rated = doctors.filter((d: any) => d.totalReviews > 0);
  const departments = Object.entries(count(doctors, "department")).sort((a, b) => b[1] - a[1]);
  const rates = [
    ["Completion rate", percent(stats.byStatus.Completed ?? 0, stats.appointments) + "%", "Completed out of all appointments"],
    ["Payment success", percent(paid.length, payments.length) + "%", paid.length + " paid of " + payments.length + " attempts"],
    ["Average payment", money(paid.length ? paidTotal / paid.length : 0), "Per paid visit"],
    ["Average doctor fee", money(fees.length ? fees.reduce((a: number, b: number) => a + b, 0) / fees.length : 0), fees.length ? money(Math.min(...fees)) + " to " + money(Math.max(...fees)) : "No fees"],
    ["Average rating", rated.length ? (rated.reduce((sum: number, d: any) => sum + d.averageRating, 0) / rated.length).toFixed(1) + " / 5" : "No reviews", rated.length + " doctors reviewed"],
  ];
  const attention = [
    { value: stats.byStatus.Pending ?? 0, text: "appointments waiting for a doctor", href: "reports" },
    { value: stats.pending, text: "doctors waiting for verification", href: "doctors" },
    { value: users.filter((u: any) => !u.isActive).length, text: "suspended accounts", href: "users" },
    { value: payments.length - paid.length, text: "payments not completed", href: "payments" },
  ].filter((item) => item.value > 0);
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 text-[#0A2D4D]">
      <h2 className="text-xl font-extrabold">Insights</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {rates.map(([label, value, note]) => (
          <div key={label} className={box}>
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-extrabold">{value}</p>
            <p className="mt-1 text-[11px] text-slate-500">{note}</p>
          </div>
        ))}
      </div>
      <section className={box}>
        <h2 className="font-extrabold">Needs attention</h2>
        {!attention.length && <p className="mt-3 text-sm text-slate-500">Nothing needs action right now.</p>}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {attention.map((item) => (
            <Link key={item.text} href={"/dashboard/admin/" + item.href} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 text-sm hover:border-[#1F5F8B]">
              <b className="text-xl text-[#1F5F8B]">{item.value}</b>{item.text}
            </Link>
          ))}
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-3">
        <Bars title="Users by role" rows={Object.entries(count(users, "role"))} total={users.length} />
        <Bars title="Payments by status" rows={Object.entries(count(payments, "status"))} total={payments.length} />
        <Bars title="Doctors by department" rows={departments} total={doctors.length} />
      </div>
      <p className="text-xs text-slate-400">User and payment figures use the latest 200 records.</p>
    </div>
  );
}
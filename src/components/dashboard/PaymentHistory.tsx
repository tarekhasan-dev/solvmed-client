"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Download, Pencil, Trash2, Wallet } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { toast } from "sonner";
import { call, receipt } from "@/lib/receipt";
import PaymentInsights from "@/components/dashboard/PaymentInsights";
type Row = Record<string, string>;
const categories = ["Consultation", "Test", "Medicine", "Other"];
const methods = ["Cash", "bKash", "Nagad", "Card", "Bank"];
const colors = ["#2563eb", "#7c3aed", "#0f766e", "#b45309"];
const card = "min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
const field = "mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-300";
const money = (n: number) => `\u09F3${Math.round(n).toLocaleString("en-IN")}`;
const total = (list: Row[]) => list.reduce((sum, r) => sum + Number(r.amount || 0), 0);
function Payments({ email }: { email: string }) {
  const key = `solvmed_${email}_payments`;
  const budgetKey = `solvmed_${email}_budget`;
  const [manual, setRows] = useState<Row[]>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? "[]"); } catch { return []; }
  });
  const [budget, setBudget] = useState(() => localStorage.getItem(budgetKey) ?? "");
  const [editing, setEditing] = useState<Row | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [month, setMonth] = useState("");
  const [online, setOnline] = useState<Row[]>([]);
  useEffect(() => {
    call("/api/payments/my")
      .then((data) => setOnline(data.payments.map((p: any) => ({
        id: "online-" + p._id,
        name: p.appointment?.doctor?.user?.name ?? "Doctor consultation",
        amount: String(p.amount),
        date: new Date(p.paidAt || p.createdAt || Date.now()).toLocaleDateString("en-CA"),
        type: "Consultation",
        method: p.method || "SSLCommerz",
        info: p.transactionId + (p.status === "Paid" ? "" : " - " + p.status),
        status: p.status,
        raw: JSON.stringify(p),
      }))))
      .catch(() => toast.error("Could not load online payments."));
  }, []);
  const rows = [...manual, ...online.filter((r) => r.status === "Paid")];
  const save = (list: Row[]) => {
    const next = list.filter((r) => !r.status);
    setRows(next);
    localStorage.setItem(key, JSON.stringify(next));
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Row;
    save(editing ? rows.map((r) => (r.id === editing.id ? { ...r, ...data } : r)) : [...rows, { ...data, id: String(Date.now()) }]);
    setEditing(null);
    e.currentTarget.reset();
  };
  const now = new Date();
  const today = now.toLocaleDateString("en-CA");
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const id = date.toLocaleDateString("en-CA").slice(0, 7);
    return { id, label: date.toLocaleString("en-US", { month: "short" }), sum: total(rows.filter((r) => r.date.startsWith(id))) };
  });
  const thisMonth = months[5].sum;
  const lastMonth = months[4].sum;
  const change = lastMonth ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : null;
  const peak = Math.max(...months.map((m) => m.sum), 1);
  const all = total(rows);
  const used = Number(budget) > 0 ? Math.round((thisMonth / Number(budget)) * 100) : 0;
  const shown = [...rows, ...online.filter((r) => r.status !== "Paid")]
    .filter((r) => (category === "All" || r.type === category) && (!month || r.date.startsWith(month)) && `${r.name} ${r.type} ${r.method ?? ""} ${r.info ?? ""}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));
  const download = () => {
    const cell = (value = "") => `"${(/^[=+\-@]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;
    const lines = [["Date", "Paid to", "Category", "Method", "Amount", "Note"], ...shown.map((r) => [r.date, r.name, r.type, r.method, r.amount, r.info])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\uFEFF" + lines.map((line) => line.map((v) => cell(v)).join(",")).join("\n")], { type: "text/csv;charset=utf-8" }));
    link.download = "payments.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const actions = (r: Row) => r.status ? (
    <div className="mt-2 flex justify-end xl:mt-0">
      {r.status === "Paid" ? (
        <button type="button" onClick={() => receipt(JSON.parse(r.raw))} className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-blue-700"><Download size={14} /> Receipt</button>
      ) : (
        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">{r.status}</span>
      )}
    </div>
  ) : (
    <div className="flex justify-end gap-1">
      <button type="button" aria-label={`Edit ${r.name}`} onClick={() => { setEditing(r); document.getElementById("payment-form")?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><Pencil size={15} /></button>
      <button type="button" aria-label={`Delete ${r.name}`} onClick={() => { toast(`Delete ${r.name}?`, { action: { label: "Delete", onClick: () => { save(rows.filter((x) => x.id !== r.id)); setEditing(null); } } }); }} className="rounded-lg p-2 text-red-500 hover:bg-red-50"><Trash2 size={15} /></button>
    </div>
  );
  const stats = [
    ["Total spent", money(all), `${rows.length} payments`],
    ["This month", money(thisMonth), change === null ? "No data for last month" : `${change >= 0 ? "+" : ""}${change}% from last month`],
    ["Average payment", money(rows.length ? all / rows.length : 0), "Per entry"],
    ["Largest payment", money(Math.max(0, ...rows.map((r) => Number(r.amount || 0)))), "Single entry"],
  ];
  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-5 text-[#0A2D4D]">
      <header className="flex flex-col gap-4 rounded-3xl bg-[#0A2D4D] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-extrabold !text-white sm:text-3xl"><Wallet /> Payment History</h1>
          <p className="mt-2 text-sm !text-white/75">Your online payments and your own spending records.</p>
        </div>
        <button type="button" onClick={download} className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0A2D4D]"><Download size={16} /> Export CSV</button>
      </header>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, note]) => (
          <div key={label} className={card}>
            <p className="text-xs font-semibold text-slate-500">{label}</p>
            <p className="mt-2 break-words text-xl font-extrabold sm:text-2xl">{value}</p>
            <p className="mt-1 text-[11px] text-slate-400">{note}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <section className={card}>
          <h2 className="font-extrabold">Last 6 months</h2>
          <div className="mt-4 flex h-40 items-end gap-2">
            {months.map((m) => (
              <button key={m.id} type="button" title={money(m.sum)} aria-label={`${m.label}: ${money(m.sum)}`} aria-pressed={month === m.id} onClick={() => setMonth(month === m.id ? "" : m.id)} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className={`w-full rounded-t-lg ${month === m.id ? "bg-[#0A2D4D]" : "bg-blue-500"}`} style={{ height: `${Math.max((m.sum / peak) * 100, 3)}%` }} />
                <span className="text-[11px] text-slate-500">{m.label}</span>
              </button>
            ))}
          </div>
        </section>
        <section className={card}>
          <h2 className="font-extrabold">By category</h2>
          <div className="mt-4 space-y-3">
            {categories.map((name, i) => {
              const sum = total(rows.filter((r) => r.type === name));
              const share = all ? Math.round((sum / all) * 100) : 0;
              return (
                <div key={name}>
                  <p className="flex justify-between gap-2 text-xs font-bold"><span>{name}</span><span>{money(sum)} ({share}%)</span></p>
                  <div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full" style={{ width: `${share}%`, background: colors[i] }} /></div>
                </div>
              );
            })}
          </div>
        </section>
        <section className={card}>
          <h2 className="font-extrabold">Monthly budget</h2>
          <input type="number" min={0} aria-label="Monthly budget in taka" placeholder="Set budget (BDT)" value={budget} onChange={(e) => { setBudget(e.target.value); localStorage.setItem(budgetKey, e.target.value); }} className={field} />
          <p className="mt-4 text-3xl font-extrabold">{used}%</p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${used > 100 ? "bg-red-500" : used > 80 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(used, 100)}%` }} /></div>
          <p className="mt-3 text-xs text-slate-500">{!(Number(budget) > 0) ? "Set a budget to track this month." : used > 100 ? `Over budget by ${money(thisMonth - Number(budget))}` : `${money(Number(budget) - thisMonth)} left this month`}</p>
        </section>
      </div>
      <PaymentInsights rows={rows} />

      <form id="payment-form" key={editing?.id ?? "new"} onSubmit={submit} className={`${card} grid gap-3 sm:grid-cols-2 lg:grid-cols-3`}>
        <h2 className="font-extrabold sm:col-span-2 lg:col-span-3">{editing ? "Edit payment" : "Add payment"}</h2>
        <label className="text-xs font-bold">Paid to<input name="name" required autoComplete="off" defaultValue={editing?.name} className={field} /></label>
        <label className="text-xs font-bold">Amount (BDT)<input name="amount" type="number" min={1} step="0.01" required defaultValue={editing?.amount} className={field} /></label>
        <label className="text-xs font-bold">Date<input name="date" type="date" required max={today} defaultValue={editing?.date ?? today} className={field} /></label>
        <label className="text-xs font-bold">Category<select name="type" defaultValue={editing?.type} className={field}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="text-xs font-bold">Method<select name="method" defaultValue={editing?.method} className={field}>{methods.map((m) => <option key={m}>{m}</option>)}</select></label>
        <label className="text-xs font-bold">Note<input name="info" autoComplete="off" defaultValue={editing?.info} className={field} /></label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <button type="submit" className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white">{editing ? "Save changes" : "Add payment"}</button>
          {editing && <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-5 text-sm font-bold">Cancel</button>}
        </div>
      </form>
      <section className={card}>
        <div className="grid gap-2 sm:grid-cols-3">
          <input type="search" name="payment-search" autoComplete="off" aria-label="Search payments" placeholder="Search payments" value={query} onChange={(e) => setQuery(e.target.value)} className={field} />
          <select aria-label="Category filter" value={category} onChange={(e) => setCategory(e.target.value)} className={field}>{["All", ...categories].map((c) => <option key={c}>{c}</option>)}</select>
          <input type="month" aria-label="Month filter" value={month} onChange={(e) => setMonth(e.target.value)} className={field} />
        </div>
        <p className="mt-4 flex justify-between text-sm font-bold"><span>{shown.length} payments</span><span>{money(total(shown.filter((r) => !r.status || r.status === "Paid")))}</span></p>
        <table className="mt-3 hidden w-full text-left text-sm xl:table">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>{["Date", "Paid to", "Category", "Method", "Amount", ""].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="whitespace-nowrap px-3 py-3">{r.date}</td>
                <td className="break-words px-3 py-3 font-bold">{r.name}{r.info && <span className="block break-all text-xs font-normal text-slate-500">{r.info}</span>}</td>
                <td className="px-3 py-3">{r.type}</td>
                <td className="px-3 py-3">{r.method || "-"}</td>
                <td className="px-3 py-3 font-extrabold">{money(Number(r.amount))}</td>
                <td className="px-3 py-3">{actions(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:hidden">
          {shown.map((r) => (
            <article key={r.id} className="rounded-xl border border-slate-200 p-4">
              <p className="flex justify-between gap-3 font-bold"><span className="min-w-0 break-words">{r.name}</span><span>{money(Number(r.amount))}</span></p>
              <p className="mt-1 break-all text-xs text-slate-500">{[r.date, r.type, r.method, r.info].filter(Boolean).join(" \u00B7 ")}</p>
              {actions(r)}
            </article>
          ))}
        </div>
        {!shown.length && <p className="py-10 text-center text-sm text-slate-500">{rows.length ? "No payment matches your filter." : "No payments yet. Add your first one above."}</p>}
      </section>
    </div>
  );
}
export default function PaymentHistory() {
  const [email, setEmail] = useState("");
  useEffect(() => {
    getCurrentUser().then((r) => r.user && setEmail(r.user.email)).catch(() => {});
  }, []);
  return email ? <Payments key={email} email={email} /> : <p className="p-10 text-center text-sm text-slate-500">Loading...</p>;
}
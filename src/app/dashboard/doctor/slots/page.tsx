"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
type Slot = { _id: string; date: string; startTime: string; endTime: string; fee: number; mode: string; clinic: string };
const empty = { date: "", startTime: "", endTime: "", fee: "", mode: "In-Person" };
const field = "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm";
async function call(path: string, method = "GET", body?: object) {
  const res = await fetch(API + "/api/slots" + path, { method, cache: "no-store", headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("solvmed_token") }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
export default function Slots() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Loading...");
  const load = useCallback(async () => {
    try {
      const data = await call("");
      setSlots(data.slots);
      setMessage(data.slots.length ? "" : "No slots yet. Add your first one above.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load slots.");
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  const reset = () => { setForm(empty); setEditing(""); };
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await call(editing ? "/" + editing : "", editing ? "PUT" : "POST", form);
      toast.success(editing ? "Slot updated" : "Slot added");
      reset();
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    try {
      await call("/" + id, "DELETE");
      toast.success("Slot deleted");
      if (editing === id) reset();
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete.");
    }
  }
  const input = (key: "date" | "startTime" | "endTime" | "fee", label: string, type: string) => (
    <label className="text-xs font-bold">{label}
      <input type={type} required min={type === "number" ? 0 : undefined} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={field} />
    </label>
  );
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 text-[#0A2D4D]">
      <header className="rounded-3xl bg-gradient-to-r from-violet-700 to-blue-600 p-6 text-white">
        <h1 className="text-2xl font-extrabold !text-white">Schedule and slots</h1>
        <p className="mt-1 text-sm text-white/80">Set when you are available, your fee and visit mode.</p>
      </header>
      <form onSubmit={submit} className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
        {input("date", "Date", "date")}
        {input("startTime", "Start time", "time")}
        {input("endTime", "End time", "time")}
        {input("fee", "Fee (BDT)", "number")}
        <label className="text-xs font-bold">Mode
          <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className={field}>
            <option>In-Person</option>
            <option>Online</option>
          </select>
        </label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-5">
          <button type="submit" disabled={busy} className="flex-1 rounded-xl bg-[#0A2D4D] py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? "Saving..." : editing ? "Save changes" : "Add slot"}</button>
          {editing && <button type="button" onClick={reset} className="rounded-xl bg-slate-100 px-5 text-sm font-bold">Cancel</button>}
        </div>
      </form>
      {message && <p className="rounded-3xl bg-white p-5 text-center text-sm text-slate-500">{message}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((s) => (
          <article key={s._id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="font-extrabold">{new Date(s.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}</p>
            <p className="text-sm text-slate-500">{s.startTime} to {s.endTime}</p>
            <p className="mt-2 text-sm font-bold">BDT {s.fee} | {s.mode}</p>
            <p className="text-xs text-slate-400">{s.clinic}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => { setEditing(s._id); setForm({ date: s.date, startTime: s.startTime, endTime: s.endTime, fee: String(s.fee), mode: s.mode }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-xl bg-sky-50 px-4 py-2 text-xs font-bold text-sky-700">Edit</button>
              <button type="button" onClick={() => toast("Delete this slot?", { action: { label: "Delete", onClick: () => remove(s._id) } })} className="rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700">Delete</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

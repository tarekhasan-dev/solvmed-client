"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const box = "rounded-3xl border border-slate-200 bg-white p-5";
const field = "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm";
const button = "rounded-xl bg-[#0A2D4D] px-4 py-2 text-xs font-bold text-white";
async function call(path = "", body?: object) {
  const res = await fetch(API + "/api/prescriptions" + path, { method: body ? "PUT" : "GET", cache: "no-store", headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("solvmed_token") }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
function download(item: any) {
  const pdf = new jsPDF();
  let y = 20;
  const write = (text: string) => {
    for (const line of pdf.splitTextToSize(text, 180)) {
      if (y > 280) { pdf.addPage(); y = 20; }
      pdf.text(line, 15, y);
      y += 7;
    }
  };
  pdf.setFontSize(18);
  write("SolvMed Prescription");
  pdf.setFontSize(11);
  write(item.doctor + " | " + item.department + " | Reg: " + item.license);
  write("Patient: " + item.patient);
  write("Date: " + item.date + " " + item.time);
  for (const [title, value] of [["Diagnosis", item.prescription.diagnosis], ["Medicines", item.prescription.medicines], ["Advice", item.prescription.advice]]) {
    y += 5;
    write(title + ":");
    write(value || "-");
  }
  pdf.save("prescription-" + item.date + ".pdf");
}
export default function Prescriptions() {
  const [items, setItems] = useState<any[]>([]);
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("Loading...");
  const [editing, setEditing] = useState("");
  const [form, setForm] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    try {
      const data = await call();
      setItems(data.items);
      setRole(data.role);
      setMessage(data.items.length ? "" : "Nothing to show yet.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load.");
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      await call("/" + editing, form);
      toast.success("Prescription saved");
      setEditing("");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save.");
    }
  }
  const area = (key: string, label: string, required = false) => (
    <label className="block text-xs font-bold">{label}
      <textarea rows={2} required={required} value={form[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={field} />
    </label>
  );
  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 text-[#0A2D4D]">
      <h1 className="text-2xl font-extrabold">Prescriptions</h1>
      {message && <p className={box + " text-center text-sm text-slate-500"}>{message}</p>}
      {items.map((item) => (
        <article key={item.id} className={box}>
          <p className="font-extrabold">{role === "doctor" ? item.patient : item.doctor}</p>
          <p className="text-xs text-slate-500">{item.date} at {item.time}</p>
          {item.prescription && <p className="mt-2 whitespace-pre-line text-sm">{item.prescription.diagnosis}{"\n"}{item.prescription.medicines}{"\n"}{item.prescription.advice}</p>}
          <div className="mt-3 flex gap-2">
            {role === "doctor" && <button type="button" onClick={() => { setEditing(item.id); setForm(item.prescription ?? {}); }} className={button}>{item.prescription ? "Edit" : "Write prescription"}</button>}
            {item.prescription && <button type="button" onClick={() => download(item)} className={button}>Download PDF</button>}
          </div>
          {editing === item.id && (
            <form onSubmit={save} className="mt-4 space-y-3">
              {area("diagnosis", "Diagnosis", true)}
              {area("medicines", "Medicines (one per line)")}
              {area("advice", "Advice")}
              {area("note", "Consultation note (only you can see)")}
              <label className="block text-xs font-bold">Attendance
                <select value={form.attendance ?? "Present"} onChange={(e) => setForm({ ...form, attendance: e.target.value })} className={field}>
                  <option>Present</option>
                  <option>Absent</option>
                </select>
              </label>
              <div className="flex gap-2">
                <button type="submit" className={button}>Save</button>
                <button type="button" onClick={() => setEditing("")} className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold">Cancel</button>
              </div>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}

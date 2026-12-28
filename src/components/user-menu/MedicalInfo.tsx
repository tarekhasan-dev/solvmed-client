"use client";
import { useState } from "react";
type Key = "blood" | "body" | "allergy" | "chronic" | "emergency";
type Values = Record<Key, string>;
type Props = {
  values: Values;
  saved: Values;
  edit: boolean;
  saving: boolean;
  onChange: (key: Key, value: string) => void;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
};
const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const allergyOptions = ["None", "Dust", "Pollen", "Penicillin", "Seafood", "Egg", "Milk", "Peanut"];
const chronicOptions = ["None", "Diabetes", "High Blood Pressure", "Asthma", "Heart Disease", "Kidney Disease", "Thyroid", "Arthritis"];
const relations = ["Father", "Mother", "Spouse", "Brother", "Sister", "Child", "Friend", "Other"];
const field = "mt-2 min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-[#0A2D4D] outline-none disabled:border-white disabled:opacity-80";
const box = "rounded-xl border p-4 text-[12px] font-semibold text-slate-600";
function Tags({ title, value, options, edit, tone, onChange }: { title: string; value: string; options: string[]; edit: boolean; tone: string; onChange: (value: string) => void }) {
  const [draft, setDraft] = useState("");
  const list = value.split(",").map((item) => item.trim()).filter(Boolean);
  const has = (name: string) => list.some((item) => item.toLowerCase() === name.toLowerCase());
  const save = (next: string[]) => {
    const text = next.join(", ");
    if (text.length <= 500) onChange(text);
  };
  const toggle = (name: string) => {
    if (has(name)) save(list.filter((item) => item.toLowerCase() !== name.toLowerCase()));
    else if (name === "None") save(["None"]);
    else save([...list.filter((item) => item !== "None"), name]);
  };
  const add = () => {
    const name = draft.replace(/,/g, " ").trim();
    if (name && !has(name)) toggle(name);
    setDraft("");
  };
  const all = [...options, ...list.filter((item) => !options.some((o) => o.toLowerCase() === item.toLowerCase()))];
  return (
    <div className={box + " " + tone}>
      <p>{title}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {all.map((name) => (
          <button key={name} type="button" disabled={!edit} aria-pressed={has(name)} onClick={() => toggle(name)} className={"rounded-full border px-3 py-1.5 text-[12px] font-bold disabled:cursor-not-allowed " + (has(name) ? "border-[#0A2D4D] bg-[#0A2D4D] text-white" : "border-slate-200 bg-white text-slate-600")}>
            {name}
          </button>
        ))}
      </div>
      {edit && (
        <div className="flex items-end gap-2">
          <input data-skip="true" className={field} value={draft} maxLength={50} placeholder="Add your own" aria-label={"Add " + title} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
          <button type="button" onClick={add} className="min-h-[42px] rounded-lg bg-[#0B84C6] px-4 text-[12px] font-bold text-white">Add</button>
        </div>
      )}
    </div>
  );
}
export default function MedicalInfo({ values, saved, edit, saving, onChange, onEdit, onSave, onCancel }: Props) {
  const found = values.body.match(/^\s*([\d.]*)\s*kg,\s*(\d*)\s*ft\s*(\d*)\s*in$/);
  const [weight, feet, inches] = found ? found.slice(1) : ["", "", ""];
  const setBody = (w: string, f: string, i: string) => onChange("body", w || f || i ? `${w} kg, ${f} ft ${i} in` : "");
  const meters = (Number(feet) * 12 + Number(inches)) * 0.0254;
  const bmi = Number(weight) > 0 && meters > 0.5 ? Number(weight) / (meters * meters) : 0;
  const bmiLabel = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese";
  const parts = values.emergency.split("|");
  const old = parts.length === 1;
  const oldIsPhone = old && /^[+\d\s-]+$/.test(parts[0]);
  const name = old ? (oldIsPhone ? "" : parts[0]) : parts[0];
  const relation = old ? "" : parts[1] ?? "";
  const phone = old ? (oldIsPhone ? parts[0] : "") : parts[2] ?? "";
  const setContact = (n: string, r: string, p: string) => onChange("emergency", n || r || p ? [n.replace(/\|/g, ""), r, p].join("|") : "");
  const badPhone = phone !== "" && !/^(\+?88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ""));
  const badBody = (weight !== "" && (Number(weight) < 2 || Number(weight) > 300)) || (feet !== "" && (Number(feet) < 1 || Number(feet) > 8)) || Number(inches) > 11;
  const dirty = (Object.keys(values) as Key[]).some((key) => values[key] !== saved[key]);
  const done = [values.blood, weight && feet, values.allergy, values.chronic, name && phone && !badPhone].filter(Boolean).length;
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-bold">Basic Medical Information</h2>
          <p className="mt-1 text-[12px] text-slate-500">{done} of 5 completed</p>
        </div>
        <div className="flex gap-2">
          {edit ? (
            <>
              <button type="button" onClick={onSave} disabled={saving || badPhone || badBody} className="rounded-xl bg-[#0A2D4D] px-4 py-2 text-[12px] font-bold text-white disabled:opacity-50">{saving ? "Saving..." : "Save Medical Info"}</button>
              <button type="button" onClick={onCancel} disabled={saving} className="rounded-xl border border-slate-200 px-4 py-2 text-[12px] font-bold text-slate-600">Cancel</button>
            </>
          ) : (
            <button type="button" onClick={onEdit} className="rounded-xl bg-[#0A2D4D] px-4 py-2 text-[12px] font-bold text-white">Edit Medical Info</button>
          )}
        </div>
      </div>
      {edit && dirty && <p role="status" className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-[12px] font-semibold text-amber-700">You have unsaved changes.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <label className={box + " border-red-100 bg-red-50/60"}>
          Blood Group
          <select className={field} disabled={!edit} value={values.blood} onChange={(e) => onChange("blood", e.target.value)}>
            <option value="">Select blood group</option>
            {values.blood && !bloodGroups.includes(values.blood) && <option value={values.blood}>{values.blood}</option>}
            {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
          </select>
        </label>
        <div className={box + " border-sky-100 bg-sky-50/60"}>
          <p>Weight & Height</p>
          <div className="grid grid-cols-3 gap-2">
            <input className={field} disabled={!edit} inputMode="decimal" maxLength={5} aria-label="Weight in kg" placeholder="Weight (kg)" value={weight} onChange={(e) => setBody(e.target.value.replace(/[^\d.]/g, ""), feet, inches)} />
            <input className={field} disabled={!edit} inputMode="numeric" maxLength={1} aria-label="Height in feet" placeholder="Feet" value={feet} onChange={(e) => setBody(weight, e.target.value.replace(/\D/g, ""), inches)} />
            <input className={field} disabled={!edit} inputMode="numeric" maxLength={2} aria-label="Height in inches" placeholder="Inches" value={inches} onChange={(e) => setBody(weight, feet, e.target.value.replace(/\D/g, ""))} />
          </div>
          {badBody && <p className="mt-2 text-red-600">Please check weight and height.</p>}
          {!badBody && bmi > 0 && <p className="mt-2 text-sky-700">BMI {bmi.toFixed(1)} ({bmiLabel}, adult range)</p>}
          {values.body && !found && <p className="mt-2 text-slate-500">Previous entry: {values.body}</p>}
        </div>
        <Tags title="Allergies" value={values.allergy} options={allergyOptions} edit={edit} tone="border-amber-100 bg-amber-50/60" onChange={(value) => onChange("allergy", value)} />
        <Tags title="Chronic Conditions" value={values.chronic} options={chronicOptions} edit={edit} tone="border-emerald-100 bg-emerald-50/60" onChange={(value) => onChange("chronic", value)} />
        <div className={box + " border-slate-200 bg-slate-50 md:col-span-2"}>
          <p>Emergency Contact</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <input className={field} disabled={!edit} maxLength={60} aria-label="Contact name" placeholder="Name" value={name} onChange={(e) => setContact(e.target.value, relation, phone)} />
            <select className={field} disabled={!edit} aria-label="Relation" value={relation} onChange={(e) => setContact(name, e.target.value, phone)}>
              <option value="">Relation</option>
              {relations.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <input className={field} disabled={!edit} type="tel" maxLength={18} aria-label="Contact phone" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setContact(name, relation, e.target.value.replace(/[^\d+\s-]/g, ""))} />
          </div>
          {badPhone && <p className="mt-2 text-red-600">Enter a valid Bangladeshi mobile number.</p>}
          {phone && !badPhone && <a href={"tel:" + phone.replace(/[\s-]/g, "")} className="mt-3 inline-block rounded-lg bg-red-600 px-4 py-2 font-bold text-white">Call {name || "contact"}</a>}
        </div>
      </div>
    </section>
  );
}

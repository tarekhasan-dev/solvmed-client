"use client";
import { useState } from "react";
import { FlaskConical, Search } from "lucide-react";
const tests = [
  { name: "CBC", checks: "Anaemia, infection and clotting cells", ranges: ["Haemoglobin: men 13.5-17.5, women 12-15.5 g/dL", "WBC: 4,000-11,000 per microlitre", "Platelet: 150,000-450,000 per microlitre"], prep: "No fasting needed" },
  { name: "Fasting blood sugar", checks: "Sugar level after an empty stomach", ranges: ["Normal: below 5.6 mmol/L", "Prediabetes: 5.6-6.9 mmol/L", "Diabetes range: 7.0 mmol/L or more"], prep: "Fast for at least 8 hours; water is fine" },
  { name: "HbA1c", checks: "Average sugar over about 3 months", ranges: ["Normal: below 5.7%", "Prediabetes: 5.7-6.4%", "Diabetes range: 6.5% or more"], prep: "No fasting needed" },
  { name: "Lipid profile", checks: "Cholesterol and heart risk", ranges: ["Total cholesterol: below 200 mg/dL", "LDL: below 100 mg/dL is best", "HDL: men above 40, women above 50 mg/dL", "Triglyceride: below 150 mg/dL"], prep: "Ask the lab if 9-12 hours fasting is needed" },
  { name: "Serum creatinine", checks: "How well the kidneys filter", ranges: ["Men: 0.7-1.3 mg/dL", "Women: 0.6-1.1 mg/dL"], prep: "Tell the lab about your medicines" },
  { name: "SGPT (ALT)", checks: "Liver irritation or damage", ranges: ["About 7-56 U/L"], prep: "Usually no fasting" },
  { name: "TSH", checks: "Thyroid function", ranges: ["About 0.4-4.0 mIU/L"], prep: "No fasting; mention thyroid medicine" },
  { name: "Urine R/E", checks: "Infection, kidney and sugar signs", ranges: ["pH: 4.5-8", "Protein: negative", "Glucose: negative"], prep: "Give a clean mid-stream sample" },
  { name: "Vitamin D", checks: "Bone and muscle health", ranges: ["Sufficient: 30-100 ng/mL", "Low: below 20 ng/mL"], prep: "No fasting needed" },
  { name: "Serum uric acid", checks: "Gout and kidney stone risk", ranges: ["Men: 3.4-7.0 mg/dL", "Women: 2.4-6.0 mg/dL"], prep: "Ask the lab if fasting is needed" },
];
export default function LabGuide() {
  const [query, setQuery] = useState("");
  const shown = tests.filter((t) => `${t.name} ${t.checks}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <section className="mx-auto w-full max-w-6xl rounded-[32px] border border-slate-100 bg-white p-6 text-[#0A2D4D] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold"><FlaskConical className="text-violet-600" /> Lab Test Guide</h2>
          <p className="mt-1 text-xs text-slate-500">Typical adult ranges. Always compare with the range printed on your own report.</p>
        </div>
        <label className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="search" name="lab-search" autoComplete="off" aria-label="Search lab tests" placeholder="Search: sugar, kidney, liver" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full rounded-full border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-violet-300" />
        </label>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <article key={t.name} className="rounded-2xl border border-slate-200 p-4 transition hover:border-violet-400 hover:shadow-md">
            <h3 className="font-extrabold">{t.name}</h3>
            <p className="mt-1 text-xs text-slate-500">{t.checks}</p>
            <ul className="mt-3 space-y-1 rounded-xl bg-sky-50 p-3 text-xs font-semibold">
              {t.ranges.map((range) => <li key={range}>{range}</li>)}
            </ul>
            <p className="mt-3 text-[11px] text-violet-700"><strong>Before test:</strong> {t.prep}</p>
          </article>
        ))}
      </div>
      {!shown.length && <p className="mt-5 text-center text-sm text-slate-500">No test found.</p>}
      <p className="mt-5 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">A result outside the range is not a diagnosis. Please show your report to a doctor.</p>
    </section>
  );
}
"use client";
import { useState } from "react";
import { Accessibility, Apple, Building2, Dna, HeartPulse, House, Info, Microscope, Pill, ScanLine, Search, Smile, Stethoscope } from "lucide-react";
import ServiceDetail from "./ServiceDetail";
const groups = ["All", "Diagnostics", "Treatment", "Support"];
const services = [
  { group: "Treatment", icon: Stethoscope, color: "bg-[#0A2D4D]", title: "Specialist consultation", note: "Find the right doctor.", who: "New symptoms or follow-up", tags: ["6 departments", "Fee and rating", "Time slots"], tip: "Bring old prescriptions and reports.", words: "doctor appointment heart headache skin child fever" },
  { group: "Diagnostics", icon: Microscope, color: "bg-[#6D0BE8]", title: "Laboratory diagnostics", note: "Blood and urine tests.", who: "Tests advised by your doctor", tags: ["CBC", "Sugar", "Thyroid", "Lipid"], tip: "Some tests need fasting. Ask first.", words: "blood urine diabetes liver kidney dengue" },
  { group: "Diagnostics", icon: Dna, color: "bg-[#0F766E]", title: "Molecular and genetic lab", note: "DNA based testing.", who: "Infections and genetic checks", tags: ["RT-PCR", "Viral load", "Karyotype"], tip: "Ask your doctor which test you need.", words: "hepatitis virus covid hpv dna" },
  { group: "Diagnostics", icon: ScanLine, color: "bg-[#0369A1]", title: "Radiology and imaging", note: "Scans and heart tests.", who: "Pain, injury or heart review", tags: ["X-ray", "USG", "ECG", "Echo"], tip: "Tell staff if you may be pregnant.", words: "bone chest scan ultrasound pregnancy" },
  { group: "Diagnostics", icon: HeartPulse, color: "bg-[#E06F00]", title: "Health check-up packages", note: "Preventive screening.", who: "Yearly health check", tags: ["From ৳500", "Full body", "Family"], tip: "Check the preparation before booking.", words: "package screening diabetes executive senior" },
  { group: "Support", icon: Building2, color: "bg-[#334155]", title: "Corporate services", note: "Health care for teams.", who: "Companies and organizations", tags: ["Annual check", "Pre-job", "Camps"], tip: "Share your team size when you ask.", words: "office employee company job" },
  { group: "Treatment", icon: Apple, color: "bg-[#15803D]", title: "Diet and nutrition", note: "Food plans for health.", who: "Diabetes, heart or weight care", tags: ["Meal plan", "Weight", "Kidney diet"], tip: "Note what you usually eat in a day.", words: "food sugar cholesterol obesity" },
  { group: "Treatment", icon: Smile, color: "bg-[#BE185D]", title: "Dental care", note: "Teeth and gum care.", who: "Toothache or routine check", tags: ["Scaling", "Filling", "Root canal"], tip: "Mention blood thinners or diabetes.", words: "teeth tooth gum pain" },
  { group: "Diagnostics", icon: House, color: "bg-[#B45309]", title: "Sample collection", note: "At home or office.", who: "Elderly or busy patients", tags: ["Blood", "Urine", "By request"], tip: "Keep your prescription ready.", words: "home office test bedridden" },
  { group: "Treatment", icon: Accessibility, color: "bg-[#4338CA]", title: "Physiotherapy", note: "Movement and recovery.", who: "Pain or recovery after illness", tags: ["Back pain", "Stroke", "Sports"], tip: "Wear loose, comfortable clothes.", words: "knee neck exercise injury" },
  { group: "Support", icon: Pill, color: "bg-[#B91C1C]", title: "Pharmacy", note: "Medicine support.", who: "Prescription medicines", tags: ["Medicine", "Insulin", "Advice"], tip: "Do not change a dose on your own.", words: "drug vaccine dose" },
];
export default function ServiceCards() {
  const [group, setGroup] = useState("All");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = services.filter((s) => (group === "All" || s.group === group) && `${s.title} ${s.who} ${s.tags.join(" ")} ${s.words}`.toLowerCase().includes(q));
  return (
    <section id="all-services" className="mx-auto w-full max-w-6xl px-4 py-8 text-[#0A2D4D]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold">Our services</h2>
          <p className="mt-2 text-sm text-slate-500">Search by test or problem. Contact the center to confirm availability.</p>
        </div>
        <label className="flex w-full max-w-xs items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 shadow-sm focus-within:border-[#0B6FAE]">
          <Search size={16} className="text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try sugar, knee or teeth" aria-label="Search services" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {groups.map((g) => (
          <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)} className={`rounded-full border px-4 py-2 text-xs font-bold transition ${group === g ? "border-[#0A2D4D] bg-[#0A2D4D] text-white" : "border-slate-200 bg-white hover:border-[#0B6FAE]"}`}>
            {g} ({g === "All" ? services.length : services.filter((s) => s.group === g).length})
          </button>
        ))}
      </div>
      <div className="mt-5 grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(({ icon: Icon, color, title, note, who, tags, tip }) => (
          <article key={title} className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className={`flex items-center gap-3 p-4 text-white ${color}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15"><Icon size={20} /></span>
              <div>
                <h3 className="font-extrabold leading-tight">{title}</h3>
                <p className="text-xs text-white/80">{note}</p>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Best for</p>
                <p className="text-sm font-bold">{who}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold">{tag}</span>)}
              </div>
              <p className="mt-auto flex items-start gap-2 text-xs text-slate-500"><Info size={14} className="mt-0.5 shrink-0 text-[#0B6FAE]" />{tip}</p>
            </div>
            <ServiceDetail title={title} color={color} />
          </article>
        ))}
        {shown.length === services.length && (
        <div className="flex flex-col justify-center rounded-3xl bg-gradient-to-br from-[#0A2D4D] to-[#0B6FAE] p-6 text-white">
          <h3 className="text-xl font-extrabold">Need help choosing?</h3>
          <p className="mt-2 text-sm text-white/80">Tell Pippa your problem, or find a specialist yourself.</p>
          <a href="/ai-assistant" className="mt-5 rounded-xl bg-white py-3 text-center text-sm font-bold text-[#0A2D4D]">Ask Pippa</a>
          <a href="/doctors" className="mt-3 rounded-xl border border-white/40 py-3 text-center text-sm font-bold">Browse doctors</a>
        </div>
        )}
      </div>
      {!shown.length && <p className="mt-5 rounded-3xl bg-white py-12 text-center text-sm text-slate-500">No service found. Try another word.</p>}
    </section>
  );
}
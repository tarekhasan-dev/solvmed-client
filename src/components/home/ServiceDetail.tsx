"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, ChevronRight, X } from "lucide-react";
const info: Record<string, [string, string]> = {
  "Specialist consultation": ["Meet a specialist for diagnosis, advice and follow-up.", "Chamber visits|Full clinical evaluation|Second opinion and prescription review|Diabetes, blood pressure, kidney and heart care|Child health consultation|Gynecology consultation|Lifestyle advice after check-up"],
  "Laboratory diagnostics": ["Blood, urine and stool tests that help your doctor decide.", "Hematology: CBC, ESR, blood film|Biochemistry: lipid, liver, kidney, electrolytes|Urine and stool routine, occult blood|Serology: HBsAg, HCV, dengue NS1, IgG/IgM|Hormones: thyroid, fertility, cortisol|Tumor markers: PSA, CA-125, CEA, AFP|Allergy and autoimmune: IgE, ANA"],
  "Molecular and genetic lab": ["DNA and RNA based testing for infections and genetic conditions.", "RT-PCR for viruses and bacteria|Hepatitis B DNA viral load|Hepatitis C RNA viral load|HPV high-risk genotyping|HLA typing|Chromosome analysis|Genetic disorder screening"],
  "Radiology and imaging": ["Images and heart tests that show what is happening inside.", "Digital X-ray: chest, spine, joints|Ultrasound: abdomen, pregnancy, soft tissue|Color Doppler|Echocardiogram|ECG|Exercise tolerance test (ETT)|Radiologist report"],
  "Health check-up packages": ["Planned screening for adults, families and employees.", "Pre-employment fitness check|Executive health screening|Diabetes assessment|Heart wellness screening|Women's health package|Senior citizen package"],
  "Corporate services": ["Health programs for companies and organizations.", "Annual employee screening|Pre-employment medical examination|On-site health camps and seminars|Corporate helpdesk|Packages to match company policy|Billing arrangement for companies"],
  "Diet and nutrition": ["Food guidance that fits your health condition.", "Diabetes meal planning|Heart and cholesterol diet|Weight loss or healthy weight gain|Kidney-friendly diet|Child and maternal nutrition|Daily calorie and nutrient assessment"],
  "Dental care": ["Care for teeth, gums and oral health.", "Oral examination|Scaling and polishing|Tooth filling|Tooth extraction and minor surgery|Root canal and crowns|Teeth whitening|Children's preventive dental care"],
  "Sample collection": ["Give your sample at home or at the office.", "Blood and urine sample pick-up|Sterile collection tubes|Temperature-controlled transport|Help for elderly and bedridden patients|Care for children|Report delivery as confirmed by the center"],
  "Physiotherapy": ["Exercise and therapy to reduce pain and regain movement.", "Stroke and neurological rehabilitation|Back, neck and knee pain|TENS, ultrasound, traction and heat therapy|Recovery after surgery|Sports injury rehabilitation|Posture correction and home exercises"],
  "Pharmacy": ["Medicines and medical supplies with pharmacist advice.", "Prescription medicines|Pharmacist counselling|Dose checking|Cold storage for vaccines and insulin|Surgical items and disposables"],
};
export default function ServiceDetail({ title, color }: { title: string; color: string }) {
  const [open, setOpen] = useState(false);
  const [about, list] = info[title] ?? ["", ""];
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const next = title === "Health check-up packages" ? { href: "/health-packages", label: "See packages" } : { href: "/doctors", label: title === "Specialist consultation" ? "Book appointment" : "Ask a doctor" };
  return (
    <>
      <button type="button" onClick={() => { setOpen(true); }} className="flex w-full items-center justify-between border-t border-slate-100 px-4 py-3 text-xs font-bold text-[#0B6FAE]">View details and tests <ChevronRight size={15} /></button>
      {open && createPortal(<div onClick={() => setOpen(false)} className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/70 p-3"><div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white text-[#0A2D4D] shadow-2xl">
        <div className={`flex items-center gap-3 p-5 text-white ${color}`}>
          <div className="flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">Service overview</p>
            <h3 className="text-xl font-extrabold">{title}</h3>
          </div>
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="rounded-full bg-white/20 p-2"><X size={18} /></button>
        </div>
        <div className="p-5">
          {open && <img src={`/images/services/${slug}.jpg`} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} className="mb-4 h-44 w-full rounded-2xl object-cover" />}
          <p className="text-sm leading-6 text-slate-600">{about}</p>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-extrabold uppercase text-[#0B6FAE]">Tests and services</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {list.split("|").map((item) => <li key={item} className="flex items-start gap-2 text-xs"><CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#0B6FAE]" />{item}</li>)}
            </ul>
          </div>
          <p className="mt-3 rounded-xl bg-sky-50 p-3 text-xs text-slate-600">Sample information. Contact the center to confirm availability, price and report time.</p>
          <div className="mt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold">Close</button>
            <Link href={next.href} className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white ${color}`}><CalendarCheck size={16} /> {next.label}</Link>
          </div>
        </div>
      </div></div>, document.body)}
    </>
  );
}
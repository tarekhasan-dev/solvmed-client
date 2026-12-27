
import ServiceCards from "@/components/home/ServiceCards";
import HealthPackages from "@/app/health-packages/HealthPackages";
import Link from "next/link";
import ServiceView from "./ServiceView";
import { Activity, ArrowRight, Baby, Bone, Bot, Brain, CalendarCheck, CheckCircle2, FileText, HeartPulse, Hospital, Package, Phone, Sparkles, Stethoscope, Video } from "lucide-react";
import Navbar from "@/components/home/Navbar";
const doctors = ["imran-hossain", "farzana-haque", "lamia-sultana"];
const features = [
  { icon: Stethoscope, title: "Specialist search", text: "Compare doctors before you choose.", href: "/doctors", action: "Browse doctors", color: "bg-[#0A2D4D]", facts: [["Departments", "6"], ["Compare by", "Fee and rating"], ["Also see", "Experience"]] },
  { icon: Bot, title: "AI health assistant", text: "Tell Pippa what you feel.", href: "/ai-assistant", action: "Ask Pippa", color: "bg-violet-700", facts: [["Example", "Knee pain"], ["Suggests", "Orthopedics"], ["Then", "See doctors"]] },
  { icon: Package, title: "Health Packages", text: "Preventive screening plans.", href: "#health-packages", action: "See packages", color: "bg-amber-600", facts: [["Diabetic", "৳500"], ["Executive, Full Body", "from ৳6,000"], ["Family", "from ৳8,900"]] },
];
const small = [
  { icon: CalendarCheck, title: "Appointment planner", text: "Several doctors at once", href: "/dashboard/patient/appointments" },
  { icon: Hospital, title: "Clinic visits", text: "Days, hours and fees", href: "/clinics" },
  { icon: Video, title: "Online or in person", text: "Video or chamber visit", href: "/doctors" },
  { icon: FileText, title: "Health records", text: "Reports and prescriptions", href: "/dashboard/patient/records" },
];
const departments = [
  { icon: HeartPulse, name: "Cardiology", signs: "Blood pressure, palpitations, chest discomfort" },
  { icon: Brain, name: "Neurology", signs: "Frequent headache, numbness, seizures" },
  { icon: Bone, name: "Orthopedics", signs: "Knee, joint or back pain, injuries" },
  { icon: Sparkles, name: "Dermatology", signs: "Rash, acne, itching, hair fall" },
  { icon: Baby, name: "Pediatrics", signs: "Child fever, growth and vaccines" },
  { icon: Activity, name: "General Medicine", signs: "Fever, weakness, diabetes follow-up" },
];
const steps = [
  ["Find", "Pick a department above or ask Pippa."],
  ["Plan", "Choose an open day and time slot."],
  ["Confirm", "Contact the chamber before you travel."],
  ["Follow up", "Save the prescription for next time."],
];
const bring = ["Previous prescriptions", "Recent test reports", "List of current medicines", "Allergy information"];
const hours = [["Morning", "10:00 AM - 1:00 PM"], ["Evening", "5:00 PM - 9:00 PM"]];
const faqs = [
  ["Which department should I choose?", "Use the guide on this page or describe your symptoms to the AI assistant. It is a guide, not a diagnosis."],
  ["Where can I see the fee?", "Each doctor profile and clinic panel shows the consultation fee."],
  ["How do I know when a doctor sits?", "The Clinics page shows visiting days and hours for every chamber."],
  ["Does saving a plan book the doctor?", "No. Your plan stays on this browser. Contact the chamber to confirm."],
];
const pill = "inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5";
const panel = "rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm";
const title = "text-3xl font-extrabold tracking-tight md:text-4xl";
export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <ServiceView packages={<HealthPackages embedded />}>
      <main className="overflow-hidden text-[#0A2D4D]">
        <section className="px-5 pt-36">
          <div className="mx-auto grid max-w-6xl items-end gap-10 lg:grid-cols-2">
            <div className="self-center pb-12">
              <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">Every step of your care</h1>
              <p className="mt-5 max-w-md text-slate-600">Find a specialist, plan your visit, choose a health package and keep your history in one place.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/doctors" className={`${pill} bg-[#0A2D4D] text-white shadow-lg`}>Find a doctor <ArrowRight size={16} /></Link>
                <a href="#health-packages" className={`${pill} hp-glow relative text-white`}>
                  <span className="hp-shine" aria-hidden="true" />
                  <Package size={18} className="hp-icon" /> Health packages <ArrowRight size={16} />
                  <span className="absolute -right-2 -top-3 rounded-full bg-[#0A2D4D] px-2 py-0.5 text-[10px] font-extrabold text-amber-300">From ৳500</span>
                </a>
              </div>
            </div>
            <div className="flex items-end justify-center gap-3">
              {doctors.map((name, i) => (
                <img key={name} src={`/images/doctors/${name}.jpg`} alt={`SolvMed doctor ${name.replace("-", " ")}`} className={`w-1/3 rounded-t-full border-4 border-b-0 border-white object-cover object-top shadow-xl ${i === 1 ? "h-[400px]" : "h-[300px]"}`} />
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">What you can do here</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title: name, text, href, action, color, facts }) => (
              <Link key={name} href={href} className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <div className={`flex items-center gap-3 p-4 text-white ${color}`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15"><Icon size={20} /></span>
                  <span>
                    <span className="block text-base font-extrabold">{name}</span>
                    <span className="block text-xs text-white/80">{text}</span>
                  </span>
                </div>
                <dl className="flex-1 divide-y divide-slate-100 px-4 py-1">
                  {facts.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3 py-2.5 text-xs">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="text-right font-extrabold">{value}</dd>
                    </div>
                  ))}
                </dl>
                <span className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs font-bold text-[#0B6FAE]">{action} <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
              </Link>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {small.map(({ icon: Icon, title: name, text, href }) => (
              <Link key={name} href={href} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-[#0B6FAE]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0B6FAE]"><Icon size={18} /></span>
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold leading-tight">{name}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{text}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      <ServiceCards />
        <section className="mx-auto max-w-6xl px-5">
          <h2 className={title}>Which doctor do you need?</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map(({ icon: Icon, name, signs }) => (
              <Link key={name} href="/doctors" className={`${panel} flex items-start gap-4 transition hover:border-[#0B6FAE]`}>
                <Icon size={26} className="shrink-0 text-[#0B6FAE]" />
                <span>
                  <span className="block font-extrabold">{name}</span>
                  <span className="mt-1 block text-sm text-slate-600">{signs}</span>
                </span>
              </Link>
            ))}
          </div>
          <div role="region" aria-label="Emergency warning signs" className="mt-6 overflow-hidden rounded-3xl bg-gradient-to-r from-[#7F1D1D] to-[#DC2626] p-6 text-white shadow-xl shadow-red-900/20">
            <div className="flex flex-col gap-5 md:flex-row md:items-center">
              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-white/30 motion-safe:animate-ping" />
                <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white text-red-600"><Phone size={24} /></span>
              </span>
              <div className="flex-1">
                <h3 className="text-xl font-extrabold">Emergency? Do not wait for an appointment</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {["Severe chest pain", "Trouble breathing", "Sudden weakness", "Face drooping or unclear speech", "Heavy bleeding", "Unconsciousness"].map((sign) => (
                    <li key={sign} className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-bold">{sign}</li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-white/80">Go to the nearest hospital. Do not drive yourself.</p>
              </div>
              <a href="tel:999" className="shrink-0 rounded-2xl bg-white px-8 py-4 text-center text-red-700 shadow-lg transition hover:-translate-y-0.5">
                <span className="block text-xs font-bold">Call now</span>
                <span className="block text-3xl font-extrabold">999</span>
              </a>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className={title}>Your visit, step by step</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([name, text], i) => (
              <li key={name} className={panel}>
                <span className="text-4xl font-extrabold text-sky-200">0{i + 1}</span>
                <h3 className="mt-3 text-lg font-extrabold">{name}</h3>
                <p className="mt-1 text-sm text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className={panel}>
              <h3 className="text-lg font-extrabold">What to bring</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {bring.map((item) => <li key={item} className="flex items-center gap-2 text-sm"><CheckCircle2 size={17} className="shrink-0 text-emerald-600" /> {item}</li>)}
              </ul>
            </div>
            <div className={panel}>
              <h3 className="text-lg font-extrabold">Usual chamber hours</h3>
              {hours.map(([label, time]) => <p key={label} className="mt-3 flex justify-between border-b border-slate-100 pb-2 text-sm"><span className="text-slate-500">{label}</span><strong>{time}</strong></p>)}
              <p className="mt-3 text-xs text-slate-500">Gulshan, Dhanmondi, Banani, Uttara, Mirpur and Mohammadpur. Days differ by doctor.</p>
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 lg:grid-cols-[1fr_1.5fr]">
          <h2 className={title}>Questions patients ask</h2>
          <div className="space-y-3">
            {faqs.map(([question, answer]) => (
              <details key={question} className="rounded-2xl border border-slate-200 bg-white p-4">
                <summary className="cursor-pointer font-bold">{question}</summary>
                <p className="mt-2 text-sm text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      </ServiceView>
      
    </>
  );
}
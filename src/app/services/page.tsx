import Link from "next/link";
import { ArrowRight, Bot, CalendarCheck, FileText, Hospital, Phone, Stethoscope, Video } from "lucide-react";
import Navbar from "@/components/home/Navbar";
const doctors = ["imran-hossain", "farzana-haque", "lamia-sultana"];
const small = [
  { icon: CalendarCheck, title: "Appointment booking", text: "Choose a doctor, a date and a time slot.", href: "/doctors", tint: "bg-[#FFF0E6]" },
  { icon: Hospital, title: "Clinic visits", text: "Check visiting days and hours before you go.", href: "/clinics", tint: "bg-[#E6F6F1]" },
  { icon: Video, title: "Online or in person", text: "Consult by video or visit the chamber.", href: "/doctors", tint: "bg-[#EAF1FF]" },
  { icon: FileText, title: "Health records", text: "Keep your visit history in your account.", href: "/login", tint: "bg-[#F2ECFF]" },
];
const steps = [["Find", "Search by department or ask Pippa."], ["Book", "Pick an open day and time."], ["Visit", "See your doctor and keep the history."]];
const faqs = [
  ["Which department should I choose?", "Describe your symptoms to the AI assistant and it will suggest one. It is a guide, not a diagnosis."],
  ["Where can I see the fee?", "Each doctor profile and clinic panel shows the consultation fee."],
  ["How do I know when a doctor sits?", "The Clinics page shows visiting days and hours for every chamber."],
];
const pill = "inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5";
const purple = "bg-gradient-to-r from-[#6d28d9] to-[#2563eb] text-white";
export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main className="overflow-hidden bg-white text-[#0A2D4D]">
        <section className="bg-gradient-to-b from-[#EEEBFF] via-[#E8EFFF] to-white px-5 pt-36">
          <div className="mx-auto grid max-w-6xl items-end gap-10 lg:grid-cols-2">
            <div className="self-center pb-12">
              <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">Every step of your care</h1>
              <p className="mt-5 max-w-md text-slate-600">From finding the right specialist to remembering your last visit, SolvMed keeps it in one place.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/doctors" className={`${pill} ${purple} shadow-lg shadow-violet-500/30`}>Find a doctor <ArrowRight size={16} /></Link>
                <Link href="/clinics" className={`${pill} bg-[#0A2D4D] text-white`}>View clinics</Link>
              </div>
            </div>
            <div className="flex items-end justify-center gap-3">
              {doctors.map((name, i) => (
                <img key={name} src={`/images/doctors/${name}.jpg`} alt={`SolvMed doctor ${name.replace("-", " ")}`} className={`w-1/3 rounded-t-full border-4 border-b-0 border-white object-cover object-top shadow-xl ${i === 1 ? "h-[400px]" : "h-[300px]"}`} />
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">What you can do here</h2>
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <Link href="/doctors" className="rounded-[32px] bg-gradient-to-br from-[#6d28d9] to-[#2563eb] p-8 text-white shadow-xl shadow-violet-500/20 transition hover:-translate-y-1">
              <Stethoscope size={34} />
              <h3 className="mt-6 text-2xl font-extrabold">Specialist search</h3>
              <p className="mt-2 text-sm text-white/85">Compare doctors by department, experience, rating and fee.</p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
                {["Cardiology", "Dermatology", "General Medicine", "Neurology", "Orthopedics", "Pediatrics"].map((name) => <span key={name} className="rounded-full bg-white/20 px-3 py-1.5">{name}</span>)}
              </div>
            </Link>
            <Link href="/ai-assistant" className="rounded-[32px] bg-[#0A2D4D] p-8 text-white shadow-xl transition hover:-translate-y-1">
              <Bot size={34} />
              <h3 className="mt-6 text-2xl font-extrabold">AI health assistant</h3>
              <p className="ml-auto mt-4 w-fit rounded-2xl rounded-br-sm bg-[#2563eb] px-4 py-2 text-sm">My knee hurts when I walk.</p>
              <p className="mt-3 w-fit max-w-xs rounded-2xl rounded-bl-sm bg-white/10 px-4 py-2 text-sm">An orthopedics doctor can check that. Want to see who is available?</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-sky-300">Ask Pippa <ArrowRight size={14} /></span>
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {small.map(({ icon: Icon, title, text, href, tint }) => (
              <Link key={title} href={href} className={`rounded-[28px] p-6 transition hover:-translate-y-1 hover:shadow-xl ${tint}`}>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#6d28d9] shadow-sm"><Icon size={22} /></span>
                <h3 className="mt-8 font-extrabold">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{text}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-5">
          <ol className="grid gap-8 rounded-[32px] bg-gradient-to-r from-[#EDE7FF] via-[#F6EAF6] to-[#E3EEFF] p-8 text-center md:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-xl font-extrabold text-[#6d28d9] shadow-md">{i + 1}</span>
                <h3 className="mt-4 text-xl font-extrabold">{title}</h3>
                <p className="mt-1 text-sm text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Questions patients ask</h2>
            <a href="tel:999" className={`${pill} mt-6 bg-red-50 text-red-700`}><Phone size={16} /> Emergency? Call 999</a>
          </div>
          <div className="divide-y divide-slate-200">
            {faqs.map(([question, answer]) => (
              <details key={question} className="py-4">
                <summary className="cursor-pointer font-bold">{question}</summary>
                <p className="mt-2 text-sm text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
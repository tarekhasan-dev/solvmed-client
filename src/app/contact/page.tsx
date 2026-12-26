"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Phone, Search } from "lucide-react";
import Navbar from "@/components/home/Navbar";
import { getCurrentUser } from "@/lib/auth";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const topics = [
  { title: "Account and login", image: "account", color: "bg-violet-100", hint: "Which email did you register with? What message do you see?" },
  { title: "Appointment and payment", image: "appointment", color: "bg-orange-100", hint: "Add the doctor name, visit date and transaction ID if you paid." },
  { title: "Doctors and clinics", image: "doctors", color: "bg-teal-100", hint: "Which doctor or clinic area is this about?" },
];
const faqs = [
  ["How do I book an appointment?", "Open Find Specialists, choose a doctor, then pick a date and time."],
  ["Where can I see visiting days?", "The Clinics page lists days and hours for every chamber."],
  ["What if I cannot log in?", "Send a ticket with the email you registered with. Never send your password."],
  ["What should I do in an emergency?", "Do not send a ticket. Call 999 or go to the nearest hospital."],
];
const empty = { name: "", email: "", phone: "", category: "", bookingId: "", visitDate: "", priority: "Normal", contactBy: "Email", subject: "", message: "" };
const field = "mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal outline-none focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100";
const label = "block text-xs font-bold";
export default function ContactPage() {
  const [form, setForm] = useState(empty);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState("");
  const topic = topics.find((t) => t.title === form.category);
  const found = faqs.filter((f) => f.join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const required = [form.name, form.email, form.category, form.subject, form.message];
  const done = required.filter((v) => v.trim()).length;
  const change = (key: keyof typeof empty, value: string) => setForm((f) => ({ ...f, [key]: value }));
  useEffect(() => {
    if (!localStorage.getItem("solvmed_token")) return;
    getCurrentUser()
      .then(({ user }) => { if (user) setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email })); })
      .catch(() => {});
  }, []);
  function pick(category: string) {
    change("category", category);
    document.getElementById("ticket")?.scrollIntoView({ behavior: "smooth" });
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/tickets`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setTicket(data.ticket);
      setForm((f) => ({ ...empty, name: f.name, email: f.email }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send. Please try again.");
    }
    setBusy(false);
  }
  const input = (key: keyof typeof empty, title: string, type = "text", required = false, max = 120) => (
    <label className={label}>{title}{required ? " *" : ""}
      <input type={type} required={required} maxLength={max} value={form[key]} onChange={(e) => change(key, e.target.value)} className={field} />
    </label>
  );
  const select = (key: keyof typeof empty, title: string, options: string[]) => (
    <label className={label}>{title}
      <select value={form[key]} onChange={(e) => change(key, e.target.value)} className={field}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-b from-[#EEEBFF] via-[#E8EFFF] to-[#F8FAFF] px-4 pb-16 pt-40 text-[#0A2D4D]">
        <div className="mx-auto max-w-6xl space-y-8">
          <header className="text-center">
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">How can SolvMed help?</h1>
            <p className="mt-3 text-slate-600">Search for an answer first, or send us the details.</p>
            <label className="relative mx-auto mt-5 block max-w-xl">
              <Search size={18} className="absolute left-5 top-4 text-slate-400" />
              <input aria-label="Search questions" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try: login, booking, emergency" className="w-full rounded-full bg-white py-3.5 pl-12 pr-5 shadow-lg outline-none focus:ring-2 focus:ring-[#6d28d9]" />
            </label>
          </header>
          <div className="grid gap-5 md:grid-cols-3">
            {topics.map(({ title, image, color, hint }) => (
              <button key={title} type="button" aria-pressed={form.category === title} onClick={() => pick(title)} className={`rounded-3xl p-5 text-left transition hover:-translate-y-1 hover:shadow-xl ${color} ${form.category === title ? "ring-2 ring-[#6d28d9]" : ""}`}>
                <img src={`/images/contact/${image}.svg`} alt="" className="h-32 w-full object-contain" />
                <b className="mt-3 block text-lg">{title}</b>
                <span className="mt-1 block text-xs text-slate-600">{hint}</span>
              </button>
            ))}
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
            <div id="ticket" className="scroll-mt-32 rounded-3xl bg-white p-6 shadow-xl">
              {ticket ? (
                <div role="status" className="py-10 text-center">
                  <CheckCircle2 size={56} className="mx-auto text-emerald-500" />
                  <h2 className="mt-4 text-2xl font-extrabold">Ticket {ticket} received</h2>
                  <p className="mt-2 text-sm text-slate-600">Keep this number for reference.</p>
                  <button type="button" onClick={() => setTicket("")} className="mt-5 rounded-full bg-[#0A2D4D] px-6 py-3 text-sm font-bold text-white">Send another</button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4">
                  <div>
                    <h2 className="text-xl font-extrabold">Send a support ticket</h2>
                    <p className="text-xs text-slate-500">{done} of {required.length} required fields filled</p>
                    <progress value={done} max={required.length} aria-label="Form progress" className="mt-2 h-1.5 w-full accent-[#6d28d9]" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {input("name", "Name", "text", true, 80)}
                    {input("email", "Email", "email", true)}
                    {input("phone", "Phone", "tel", false, 20)}
                    <label className={label}>Problem type *
                      <select required value={form.category} onChange={(e) => change("category", e.target.value)} className={field}>
                        <option value="">Choose one</option>
                        {topics.map((t) => <option key={t.title}>{t.title}</option>)}
                        <option>Something else</option>
                      </select>
                    </label>
                    {form.category === "Appointment and payment" && <>{input("bookingId", "Booking or transaction ID", "text", false, 40)}{input("visitDate", "Visit date", "date")}</>}
                    {select("priority", "How urgent", ["Normal", "Urgent"])}
                    {select("contactBy", "Contact me by", ["Email", "Phone"])}
                  </div>
                  {input("subject", "Subject", "text", true)}
                  <label className={label}>Message *
                    <textarea required rows={5} maxLength={2000} value={form.message} onChange={(e) => change("message", e.target.value)} placeholder={topic?.hint ?? "What happened, and what did you expect?"} className={field} />
                    <span className="block text-right font-normal text-slate-400">{form.message.length}/2000</span>
                  </label>
                  <p className="text-xs text-slate-500">Do not include passwords or card numbers. This form is not for medical emergencies.</p>
                  {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                  <button type="submit" disabled={busy || (form.contactBy === "Phone" && !form.phone.trim())} className="w-full rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] py-3.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "Sending..." : "Send ticket"}</button>
                  {form.contactBy === "Phone" && !form.phone.trim() && <p className="text-xs text-red-600">Add a phone number so we can call you.</p>}
                </form>
              )}
            </div>
            <aside className="space-y-4">
              <a href="tel:999" className="flex items-center gap-3 rounded-3xl bg-red-600 p-5 font-bold text-white"><Phone /> Emergency: call 999</a>
              <a href="tel:16263" className="flex items-center gap-3 rounded-3xl bg-white p-5 font-bold shadow-sm"><Phone /> Shastho Batayan: 16263</a>
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <h2 className="font-extrabold">Common questions</h2>
                {found.map(([q, a]) => (
                  <details key={q} className="border-b border-slate-100 py-3">
                    <summary className="cursor-pointer text-sm font-bold">{q}</summary>
                    <p className="mt-2 text-sm text-slate-600">{a}</p>
                  </details>
                ))}
                {!found.length && <p className="py-3 text-sm text-slate-500">No answer found. Send us a ticket.</p>}
              </div>
              <iframe title="Map of Gulshan, Dhaka" src="https://www.openstreetmap.org/export/embed.html?bbox=90.39%2C23.78%2C90.43%2C23.81&layer=mapnik&marker=23.7925%2C90.4078" className="h-60 w-full rounded-3xl border-0 shadow-sm" />
              <Link href="/clinics" className="block text-center text-sm font-bold text-[#6d28d9]">See all clinic locations</Link>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
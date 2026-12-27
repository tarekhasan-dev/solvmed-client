"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Phone, Search } from "lucide-react";
import Navbar from "@/components/home/Navbar";
import RateBox from "@/components/RateBox";
import { toast } from "sonner";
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
  return (
    <>
      <Navbar />
      <div className="contact-page min-h-screen bg-gradient-to-b from-[#EEEBFF] via-[#E8EFFF] to-[#F8FAFF] px-4 pb-16 pt-40 text-[#0A2D4D]">
        <div className="mx-auto max-w-6xl space-y-8">
          <header className="text-center">
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">How can SolvMed help?</h1>
            <p className="mt-3 text-slate-600">Search for an answer first, or send us the details.</p>
            <label className="relative mx-auto mt-5 block max-w-xl">
              <Search size={18} className="absolute left-5 top-4 text-slate-400" />
              <input aria-label="Search questions" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try: login, booking, emergency" className="w-full rounded-full bg-white py-3.5 pl-12 pr-5 shadow-lg outline-none focus:ring-2 focus:ring-[#6d28d9]" />
            </label>
          </header>
          <div className="grid gap-3 md:grid-cols-3">
            {topics.map(({ title, image, color }) => {
              const info = {
                account: { needs: ["Email you registered with", "The error message you see"], link: "/login", action: "Go to login" },
                appointment: { needs: ["Doctor name and visit date", "Transaction ID, if you paid"], link: "/dashboard/patient", action: "My appointments" },
                doctors: { needs: ["Doctor or clinic name", "What looks wrong"], link: "/clinics", action: "See clinics" },
              }[image as "account" | "appointment" | "doctors"];
              return (
                <article key={title} className={`flex flex-col rounded-2xl p-4 transition hover:-translate-y-1 hover:shadow-lg ${color} ${form.category === title ? "ring-2 ring-[#6d28d9]" : ""}`}>
                  <div className="flex items-center gap-3">
                    <img src={`/images/contact/${image}.svg`} alt="" className="h-12 w-12 shrink-0 rounded-xl bg-white/70 object-contain p-1" />
                    <h2 className="text-sm font-extrabold leading-tight">{title}</h2>
                  </div>
                  <p className="mt-3 text-[11px] font-bold text-slate-500">Include in your ticket</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-slate-700">
                    {info.needs.map((need) => <li key={need}>{need}</li>)}
                  </ul>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <Link href={info.link} className="text-xs font-bold text-[#6d28d9] underline">{info.action}</Link>
                    <button type="button" aria-pressed={form.category === title} onClick={() => pick(title)} className="rounded-full bg-[#0A2D4D] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#6d28d9]">Send ticket</button>
                  </div>
                </article>
              );
            })}
          </div><div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
            <div id="ticket" className="scroll-mt-32 overflow-hidden rounded-3xl bg-white shadow-xl">
              {ticket ? (
                <div role="status" className="p-10 text-center">
                  <CheckCircle2 size={56} className="mx-auto text-emerald-500" />
                  <h2 className="mt-4 text-2xl font-extrabold">Ticket {ticket} received</h2>
                  <div className="mt-5 flex justify-center gap-3">
                    <button type="button" onClick={() => navigator.clipboard.writeText(String(ticket)).then(() => toast.success("Ticket number copied"))} className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold">Copy number</button>
                    <button type="button" onClick={() => setTicket("")} className="rounded-full bg-[#0A2D4D] px-5 py-2.5 text-sm font-bold text-white">Send another</button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submit}>
                  <div className="bg-gradient-to-r from-[#0A2D4D] to-[#6d28d9] p-5 text-white">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-xl font-extrabold">Send a support ticket</h2>
                      <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{Math.round((done / required.length) * 100)}%</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-emerald-400 transition-all duration-500" style={{ width: `${(done / required.length) * 100}%` }} /></div>
                  </div>
                  <div className="space-y-5 p-5">
                    <fieldset>
                      <legend className="text-sm font-extrabold">1. What is it about?</legend>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {[...topics.map((x) => x.title), "Something else"].map((name) => (
                          <button key={name} type="button" aria-pressed={form.category === name} onClick={() => change("category", name)} className={`rounded-full border px-4 py-2 text-xs font-bold transition ${form.category === name ? "border-[#6d28d9] bg-[#6d28d9] text-white" : "border-slate-200 hover:border-[#6d28d9]"}`}>{name}</button>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-bold">
                        {([["priority", "Urgency", ["Normal", "Urgent"]], ["contactBy", "Reply by", ["Email", "Phone"]]] as const).map(([key, title, options]) => (
                          <span key={key} className="flex items-center gap-2">{title}
                            <span className="flex rounded-full bg-slate-100 p-1">
                              {options.map((o) => <button key={o} type="button" aria-pressed={form[key] === o} onClick={() => change(key, o)} className={`rounded-full px-3 py-1 ${form[key] === o ? (o === "Urgent" ? "bg-red-600 text-white" : "bg-white shadow") : "text-slate-500"}`}>{o}</button>)}
                            </span>
                          </span>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend className="text-sm font-extrabold">2. Your details</legend>
                      <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        {input("name", "Name", "text", true, 80)}
                        {input("email", "Email", "email", true)}
                        {input("phone", "Phone", "tel", form.contactBy === "Phone", 20)}
                        {form.category === "Appointment and payment" && <>{input("bookingId", "Booking or transaction ID", "text", false, 40)}{input("visitDate", "Visit date", "date")}</>}
                      </div>
                    </fieldset>
                    <fieldset className="space-y-3">
                      <legend className="text-sm font-extrabold">3. Tell us more</legend>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {["Cannot log in", "Payment done but not confirmed", "Change my appointment", "Wrong doctor information"].map((s) => (
                          <button key={s} type="button" onClick={() => change("subject", s)} className="rounded-full bg-violet-50 px-3 py-1.5 text-[11px] font-bold text-[#6d28d9] hover:bg-violet-100">+ {s}</button>
                        ))}
                      </div>
                      {input("subject", "Subject", "text", true)}
                      <label className={label}>Message *
                        <textarea required rows={5} maxLength={2000} value={form.message} onChange={(e) => change("message", e.target.value)} placeholder={topic?.hint ?? "What happened, and what did you expect?"} className={field} />
                        <span className="block text-right font-normal text-slate-400">{form.message.length}/2000</span>
                      </label>
                    </fieldset>
                    <p className="text-xs text-slate-500">Do not include passwords or card numbers. This form is not for medical emergencies.</p>
                    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                    <button type="submit" disabled={busy || done < required.length || (form.contactBy === "Phone" && !form.phone.trim())} className="w-full rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] py-3.5 text-sm font-bold text-white shadow-lg disabled:opacity-50">{busy ? "Sending..." : done < required.length ? `${required.length - done} required fields left` : "Send ticket"}</button>
                    <div className="flex flex-wrap justify-center gap-4 text-xs font-bold text-slate-500">
                      <button type="button" onClick={() => { try { localStorage.setItem("solvmed_ticket_draft", JSON.stringify(form)); toast.success("Draft saved on this device"); } catch { toast.error("Could not save the draft"); } }} className="underline">Save draft</button>
                      <button type="button" onClick={() => { try { const saved = localStorage.getItem("solvmed_ticket_draft"); if (saved) setForm({ ...empty, ...JSON.parse(saved) }); else toast.error("No saved draft"); } catch { toast.error("Could not open the draft"); } }} className="underline">Load draft</button>
                      <button type="button" onClick={() => setForm((f) => ({ ...empty, name: f.name, email: f.email }))} className="underline">Clear</button>
                    </div>
                  </div>
                </form>
              )}
            </div><aside className="space-y-4">
              <RateBox name={form.name} email={form.email} />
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
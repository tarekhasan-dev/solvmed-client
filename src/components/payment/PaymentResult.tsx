"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { CalendarDays, CalendarPlus, Check, Clock, Copy, Download, Loader2, MapPin, X } from "lucide-react";
import { toast } from "sonner";
import { call, receipt } from "@/lib/receipt";
type Payment = { transactionId: string; amount: number; status: string; paymentMethod?: string; paidAt?: string; appointment?: { _id: string; appointmentDate: string; timeSlot: string; status: string; doctor?: { user?: { name?: string } } } };
type Visit = { id: string; date: string; timeSlot: string; status: string; doctor: string; place?: string };
const card = "rounded-3xl border border-slate-200 bg-white p-6 shadow-sm";
const button = "flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5";
const day = (v: string) => new Date(`${v.slice(0, 10)}T00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
const today = () => new Date().toLocaleDateString("en-CA");
const daysLeft = (v: string) => Math.round((Date.parse(v.slice(0, 10)) - Date.parse(today())) / 86400000);
const when = (v: string) => (daysLeft(v) === 0 ? "Today" : daysLeft(v) === 1 ? "Tomorrow" : `In ${daysLeft(v)} days`);
function addToCalendar(id: string, date: string, slot: string, doctor: string) {
  const [, h, m, half] = slot.match(/(\d+):(\d+)\s*(AM|PM)/i) ?? [];
  if (!half) return toast.error("Could not read the appointment time.");
  const hour = (Number(h) % 12) + (half.toUpperCase() === "PM" ? 12 : 0);
  const start = new Date(`${date.slice(0, 10)}T${String(hour).padStart(2, "0")}:${m}:00+06:00`).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const file = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SolvMed//EN", "BEGIN:VEVENT", `UID:${id}@solvmed`, `DTSTAMP:${start}`, `DTSTART:${start}`, `SUMMARY:Doctor visit: ${doctor}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
  link.download = "solvmed-visit.ics";
  link.click();
  URL.revokeObjectURL(link.href);
}
export default function PaymentResult({ status }: { status: string }) {
  const [payment, setPayment] = useState<Payment | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const tran = new URLSearchParams(window.location.search).get("tran");
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const load = async (tries: number) => {
      try {
        const [mine, list] = await Promise.all([call("/api/payments/my"), call("/api/appointments").catch(() => ({ appointments: [] }))]);
        if (stop) return;
        const found: Payment | undefined = mine.payments.find((p: Payment) => p.transactionId === tran);
        setPayment(found ?? null);
        setVisits(list.appointments);
        if (found?.status === "Pending" && tries < 5) timer = setTimeout(() => load(tries + 1), 4000);
      } catch {
        if (!stop) toast.error("Could not load payment details.");
      }
      if (!stop) setLoading(false);
    };
    load(0);
    return () => { stop = true; clearTimeout(timer); };
  }, []);
  const paid = payment?.status === "Paid";
  const failed = !paid && (status === "fail" || status === "cancel");
  const title = paid ? "Payment successful" : status === "cancel" ? "Payment cancelled" : status === "fail" ? "Payment failed" : loading ? "Checking your payment" : "Payment not confirmed yet";
  const note = paid ? "Your invoice is ready below." : failed ? "This attempt was not completed. Check your payment history before paying again." : "Please check your payment history before trying again.";
  const a = payment?.appointment;
  const doctor = a?.doctor?.user?.name ?? "Doctor";
  const place = visits.find((v) => v.id === a?._id)?.place;
  const upcoming = visits
    .filter((v) => ["Pending", "Confirmed"].includes(v.status) && v.date >= today() && v.id !== a?._id)
    .sort((x, y) => x.date.localeCompare(y.date))
    .slice(0, 3);
  const download = async () => {
    setBusy(true);
    try { await receipt(payment); } catch { toast.error("Could not create the invoice."); }
    setBusy(false);
  };
  const left = a ? daysLeft(a.appointmentDate) : -1;
  const steps = [["Booked", true], ["Paid", paid], ["Visit", a?.status === "Completed"]] as const;
  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-gradient-to-b from-emerald-50 via-slate-50 to-white px-4 py-10 text-[#0A2D4D]">
        <div className="mx-auto max-w-5xl space-y-6">
          <motion.header initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className={`relative overflow-hidden rounded-[32px] bg-gradient-to-r p-7 text-white shadow-xl ${paid ? "from-emerald-600 to-teal-500" : failed ? "from-rose-600 to-orange-500" : "from-amber-500 to-yellow-500"}`}>
            {paid && Array.from({ length: 14 }, (_, i) => (
              <motion.span key={i} aria-hidden className="absolute top-0 h-3 w-1.5 rounded-full bg-white/60" style={{ left: `${5 + i * 7}%` }} animate={{ y: [-20, 160], rotate: 360, opacity: [1, 0] }} transition={{ duration: 2.2, delay: (i % 5) * 0.15, repeat: 2 }} />
            ))}
            <div className="relative flex flex-wrap items-center gap-5">
              <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", delay: 0.2 }} className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-emerald-600 shadow-lg">
                {paid ? <Check size={42} strokeWidth={3} /> : failed ? <X size={40} className="text-rose-600" /> : <Loader2 size={36} className={loading ? "animate-spin text-amber-600" : "text-amber-600"} />}
              </motion.span>
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-extrabold !text-white sm:text-3xl">{title}</h1>
                <p className="mt-1 text-sm !text-white/85">{note}</p>
              </div>
              {paid && <p className="text-4xl font-extrabold !text-white">৳{payment.amount.toLocaleString("en-US")}</p>}
            </div>
          </motion.header>
          {payment && (
            <ol className="flex items-center rounded-full border border-slate-200 bg-white px-5 py-3 shadow-sm">
              {steps.map(([label, done], i) => (
                <li key={label} className={`flex items-center gap-2 text-sm font-bold ${i ? "flex-1" : ""}`}>
                  {i > 0 && <span className={`mx-2 h-1 flex-1 rounded-full ${done ? "bg-emerald-500" : "bg-slate-200"}`} />}
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full ${done ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-500"}`}>{done ? <Check size={14} /> : i + 1}</span>
                  {label}
                </li>
              ))}
            </ol>
          )}
          <div className="grid items-start gap-6 lg:grid-cols-2">
            {payment && (
              <motion.section initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
                <div className="flex items-center justify-between bg-[#0A2D4D] px-6 py-4 text-white">
                  <h2 className="font-extrabold !text-white">Receipt</h2>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">{payment.status}</span>
                </div>
                <dl className="grid grid-cols-2 gap-4 p-6 text-sm">
                  {[["Doctor", doctor], ["Method", payment.paymentMethod ?? "SSLCommerz"], ["Paid on", payment.paidAt ? new Date(payment.paidAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "Not paid"], ["Amount", `৳${payment.amount.toLocaleString("en-US")}`]].map(([label, value]) => (
                    <div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-0.5 font-bold">{value}</dd></div>
                  ))}
                </dl>
                <div className="border-t-2 border-dashed border-slate-200 p-6">
                  <p className="text-xs text-slate-500">Transaction ID</p>
                  <button type="button" onClick={() => navigator.clipboard.writeText(payment.transactionId).then(() => toast.success("Copied"))} className="mt-1 flex w-full items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3 text-left font-mono text-xs font-bold hover:bg-slate-100">
                    <span className="break-all">{payment.transactionId}</span><Copy size={15} className="shrink-0" />
                  </button>
                  {paid && <button type="button" disabled={busy} onClick={download} className={`${button} mt-4 w-full bg-[#0A2D4D] text-white disabled:opacity-60`}><Download size={16} /> {busy ? "Preparing..." : "Download PDF invoice"}</button>}
                </div>
              </motion.section>
            )}
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="space-y-6">
              {paid && a && (
                <section className={card}>
                  <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white">
                      <span className="text-2xl font-extrabold">{left > 0 ? left : left === 0 ? "Today" : <Check />}</span>
                      {left > 0 && <span className="text-[11px] font-bold">{left === 1 ? "day left" : "days left"}</span>}
                    </div>
                    <div className="min-w-0"><p className="text-xs font-bold uppercase text-sky-600">Your appointment</p><p className="truncate text-lg font-extrabold">{doctor}</p></div>
                  </div>
                  <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-sm">
                    <p className="flex items-center gap-2"><CalendarDays size={16} className="text-sky-600" /> {day(a.appointmentDate)}</p>
                    <p className="flex items-center gap-2"><Clock size={16} className="text-sky-600" /> {a.timeSlot}</p>
                    {place && <p className="flex items-center gap-2"><MapPin size={16} className="text-sky-600" /> {place}</p>}
                  </div>
                  <button type="button" onClick={() => addToCalendar(a._id, a.appointmentDate, a.timeSlot, doctor)} className={`${button} mt-4 w-full bg-sky-50 text-sky-700`}><CalendarPlus size={16} /> Add to calendar</button>
                  <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">Arrive 10 minutes early. Bring this invoice, your previous reports and your current medicines.</p>
                </section>
              )}
              {upcoming.length > 0 && (
                <section className={card}>
                  <h2 className="font-extrabold">Other upcoming visits</h2>
                  <ul className="mt-4 space-y-4 border-l-2 border-sky-100 pl-5">
                    {upcoming.map((v) => (
                      <li key={v.id} className="relative flex justify-between gap-3 text-sm">
                        <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-sky-500" />
                        <span><b className="block">{v.doctor}</b><span className="text-xs text-slate-500">{day(v.date)}, {v.timeSlot}</span></span>
                        <span className="shrink-0 text-right text-xs font-bold">{when(v.date)}<span className={`mt-1 block rounded-full px-2 py-0.5 ${v.status === "Confirmed" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{v.status}</span></span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </motion.div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/patient/appointments" className={`${button} border border-slate-200 bg-white`}>My appointments</Link>
            <Link href={failed ? "/dashboard/patient/checkout" : "/dashboard/patient/payments"} className={`${button} bg-[#0A2D4D] text-white`}>{failed ? "Try again" : "Payment history"}</Link>
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}

"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { call } from "@/lib/receipt";
export default function Checkout() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("Loading...");
  const load = useCallback(async () => {
    try {
      const [a, p] = await Promise.all([call("/api/appointments"), call("/api/payments/my")]);
      setAppointments(a.appointments);
      setPayments(p.payments);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load.");
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function pay(id: string) {
    setBusy(id);
    try {
      const { url } = await call("/api/payments/init", "POST", { appointmentId: id });
      window.location.href = url;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Payment failed.");
      setBusy("");
    }
  }
  async function cancel(id: string) {
    try {
      await call("/api/appointments/" + id, "PATCH", { status: "Cancelled" });
      toast.success("Appointment cancelled");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel.");
    }
  }
  const paid = new Set(payments.filter((p) => p.status === "Paid").map((p) => p.appointment?._id));
  const due = appointments.filter((a) => ["Pending", "Confirmed"].includes(a.status) && !paid.has(a.id));
  const today = new Date().toLocaleDateString("en-CA");
  const bdt = (n: number) => "BDT " + Number(n).toLocaleString("en-US");
  const nice = (v: string) => new Date(v).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const amount = due.filter((a) => a.date >= today).reduce((sum, a) => sum + a.fee, 0);
  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-5 text-[#0A2D4D]">
      <header className="flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-violet-700 to-blue-600 p-5 text-white shadow-xl sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <h1 className="text-2xl font-extrabold !text-white">Make Payment</h1>
          <p className="mt-1 text-sm text-white/80">Amount due</p>
          <p className="text-3xl font-extrabold">{bdt(amount)}</p>
        </div>
        <Link href="/dashboard/patient/payments" className="rounded-xl bg-white px-5 py-3 text-center text-sm font-bold text-violet-700">View payment history</Link>
      </header>
      {message && <p className="text-center text-slate-500">{message}</p>}
      {!message && !due.length && <p className="rounded-3xl bg-white p-6 text-center text-slate-500">You are all paid up.</p>}
      {due.map((a) => (
        <div key={a.id} className="flex flex-col gap-3 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="break-words font-extrabold">{a.doctor}</p>
            <p className="text-sm text-slate-500">{nice(a.date)} at {a.timeSlot}</p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className={"rounded-full px-3 py-1 text-xs font-bold " + (a.status === "Confirmed" ? "bg-sky-50 text-sky-700" : "bg-amber-50 text-amber-700")}>{a.status}</span>
            <p className="text-lg font-extrabold">{bdt(a.fee)}</p>
          </div>
          <div className="flex items-center justify-end gap-3">
            {a.status === "Pending" && <button type="button" onClick={() => cancel(a.id)} className="text-sm font-bold text-red-600">Cancel</button>}
            {a.date < today ? (
              <span className="text-sm font-bold text-slate-400">Date passed</span>
            ) : (
              <button type="button" onClick={() => pay(a.id)} disabled={!!busy} className="flex-1 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50 sm:flex-none">
                {busy === a.id ? "Opening..." : "Pay now"}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

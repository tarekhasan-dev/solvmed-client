"use client";
import { useState } from "react";
import Link from "next/link";
import { CreditCard, Plus, X } from "lucide-react";
import AppointmentsPanel from "@/components/AppointmentsPanel";
import BookingForm from "@/components/dashboard/BookingForm";
export default function Appointments() {
  const [open, setOpen] = useState(false);
  const today = new Date().toLocaleDateString("en-CA");
  return (
    <div className="space-y-4 text-[#0A2D4D]">
      <div className="flex flex-wrap justify-end gap-2">
        <Link href="/dashboard/patient/checkout" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold"><CreditCard size={16} /> Make payment</Link>
        <button type="button" onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-xl bg-[#0A2D4D] px-4 py-2.5 text-sm font-bold text-white">
          {open ? <X size={16} /> : <Plus size={16} />}
          {open ? "Close" : "Book appointment"}
        </button>
      </div>
      {open && <BookingForm initial={null} visits={[]} today={today} onSave={() => setOpen(false)} />}
      <AppointmentsPanel />
    </div>
  );
}
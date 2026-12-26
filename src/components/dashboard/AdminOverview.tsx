import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  Stethoscope,
  Users,
} from "lucide-react";
import TrendChart from "./TrendChart";
const kpis = [
  {
    title: "Total Users",
    icon: Users,
    value: "14,258",
    chip: "+12.4% this month",
    chipClass: "bg-emerald-50 text-emerald-600",
    sub: "13,842 Patients • 416 Doctors",
    spark: "M2 17 C9 15, 12 9, 20 11 S33 15, 40 9 S50 4, 56 3",
  },
  {
    title: "Registered Doctors",
    icon: Stethoscope,
    value: "382",
    chip: "28 Pending Review",
    chipClass: "bg-amber-100 text-amber-700",
    sub: "354 Active • 14 Specialties",
    spark: "M2 15 C9 17, 14 8, 22 10 S34 16, 42 8 S50 3, 56 4",
  },
  {
    title: "Total Appointments",
    icon: CalendarDays,
    value: "1,840",
    chip: "+8.5% vs last week",
    chipClass: "bg-emerald-50 text-emerald-600",
    sub: "1,620 Completed • 128 Pending • 92 Cancelled",
    spark: "M2 14 C10 17, 14 6, 24 9 S36 15, 44 7 S52 3, 56 4",
  },
  {
    title: "Total Revenue",
    icon: CreditCard,
    value: "৳4,82,500",
    chip: "+18.2% growth",
    chipClass: "bg-emerald-50 text-emerald-600",
    sub: "৳3,45,000 Payouts • ৳1,37,500 Comm.",
    spark: "",
  },
];
const pendingDoctors = [
  { id: "doc-1", name: "Dr. Tanvir Rahman", dept: "Cardiology", tone: "bg-sky-100 text-sky-700" },
  { id: "doc-2", name: "Dr. Farhana Sultana", dept: "Pediatrics", tone: "bg-rose-100 text-rose-700" },
  { id: "doc-3", name: "Dr. Asif Kamal", dept: "Orthopedics", tone: "bg-emerald-100 text-emerald-700" },
];
const activity = [
  { text: "Dr. Mahmud Hasan submitted verification documents", time: "12 mins ago", badge: "Pending Review" },
  { text: "Patient Khadiza booked Cardiology appointment with Dr. Sarah", time: "24 mins ago" },
  { text: "New clinic registration: CarePlus Diagnostic Center", time: "1 hr ago" },
  { text: "Payout processed for Dr. Nusrat Jahan (৳14,500)", time: "2 hrs ago" },
  { text: "System backup completed successfully", time: "4 hrs ago" },
];
function docInitials(name: string) {
  return name
    .replace("Dr.", "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
}
const card =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(10,45,77,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_35px_rgba(10,45,77,0.10)]";
export default function AdminOverview() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#1F6FB0]">
          SolvMed Overview
        </p>
        <h1 className="mt-2 text-[28px] font-extrabold leading-none tracking-tight text-[#0A2D4D] sm:text-[40px]">
          Admin Dashboard
        </h1>
        <p className="mt-2.5 text-[14.5px] text-slate-500">
          Monitor, verify, and manage the SolvMed healthcare platform.
        </p>
      </div>
      <section className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 min-[1440px]:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.title} className={`${card} p-4`}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[13px] font-semibold text-slate-700">
                  <Icon size={16} strokeWidth={1.8} className="text-slate-500" />
                  {k.title}
                </span>
                {k.spark && (
                  <svg viewBox="0 0 58 20" className="h-5 w-14" aria-hidden="true">
                    <path
                      d={k.spark}
                      fill="none"
                      stroke="#2F7DC0"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-[26px] font-bold leading-none text-[#0A2D4D]">
                  {k.value}
                </span>
                <span
                  className={`rounded-full px-2 py-1 text-[10.5px] font-semibold leading-none ${k.chipClass}`}
                >
                  {k.chip}
                </span>
              </div>
              <p className="mt-2.5 text-[11px] text-slate-500">{k.sub}</p>
            </div>
          );
        })}
      </section>
      <section className="grid grid-cols-1 gap-5 min-[1440px]:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className={`${card} min-w-0 p-4 sm:p-5`}>
          <TrendChart />
          <div className="mt-5 border-t border-slate-100 pt-5">
            <h3 className="text-[17px] font-semibold text-[#0A2D4D]">
              Recent Activity & Platform Events
            </h3>
            <ul className="mt-3">
              {activity.map((a) => (
                <li
                  key={a.text}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5 text-[13.5px]"
                >
                  <span className="text-slate-800">{a.text}</span>
                  <span className="flex shrink-0 items-center gap-2.5 text-[12px] text-slate-500">
                    {a.time}
                    {a.badge && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold leading-none text-amber-700">
                        {a.badge}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="grid content-start gap-5 md:grid-cols-2 min-[1440px]:grid-cols-1">
          <div className={`${card} min-w-0 p-4 sm:p-5`}>
            <h3 className="text-[17px] font-semibold text-[#0A2D4D]">
              Pending Doctor Verifications (28)
            </h3>
            <div className="mt-4 space-y-3.5">
              {pendingDoctors.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${d.tone}`}
                    >
                      {docInitials(d.name)}
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p className="break-words text-[13.5px] font-semibold text-[#0A2D4D]">
                        {d.name}
                      </p>
                      <p className="mt-0.5 text-[12px] text-slate-500">{d.dept}</p>
                    </div>
                  </div>
                  <Link
                    href={`/dashboard/admin/doctors?review=${d.id}`}
                    className="shrink-0 rounded-md bg-amber-100 px-3 py-1.5 text-[11.5px] font-semibold text-amber-800 transition hover:bg-amber-200"
                  >
                    Review / Approve
                  </Link>
                </div>
              ))}
            </div>
            <Link
              href="/dashboard/admin/doctors?status=pending"
              className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1F6FB0] hover:underline"
            >
              View all 28 pending verifications
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className={`${card} min-w-0 p-4 sm:p-5`}>
            <h3 className="text-[17px] font-semibold text-[#0A2D4D]">
              Platform Status & Account Info
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-[13px]">
              <div>
                <p className="text-[11.5px] text-slate-500">Server Health</p>
                <p className="mt-1 font-semibold text-emerald-600">99.98% • Live</p>
              </div>
              <div>
                <p className="text-[11.5px] text-slate-500">Live Telehealth Calls</p>
                <p className="mt-1 font-semibold text-[#0A2D4D]">14 Active</p>
              </div>
              <div className="col-span-2 border-t border-slate-100" />
              <div>
                <p className="text-[11.5px] text-slate-500">Account role</p>
                <p className="mt-1 font-semibold text-[#0A2D4D]">Administrator</p>
              </div>
              <div>
                <p className="text-[11.5px] text-slate-500">Dashboard access</p>
                <p className="mt-1 font-semibold text-[#0A2D4D]">Verified Super Admin</p>
              </div>
              <div>
                <p className="text-[11.5px] text-slate-500">Platform</p>
                <p className="mt-1 font-semibold text-[#0A2D4D]">SolvMed Healthcare</p>
              </div>
              <div>
                <p className="text-[11.5px] text-slate-500">Last Login</p>
                <p className="mt-1 font-semibold text-[#0A2D4D]">Today, 10:42 AM</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
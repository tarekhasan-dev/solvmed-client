"use client";

import {
  Activity,
  CalendarDays,
  Clock,
  Users,
  Wallet,
  FileHeart,
  ArrowUpRight,
  ShieldCheck
} from "lucide-react";
import {
  getRoleMenu,
  getRoleLabel
} from "@/components/user-menu/menuConfig";
import PatientOverview from "@/components/dashboard/PatientOverview";
import AppointmentsPanel from "@/components/AppointmentsPanel";
const roleContent = {
  doctor: {
    heading: "Doctor Dashboard",
    description: "Manage your practice and patient care from one place.",
    cards: [
      { title: "Today's Appointments", value: "--", icon: CalendarDays },
      { title: "Total Patients", value: "--", icon: Users },
      { title: "Pending Requests", value: "--", icon: Clock },
      { title: "Total Earnings", value: "--", icon: Wallet }
    ]
  },
  patient: {
    heading: "My Health Dashboard",
    description: "Keep track of your healthcare journey with SolvMed.",
    cards: [
      { title: "Upcoming Appointments", value: "--", icon: CalendarDays },
      { title: "Health Records", value: "--", icon: FileHeart },
      { title: "Family Members", value: "--", icon: Users },
      { title: "Payment History", value: "--", icon: Wallet }
    ]
  },
  admin: {
    heading: "Admin Dashboard",
    description: "Monitor and manage the SolvMed healthcare platform.",
    cards: [
      { title: "Total Users", value: "--", icon: Users },
      { title: "Registered Doctors", value: "--", icon: Activity },
      { title: "Appointments", value: "--", icon: CalendarDays },
      { title: "Transactions", value: "--", icon: Wallet }
    ]
  }
};
type DashboardPageClientProps = {
  role: string;
  slug: string[];
};
export default function DashboardPage({ role: rawRole, slug }: DashboardPageClientProps) {
  const role = rawRole as keyof typeof roleContent;
  const content = roleContent[role];
  const sections = getRoleMenu(role);
  const currentPath = `/dashboard/${role}${
    slug.length ? `/${slug.join("/")}` : ""
  }`;
  const currentItem = sections
    .flatMap(section => section.items)
    .find(item => item.href === currentPath);
  if (!content) {
    return (
      <div className="rounded-2xl bg-white p-8">
        Dashboard page not found.
      </div>
    );
  }
  if (role !== "admin" && /^(my-)?appointments$/.test(slug[0] ?? "")) {
    return <AppointmentsPanel />;
  }
  if (role === "patient" && slug.length === 0) {
    return <PatientOverview />;
  }
  if (slug.length > 0) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B84C6]">
            {getRoleLabel(role)}
          </p>
          <h1 className="mt-2 text-2xl font-extrabold">
            {currentItem?.label ?? "Dashboard Feature"}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            This section is ready for its feature implementation.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B84C6]/10 text-[#0B84C6]">
            <ShieldCheck size={28} />
          </div>
          <h2 className="mt-5 text-lg font-bold">
            {currentItem?.label ?? "Coming Soon"}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            The navigation and protected route are active. The actual
            functionality will be connected in the upcoming development phase.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#0B84C6]">
          SOLVMED OVERVIEW
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {content.heading}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {content.description}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {content.cards.map(card => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B84C6]/10 text-[#0B84C6]">
                  <Icon size={21} />
                </span>
                <ArrowUpRight size={17} className="text-slate-300" />
              </div>
              <p className="mt-5 text-sm font-medium text-slate-500">
                {card.title}
              </p>
              <p className="mt-1 text-2xl font-extrabold">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-extrabold">Quick Overview</h2>
          <p className="mt-1 text-xs text-slate-400">
            Your dashboard activity will appear here.
          </p>
          <div className="mt-6 flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 text-center">
            <Activity size={28} className="text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-500">
              No activity to display yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Activity data will appear when the relevant features are connected.
            </p>
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-extrabold">
            Account Information
          </h2>
          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs text-slate-400">Account role</p>
              <p className="mt-1 text-sm font-bold">
                {getRoleLabel(role)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Dashboard access</p>
              <p className="mt-1 text-sm font-bold text-emerald-600">
                Verified
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Platform</p>
              <p className="mt-1 text-sm font-bold">
                SolvMed Healthcare
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
export const instant = false;



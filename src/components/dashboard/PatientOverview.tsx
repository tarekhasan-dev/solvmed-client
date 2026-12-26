"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, CalendarDays, FileHeart, Hospital, Phone, Stethoscope, Users, Wallet } from "lucide-react";
import { getRoleMenu } from "@/components/user-menu/menuConfig";
import { getCurrentUser } from "@/lib/auth";
const cards = [
  { icon: "calendar-days", Icon: CalendarDays, text: "See your visits and their status.", color: "from-[#6d28d9] to-[#2563eb]" },
  { icon: "file-heart", Icon: FileHeart, text: "Prescriptions and reports.", color: "from-[#0f766e] to-[#0891b2]" },
  { icon: "users", Icon: Users, text: "Care for the people at home.", color: "from-[#c2410c] to-[#d97706]" },
  { icon: "wallet", Icon: Wallet, text: "Your payments and receipts.", color: "from-[#be185d] to-[#9333ea]" },
];
const actions = [
  { href: "/doctors", Icon: Stethoscope, title: "Find a doctor", text: "Search by department and fee", color: "bg-violet-100 text-violet-700" },
  { href: "/clinics", Icon: Hospital, title: "Find a clinic", text: "Check visiting days and hours", color: "bg-teal-100 text-teal-700" },
  { href: "/ai-assistant", Icon: Bot, title: "Ask Pippa", text: "Not sure which doctor to see", color: "bg-sky-100 text-sky-700" },
];
const checklist = ["Old prescriptions and reports", "List of current medicines", "Allergies", "When your symptoms started", "Questions for your doctor"];
export default function PatientOverview() {
  const [name, setName] = useState("");
  const [hasPhoto, setHasPhoto] = useState(true);
  const [greeting, setGreeting] = useState("Welcome");
  const [ticked, setTicked] = useState<string[]>([]);
  const items = getRoleMenu("patient").flatMap((section) => section.items);
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");
    getCurrentUser()
      .then(({ user }) => { if (user) { setName(user.name.split(" ")[0]); setHasPhoto(Boolean(user.profileImage)); } })
      .catch(() => {});
  }, []);
  return (
    <div className="space-y-6 text-[#0A2D4D]">
      <section className="rounded-3xl bg-gradient-to-br from-[#0A2D4D] via-[#3730a3] to-[#6d28d9] p-6 text-white shadow-xl sm:p-8">
        <h1 className="text-2xl font-extrabold sm:text-4xl">{greeting}{name ? `, ${name}` : ""}</h1>
        <p className="mt-2 text-sm text-white/80">What would you like to do today?</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/doctors" className="rounded-full bg-white px-5 py-3 text-sm font-bold text-[#3730a3]">Book an appointment</Link>
          {!hasPhoto && <Link href="/dashboard/patient/profile" className="rounded-full border border-white/40 px-5 py-3 text-sm font-bold">Add your profile photo</Link>}
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ icon, Icon, text, color }) => {
          const item = items.find((i) => i.icon === icon);
          if (!item) return null;
          return (
            <Link key={icon} href={item.href} className={`rounded-3xl bg-gradient-to-br p-5 text-white shadow-lg transition hover:-translate-y-1 ${color}`}>
              <Icon size={28} />
              <b className="mt-6 block text-lg">{item.label}</b>
              <span className="mt-1 block text-xs text-white/85">{text}</span>
              <ArrowRight size={18} className="mt-4" />
            </Link>
          );
        })}
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {actions.map(({ href, Icon, title, text, color }) => (
          <Link key={title} href={href} className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 transition hover:shadow-lg">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${color}`}><Icon size={22} /></span>
            <span><b className="block">{title}</b><span className="text-xs text-slate-500">{text}</span></span>
          </Link>
        ))}
      </section>
      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="font-extrabold">Get ready for your visit</h2>
          <p className="text-xs text-slate-500">{ticked.length} of {checklist.length} ready</p>
          <progress value={ticked.length} max={checklist.length} aria-label="Visit preparation" className="mt-2 h-2 w-full accent-[#6d28d9]" />
          {checklist.map((item) => (
            <label key={item} className="mt-2 flex cursor-pointer items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm">
              <input type="checkbox" checked={ticked.includes(item)} onChange={() => setTicked((list) => list.includes(item) ? list.filter((x) => x !== item) : [...list, item])} className="h-4 w-4 accent-[#6d28d9]" />
              {item}
            </label>
          ))}
        </div>
        <div className="space-y-4">
          <div className="rounded-3xl bg-red-50 p-6">
            <h2 className="font-extrabold text-red-700">Emergency</h2>
            <p className="mt-2 text-sm">Chest pain, trouble breathing, fainting or heavy bleeding need help now.</p>
            <a href="tel:999" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-red-600 py-3 text-sm font-bold text-white"><Phone size={16} /> Call 999</a>
          </div>
          <Link href="/contact" className="block rounded-3xl bg-violet-50 p-6 text-sm font-bold text-[#6d28d9]">Need help with your account? Contact support</Link>
        </div>
      </section>
    </div>
  );
}
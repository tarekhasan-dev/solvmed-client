"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, CalendarCheck, CircleHelp, FileText, Info, MessageSquare, Monitor, Moon, ReceiptText, ShieldCheck, Sun, UserSearch, type LucideIcon } from "lucide-react";
type Item = [string, string, string, LucideIcon];
const booking: Item[] = [
  ["Find Specialists", "Search doctors and book a visit", "/doctors", UserSearch],
  ["AI Health Assistant", "Get initial health guidance", "/#ai-assistant", Bot],
];
const help: Item[] = [
  ["About SolvMed", "Learn more about us", "/#about", Info],
  ["Frequently Asked Questions", "Answers to common questions", "/#faqs", CircleHelp],
  ["Appointment Help", "How booking works", "/#how-it-works", CalendarCheck],
  ["Contact Support", "Talk to our team", "/contact", MessageSquare],
];
const legal: Item[] = [
  ["Privacy Policy", "How your data is handled", "/privacy", ShieldCheck],
  ["Terms of Service", "Rules for using SolvMed", "/terms", FileText],
  ["Refund & Cancellation", "Payments and cancelled visits", "/refund", ReceiptText],
];
const themes = [["light", "Light", Sun], ["dark", "Dark", Moon], ["system", "System", Monitor]] as const;
function applyTheme(theme: string) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("theme-dark", dark);
}
export function ThemeSync() {
  useEffect(() => {
    applyTheme(localStorage.getItem("solvmed_theme") ?? "light");
  }, []);
  return null;
}
function Group({ title, items, onClose }: { title: string; items: Item[]; onClose: () => void }) {
  return (
    <section className="border-t border-slate-100 py-3">
      <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">{title}</p>
      {items.map(([label, note, href, Icon]) => (
        <Link key={label} href={href} onClick={onClose} className="flex items-center gap-3 rounded-2xl px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"><Icon size={16} /></span>
          <span className="min-w-0">
            <span className="block">{label}</span>
            <span className="block">{note}</span>
          </span>
        </Link>
      ))}
    </section>
  );
}
export default function MenuExtras({ role, onClose }: { role: string; onClose: () => void }) {
  const [theme, setTheme] = useState("light");
  useEffect(() => {
    setTheme(localStorage.getItem("solvmed_theme") ?? "light");
  }, []);
  const choose = (value: string) => {
    setTheme(value);
    localStorage.setItem("solvmed_theme", value);
    applyTheme(value);
  };
  return (
    <>
      {role === "patient" && <Group title="Health & Booking" items={booking} onClose={onClose} />}
      <section className="border-t border-slate-100 py-3">
        <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Preferences</p>
        <div className="mx-1 grid grid-cols-3 gap-1 rounded-full bg-[#F4F0E8] p-1">
          {themes.map(([value, label, Icon]) => (
            <button key={value} type="button" aria-pressed={theme === value} onClick={() => choose(value)} className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold ${theme === value ? "bg-white text-[#1F1B18] shadow" : "text-stone-500"}`}>
              <Icon size={14} />{label}
            </button>
          ))}
        </div>
      </section>
      <Group title="Help & Support" items={help} onClose={onClose} />
      <Group title="Legal Information" items={legal} onClose={onClose} />
    </>
  );
}
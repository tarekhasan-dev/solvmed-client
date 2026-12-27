"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  House,
  Bot,
  Mail,
  Search,
  UserRound,
} from "lucide-react";
const links = [
  { label: "Home", href: "/", icon: House },
  { label: "Find Doctors", href: "/doctors", icon: UserRound },
  { label: "Health Packages", href: "/health-packages", icon: UserRound },
  { label: "AI Assistant", href: "/ai-assistant", icon: Bot },
  { label: "Contact", href: "/contact", icon: Mail },
];
export default function AuthNavbar() {
  const pathname = usePathname();
  const isRegister = pathname.startsWith("/register");
  const [lang, setLang] = useState<"bn" | "en">("en");
  const accent = isRegister ? "bg-[#0B6FAE]" : "bg-[#0F2A4A]";
  return (
    <header className="mx-auto w-full max-w-[1120px] px-4 pt-6">
      <div className="flex items-center justify-between rounded-full bg-white px-5 py-3 shadow-[0_10px_40px_rgba(15,42,74,0.08)] sm:px-7">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/images/solvmed-mark-purple.png"
            alt="SolvMed"
            width={40}
            height={40}
            priority
          />
          <span className="leading-none">
            <span className="block text-[22px] font-bold tracking-tight text-[#0F2A4A]">
              SolvMed
            </span>
            <span className="mt-0.5 block text-[7px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              Your health, our priority
            </span>
          </span>
        </Link>
        <nav className="hidden items-center gap-9 md:flex">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex flex-col items-center gap-1 text-[12px] font-medium text-[#0F2A4A] transition hover:text-[#0B84C6]"
              >
                <Icon size={17} strokeWidth={1.8} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            aria-label="Search"
            className="hidden text-[#0F2A4A] sm:block"
          >
            <Search size={18} />
          </button>
          <button
            type="button"
            aria-label="Appointments"
            className="hidden text-[#0F2A4A] sm:block"
          >
            <CalendarDays size={18} />
          </button>
          <div className="flex rounded-full bg-slate-100 p-1 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setLang("bn")}
              className={`rounded-full px-3 py-1 ${
                lang === "bn" ? "bg-[#0B84C6] text-white" : "text-slate-600"
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-full px-3 py-1 ${
                lang === "en" ? "bg-[#0B84C6] text-white" : "text-slate-600"
              }`}
            >
              EN
            </button>
          </div>
          <Link
            href="/login"
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 ${accent}`}
          >
            Sign In
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </header>
  );
}
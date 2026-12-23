"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export default function AuthTabs() {
  const pathname = usePathname();
  const isRegister = pathname.startsWith("/register");
  const active = isRegister ? "bg-[#0B6FAE]" : "bg-[#0F2A4A]";
  const base = "rounded-full px-5 py-2 text-[13px] font-semibold transition";
  return (
    <div className="mb-5 inline-flex rounded-full bg-slate-100 p-1">
      <Link
        href="/login"
        className={`${base} ${!isRegister ? `${active} text-white` : "text-slate-600"}`}
      >
        Sign In
      </Link>
      <Link
        href="/register"
        className={`${base} ${isRegister ? `${active} text-white` : "text-slate-600"}`}
      >
        Sign Up
      </Link>
    </div>
  );
}
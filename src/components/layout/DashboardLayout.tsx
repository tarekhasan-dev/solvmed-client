"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity, BadgeDollarSign, Bell, CalendarDays, ChartNoAxesCombined,
  Clock, FileHeart, Hospital, LayoutDashboard, LifeBuoy, LogOut,
  Menu, MessageSquare, PanelsTopLeft, ShieldCheck, Star,
  Stethoscope, UserRound, Users, Wallet, Settings, X, Home
} from "lucide-react";
import {
  getCurrentUser,
  getDashboardPath,
  logoutUser,
  type AuthUser,
  type UserRole
} from "@/lib/auth";
import { getRoleLabel, getRoleMenu } from "@/components/user-menu/menuConfig";
const iconMap = {
  "layout-dashboard": LayoutDashboard,
  "calendar-days": CalendarDays,
  "file-heart": FileHeart,
  users: Users,
  wallet: Wallet,
  "user-round": UserRound,
  bell: Bell,
  settings: Settings,
  clock: Clock,
  hospital: Hospital,
  "badge-dollar-sign": BadgeDollarSign,
  star: Star,
  "chart-no-axes-combined": ChartNoAxesCombined,
  stethoscope: Stethoscope,
  "panels-top-left": PanelsTopLeft,
  "message-square": MessageSquare,
  "life-buoy": LifeBuoy,
  "shield-check": ShieldCheck,
  activity: Activity
};
function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? "").join("");
}
export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const requestedRole = pathname.split("/")[2] as UserRole;
  useEffect(() => {
    let active = true;
    async function verifyUser() {
      try {
        const token = localStorage.getItem("solvmed_token");
        if (!token) {
          router.replace("/login");
          return;
        }
        const result = await getCurrentUser();
        if (!result.user) {
          throw new Error("Unable to verify your account.");
        }
        if (!["patient", "doctor", "admin"].includes(requestedRole)) {
          router.replace(getDashboardPath(result.user.role));
          return;
        }
        if (result.user.role !== requestedRole) {
          router.replace(getDashboardPath(result.user.role));
          return;
        }
        if (active) setUser(result.user);
      } catch {
        logoutUser();
        router.replace("/login");
      } finally {
        if (active) setLoading(false);
      }
    }
    verifyUser();
    return () => {
      active = false;
    };
  }, [requestedRole, router]);
  function handleLogout() {
    logoutUser();
    setUser(null);
    router.replace("/login");
  }
  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#0B84C6]/20 border-t-[#0B84C6]" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Verifying your account...
          </p>
        </div>
      </main>
    );
  }
  const sections = getRoleMenu(user.role);
  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#0A2D4D]">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      } lg:translate-x-0`}>
        <div className="flex h-[82px] items-center justify-between border-b border-slate-100 px-6">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/solvmed-mark.png"
              alt="SolvMed"
              width={38}
              height={38}
            />
            <span className="text-xl font-extrabold tracking-tight">
              SolvMed
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>
        <div className="border-b border-slate-100 px-5 py-5">
          <div className="flex items-center gap-3 rounded-xl bg-[#F4F7FB] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0A2D4D] text-sm font-bold text-white">
              {initials(user.name) || "U"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.name}</p>
              <p className="truncate text-xs text-slate-500">
                {getRoleLabel(user.role)}
              </p>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          {sections.map(section => (
            <section key={section.title}>
              <p className="mb-2 px-3 text-[10px] font-extrabold tracking-[0.13em] text-slate-400">
                {section.title}
              </p>
              <div className="space-y-1">
                {section.items.map(item => {
                  const Icon = iconMap[item.icon as keyof typeof iconMap] ?? UserRound;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${
                        active
                          ? "bg-[#0A2D4D] text-white shadow-md shadow-[#0A2D4D]/15"
                          : "text-slate-600 hover:bg-[#0A2D4D]/5 hover:text-[#0A2D4D]"
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.9} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <Link
            href="/"
            className="mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Home size={18} />
            Back to Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl bg-red-50 px-3 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>
      <div className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl p-2 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>
            <div>
              <p className="text-sm font-extrabold">Dashboard</p>
              <p className="text-[11px] text-slate-400">
                Welcome back to SolvMed
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold">{user.name}</p>
              <p className="text-[10px] text-slate-400">
                {getRoleLabel(user.role)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0A2D4D] text-sm font-bold text-white">
              {initials(user.name) || "U"}
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] p-4 sm:p-7">
          {children}
        </main>
      </div>
    </div>
  );
}

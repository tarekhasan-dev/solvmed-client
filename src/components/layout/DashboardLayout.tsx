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
import HeaderActions from "./HeaderActions";
import { getRoleLabel, getRoleMenu } from "@/components/user-menu/menuConfig";
import { subscribeProfilePhoto } from "@/lib/profilePhoto";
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
const overviewLabel: Record<UserRole, string> = {
  admin: "Admin Overview",
  doctor: "Doctor Overview",
  patient: "Patient Overview"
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
  const [profilePhoto, setProfilePhoto] = useState("");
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
  useEffect(() => {
    if (!user?.email) {
      setProfilePhoto("");
      return;
    }
    return subscribeProfilePhoto(user.email, setProfilePhoto);
  }, [user?.email, user?.profileImage]);  function handleLogout() {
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
        <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/solvmed-mark-purple.png"
              alt="SolvMed"
              width={30}
              height={30}
            />
            <span className="leading-none">
              <span className="block text-[18px] font-bold tracking-tight">
                SolvMed
              </span>
              <span className="mt-1 block text-[7px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Your health, our priority
              </span>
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
        <div className="flex-1 overflow-y-auto px-4 pb-3 pt-4">
          <div className="flex items-center gap-3 rounded-2xl bg-[#EEF4F9] p-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0A2D4D] text-base font-bold text-white">
              {profilePhoto || user.profileImage ? (
                <img src={profilePhoto || user.profileImage} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                initials(user.name) || "U"
              )}
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[14px] font-bold">{user.name}</p>
              <p className="mt-0.5 truncate text-[12px] text-slate-500">
                {user.role === "admin" ? "Administrator" : getRoleLabel(user.role)}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Online
              </p>
            </div>
          </div>
          <nav className="mt-5 space-y-5">
            {sections.map(section => (
              <section key={section.title}>
                <p className="mb-1.5 px-3 text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-500">
                  {section.title}
                </p>
                <div className="space-y-0.5">
                  {section.items.map(item => {
                    const Icon = iconMap[item.icon as keyof typeof iconMap] ?? UserRound;
                    const active = pathname === item.href;
                    const isNew = item.badge?.toLowerCase().includes("new");
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                          active
                            ? "bg-[#0A2D4D] text-white shadow-md shadow-[#0A2D4D]/20"
                            : "text-slate-700 hover:bg-[#0A2D4D]/5 hover:text-[#0A2D4D]"
                        }`}
                      >
                        <Icon size={18} strokeWidth={1.8} className="shrink-0" />
                        <span className="min-w-0 flex-1 leading-tight">
                          <span className="block break-words text-[13.5px] font-medium">
                            {item.label}
                          </span>
                          {item.description && (
                            <span
                              className={`mt-0.5 block text-[11px] ${
                                active ? "text-white/70" : "text-slate-500"
                              }`}
                            >
                              {item.description}
                            </span>
                          )}
                        </span>
                        {item.badge && (
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-semibold leading-none ${
                              active
                                ? "bg-white/15 text-white"
                                : isNew
                                  ? "bg-red-50 text-red-500"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </nav>
        </div>
        <div className="shrink-0 border-t border-slate-100 p-4">
          <Link
            href="/"
            className="mb-1.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-slate-700 hover:bg-slate-50"
          >
            <Home size={18} strokeWidth={1.8} />
            Back to Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl bg-red-50 px-3 py-2.5 text-[14px] font-semibold text-red-500 transition hover:bg-red-100"
          >
            <LogOut size={18} strokeWidth={1.8} />
            Sign Out
          </button>
        </div>
      </aside>
      <div className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur-xl sm:gap-4 sm:px-6">
          <button type="button" onClick={() => setMobileOpen(true)} className="shrink-0 rounded-xl p-2 hover:bg-slate-100 lg:hidden" aria-label="Open sidebar">
            <Menu size={21} />
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-semibold sm:text-[15px]">
              <span className="hidden sm:inline">Dashboard <span className="text-slate-400">/</span> </span>
              {overviewLabel[user.role]}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-500 sm:text-[12px]">
              <span className="sm:hidden">{new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
              <span className="hidden sm:inline">Welcome back to SolvMed</span>
            </p>
          </div>
          <HeaderActions role={user.role} />
          <div className="hidden text-right leading-tight xl:block">
            <p className="text-[13px] font-semibold">{user.name}</p>
            <p className="text-[11px] text-slate-500">{getRoleLabel(user.role)}</p>
          </div>
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0A2D4D] text-sm font-bold text-white sm:h-10 sm:w-10">
            {profilePhoto || user.profileImage ? (
              <img src={profilePhoto || user.profileImage} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              initials(user.name) || "U"
            )}
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] p-4 sm:p-7">
          {children}
        </main>
      </div>
    </div>
  );
}

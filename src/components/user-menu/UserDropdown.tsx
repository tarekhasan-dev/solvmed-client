"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BadgeDollarSign,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  Clock,
  FileHeart,
  Hospital,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MessageSquare,
  PanelsTopLeft,
  ShieldCheck,
  Star,
  Stethoscope,
  UserRound,
  Users,
  Wallet,
  Settings,
  HeartPulse,
  Shield,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth";
import { getRoleLabel, getRoleMenu } from "./menuConfig";
interface UserDropdownProps {
  user: AuthUser;
  onLogout: () => void;
  onClose: () => void;
}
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
  activity: Activity,
};
const iconStyles = [
  "bg-blue-50 text-blue-600",
  "bg-emerald-50 text-emerald-600",
  "bg-rose-50 text-rose-600",
  "bg-amber-50 text-amber-600",
  "bg-cyan-50 text-cyan-600",
  "bg-violet-50 text-violet-600",
  "bg-indigo-50 text-indigo-600",
];
function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
export default function UserDropdown({
  user,
  onLogout,
  onClose,
}: UserDropdownProps) {
  const sections = getRoleMenu(user.role);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);
  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, y: -10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.96 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      onClick={(event) => event.stopPropagation()}
      role="menu"
      aria-label="User account menu"
      className="absolute right-0 top-[calc(100%+14px)] z-[80] w-[355px] max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-[28px] border border-slate-200/80 bg-white text-[#0A2D4D] shadow-[0_24px_60px_-12px_rgba(10,45,77,0.22)]"
    >
      <div className="max-h-[80vh] space-y-3 overflow-y-auto p-4">
        {/* Profile information */}
        <div className="flex items-center gap-3.5 pb-1">
          {user.profileImage ? (
            <Image
              src={user.profileImage}
              alt={user.name || "User profile"}
              width={52}
              height={52}
              unoptimized
              className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0A2D4D] text-lg font-bold text-white shadow-sm">
              {getInitials(user.name) || "U"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-bold text-[#0A2D4D]">
              {user.name || "User"}
            </h3>
            <p className="truncate text-xs text-slate-500">
              {user.email}
            </p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-amber-200/70 bg-amber-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
              <Shield size={11} />
              {getRoleLabel(user.role)}
            </span>
          </div>
        </div>
        {/* Role-based menu sections */}
        {sections.map((section, sectionIndex) => (
          <section
            key={section.title}
            className="border-t border-slate-100 pt-3"
          >
            <p className="mb-1.5 px-2 text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item, itemIndex) => {
                const Icon =
                  iconMap[item.icon as keyof typeof iconMap] ?? UserRound;
                const iconStyle =
                  iconStyles[(sectionIndex + itemIndex) % iconStyles.length];
                return (
                  <div
                    key={item.href}
                    aria-disabled="true"
                    title="This feature is coming soon"
                    className="group flex cursor-not-allowed items-center gap-3 rounded-2xl p-2 opacity-70 transition-colors duration-200 hover:bg-slate-50"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconStyle} transition-transform duration-200 group-hover:scale-105`}
                    >
                      <Icon size={16} strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0 flex-1 text-[13px] font-bold text-slate-700">
                      {item.label}
                    </span>
                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide text-slate-400">
                      Soon
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
        {/* Account security information */}
        <div className="flex items-center gap-2 rounded-xl bg-[#0A2D4D]/[0.04] px-3 py-2.5">
          <HeartPulse size={16} className="shrink-0 text-[#0B84C6]" />
          <p className="text-[11px] font-medium text-slate-500">
            Your health information deserves to stay protected.
          </p>
        </div>
        {/* Logout */}
        <div className="border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="group flex w-full items-center gap-3 rounded-2xl bg-red-50 p-2.5 text-left text-[#C8201E] transition-colors duration-200 hover:bg-red-100"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 transition-transform duration-200 group-hover:translate-x-0.5">
              <LogOut size={16} />
            </span>
            <span className="text-[13.5px] font-bold">
              Log Out
            </span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

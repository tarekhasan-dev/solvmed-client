"use client";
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
  MessageSquare,
  PanelsTopLeft,
  ShieldCheck,
  Star,
  Stethoscope,
  UserRound,
  Users,
  Wallet,
  Settings,
} from "lucide-react";
import type { UserRole } from "@/lib/auth";
import { getRoleMenu } from "./menuConfig";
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
export default function MobileRoleMenu({ role }: { role: UserRole }) {
  const sections = getRoleMenu(role);
  return (
    <div className="mt-5 space-y-5 border-t border-slate-100 pt-5">
      {sections.map((section) => (
        <section key={section.title}>
          <p className="mb-2 px-2 text-[10px] font-bold tracking-[0.14em] text-slate-400">
            {section.title}
          </p>
          <div className="space-y-1">
            {section.items.map((item) => {
              const Icon =
                iconMap[item.icon as keyof typeof iconMap] ?? UserRound;
              return (
                <div
                  key={item.href}
                  aria-disabled="true"
                  title="Coming soon"
                  className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 opacity-65"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <Icon size={16} />
                  </span>
                  <span className="flex-1 text-xs font-semibold text-slate-600">
                    {item.label}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-400">
                    Soon
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

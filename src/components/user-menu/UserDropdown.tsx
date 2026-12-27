"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import MenuExtras from "./MenuExtras";
import { motion } from "framer-motion";
import { HeartPulse, LogOut, ShieldCheck, Stethoscope } from "lucide-react";
import type { AuthUser } from "@/lib/auth";
import { prettyName } from "@/lib/displayName";
import { subscribeProfilePhoto } from "@/lib/profilePhoto";
import { getRoleLabel, getRoleMenu } from "./menuConfig";
import { menuIcons } from "./menuIcons";
const notes: Record<string, string> = {
  "Admin Dashboard": "Manage your workspace",
  "My Profile": "View your account details",
  "Reports & Analytics": "View platform insights",
  "Platform Revenue & Payouts": "Track earnings and payouts",
  "User Management": "Manage user accounts",
  "Doctor Management": "Manage doctor profiles",
  "Clinic Management": "Manage clinics",
  "Appointment Logs": "Review all appointments",
  "Departments & Specialties": "Organize medical services",
  "Support Tickets": "Help user requests",
  "System Logs & Audit": "Check system activity",
  Settings: "Manage your preferences",
};
const tones = [
  "bg-sky-50 text-[#0B6FAE]",
  "bg-emerald-50 text-emerald-600",
  "bg-violet-50 text-violet-600",
];
export default function UserDropdown({
  user,
  onLogout,
  onClose,
}: {
  user: AuthUser;
  onLogout: () => void;
  onClose: () => void;
}) {
  const [photo, setPhoto] = useState("");
  useEffect(() => {
    const unsubscribe = subscribeProfilePhoto(user.email, setPhoto);
    return unsubscribe;
  }, [user.email]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  const initials =
    prettyName(user.name)
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";
  const profilePhoto = photo || user.profileImage;
  const RoleIcon = user.role === "doctor" ? Stethoscope : user.role === "admin" ? ShieldCheck : HeartPulse;
  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.96 }}
      transition={{ duration: 0.18 }}
      className="absolute right-0 top-[calc(100%+18px)] z-[80] flex max-h-[calc(100dvh-130px)] w-[340px] max-w-[calc(100vw-24px)] origin-top-right flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-[#0A2D4D] shadow-[0_30px_70px_-15px_rgba(10,45,77,0.35)]"
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 p-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0A2D4D] text-lg font-bold text-white">
          {profilePhoto ? (
            <img
              src={profilePhoto}
              alt={`${prettyName(user.name)} profile`}
              className="h-full w-full object-cover"
            />
          ) : (
            initials
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">
            {prettyName(user.name)}
          </p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0B6FAE]">
            <RoleIcon size={12} />
            {getRoleLabel(user.role)}
          </span>
        </div>
      </div>
      <div className="user-menu min-h-0 flex-1 overflow-y-auto px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {getRoleMenu(user.role).map((section, i) => (
          <section
            key={section.title}
            className="border-b border-slate-100 py-3 last:border-0"
          >
            <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              {section.title}
            </p>
            {section.items.map((item) => {
              const Icon = menuIcons[item.icon] ?? menuIcons["user-round"];
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-2xl px-2 py-2 transition hover:bg-slate-100"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tones[i % tones.length]}`}
                  >
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-bold">
                      {item.label}
                    </span>
                    {notes[item.label] && (
                      <span className="block text-[11px] text-slate-500">
                        {notes[item.label]}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </section>
        ))}
        <MenuExtras role={user.role} onClose={onClose} />
      </div>
      <div className="shrink-0 border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-50 py-2.5 text-[13px] font-bold text-red-600 hover:bg-red-100"
        >
          <LogOut size={15} /> Log Out
        </button>
      </div>
    </motion.div>
  );
}

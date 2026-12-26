"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, Calendar, Search, X } from "lucide-react";
import type { UserRole } from "@/lib/auth";
const MINUTE = 60 * 1000;
const adminItems = [
  { id: 1, title: "Doctor verification", text: "Dr. Mahmud Hasan submitted documents", ago: 12, href: "/dashboard/admin/doctors" },
  { id: 2, title: "New appointment", text: "Khadiza booked a Cardiology appointment", ago: 24, href: "/dashboard/admin/appointments" },
  { id: 3, title: "New clinic", text: "CarePlus Diagnostic Center registered", ago: 60, href: "/dashboard/admin/clinics" },
  { id: 4, title: "Payout processed", text: "Payment sent to Dr. Nusrat Jahan", ago: 120, href: "/dashboard/admin/payments" },
  { id: 5, title: "System backup", text: "Backup completed successfully", ago: 1500, href: "/dashboard/admin/activity" },
];
function timeAgo(from: number, now: number) {
  const minutes = Math.max(1, Math.floor((now - from) / MINUTE));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.floor(hours / 24)} day ago`;
}
function fullDate(value: number) {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
export default function HeaderActions({ role }: { role: UserRole }) {
  const [now, setNow] = useState(() => Date.now());
  const [items, setItems] = useState(() =>
    (role === "admin" ? adminItems : []).map((item) => ({
      ...item,
      time: Date.now() - item.ago * MINUTE,
      read: false,
    }))
  );
  const [panel, setPanel] = useState<"search" | "bell" | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const unread = items.filter((item) => !item.read).length;
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30 * 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setPanel(null);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setPanel(null);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  function markRead(id: number) {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, read: true } : item)));
    setPanel(null);
  }
  return (
    <div ref={rootRef} className="flex shrink-0 items-center gap-1 sm:gap-3">
      <div className="hidden w-[200px] items-center gap-2 rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 py-2.5 md:flex xl:w-[340px]">
        <Search size={16} className="shrink-0 text-slate-400" />
        <input type="search" aria-label="Search" placeholder="Search..." className="w-full min-w-0 bg-transparent text-[13px] outline-none" />
      </div>
      <button type="button" aria-label="Search" onClick={() => setPanel(panel === "search" ? null : "search")} className="rounded-full p-2 text-slate-600 hover:bg-slate-100 md:hidden">
        <Search size={19} />
      </button>
      {panel === "search" && (
        <div className="absolute inset-x-3 top-full mt-2 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-lg md:hidden">
          <Search size={16} className="shrink-0 text-slate-400" />
          <input autoFocus type="search" aria-label="Search" placeholder="Search platform, doctors, users..." className="w-full min-w-0 bg-transparent text-[14px] outline-none" />
        </div>
      )}
      <span className="hidden items-center gap-2 whitespace-nowrap text-[13px] font-medium text-slate-600 lg:inline-flex">
        <Calendar size={16} className="text-slate-500" />
        {new Date(now).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
      </span>
      <div className="sm:relative">
        <button type="button" aria-label={`Notifications, ${unread} unread`} aria-expanded={panel === "bell"} onClick={() => setPanel(panel === "bell" ? null : "bell")} className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100">
          <Bell size={20} />
          {unread > 0 && (
            <span className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </button>
        {panel === "bell" && (
          <div className="absolute inset-x-3 top-full mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xl sm:left-auto sm:right-0 sm:w-[360px]">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
              <p className="text-[15px] font-semibold text-[#0A2D4D]">Notifications</p>
              <div className="flex items-center gap-2">
                {unread > 0 && (
                  <button type="button" onClick={() => setItems((list) => list.map((item) => ({ ...item, read: true })))} className="text-[12px] font-semibold text-[#1F6FB0]">
                    Mark all read
                  </button>
                )}
                <button type="button" aria-label="Close notifications" onClick={() => setPanel(null)} className="rounded-md p-1 hover:bg-slate-100">
                  <X size={16} />
                </button>
              </div>
            </div>
            <ul className="max-h-[60vh] overflow-y-auto">
              {items.length === 0 && (
                <li className="px-4 py-8 text-center text-[13px] text-slate-500">No notifications yet</li>
              )}
              {items.map((item) => (
                <li key={item.id} className="border-b border-slate-100 last:border-0">
                  <Link href={item.href} onClick={() => markRead(item.id)} className={`flex gap-3 px-4 py-3 hover:bg-slate-50 ${item.read ? "" : "bg-sky-50/60"}`}>
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.read ? "bg-slate-300" : "bg-[#1F6FB0]"}`} />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-[#0A2D4D]">{item.title}</span>
                      <span className="mt-0.5 block text-[12.5px] text-slate-600">{item.text}</span>
                      <span className="mt-1 block text-[11px] text-slate-400">
                        {timeAgo(item.time, now)} - {fullDate(item.time)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getRoleMenu } from "@/components/user-menu/menuConfig";
import { Bell } from "lucide-react";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const tips = [
  "Drink enough water through the day.",
  "A 30 minute walk is good for your heart.",
  "Try to sleep 7 to 8 hours tonight.",
  "Add vegetables and fruit to your meals.",
  "Rest your eyes from the screen every 20 minutes.",
  "Wash your hands before eating.",
  "Keep your old prescriptions together for your next visit.",
];
type Note = { id: string; title: string; text: string; level: number; href?: string };
const dot = ["bg-red-500", "bg-amber-500", "bg-sky-500", "bg-emerald-500"];
export default function NotificationBell() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [read, setRead] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [owner, setOwner] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => { const hide = (e: PointerEvent) => { if (!(e.target as Element).closest("[data-bell]")) setOpen(false); }; document.addEventListener("pointerdown", hide); return () => document.removeEventListener("pointerdown", hide); }, []);

  const load = useCallback(async () => {
    const token = localStorage.getItem("solvmed_token");
    if (!token) return;
    const get = async (path: string) => {
      const res = await fetch(API + path, { cache: "no-store", headers: { Authorization: "Bearer " + token } });
      if (!res.ok) throw new Error("Request failed");
      return res.json();
    };
    try {
      const [me, data] = await Promise.all([get("/api/auth/me"), get("/api/appointments")]);
      const user = me.user;
      const role: string = data.role;
      const today = new Date().toLocaleDateString("en-CA");
      const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString("en-CA");
      const list: Note[] = [];
      const appointmentsLink = getRoleMenu(role as Parameters<typeof getRoleMenu>[0]).flatMap((s) => s.items).find((i) => i.href.includes("appointment"))?.href ?? "/dashboard/" + role + "/appointments";
      for (const a of data.appointments) {
        if (a.date < today) continue;
        const who = role === "doctor" ? a.patient : a.doctor;
        const when = (a.date === today ? "Today" : a.date === tomorrow ? "Tomorrow" : a.date) + " at " + a.timeSlot;
        const add = (kind: string, title: string, level: number, href = appointmentsLink) => list.push({ id: a.id + kind, title, text: who + " - " + when, level, href });
        if (a.status === "Confirmed" && (a.date === today || a.date === tomorrow)) add("soon" + a.date + today, "Appointment reminder", 0);
        else if (a.status === "Confirmed") add("confirmed", "Appointment confirmed", 3);
        if (a.status === "Pending") add("pending", role === "doctor" ? "New appointment request" : "Waiting for doctor approval", 1);
        if (a.status === "Rejected") add("rejected", "Appointment rejected", 0);
        if (role === "patient" && ["Pending", "Confirmed"].includes(a.status) && a.paymentStatus !== "Paid") add("pay", "Payment due: BDT " + a.fee, 1, "/dashboard/patient/checkout");
      }
      const profile = "/dashboard/" + role + "/profile";
      if (!user.profileImage) list.push({ id: "photo", title: "Add your photo", text: "Upload a profile photo.", level: 2, href: profile });
      if (role === "patient" && (!user.blood || !user.emergency)) list.push({ id: "medical", title: "Complete medical info", text: "Add blood group and emergency contact.", level: 1, href: profile });
      list.sort((x, y) => x.level - y.level);
      const day = Math.floor(Date.now() / 86400000);
      list.push({ id: "tip" + today, title: "Health tip", text: tips[day % tips.length], level: 2, href: "/dashboard/" + role });
      setOwner(user.email);
      setRead(JSON.parse(localStorage.getItem("solvmed_read_" + user.email) || "[]"));
      setNotes(list);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    window.addEventListener("focus", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [load]);
  const mark = (ids: string[]) => {
    const next = Array.from(new Set([...read, ...ids])).slice(-200);
    setRead(next);
    localStorage.setItem("solvmed_read_" + owner, JSON.stringify(next));
  };
  const unread = notes.filter((n) => !read.includes(n.id)).length;
  return (
    <div data-bell="true" className="sm:relative">
      <span className="relative inline-flex">
        <button type="button" onClick={() => setOpen(!open)} aria-label={"Notifications, " + unread + " unread"} aria-expanded={open} className="bell-btn flex h-11 w-11 items-center justify-center rounded-2xl text-white" style={{ background: "linear-gradient(135deg, #7C3AED, #2563EB)", border: "1px solid rgba(255,255,255,0.45)", boxShadow: open ? "0 0 0 4px rgba(124,58,237,0.22)" : "0 8px 20px rgba(79,70,229,0.35)" }}>
          <Bell size={20} strokeWidth={2.2} className={unread > 0 ? "bell-ring" : ""} />
        </button>
        {unread > 0 && (
          <span className="pointer-events-none absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
        <style>{`
          .bell-btn { transition: translate .2s, filter .2s, box-shadow .2s; }
          .bell-btn:hover { translate: 0 -2px; filter: brightness(1.1); }
          .bell-btn:active { translate: 0 0; }
          @media (prefers-reduced-motion: no-preference) {
            .bell-ring { transform-origin: 50% 10%; animation: bell-ring 3s ease-in-out infinite; }
          }
          @keyframes bell-ring { 0%, 70%, 100% { rotate: 0deg; } 75% { rotate: 16deg; } 80% { rotate: -14deg; } 85% { rotate: 9deg; } 90% { rotate: -5deg; } }
        `}</style>
      </span>
      {open && (
        <div className="absolute inset-x-3 top-full z-50 mt-2 sm:left-auto sm:right-0 sm:w-80 rounded-2xl border border-slate-200 bg-white p-3 text-left text-[#0A2D4D] shadow-2xl">
          <div className="flex items-center justify-between px-1 pb-2">
            <p className="text-sm font-extrabold">Notifications</p>
            {unread > 0 && <button type="button" onClick={() => mark(notes.map((n) => n.id))} className="text-xs font-bold text-[#0B84C6]">Mark all read</button>}
          </div>
          {failed && <p className="px-1 pb-2 text-xs text-red-600">Could not refresh notifications.</p>}
          <div className="max-h-96 space-y-2 overflow-y-auto">
            {notes.map((n) => {
              const body = (
                <div className={"flex gap-3 rounded-xl p-3 " + (read.includes(n.id) ? "bg-white" : "bg-sky-50")}>
                  <span className={"mt-1.5 h-2 w-2 shrink-0 rounded-full " + dot[n.level]} />
                  <div>
                    <p className="text-xs font-bold">{n.title}</p>
                    <p className="text-xs text-slate-500">{n.text}</p>
                  </div>
                </div>
              );
              return n.href ? (
                <Link key={n.id} href={n.href} onClick={() => { mark([n.id]); setOpen(false); }} className="block">{body}</Link>
              ) : (
                <button key={n.id} type="button" onClick={() => mark([n.id])} className="block w-full text-left">{body}</button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

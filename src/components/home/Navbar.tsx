"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight, HeartPulse, UserSearch, Hospital, House, Bot,
  LogOut, Menu, Phone, Stethoscope, X,
} from "lucide-react";
import { getCurrentUser, logoutUser, type AuthUser } from "@/lib/auth";
import UserDropdown from "@/components/user-menu/UserDropdown";
import MobileRoleMenu from "@/components/user-menu/MobileRoleMenu";
import { prettyName } from "@/lib/displayName";
import { subscribeProfilePhoto } from "@/lib/profilePhoto";
import { getRoleLabel } from "@/components/user-menu/menuConfig";
import { ChevronDown } from "lucide-react";
const links = [
  { label: "Home", id: "home", icon: House },
  { label: "Find Specialists", id: "doctors", icon: UserSearch },
  { label: "Specialties", id: "specialties", icon: Stethoscope },
  { label: "Clinics", id: null, icon: Hospital },
  { label: "Services", id: null, icon: HeartPulse },
  { label: "AI Assistant", id: "ai-assistant", icon: Bot },
  { label: "Contact", id: null, icon: Phone },
];
export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const userRef = useRef<HTMLDivElement>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState("home");

  const [dropdown, setDropdown] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState("");
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (!localStorage.getItem("solvmed_token")) {
          if (active) setUser(null);
          return;
        }
        const result = await getCurrentUser();
        if (active && result.user) setUser(result.user);
      } catch {
        logoutUser();
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [pathname]);
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
      let next = "home";
      for (const id of ["specialties", "ai-assistant"]) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 200) next = id;
      }
      setCurrent(next);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);
  useEffect(() => {
    function onPointer(e: PointerEvent) {
      if (!userRef.current?.contains(e.target as Node)) setDropdown(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawer]);
  useEffect(() => {
    if (!user?.email) {
      setProfilePhoto("");
      return;
    }
    return subscribeProfilePhoto(user.email, setProfilePhoto);
  }, [user?.email, user?.profileImage]);
  function logout() {
    logoutUser();
    setUser(null);
    setDropdown(false);
    setDrawer(false);
    router.replace("/login");
  }
  const initials = prettyName(user?.name ?? "").split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "U";
  const selected = pathname === "/" ? current : pathname.startsWith("/doctors") ? "doctors" : pathname.startsWith("/ai-assistant") ? "ai-assistant" : null;
  return (
    <>
      <header className={`${pathname === "/doctors" ? "absolute" : "fixed"} inset-x-0 top-12 z-50 px-3 sm:px-6`}>
        <motion.div
          initial={false}
          animate={{ maxWidth: scrolled ? 1160 : 1400 }}
          transition={{ type: "spring", stiffness: 200, damping: 28 }}
          className={`relative mx-auto flex items-center justify-between gap-3 rounded-full border border-white/70 px-3 backdrop-blur-xl transition-all duration-300 sm:px-4 ${scrolled ? "h-[62px] bg-white/90 shadow-[0_14px_40px_rgba(10,45,77,0.18)]" : "h-[74px] bg-white shadow-[0_8px_30px_rgba(10,45,77,0.08)]"}`}
        >
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Image src="/images/solvmed-mark-purple.png" alt="SolvMed" width={32} height={32} priority />
            <span className="text-[20px] font-bold tracking-tight text-[#0A2D4D]">SolvMed</span>
          </Link>
          <nav className="hidden h-full items-center gap-1 xl:flex">
            {links.map(({ label, id, icon: Icon }) => {
              const on = id !== null && selected === id;
              const body = (
                <>
                  <span className={`relative flex h-9 w-9 items-center justify-center transition-transform duration-300 ${on ? "-translate-y-6" : "group-hover:-translate-y-0.5"}`}>
                    {on && <motion.span layoutId="nav-circle" transition={{ type: "spring", stiffness: 350, damping: 30 }} className="absolute -inset-2 rounded-full border-4 border-white bg-gradient-to-br from-[#0B6FAE] to-[#0A2D4D] shadow-lg shadow-sky-900/30" />}
                    <Icon size={20} className={`relative ${on ? "text-white" : ""}`} />
                  </span>
                  <span className={`whitespace-nowrap text-[12px] leading-none ${on ? "font-bold text-[#0B6FAE]" : "font-semibold"}`}>{label}</span>
                </>
              );
              const base = "group relative flex min-w-[68px] flex-col items-center gap-1 px-1.5";
              return id ? (
                <Link key={label} href={id === "doctors" || id === "ai-assistant" ? `/${id}` : `/#${id}`} className={`${base} text-[#123B5D]`}>{body}</Link>
              ) : (
                <span key={label} title="Coming soon" className={`${base} cursor-not-allowed text-slate-400`}>{body}</span>
              );
            })}</nav>
          <div className="flex shrink-0 items-center gap-2">
            {loading ? (
              <span className="h-10 w-24 animate-pulse rounded-full bg-slate-100" />
            ) : user ? (
              <div ref={userRef} className="relative hidden sm:block">
                <button data-user-trigger="" type="button" onClick={() => setDropdown(!dropdown)} aria-label="Account menu" aria-expanded={dropdown} className="flex items-center gap-2.5 rounded-full border border-sky-100 bg-gradient-to-r from-sky-50 to-white p-1.5 pr-3 shadow-sm transition hover:shadow-md">
                                    <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#0B6FAE] to-[#0A2D4D] text-sm font-bold text-white">
                    {profilePhoto || user.profileImage ? (
                      <img
                        src={profilePhoto || user.profileImage}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                  </span>
                  <span className="block min-w-0 max-w-[155px] text-left">
                    <span className="block truncate text-[13px] font-bold leading-tight text-[#0A2D4D]">
                      {prettyName(user.name)}
                    </span>
                    <span className="block truncate text-[11px] font-medium leading-tight text-slate-500">
                      {user.email}
                    </span>
                  </span>
                  <ChevronDown size={15} className={`text-[#0A2D4D] transition-transform ${dropdown ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {dropdown && <UserDropdown user={user} onLogout={logout} onClose={() => setDropdown(false)} />}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link href="/login" className="rounded-full px-4 py-2.5 text-[12px] font-semibold text-[#0A2D4D] hover:bg-slate-100">Login</Link>
                <Link href="/register" className="flex items-center gap-1.5 rounded-full bg-[#0A2D4D] px-4 py-2.5 text-[12px] font-semibold text-white">Get Started <ArrowUpRight size={14} /></Link>
              </div>
            )}
            <button type="button" aria-label="Open menu" onClick={() => setDrawer(true)} className="rounded-full bg-slate-100 p-2.5 text-[#0A2D4D] xl:hidden">
              <Menu size={20} />
            </button>
          </div>
        </motion.div>
      </header>
      <AnimatePresence>
        {drawer && (
          <>
            <motion.button type="button" aria-label="Close menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} className="fixed inset-0 z-[60] bg-black/40" />
            <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 28 }} className="fixed right-0 top-0 z-[70] flex h-dvh w-[340px] max-w-[88vw] flex-col overflow-y-auto bg-white p-5 text-[#0A2D4D] shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-xl font-bold">SolvMed</span>
                <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="rounded-full p-2 hover:bg-slate-100"><X size={21} /></button>
              </div>
              {user && (
                                <div className="mb-4 flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[#0A2D4D] to-[#0B6FAE] p-4 text-white">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/30 bg-white/10 text-sm font-bold">
                    {profilePhoto || user.profileImage ? (
                      <img
                        src={profilePhoto || user.profileImage}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{prettyName(user.name)}</p>
                    <p className="truncate text-xs text-white/70">{user.email}</p>
                  </div>
                </div>
              )}
              <div onClick={(e) => (e.target as HTMLElement).closest("a") && setDrawer(false)}>
                {links.map(({ label, id, icon: Icon }) =>
                  id ? (
                    <Link key={label} href={id === "doctors" || id === "ai-assistant" ? `/${id}` : `/#${id}`} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold hover:bg-sky-50"><Icon size={18} />{label}</Link>
                  ) : (
                    <span key={label} className="flex items-center gap-3 px-3 py-3 text-sm font-semibold text-slate-400"><Icon size={18} />{label}</span>
                  )
                )}
                {user && <MobileRoleMenu role={user.role} />}
              </div>
              <div className="mt-auto pt-5">
                {user ? (
                  <button type="button" onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600"><LogOut size={17} /> Logout</button>
                ) : (
                  <Link href="/login" onClick={() => setDrawer(false)} className="block rounded-xl bg-[#0A2D4D] py-3 text-center text-sm font-bold text-white">Login</Link>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}


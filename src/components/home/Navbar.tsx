"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  House,
  LogOut,
  Menu,
  UserRound,
  X,
  Stethoscope,
  Activity,
  Hospital,
  BriefcaseMedical,
  Info,
  Phone,
} from "lucide-react";
import {
  getCurrentUser,
  logoutUser,
  type AuthUser,
} from "@/lib/auth";
import UserDropdown from "@/components/user-menu/UserDropdown";
import { getRoleLabel } from "@/components/user-menu/menuConfig";
import MobileRoleMenu from "@/components/user-menu/MobileRoleMenu";
const publicNavigation = [
  { label: "Home", href: "/#home", icon: House },
  { label: "Find Doctors", href: null, icon: Stethoscope },
  { label: "Specialties", href: "/#specialties", icon: Activity },
  { label: "Clinics", href: null, icon: Hospital },
  { label: "Services", href: null, icon: BriefcaseMedical },
  { label: "About Us", href: "/#about", icon: Info },
  { label: "Contact", href: null, icon: Phone },
];
// Home link ti shudhu home page-e active dhorbe
function isItemActive(pathname: string, href: string | null) {
  return href === "/#home" && pathname === "/";
}
export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    let active = true;
    async function loadUser() {
      try {
        const token = localStorage.getItem("solvmed_token");
        if (!token) {
          if (active) setUser(null);
          return;
        }
        const result = await getCurrentUser();
        if (active && result.user) {
          setUser(result.user);
        }
      } catch {
        logoutUser();
        if (active) setUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    loadUser();
    return () => {
      active = false;
    };
  }, [pathname]);
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 24);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);
  function handleLogout() {
    logoutUser();
    setUser(null);
    setDropdownOpen(false);
    setMobileOpen(false);
    router.replace("/login");
  }
  function getInitials(name: string) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
  }
  const navText = "text-white/90";
  return (
    <>
      <header
        className={`fixed inset-x-0 top-5 z-50 px-3 transition-[padding] duration-300 sm:px-6 ${
          scrolled ? "pt-3" : "pt-0"
        }`}
      >
        <motion.div
          initial={{ height: 78, maxWidth: 1400 }}
          animate={{
            height: scrolled ? 62 : 78,
            maxWidth: scrolled ? 1152 : 1400,
          }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 28,
            mass: 0.9,
          }}
          className={`relative mx-auto flex items-center justify-between gap-3 rounded-full ${
            scrolled
              ? "bg-white/95 px-4 shadow-[0_8px_30px_rgba(10,45,77,0.10)] backdrop-blur-xl sm:px-6"
              : "bg-transparent px-2 sm:px-5"
          }`}
        >
          {/* Logo */}
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex shrink-0 items-center gap-2.5"
          >
            <Image
              src="/images/solvmed-mark.png"
              alt="SolvMed"
              width={scrolled ? 30 : 34}
              height={scrolled ? 30 : 34}
              className="transition-all duration-300"
              priority
            />
            <span className="leading-none">
              <span
                className={`block font-semibold tracking-tight transition-all duration-300 ${
                  scrolled
                    ? "text-[20px] text-[#0A2D4D]"
                    : "text-[22px] text-white"
                }`}
              >
                SolvMed
              </span>
              <span
                className={`block overflow-hidden whitespace-nowrap text-[6.5px] font-medium uppercase tracking-[0.14em] transition-all duration-300 ${
                  scrolled
                    ? "mt-0 h-0 opacity-0"
                    : "mt-0.5 h-[9px] text-white/80 opacity-100"
                }`}
              >
                Your health, our priority
              </span>
            </span>
          </Link>
          {/* Guest navigation */}
          {!authLoading && (
            <nav className="hidden h-full items-center xl:flex">
              {scrolled ? (
                /* Scroll korle: PizzaHub-er moto notch nav */
                <div className="flex h-full items-center gap-3 2xl:gap-6">
                  {publicNavigation.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(pathname, item.href);
                    const inner = (
                      <>
                        <span className="sm-notch-well" aria-hidden="true" />
                        <span className="sm-icon-circle">
                          <Icon size={active ? 20 : 17} strokeWidth={2} />
                        </span>
                        <span className="sm-nav-label whitespace-nowrap">
                          {item.label}
                        </span>
                        {item.href === null && (
                          <span className="absolute right-0 top-2 rounded-full bg-slate-200 px-1.5 py-0.5 text-[7px] font-bold leading-none text-slate-500">
                            Soon
                          </span>
                        )}
                      </>
                    );
                    return item.href ? (
                      <Link
                        key={item.label}
                        href={item.href}
                        data-active={active}
                        aria-current={active ? "page" : undefined}
                        className="sm-nav-item"
                        style={{ minWidth: 72 }}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div
                        key={item.label}
                        title="Coming soon"
                        aria-disabled="true"
                        data-active={false}
                        className="sm-nav-item"
                        style={{
                          minWidth: 72,
                          cursor: "not-allowed",
                          opacity: 0.6,
                        }}
                      >
                        {inner}
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Ekdom upore thakle: transparent, shada lekha */
                <div className="flex items-center gap-2 2xl:gap-4">
                  {publicNavigation.map((item) => {
                    const Icon = item.icon;
                    const itemContent = (
                      <>
                        <Icon size={18} strokeWidth={1.8} />
                        <span className="whitespace-nowrap">{item.label}</span>
                        
                      </>
                    );
                    const itemClass = `flex min-w-[68px] flex-col items-center justify-center gap-1.5 whitespace-nowrap text-[11px] font-semibold transition 2xl:text-[12px] ${
                      item.href
                        ? `${navText} hover:text-white`
                        : `${navText} cursor-not-allowed opacity-65`
                    }`;
                    return item.href ? (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={itemClass}
                      >
                        {itemContent}
                      </Link>
                    ) : (
                      <div
                        key={item.label}
                        title="Coming soon"
                        aria-disabled="true"
                        className={itemClass}
                      >
                        {itemContent}
                      </div>
                    );
                  })}
                </div>
              )}
            </nav>
          )}
          {/* Desktop actions */}
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            {authLoading ? (
              <div className="h-9 w-24 animate-pulse rounded-full bg-white/20" />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((current) => !current)}
                  aria-expanded={dropdownOpen}
                  aria-label="Open user menu"
                  className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 transition ${
                    scrolled
                      ? "border-slate-200 bg-white hover:bg-slate-50"
                      : "border-white/30 bg-white/10 hover:bg-white/20"
                  }`}
                >
                  {user.profileImage ? (
                    <Image
                      src={user.profileImage}
                      alt={user.name}
                      width={32}
                      height={32}
                      unoptimized
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                        scrolled
                          ? "bg-[#0A2D4D] text-white"
                          : "bg-white text-[#0A2D4D]"
                      }`}
                    >
                      {getInitials(user.name) || "U"}
                    </span>
                  )}
                  <span
                    className={`max-w-[100px] truncate text-xs font-semibold ${
                      scrolled ? "text-[#0A2D4D]" : "text-white"
                    }`}
                  >
                    {user.name}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-200 ${
                      dropdownOpen ? "rotate-180" : ""
                    } ${scrolled ? "text-[#0A2D4D]" : "text-white"}`}
                  />
                </button>
                <AnimatePresence>
                  {dropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-[75]"
                        onClick={() => setDropdownOpen(false)}
                        aria-hidden="true"
                      />
                      <UserDropdown
                        user={user}
                        onLogout={handleLogout}
                        onClose={() => setDropdownOpen(false)}
                      />
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`rounded-full px-4 py-2.5 text-[12px] font-semibold transition ${
                    scrolled
                      ? "text-[#0A2D4D] hover:bg-slate-100"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[12px] font-semibold transition ${
                    scrolled
                      ? "bg-[#0A2D4D] text-white hover:bg-[#061D33]"
                      : "bg-white text-[#0A2D4D] hover:bg-[#EEF3F8]"
                  }`}
                >
                  Get Started
                  <ArrowUpRight size={14} />
                </Link>
              </>
            )}
          </div>
          {/* Mobile menu button */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((current) => !current)}
            className={`rounded-full p-2 transition xl:hidden ${
              scrolled
                ? "text-[#0A2D4D] hover:bg-slate-100"
                : "text-white hover:bg-white/10"
            }`}
          >
            {mobileOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </motion.div>
      </header>
      {/* Mobile backdrop and drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close mobile menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[60] bg-black/40 xl:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 28,
              }}
              className="fixed right-0 top-0 z-[70] flex h-full w-[340px] max-w-[88vw] flex-col overflow-y-auto bg-white p-5 text-[#0A2D4D] shadow-2xl xl:hidden"
            >
              <div className="mb-7 flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2"
                >
                  <Image
                    src="/images/solvmed-mark.png"
                    alt="SolvMed"
                    width={32}
                    height={32}
                  />
                  <span className="text-xl font-bold">SolvMed</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full p-2 transition hover:bg-slate-100"
                >
                  <X size={21} />
                </button>
              </div>
              {/* User information */}
              {user && (
                <div className="mb-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                  {user.profileImage ? (
                    <Image
                      src={user.profileImage}
                      alt={user.name}
                      width={42}
                      height={42}
                      unoptimized
                      className="h-[42px] w-[42px] rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#0A2D4D] text-sm font-bold text-white">
                      {getInitials(user.name) || "U"}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                    <p className="mt-1 text-[10px] font-bold text-[#0B84C6]">
                      {getRoleLabel(user.role)}
                    </p>
                  </div>
                </div>
              )}
              {/* Mobile guest navigation */}
              {!authLoading && (
                <nav className="space-y-1.5">
                  {publicNavigation.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(pathname, item.href);
                    return item.href ? (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                          active
                            ? "bg-[#0A2D4D]/10 font-bold"
                            : "hover:bg-[#0A2D4D]/5"
                        }`}
                      >
                        <Icon size={18} />
                        {item.label}
                      </Link>
                    ) : (
                      <div
                        key={item.label}
                        aria-disabled="true"
                        className="flex cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-400"
                      >
                        <Icon size={18} />
                        <span className="flex-1">{item.label}</span>
                      </div>
                    );
                  })}
                </nav>
              )}
              {/* Authenticated mobile navigation */}
              {user && (
                <>
                  <nav>
                    <Link
                      href="/"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-xl bg-[#0A2D4D]/5 px-4 py-3 text-sm font-semibold"
                    >
                      <House size={18} />
                      Home
                    </Link>
                  </nav>
                  <MobileRoleMenu role={user.role} />
                </>
              )}
              <div className="mt-auto space-y-3 border-t border-slate-100 pt-5">
                {authLoading ? (
                  <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
                ) : user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold transition hover:bg-slate-50"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A2D4D] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#061D33]"
                    >
                      Get Started
                      <ArrowUpRight size={16} />
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}





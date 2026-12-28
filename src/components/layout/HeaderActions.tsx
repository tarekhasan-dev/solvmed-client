"use client";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKey } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Calendar, Plus, Search } from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import { getRoleMenu } from "@/components/user-menu/menuConfig";
import type { UserRole } from "@/lib/auth";
export default function HeaderActions({ role }: { role: UserRole }) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [picked, setPicked] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pages: { href: string; label: string; description?: string }[] = getRoleMenu(role).flatMap((section) => section.items);
  if (role === "patient") pages.push({ href: "/doctors", label: "Find a doctor", description: "Book appointment" }, { href: "/dashboard/patient/checkout", label: "Make payment", description: "Pay and receipts" });
  const text = query.trim().toLowerCase();
  const results = pages.filter((p) => (p.label + " " + (p.description ?? "")).toLowerCase().includes(text)).slice(0, 6);
  const close = () => {
    setOpen(false);
    setMobile(false);
    setQuery("");
    setPicked(0);
  };
  useEffect(() => { close(); }, [pathname]);
  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) close();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (window.innerWidth < 768) setMobile(true);
        else inputRef.current?.focus();
        setOpen(true);
      }
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  function onInputKey(event: ReactKey<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setPicked((picked + step + results.length) % (results.length || 1));
    }
    if (event.key === "Enter" && results[picked]) {
      router.push(results[picked].href);
      close();
    }
  }
  const field = (auto: boolean) => (
    <input ref={auto ? undefined : inputRef} autoFocus={auto} type="search" aria-label="Search pages" placeholder="Search pages..." value={query} onFocus={() => setOpen(true)} onChange={(e) => { setQuery(e.target.value); setPicked(0); setOpen(true); }} onKeyDown={onInputKey} className="w-full min-w-0 text-[13px] outline-none" />
  );
  const list = (
    <ul className="mt-2 space-y-1">
      {results.map((p, i) => (
        <li key={p.href + p.label}>
          <Link href={p.href} onClick={close} onMouseEnter={() => setPicked(i)} className={"flex items-center gap-3 rounded-xl px-3 py-2 " + (picked === i ? "bg-indigo-50" : "")}>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold text-[#0A2D4D]">{p.label}</span>
              {p.description && <span className="block truncate text-[11px] text-slate-500">{p.description}</span>}
            </span>
            <ArrowRight size={14} className="shrink-0 text-indigo-500" />
          </Link>
        </li>
      ))}
      {!results.length && <li className="px-3 py-3 text-[12px] text-slate-500">No page found</li>}
    </ul>
  );
  return (
    <div ref={rootRef} className="smart-search flex shrink-0 items-center gap-1 sm:gap-3">
      <div className="relative hidden md:block">
        <div className="flex w-[190px] items-center gap-2 rounded-2xl border border-slate-200 bg-[#F4F7FB] px-3 py-2.5 focus-within:border-indigo-400 focus-within:bg-white focus-within:shadow-lg 2xl:w-[340px]">
          <Search size={16} className="shrink-0 text-slate-400" />
          {field(false)}
          <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-white px-1.5 text-[10px] font-bold text-slate-400 2xl:block">Ctrl K</kbd>
        </div>
        {open && <div className="absolute left-0 top-full z-50 w-80 rounded-2xl border border-slate-200 bg-white px-2 pb-2 shadow-2xl">{list}</div>}
      </div>
      <button type="button" aria-label="Search" onClick={() => setMobile(!mobile)} className="rounded-full p-2 text-slate-600 hover:bg-slate-100 md:hidden">
        <Search size={19} />
      </button>
      {mobile && (
        <div className="absolute inset-x-3 top-full z-50 mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl md:hidden">
          {field(true)}
          {list}
        </div>
      )}
      <span className="hidden items-center gap-2 whitespace-nowrap rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-[12px] font-bold text-slate-600 xl:inline-flex">
        <Calendar size={15} className="text-indigo-500" />
        {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
      </span>
      {role === "patient" && (
        <Link href="/doctors" className="hidden items-center gap-1.5 whitespace-nowrap rounded-2xl bg-[#0A2D4D] px-4 py-2.5 text-[12px] font-bold text-white shadow-md 2xl:inline-flex">
          <Plus size={15} />
          Book
        </Link>
      )}
      <NotificationBell key={role} />
      <style>{`
        .smart-search input[type="search"] { border: 0 !important; background: transparent !important; box-shadow: none !important; padding: 0 !important; min-height: 0 !important; translate: none !important; }
        html .smart-search .bell-btn.bell-btn { background: linear-gradient(135deg, #7C3AED, #2563EB) !important; }
      `}</style>
    </div>
  );
}

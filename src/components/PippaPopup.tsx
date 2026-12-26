"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
function PippaPopupInner() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // login/register er por
  useEffect(() => {
    if (pathname !== "/" || sessionStorage.getItem("pippa-show") !== "1") return;
    const timer = setTimeout(() => {
      sessionStorage.removeItem("pippa-show");
      setOpen(true);
    }, 800);
    return () => clearTimeout(timer);
  }, [pathname]);
  // navbar er AI Assistant click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const link = (e.target as Element).closest('a[href="/ai-assistant"], a[href="/#ai-assistant"]');
      if (!link || !link.closest("nav, header")) return;
      e.preventDefault();
      setOpen(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  const close = () => setOpen(false);
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} onKeyDown={(e) => e.key === "Escape" && close()} className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0A2D4D]/50 p-6 backdrop-blur-sm">
            <motion.div role="dialog" aria-modal="true" aria-label="Meet Pippa" initial={{ opacity: 0, y: 60, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.9 }} transition={{ type: "spring", stiffness: 180, damping: 18 }} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-sm">
              <motion.span aria-hidden initial={{ x: 0, y: 0 }} animate={{ x: 22, y: 22 }} transition={{ delay: 0.35, type: "spring" }} className="absolute bottom-0 right-0 h-1/2 w-1/2 rounded-xl bg-[#0A2D4D]" />
              <div className="relative max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-7 text-center text-[#0A2D4D] shadow-2xl">
                <button type="button" autoFocus aria-label="Close" onClick={close} className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white transition hover:rotate-90"><X size={18} /></button>
                <motion.img src="/images/robot.png" alt="Pippa, the assistant robot" className="mx-auto h-40 w-full object-contain" initial={{ scale: 0, rotate: -25 }} animate={{ scale: 1, rotate: [0, -5, 5, -3, 0] }} transition={{ delay: 0.25, duration: 0.9 }} />
                <h2 className="mt-4 text-2xl font-extrabold leading-snug">Meet our AI assistant, Pippa</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">Pippa guides you to the right department and helps you prepare for your visit.</p>
                <Link href="/ai-assistant" onClick={close} className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-[#0A2D4D] py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#0B6FAE]">Chat with Pippa <ArrowUpRight size={16} /></Link>
                <button type="button" onClick={close} className="mt-3 text-xs font-semibold text-slate-400 hover:text-[#0A2D4D]">Maybe later</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
import { Suspense } from "react";
export default function PippaPopup() {
  return <Suspense fallback={null}><PippaPopupInner /></Suspense>;
}

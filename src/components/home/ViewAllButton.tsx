import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
export default function ViewAllButton() {
  return (
    <span className="va-wrap relative inline-flex w-fit">
      <style>{`
        @keyframes va-flow { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
        @keyframes va-glow { 0%, 100% { box-shadow: 0 0 0 0 rgba(234, 88, 12, .6), 0 10px 25px rgba(124, 58, 237, .45); } 50% { box-shadow: 0 0 0 12px rgba(234, 88, 12, 0), 0 14px 34px rgba(234, 88, 12, .6); } }
        @keyframes va-shine { 0%, 55% { left: -40%; } 100% { left: 130%; } }
        #how-it-works .va-wrap a.va-btn.va-btn { background-image: linear-gradient(90deg, #7c3aed, #db2777, #ea580c, #7c3aed) !important; background-size: 300% 100% !important; animation: va-flow 4s ease infinite, va-glow 1.8s ease-in-out infinite; }
        .va-shine { animation: va-shine 2.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { #how-it-works .va-wrap a.va-btn.va-btn, .va-shine { animation: none; } }
      `}</style>
      <Link href="/doctors" className="va-btn group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-7 py-3.5 text-sm font-extrabold text-white transition-transform hover:scale-105">
        <span aria-hidden className="va-shine absolute top-0 h-full w-1/4 -skew-x-12 bg-white/40 blur-sm" />
        <Stethoscope size={18} /> View All Doctors <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
      </Link>
      <span className="absolute -top-3 right-1 animate-bounce rounded-full bg-[#0A2D4D] px-3 py-1 text-[11px] font-extrabold text-amber-300 shadow-lg">{"\u26A1"} Book today</span>
    </span>
  );
}
"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CalendarPlus, Camera, Copy, IdCard, Siren } from "lucide-react";
import { toast } from "sonner";
const medical = ["Blood Group", "Allergies", "Chronic Conditions", "Emergency Contact"];
const action = "flex items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm font-bold text-[#0A2D4D] shadow-sm transition hover:-translate-y-1 hover:shadow-lg";
const leaf = (box: Element, text: string) =>
  Array.from(box.querySelectorAll("*")).find((el) => !el.children.length && el.textContent?.trim() === text);
function fieldValue(box: Element, label: string) {
  let el = leaf(box, label)?.parentElement;
  for (let i = 0; el && i < 2; i++, el = el.parentElement) {
    const input = el.querySelector<HTMLInputElement>("input, textarea, select");
    if (input) return input.value.trim();
  }
  return "";
}
export default function ProfileHero() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const [card, setCard] = useState<[string, string][] | null>(null);
  useEffect(() => {
    const box = document.querySelector(".profile-smart");
    if (!box) return;
    const find = () => {
      let banner = leaf(box, "Member Since")?.parentElement;
      while (banner && banner !== box && (!banner.textContent?.includes("Active Account") || getComputedStyle(banner).backgroundImage === "none")) banner = banner.parentElement;
      if (!banner || banner === box) return;
      banner.dataset.profileHero = "";
      let slot = box.querySelector<HTMLElement>("[data-profile-tools]");
      if (!slot) {
        slot = document.createElement("div");
        slot.dataset.profileTools = "";
        banner.after(slot);
      }
      setHost(slot);
      const since = banner.textContent?.match(/\d{1,2} [A-Z][a-z]{2} \d{4}/)?.[0];
      if (since) setDays(Math.max(0, Math.floor((Date.now() - Date.parse(since)) / 86400000)));
    };
    find();
    const observer = new MutationObserver(find);
    observer.observe(box, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  if (!host) return null;
  const box = () => document.querySelector(".profile-smart")!;
  const copyEmail = async () => {
    const email = box().querySelector("[data-profile-hero]")?.textContent?.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i)?.[0];
    try {
      await navigator.clipboard.writeText(email ?? "");
      toast.success("Email copied");
    } catch {
      toast.error("Could not copy the email");
    }
  };
  const upload = () => {
    const input = box().querySelector<HTMLInputElement>('input[type="file"]');
    if (input) input.click();
    else toast.error("Use the camera button on your photo");
  };
  return createPortal(
    <div className="mt-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <button type="button" onClick={upload} className={action}><Camera size={17} className="text-violet-600" /> Change photo</button>
        <button type="button" onClick={copyEmail} className={action}><Copy size={17} className="text-sky-600" /> Copy email</button>
        <button type="button" aria-expanded={!!card} onClick={() => setCard(card ? null : medical.map((l) => [l, fieldValue(box(), l)]))} className={action}><Siren size={17} className="text-red-600" /> Emergency card</button>
        <Link href="/doctors" className={action}><CalendarPlus size={17} className="text-emerald-600" /> Book a doctor</Link>
      </div>
      {days !== null && <p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><IdCard size={14} /> {days} {days === 1 ? "day" : "days"} with SolvMed</p>}
      {card && (
        <div className="mt-3 rounded-3xl border-2 border-dashed border-red-200 bg-red-50 p-5">
          <p className="font-extrabold text-red-700">Emergency card</p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {card.map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-white p-3">
                <dt className="text-[11px] text-slate-500">{label}</dt>
                <dd className="font-bold text-[#0A2D4D]">{value || "Not added"}</dd>
              </div>
            ))}
          </dl>
          <a href="tel:999" className="mt-3 inline-block rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white">Call 999</a>
        </div>
      )}
      <style>{`
        .profile-smart [data-profile-hero] { border-radius: 34px; background: linear-gradient(120deg,#0A2D4D,#1D4ED8,#6D28D9,#0B84C6); background-size: 300% 300%; box-shadow: 0 20px 45px rgba(29,78,216,.28); }
        .profile-smart [data-profile-hero] img { border-radius: 9999px; box-shadow: 0 0 0 4px #fff, 0 0 0 8px rgba(52,211,153,.8); }
        .profile-smart [data-profile-hero] div:has(> img) { border-radius: 9999px; border-color: transparent; background: transparent; }
        @media (prefers-reduced-motion: no-preference) {
          .profile-smart [data-profile-hero] { animation: hero-flow 10s ease-in-out infinite alternate; }
        }
        @keyframes hero-flow { to { background-position: 100% 100%; } }
      `}</style>
    </div>,
    host,
  );
}
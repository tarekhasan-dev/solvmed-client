"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { HeartPulse, Lock, Settings, UserRound } from "lucide-react";
import ProfileHero from "@/components/dashboard/ProfileHero";
const tabs = [
  { title: "Personal Information", label: "Personal", icon: UserRound },
  { title: "Basic Medical Information", label: "Medical", icon: HeartPulse },
  { title: "Security & Password", label: "Security", icon: Lock },
  { title: "Account Actions", label: "Account", icon: Settings },
];
function findCards(root: HTMLElement) {
  const heads = tabs.map((t) => Array.from(root.querySelectorAll("h2, h3")).find((h) => h.textContent?.trim() === t.title));
  return heads.map((head) => {
    let el = head as HTMLElement | undefined;
    while (el?.parentElement && el.parentElement !== root && !heads.some((o) => o && o !== head && el!.parentElement!.contains(o))) el = el.parentElement;
    return el;
  });
}
const emptyFields = (card?: HTMLElement) =>
  card ? Array.from(card.querySelectorAll<HTMLInputElement>("input, select, textarea")).filter((f) => !["password", "file", "hidden"].includes(f.type) && !f.dataset.skip) : [];
export default function ProfileSmartLayout({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [percent, setPercent] = useState(0);
  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const update = () => {
      // move-actions
      const banner = box.querySelector<HTMLElement>("[data-profile-hero]");
      const edit = Array.from(box.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Edit Profile");
      const group = edit?.parentElement;
      if (banner && group && !banner.contains(group)) {
        group.dataset.profileActions = "";
        banner.appendChild(group);
      }
      // hide-title
      const title = Array.from(box.querySelectorAll("h1")).find((h) => h.textContent?.trim() === "My Profile");
      if (title) {
        title.style.display = "none";
        const note = title.nextElementSibling as HTMLElement | null;
        if (note?.tagName === "P") note.style.display = "none";
      }
      const crumb = Array.from(box.querySelectorAll<HTMLElement>("nav, div, ol, p")).find((el) => /^Dashboard\/?MyProfile$/.test(el.textContent?.replace(/\s/g, "") ?? ""));
      if (crumb) crumb.style.display = "none";
      const cards = findCards(box);
      cards.forEach((card, i) => {
        if (!card) return;
        card.dataset.profileCard = "";
        card.style.display = i === active ? "" : "none";
      });
      const first = cards.find(Boolean);
      if (first) {
        let bar = box.querySelector<HTMLElement>("[data-profile-tabs]");
        if (!bar) {
          bar = document.createElement("div");
          bar.dataset.profileTabs = "";
          first.before(bar);
        }
        setHost(bar);
      }
      const fields = [...emptyFields(cards[0]), ...emptyFields(cards[1])];
      if (fields.length) setPercent(Math.round((fields.filter((f) => f.value.trim()).length / fields.length) * 100));
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(box, { childList: true, subtree: true });
    box.addEventListener("input", update);
    return () => {
      observer.disconnect();
      box.removeEventListener("input", update);
    };
  }, [active]);
  const fillNext = () => {
    const cards = findCards(root.current!);
    for (const i of [0, 1]) {
      const field = emptyFields(cards[i]).find((f) => !f.value.trim());
      if (!field) continue;
      setActive(i);
      setTimeout(() => {
        field.scrollIntoView({ behavior: "smooth", block: "center" });
        field.focus();
      }, 150);
      return;
    }
  };
  return (
    <div ref={root} className="profile-smart">
      {children}
      <ProfileHero />
      {host && createPortal(
        <div className="my-5 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-extrabold text-[#0A2D4D]">Profile strength {percent}%</p>
            <progress value={percent} max={100} aria-label="Profile strength" className="h-2 min-w-32 flex-1 accent-emerald-500" />
            {percent < 100 && <button type="button" onClick={fillNext} className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">Fill next</button>}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">To change details, press Edit Profile first.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {tabs.map(({ label, icon: Icon }, i) => (
              <button key={label} type="button" aria-pressed={active === i} onClick={() => setActive(i)} className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition ${active === i ? "bg-gradient-to-r from-[#0A2D4D] to-[#0B84C6] text-white shadow-lg" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>
                <Icon size={16} />{label}
              </button>
            ))}
          </div>
        </div>,
        host,
      )}
      <style>{`
        .profile-smart [data-profile-actions] { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 10px; margin-left: auto; margin-block: 8px; }
        .profile-smart [data-profile-actions] > * { justify-content: center; background: #fff; color: #0A2D4D; }
        .profile-smart [data-profile-card] { border-radius: 30px; box-shadow: 0 16px 40px rgba(10,45,77,0.08); }
        .profile-smart :is(input, select, textarea) { transition: box-shadow .25s, border-color .25s, translate .25s; }
        .profile-smart :is(input, select, textarea):focus { border-color: #0B84C6; box-shadow: 0 0 0 4px rgba(11,132,198,.16); translate: 0 -2px; }
        .profile-smart button { transition: translate .2s, box-shadow .2s, background-color .2s; }
        .profile-smart button:hover:not(:disabled) { translate: 0 -2px; }
        @media (prefers-reduced-motion: no-preference) {
          .profile-smart [data-profile-card] { animation: profile-in .5s cubic-bezier(.2,.7,.2,1) both; }
        }
        @keyframes profile-in { from { opacity: 0; transform: translateY(26px) scale(.98); } }
      `}</style>
    </div>
  );
}
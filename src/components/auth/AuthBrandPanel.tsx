"use client";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import DoctorVisual from "./DoctorVisual";
const content = {
  login: {
    title: "Book Appointments & Care",
    description:
      "Take control of your health journey with verified doctors and instant booking.",
    variant: "card" as const,
    features: ["Appointment tracking", "Trusted doctors", "Healthcare access"],
  },
  register: {
    title: "Join SolvMed today.",
    description: "Find trusted doctors and manage your healthcare journey.",
    variant: "circle" as const,
    features: [
      "Easy appointment booking",
      "Trusted professionals",
      "Better healthcare",
    ],
  },
};
export default function AuthBrandPanel() {
  const pathname = usePathname();
  const mode = pathname.startsWith("/register") ? "register" : "login";
  const c = content[mode];
  return (
    <aside className="hidden min-h-[560px] flex-col bg-gradient-to-br from-[#EAF4F9] to-[#E1ECF5] p-9 lg:flex">
      <span className="inline-flex w-fit rounded-full bg-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#0F2A4A]">
        Welcome to SolvMed
      </span>
      <h2 className="mt-4 font-display text-[40px] uppercase leading-[1.05] text-[#0F2A4A]">
        {c.title}
      </h2>
      <p className="mt-3 max-w-[330px] text-[14px] leading-relaxed text-slate-600">
        {c.description}
      </p>
      <div className="flex flex-1 items-center justify-center py-8">
        {mode === "login" ? (
          <div className="w-full space-y-2.5 text-white">
            {[
              ["Find a specialist", "Choose a department that matches your need."],
              ["Book a visit", "Pick a date and time that suit you."],
              ["Keep your records", "See your visit history in one account."],
              ["Ask Pippa", "Get guidance on which doctor to see. Not a diagnosis."],
            ].map(([title, text], i) => (
              <div key={title} style={{ animation: `auth-rise 0.5s ease ${i * 0.12}s both` }} className="flex gap-3 rounded-2xl border border-white/20 bg-white/10 p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#0A2D4D]">{i + 1}</span>
                <span>
                  <span className="block text-sm font-bold">{title}</span>
                  <span className="block text-xs leading-5 text-white/80">{text}</span>
                </span>
              </div>
            ))}
            <p className="pt-1 text-xs text-white/80">Medical emergency? Call <a href="tel:999" className="font-bold underline">999</a>.</p>
            <style>{"@keyframes auth-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }"}</style>
          </div>
        ) : (
          <DoctorVisual variant={c.variant} />
        )}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[#0F2A4A]">
        {c.features.map((feature) => (
          <li key={feature} className="flex items-center gap-1.5">
            <Check size={13} className="text-[#0B84C6]" />
            {feature}
          </li>
        ))}
      </ul>
    </aside>
  );
}
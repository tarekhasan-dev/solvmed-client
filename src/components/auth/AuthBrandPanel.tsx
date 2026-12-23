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
        <DoctorVisual variant={c.variant} />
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
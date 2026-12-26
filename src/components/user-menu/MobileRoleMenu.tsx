"use client";
import Link from "next/link";
import type { UserRole } from "@/lib/auth";
import { getRoleMenu } from "./menuConfig";
import { menuIcons } from "./menuIcons";
export default function MobileRoleMenu({ role }: { role: UserRole }) {
  return (
    <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
      {getRoleMenu(role).map((section) => (
        <section key={section.title}>
          <p className="mb-1.5 px-2 text-[10px] font-bold tracking-[0.14em] text-slate-400">{section.title}</p>
          {section.items.map((item) => {
            const Icon = menuIcons[item.icon] ?? menuIcons["user-round"];
            return (
              <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold hover:bg-sky-50">
                <Icon size={17} className="text-[#0B6FAE]" />
                {item.label}
              </Link>
            );
          })}
        </section>
      ))}
    </div>
  );
}
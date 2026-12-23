import type { ReactNode } from "react";
import AuthNavbar from "./AuthNavbar";
import AuthBrandPanel from "./AuthBrandPanel";
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[#FDF9F3] pb-12">
      <AuthNavbar />
      <div className="mx-auto mt-8 w-full max-w-[940px] px-4 sm:mt-10">
        <div className="grid overflow-hidden rounded-[32px] border border-slate-200/80 bg-white shadow-[0_30px_80px_rgba(15,42,74,0.10)] lg:grid-cols-2">
          <AuthBrandPanel />
          <section className="px-6 py-9 sm:px-10">{children}</section>
        </div>
      </div>
    </main>
  );
}
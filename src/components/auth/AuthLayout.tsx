"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
const styles = `
.auth-form div:has(> a[href="/login"] + a[href="/register"]) { display: none; }
.auth-form h1 { text-align: center; text-transform: none; font-size: 2rem; font-weight: 800; }
.auth-form h1 + p { text-align: center; }
.auth-form input:not([type="checkbox"]) { border-radius: 10px; border: 1px solid transparent; background: #eef0f6; }
.auth-form input:not([type="checkbox"]):focus { border-color: #6d28d9; }
.auth-form button[type="submit"] { display: flex; width: 100%; justify-content: center; border-radius: 10px; font-weight: 700; color: #fff; background: linear-gradient(135deg, #3b2f73, #6d28d9); }
.auth-form button[type="submit"]:hover { filter: brightness(1.12); }
.auth-card { zoom: 0.85; }
html { scrollbar-width: none; } html::-webkit-scrollbar { display: none; }
/* polish */
.auth-form button[type="submit"] { text-transform: none; }
@media (min-width: 1024px) {
  .auth-form p:has(> a[href="/register"]), .auth-form p:has(> a[href="/login"]) { display: none; }
}
@keyframes panel-text { from { opacity: 0; transform: translateX(var(--from)); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .auth-card * { transition: none !important; animation: none !important; } }
`;
export default function AuthLayout({ children }: { children: ReactNode }) {
  const register = usePathname().startsWith("/register");
  const slide = "transition-all duration-700 ease-in-out";
  return (
    <main className="min-h-screen bg-[#eceef6] px-4 py-4">
      <style>{styles}</style>
      <header className="mx-auto mb-4 flex max-w-[920px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold text-[#0f2a4a]">
          <img src="/images/solvmed-mark-purple.png" alt="" className="h-9 w-9" /> SolvMed
        </Link>
        <Link href="/" className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-[#0f2a4a] transition hover:border-[#6d28d9] hover:text-[#6d28d9]">Back to home</Link>
      </header>
      <div className="auth-card relative mx-auto flex min-h-[520px] w-full max-w-[920px] overflow-hidden rounded-[30px] bg-white shadow-[0_30px_70px_rgba(15,42,74,0.22)]">
        <section className={`auth-form flex w-full flex-col justify-center px-6 py-7 sm:px-12 lg:w-1/2 ${slide} ${register ? "lg:translate-x-full" : "lg:translate-x-0"}`}>
          {children}
        </section>
        <aside className={`absolute inset-y-0 left-0 z-10 hidden w-1/2 items-center justify-center rounded-[30px] bg-gradient-to-br from-[#0f2a4a] via-[#3b2f73] to-[#6d4c9f] p-6 text-center text-white lg:flex ${slide} ${register ? "translate-x-0" : "translate-x-full"}`}>
          <div key={register ? "register" : "login"} style={{ ["--from" as string]: register ? "-60px" : "60px", animation: "panel-text 0.7s ease 0.15s both" }}>
            <div className="mx-auto w-full max-w-[300px] rounded-3xl bg-white p-5 text-left text-[#0f2a4a] shadow-2xl">
              {register ? (
                <ol className="space-y-4">
                  {["Create your account", "Find a specialist", "Book your visit"].map((step, i) => (
                    <li key={step} className="flex items-center gap-3 text-sm font-bold">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#6d28d9] text-white">{i + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              ) : (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sample appointment</p>
                  <p className="mt-1 text-lg font-extrabold">Cardiology visit</p>
                  <svg viewBox="0 0 260 60" className="mt-3 w-full" aria-hidden="true">
                    <path d="M0 35 H70 L82 12 L98 54 L112 22 L124 35 H180 L192 18 L204 46 L214 35 H260" fill="none" stroke="#6d28d9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold">
                    <span className="rounded-xl bg-sky-50 px-3 py-2">Pick a date</span>
                    <span className="rounded-xl bg-violet-50 px-3 py-2">Pick a time</span>
                  </div>
                </>
              )}
            </div>
            <h2 className="mt-5 text-3xl font-extrabold">{register ? "Welcome to SolvMed" : "New to SolvMed?"}</h2>
            <p className="mx-auto mt-3 max-w-[260px] text-sm leading-6 text-white/85">
              {register ? "Already have an account? Sign in to manage your visits." : "Sign up to find doctors and book your visits."}
            </p>
            <Link href={register ? "/login" : "/register"} className="mt-7 inline-block rounded-lg border border-white px-10 py-3 text-sm font-bold transition hover:bg-white hover:text-[#3b2f73]">
              {register ? "Sign In" : "Sign Up"}
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
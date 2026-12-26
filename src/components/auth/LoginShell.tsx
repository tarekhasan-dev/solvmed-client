"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import { motion, MotionConfig } from "framer-motion";
const font = Plus_Jakarta_Sans({ subsets: ["latin"] });
const without = ["Long queues at the clinic", "Not sure which doctor to see", "Reports lost in paper files"];
const withUs = ["Book a slot from home", "Pippa suggests a department", "Visit history in one place"];
const styles = `
.login-dark * { font-family: inherit !important; }
.login-dark section > div > div:first-child { display: none; }
.login-dark section h1 { color: #fff; text-align: center; text-transform: none; font-size: 3rem; font-weight: 800; letter-spacing: -0.02em; line-height: 1.1; }
.login-dark section h1 + p { color: #d8d6f0; text-align: center; font-size: 1.05rem; margin-top: 1rem; }
.login-dark section label { color: #fff; text-transform: none; letter-spacing: 0; font-size: 1rem; font-weight: 600; }
.login-dark section input { height: 58px; border-radius: 999px; background: #2c2b63; border: 1px solid rgba(255,255,255,.3); color: #fff; font-size: 1rem; padding-left: 1.5rem; }
.login-dark section input:focus { border-color: #c084fc; }
.login-dark section input:-webkit-autofill { -webkit-text-fill-color: #fff; -webkit-box-shadow: 0 0 0 40px #2c2b63 inset; }
.login-dark section button[type="submit"] { height: 58px; border-radius: 999px; text-transform: none; font-size: 1.1rem; font-weight: 700; background: linear-gradient(90deg, #6d28d9, #2563eb); box-shadow: 0 14px 34px rgba(37, 99, 235, .35); }
.login-dark section button[type="submit"]:hover { filter: brightness(1.1); }
.login-dark section p { color: #d8d6f0; font-size: 1rem; }
.login-dark section p a { color: #f9a8d4; font-weight: 700; }
`;
function List({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <div className={`absolute inset-0 p-5 ${tone}`}>
      <p className={`w-fit rounded-full bg-black/60 px-3 py-1 text-xs font-bold ${title === "With SolvMed" ? "ml-auto" : ""}`}>{title}</p>
      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <p key={item} className="rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white">{item}</p>
        ))}
      </div>
    </div>
  );
}
export default function LoginShell({ children }: { children: ReactNode }) {
  const loop = { duration: 7, repeat: Infinity, ease: "easeInOut" as const };
  return (
    <MotionConfig reducedMotion="user">
      <main className={`${font.className} login-dark min-h-screen bg-[linear-gradient(135deg,#0f2a4a_0%,#3b2f73_55%,#6d4c9f_100%)] text-white`}>
        <style>{styles}</style>
        <header className="border-b border-white/20 bg-white/5">
          <div className="mx-auto flex h-[86px] max-w-[1480px] items-center justify-between px-6">
            <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold">
              <img src="/images/solvmed-mark-purple.png" alt="" className="h-10 w-10" /> SolvMed
            </Link>
            <nav className="flex items-center gap-9 font-semibold">
              <Link href="/#specialties" className="hidden sm:block">Specialties</Link>
              <Link href="/#ai-assistant" className="hidden sm:block">AI Assistant</Link>
              <Link href="/#faqs" className="hidden sm:block">FAQs</Link>
              <Link href="/register">Sign Up</Link>
            </nav>
          </div>
        </header>
        <div className="mx-auto grid max-w-[1320px] items-center gap-20 px-6 py-10 lg:grid-cols-2">
          <div className="hidden max-w-[580px] lg:block">
            <h2 className="text-[52px] font-extrabold leading-[1.08] tracking-tight">Book your care <span className="text-[#f9a8d4]">the simpler way.</span></h2>
            <p className="mt-5 text-lg leading-7 text-[#d8d6f0]">Find verified doctors, pick a time that suits you and keep your health records together.</p>
            <p className="mt-5 text-2xl font-bold">SolvMed. Your Care Partner.</p>
            <div className="mt-8 rounded-[30px] border border-white/20 bg-white/5 p-4">
              <div className="relative h-[320px] overflow-hidden rounded-2xl bg-[#27306a]">
                <List title="With SolvMed" items={withUs} tone="bg-[#27306a]" />
                <motion.div className="absolute inset-0" animate={{ clipPath: ["inset(0 80% 0 0)", "inset(0 20% 0 0)", "inset(0 80% 0 0)"] }} transition={loop}>
                  <List title="Without SolvMed" items={without} tone="bg-[#4a2f6b]" />
                </motion.div>
                <motion.span className="absolute inset-y-0 w-0.5 bg-[#f0d9ff]" animate={{ left: ["20%", "80%", "20%"] }} transition={loop} />
              </div>
            </div>
          </div>
          <section className="mx-auto w-full max-w-[505px]">{children}</section>
        </div>
      </main>
    </MotionConfig>
  );
}
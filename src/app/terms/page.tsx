import Link from "next/link";
import Navbar from "@/components/home/Navbar";
const sections = [
  ["Using SolvMed", "Give correct information and keep your password private."],
  ["Medical advice", "SolvMed and its AI assistant give guidance only. They do not diagnose or replace a doctor."],
  ["Emergencies", "In a medical emergency, call 999 or go to the nearest hospital."],
  ["About this project", "SolvMed is a student project. Features and sample profiles are for demonstration."],
];
export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#F4F8FB] px-4 pb-16 pt-32 text-[#0A2D4D]">
      <div id="auth-nav"><Navbar /></div>
      <article className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold">Terms of Service</h1>
        {sections.map(([heading, text]) => (
          <section key={heading} className="mt-6">
            <h2 className="text-lg font-bold">{heading}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">{text}</p>
          </section>
        ))}
        <Link href="/" className="mt-8 inline-block text-sm font-bold text-[#0B6FAE]">Back to home</Link>
      </article>
    </main>
  );
}
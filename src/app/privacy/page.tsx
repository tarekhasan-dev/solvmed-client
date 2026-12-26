import Link from "next/link";
import Navbar from "@/components/home/Navbar";
const sections = [
  ["What we collect", "Your name, email, account type and the details you add to your profile."],
  ["How we use it", "To create your account, sign you in and help you use SolvMed services."],
  ["Storage in your browser", "A sign-in token is kept in your browser so that you stay logged in."],
  ["About this project", "SolvMed is a student project. Please do not enter sensitive medical information."],
];
export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#F4F8FB] px-4 pb-16 pt-32 text-[#0A2D4D]">
      <div id="auth-nav"><Navbar /></div>
      <article className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold">Privacy Policy</h1>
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
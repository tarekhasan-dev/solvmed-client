import Link from "next/link";
import { Ambulance, BadgeCheck, CalendarCheck, ChevronRight, Clock, FlaskConical, Home, Mail, MapPin, Phone, ShieldCheck, Sparkles } from "lucide-react";
const quick = [["Home", "/"], ["Find Specialists", "/doctors"], ["Specialties", "/specialties"], ["Health Packages", "/health-packages"], ["Clinics", "/clinics"], ["AI Assistant", "/ai-assistant"], ["Contact Us", "/contact"]];
const care = [["Specialist Consultation", "/doctors"], ["Lab Diagnostics", "/services"], ["Radiology & Imaging", "/services"], ["Diet & Dental Care", "/services"], ["Home Sample Collection", "/services"], ["Health Screening Packages", "/health-packages"]];
const badges = [
  { label: "Specialist Search", Icon: BadgeCheck },
  { label: "Visit Planning", Icon: ShieldCheck },
  { label: "AI Guidance", Icon: Sparkles },
];
// Add your own links here
const socials = [
  { name: "Facebook", href: "", path: "M14 8h3V4h-3c-3 0-5 2-5 5v2H6v4h3v7h4v-7h3l1-4h-4V9c0-.6.4-1 1-1z" },
  { name: "YouTube", href: "", path: "M4 6h16a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2zm6 3v6l5-3z" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/tarekhasan-dev/", path: "M4 9h4v12H4zM4 3h4v4H4zM10 9h4v2c1-3 7-3 7 2v8h-4v-7c0-2-3-2-3 0v7h-4z" },
  { name: "Instagram", href: "", path: "M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm0 2a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3zm5 4a4 4 0 110 8 4 4 0 010-8zm0 2a2 2 0 100 4 2 2 0 000-4z" },
  { name: "X", href: "", path: "M3 3h5l4.5 6.2L18 3h2.5l-6.8 7.8L21 21h-5l-4.9-6.8L5 21H2.5l7.4-8.5zM6.5 4.8l10.5 14.4h1.5L8 4.8z" },
  { name: "GitHub", href: "https://github.com/tarekhasan-dev", path: "M12 2a10 10 0 00-3 19.500V18c-3 .5-3.500-1.500-4.500-2 1-.5 2 1.500 4.500 1l.5-1.500C6 15 4.500 13.500 4.500 10.500c0-1 .5-2 1-2.500-.2-.5-.4-1.500.2-3 1 0 2.300 1 2.800 1.300a12 12 0 017 0C16 6 17.300 5 18.300 5c.6 1.500.4 2.500.2 3 .5.5 1 1.500 1 2.500 0 3-1.500 4.500-5 5l.5 1.500v4.500A10 10 0 0012 2z" },
];
function Heading({ children }: { children: React.ReactNode }) {
  return (<><h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">{children}</h3><span className="mb-4 mt-2 block h-0.5 w-8 bg-[#0B6FAE]" /></>);
}
function Column({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <Heading>{title}</Heading>
      {links.map(([label, href]) => (
        <Link key={label} href={href} className="mb-3 flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#0B6FAE]"><ChevronRight size={14} className="shrink-0 text-[#0B6FAE]" />{label}</Link>
      ))}
    </div>
  );
}
export default function Footer() {
  return (
    <footer className="bg-[#E6F1F9] px-4 py-8 text-slate-600">
      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-12">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0B6FAE] text-white"><Ambulance size={22} /></span>
            <div>
              <h2 className="text-base font-extrabold uppercase text-slate-900">Need diagnostics or a specialist consultation?</h2>
              <p className="mt-1 text-sm">Find doctors, plan your visit and get AI guidance across Dhaka</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-bold">
            <a href="tel:999" className="flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 py-2.5 text-rose-700"><Phone size={15} /> Emergency: 999</a>
            <Link href="/doctors" className="flex items-center gap-2 rounded-full bg-[#0B6FAE] px-5 py-2.5 text-white"><CalendarCheck size={15} /> Book Appointment</Link>
            <Link href="/services" className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-slate-800"><Home size={15} /> Home Sample</Link>
          </div>
        </div>
        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_1.1fr_1.1fr]">
          <div>
            <Link href="/" className="flex items-center gap-3">
              <img src="/images/solvmed-mark-purple.png" alt="" className="h-12 w-12 rounded-2xl bg-white p-1.5" />
              <span className="text-2xl font-extrabold text-slate-900">SolvMed</span>
            </Link>
            <p className="mt-4 text-sm leading-7">SolvMed is a healthcare booking platform that helps patients in Dhaka find specialist doctors, plan visits and keep health records in one place.</p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold">
              {badges.map(({ label, Icon }) => <span key={label} className="flex items-center gap-1.5 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-[#0B6FAE]"><Icon size={12} />{label}</span>)}
            </div>
            <p className="mb-3 mt-5 text-[11px] font-bold uppercase tracking-widest">Connect with us</p>
            <div className="flex gap-2.5">
              {socials.filter((s) => s.href || ["Facebook", "Instagram", "X"].includes(s.name)).map(({ name, href, path }) => (
                <a key={name} href={href || undefined} target="_blank" rel="noreferrer" aria-label={name} className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-[#0B6FAE] hover:bg-sky-200">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path fillRule="evenodd" d={path} /></svg>
                </a>
              ))}
            </div>
          </div>
          <Column title="Quick links" links={quick} />
          <Column title="Our services" links={care} />
          <div>
            <Heading>Visit &amp; contact</Heading>
            <ul className="space-y-4 text-sm [&_li]:flex [&_li]:gap-3 [&_svg]:mt-0.5 [&_svg]:shrink-0 [&_svg]:text-[#0B6FAE]">
              <li><MapPin size={17} />Gulshan, Dhanmondi, Banani, Uttara, Mirpur and Mohammadpur, Dhaka</li>
              <li><Clock size={17} />Usual chamber hours: 10 AM - 1 PM and 5 PM - 9 PM. Days differ by doctor.</li>
              <li><FlaskConical size={17} /><Link href="/services">Test info: view services</Link></li>
              <li><Ambulance size={17} /><a href="tel:999">Emergency &amp; ambulance: 999</a></li>
              <li><Mail size={17} /><Link href="/contact">Send us a message</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs">
          <p>&copy; 2026 <strong className="text-slate-900">SolvMed</strong>. All rights reserved.</p>
          <p><Link href="/privacy" className="underline">Privacy Policy</Link> &bull; <Link href="/terms" className="underline">Terms of Service</Link></p>
          <p>Developed by <strong className="text-slate-900">Tarek Hasan</strong></p>
        </div>
      </div>
      <p className="mx-auto max-w-6xl border-t border-slate-200 px-4 py-4 text-center text-xs text-slate-500"><strong>Health disclaimer:</strong> SolvMed provides general information and appointment booking. It does not replace medical advice, diagnosis or treatment. In an emergency, call 999.</p>
    </footer>
  );
}
export { Footer };
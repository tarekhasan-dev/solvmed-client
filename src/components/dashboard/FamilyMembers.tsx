"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Activity, Download, Droplet, HeartPulse, Pencil, Phone, ShieldAlert, Trash2, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { toast } from "sonner";
type Row = Record<string, string>;
const relations = ["Father", "Mother", "Spouse", "Child", "Sibling", "Other"];
const groups = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const colors = ["#0A2D4D", "#6d28d9", "#0f766e", "#0369a1", "#b45309", "#be185d"];
const field = "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-violet-300";
const ageOf = (date: string) => {
  const born = new Date(date);
  const now = new Date();
  const early = now.getMonth() < born.getMonth() || (now.getMonth() === born.getMonth() && now.getDate() < born.getDate());
  return now.getFullYear() - born.getFullYear() - (early ? 1 : 0);
};
const advice = (age: number) =>
  age < 5 ? "Follow the vaccine schedule and check growth."
    : age < 18 ? "Check eyes, teeth, height and weight yearly."
      : age < 40 ? "Check weight and blood pressure yearly."
        : age < 60 ? "Check sugar, pressure and cholesterol yearly."
          : "Regular check-up, eye test and fall prevention.";
function Panel({ title, color, icon: Icon, children }: { title: string; color: string; icon: typeof Users; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <h3 className="flex items-center gap-2 p-4 font-extrabold !text-white" style={{ background: color }}><Icon size={18} />{title}</h3>
      <div className="p-4 text-xs leading-relaxed">{children}</div>
    </section>
  );
}
function Family({ email }: { email: string }) {
  const key = `solvmed_${email}_family`;
  const [rows, setRows] = useState<Row[]>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? "[]"); } catch { return []; }
  });
  const [editing, setEditing] = useState<Row | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const save = (next: Row[]) => {
    setRows(next);
    localStorage.setItem(key, JSON.stringify(next));
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Row;
    save(editing ? rows.map((r) => (r.id === editing.id ? { ...r, ...data } : r)) : [...rows, { ...data, id: String(Date.now()) }]);
    setEditing(null);
    e.currentTarget.reset();
  };
  const download = () => {
    const text = rows.map((r) => [`${r.name} (${r.type})`, `Born: ${r.date}`, `Blood: ${r.blood || "-"}`, `Allergy: ${r.allergy || "-"}`, `Condition: ${r.condition || "-"}`, `Medicine: ${r.medicine || "-"}`, `Phone: ${r.phone || "-"}`, `Notes: ${r.info || "-"}`].join("\n")).join("\n\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = "family-health.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const shown = rows.filter((r) => (filter === "All" || r.type === filter) && Object.values(r).join(" ").toLowerCase().includes(query.toLowerCase()));
  const stats = [
    ["Family members", rows.length],
    ["Children", rows.filter((r) => ageOf(r.date) < 18).length],
    ["Seniors (60+)", rows.filter((r) => ageOf(r.date) >= 60).length],
    ["With allergy", rows.filter((r) => r.allergy).length],
  ];
  const inputs = [["allergy", "Allergy"], ["condition", "Long-term condition"], ["medicine", "Regular medicine"], ["phone", "Phone number"], ["info", "Other notes"]];
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 text-[#0A2D4D]">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] bg-gradient-to-br from-[#0A2D4D] to-[#6d28d9] p-7 text-white">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-extrabold !text-white"><Users /> Family Members</h1>
          <p className="mt-2 text-sm !text-white/80">Health details of your family, saved only on this browser.</p>
        </div>
        <button type="button" onClick={download} className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0A2D4D]"><Download size={16} /> Download</button>
      </header>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm"><p className="text-2xl font-extrabold">{value}</p><p className="text-xs text-slate-500">{label}</p></div>
        ))}
      </div>
      <form key={editing?.id ?? "new"} onSubmit={submit} className="grid items-end gap-3 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
        <h2 className="font-extrabold sm:col-span-2 lg:col-span-3">{editing ? `Edit ${editing.name}` : "Add a family member"}</h2>
        <label className="text-xs font-bold">Name<input name="name" required autoComplete="off" defaultValue={editing?.name} className={field} /></label>
        <label className="text-xs font-bold">Relation<select name="type" defaultValue={editing?.type} className={field}>{relations.map((r) => <option key={r}>{r}</option>)}</select></label>
        <label className="text-xs font-bold">Date of birth<input name="date" type="date" required max={new Date().toLocaleDateString("en-CA")} defaultValue={editing?.date} className={field} /></label>
        <label className="text-xs font-bold">Blood group<select name="blood" defaultValue={editing?.blood} className={field}>{groups.map((g) => <option key={g} value={g}>{g || "Not known"}</option>)}</select></label>
        {inputs.map(([name, label]) => (
          <label key={name} className="text-xs font-bold">{label}<input name={name} autoComplete="off" defaultValue={editing?.[name]} className={field} /></label>
        ))}
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <button type="submit" className="flex-1 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#2563eb] py-3 text-sm font-bold text-white">{editing ? "Save changes" : "Add member"}</button>
          {editing && <button type="button" onClick={() => setEditing(null)} className="rounded-full bg-slate-100 px-6 text-sm font-bold">Cancel</button>}
        </div>
      </form>
      <div className="flex flex-wrap gap-2">
        <input type="search" name="family-search" autoComplete="off" aria-label="Search family" placeholder="Search name, blood group, allergy" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-56 flex-1 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm" />
        {["All", ...relations].map((r) => (
          <button key={r} type="button" aria-pressed={filter === r} onClick={() => setFilter(r)} className={`rounded-full px-4 py-2 text-xs font-bold ${filter === r ? "bg-[#0A2D4D] text-white" : "border border-slate-200 bg-white"}`}>{r}</button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((r) => (
          <article key={r.id} className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center gap-3 p-4 text-white" style={{ background: colors[relations.indexOf(r.type)] ?? colors[0] }}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 font-extrabold">{r.name.charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-extrabold !text-white">{r.name}</p>
                <p className="text-xs !text-white/80">{r.type} {"\u00B7"} {ageOf(r.date)} years</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-rose-700">{r.blood || "?"}</span>
            </div>
            <dl className="flex-1 space-y-2 p-4 text-xs">
              {inputs.map(([name, label]) => (
                <div key={name} className="flex justify-between gap-3 border-b border-slate-100 pb-2"><dt className="text-slate-500">{label}</dt><dd className="break-all text-right font-bold">{r[name] || "-"}</dd></div>
              ))}
              <p className="rounded-xl bg-sky-50 p-3 font-semibold">{advice(ageOf(r.date))}</p>
            </dl>
            <div className="flex gap-2 border-t border-slate-100 p-3 text-xs font-bold">
              {r.phone && <a href={`tel:${r.phone}`} className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-2 text-emerald-700"><Phone size={13} /> Call</a>}
              <button type="button" onClick={() => { setEditing(r); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-2"><Pencil size={13} /> Edit</button>
              <button type="button" onClick={() => { toast(`Delete ${r.name}?`, { action: { label: "Delete", onClick: () => { save(rows.filter((x) => x.id !== r.id)); setEditing(null); } } }); }} className="ml-auto flex items-center gap-1 rounded-full bg-red-50 px-3 py-2 text-red-600"><Trash2 size={13} /> Delete</button>
            </div>
          </article>
        ))}
      </div>
      {!shown.length && <p className="rounded-3xl bg-white p-8 text-center text-sm text-slate-500">No family member to show.</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Panel title="Blood donation" color="#be123c" icon={Droplet}>
          {[["O-", "Gives to all groups"], ["O+", "Gives to O+, A+, B+, AB+"], ["A-", "Gives to A-, A+, AB-, AB+"], ["A+", "Gives to A+, AB+"], ["B-", "Gives to B-, B+, AB-, AB+"], ["B+", "Gives to B+, AB+"], ["AB-", "Gives to AB-, AB+"], ["AB+", "Gives to AB+ only"]].map(([g, text]) => (
            <p key={g} className="border-b border-slate-100 py-1"><strong>{g}</strong>: {text}</p>
          ))}
          <p className="mt-2 text-slate-500">For red cells. The hospital always cross-matches first.</p>
        </Panel>
        <Panel title="Family history" color="#6d28d9" icon={Activity}>
          <p>Tell your doctor if close relatives have had:</p>
          <ul className="mt-2 list-disc space-y-1 pl-4"><li>Diabetes</li><li>High blood pressure</li><li>Heart disease or stroke</li><li>Cancer</li><li>Thalassaemia</li><li>Kidney disease</li></ul>
        </Panel>
        <Panel title="Care at home" color="#0f766e" icon={HeartPulse}>
          <ul className="list-disc space-y-2 pl-4"><li>Keep medicines away from children.</li><li>Check expiry dates regularly.</li><li>Do not share prescriptions.</li><li>Help elders take medicine on time.</li><li>Keep old reports together.</li></ul>
        </Panel>
        <Panel title="Emergency" color="#b91c1c" icon={ShieldAlert}>
          <a href="tel:999" className="block rounded-xl bg-rose-50 p-3 font-bold text-rose-700">999: Ambulance, police, fire</a>
          <a href="tel:16263" className="mt-2 block rounded-xl bg-sky-50 p-3 font-bold">16263: Health helpline</a>
          <p className="mt-3">Go to hospital at once for chest pain, trouble breathing, face drooping or heavy bleeding.</p>
        </Panel>
      </div>
    </div>
  );
}
export default function FamilyMembers() {
  const [email, setEmail] = useState("");
  useEffect(() => {
    getCurrentUser().then((r) => r.user && setEmail(r.user.email)).catch(() => {});
  }, []);
  return email ? <Family key={email} email={email} /> : <p className="p-10 text-center text-sm text-slate-500">Loading...</p>;
}
"use client";
import { useState } from "react";
import { Check, Minus, Search, Utensils } from "lucide-react";
type Props = {
  group: string;
  color: string;
  plans: Record<string, { tests: readonly string[] }>;
  panels: Record<string, readonly [string, string, readonly string[]]>;
};
const box = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm";
const clock = (minutes: number) => new Date(2000, 0, 1, 0, (minutes + 1440) % 1440).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
export default function SmartTools({ group, color, plans, panels }: Props) {
  const [time, setTime] = useState("08:00");
  const [query, setQuery] = useState("");
  const [hours, minutes] = time.split(":").map(Number);
  const sample = hours * 60 + minutes;
  const word = query.trim().toLowerCase();
  const found = word
    ? Object.entries(panels).flatMap(([id, [title, , tests]]) =>
        tests.filter((test) => `${test} ${title}`.toLowerCase().includes(word)).map((test) => ({ test, title, inside: plans[group].tests.includes(id) })))
    : [];
  return (
    <div className="space-y-4">
      <section className={box}>
        <h3 className="flex items-center gap-2 text-lg font-extrabold"><Utensils size={19} /> Fasting planner</h3>
        <label className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm font-bold">
          When will you give the sample?
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2" />
        </label>
        {time && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[["Earliest last meal", clock(sample - 720)], ["Latest last meal", clock(sample - 480)], ["Sample time", clock(sample)]].map(([label, value], i) => (
              <div key={label} style={i === 2 ? { background: color } : undefined} className={`rounded-2xl p-4 text-center ${i === 2 ? "text-white" : "bg-slate-50"}`}>
                <p className="text-xl font-extrabold">{value}</p>
                <p className="text-xs opacity-70">{label}</p>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-slate-500">Based on 8 to 12 hours of fasting. If you have diabetes or take medicine, ask your doctor first.</p>
      </section>
      <section className={box}>
        <h3 className="flex items-center gap-2 text-lg font-extrabold"><Search size={19} /> Is my test included?</h3>
        <input aria-label="Find a test" placeholder="Type a test name, e.g. HbA1c" value={query} onChange={(e) => setQuery(e.target.value)} className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#0B6FAE]" />
        <div className="mt-3 space-y-2">
          {found.slice(0, 6).map((item) => (
            <p key={`${item.title}${item.test}`} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm">
              <span><strong>{item.test}</strong> <span className="text-xs text-slate-500">{item.title}</span></span>
              <span className={`shrink-0 text-xs font-bold ${item.inside ? "text-emerald-700" : "text-rose-600"}`}>{item.inside ? "Included" : "Not included"}</span>
            </p>
          ))}
          {word && !found.length && <p className="text-sm text-slate-500">Not in this list. Ask the center.</p>}
        </div>
      </section>
      <section className={`${box} overflow-x-auto`}>
        <h3 className="text-lg font-extrabold">Compare package types</h3>
        <table className="mt-3 w-full min-w-[420px] text-xs">
          <thead>
            <tr>
              <th className="p-2 text-left">Test group</th>
              {Object.keys(plans).map((name) => <th key={name} style={name === group ? { background: color } : undefined} className={`rounded-t-xl p-2 ${name === group ? "text-white" : ""}`}>{name}</th>)}
            </tr>
          </thead>
          <tbody>
            {Object.entries(panels).map(([id, [title]]) => (
              <tr key={id} className="border-t border-slate-100">
                <td className="p-2 font-bold">{title}</td>
                {Object.entries(plans).map(([name, plan]) => (
                  <td key={name} className={`p-2 ${name === group ? "bg-slate-50" : ""}`}>
                    {plan.tests.includes(id) ? <Check size={15} aria-label="Included" className="mx-auto text-emerald-600" /> : <Minus size={15} aria-label="Not included" className="mx-auto text-slate-300" />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
type Row = Record<string, string>;
const card = "min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
const colors = ["#2563eb", "#e11d8f", "#f97316", "#0f766e", "#7c3aed"];
const methods = ["Cash", "bKash", "Nagad", "Card", "Bank"];
const categories = ["Consultation", "Test", "Medicine", "Other"];
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const money = (n: number) => `\u09F3${Math.round(n).toLocaleString("en-IN")}`;
const total = (list: Row[]) => list.reduce((sum, r) => sum + Number(r.amount || 0), 0);
export default function PaymentInsights({ rows }: { rows: Row[] }) {
  const now = new Date();
  const year = String(now.getFullYear());
  const thisMonth = now.toLocaleDateString("en-CA").slice(0, 7);
  const spent = total(rows.filter((r) => r.date.startsWith(thisMonth)));
  const length = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const forecast = (spent / now.getDate()) * length;
  const all = total(rows);
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { id: date.toLocaleDateString("en-CA").slice(0, 7), label: date.toLocaleString("en-US", { month: "short" }) };
  });
  const cell = (category: string, month: string) => total(rows.filter((r) => r.type === category && r.date.startsWith(month)));
  const hottest = Math.max(1, ...categories.flatMap((c) => months.map((m) => cell(c, m.id))));
  let start = 0;
  const slices = methods.map((name, i) => {
    const sum = total(rows.filter((r) => (r.method || "Cash") === name));
    const share = all ? (sum / all) * 100 : 0;
    const slice = { name, sum, share, color: colors[i], from: start, to: start + share };
    start += share;
    return slice;
  });
  const donut = all ? `conic-gradient(${slices.map((s) => `${s.color} ${s.from}% ${s.to}%`).join(",")})` : "#e2e8f0";
  let running = 0;
  const cumulative = Array.from({ length: now.getMonth() + 1 }, (_, i) => {
    running += total(rows.filter((r) => r.date.startsWith(`${year}-${String(i + 1).padStart(2, "0")}`)));
    return running;
  });
  const points = cumulative.map((v, i) => `${cumulative.length > 1 ? (i / (cumulative.length - 1)) * 300 : 300},${90 - (v / (running || 1)) * 80}`).join(" ");
  const weekdays = days.map((name, i) => ({ name, sum: total(rows.filter((r) => new Date(`${r.date}T00:00`).getDay() === i)) }));
  const busiest = Math.max(1, ...weekdays.map((d) => d.sum));
  const payees = Object.entries(rows.reduce<Record<string, number>>((map, r) => ({ ...map, [r.name]: (map[r.name] ?? 0) + Number(r.amount || 0) }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const recent = [...rows].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const empty = <p className="py-6 text-center text-xs text-slate-400">Add a payment to see this.</p>;
  return (
    <div className="space-y-4">
      <section className="grid gap-3 rounded-3xl bg-gradient-to-r from-[#0A2D4D] via-[#1e3a8a] to-[#6d28d9] p-5 text-white sm:grid-cols-3">
        {[["Month forecast", money(forecast), "Estimate at your current pace"], ["Daily average", money(spent / now.getDate()), "This month"], ["This year", money(running), `${rows.filter((r) => r.date.startsWith(year)).length} payments`]].map(([label, value, note]) => (
          <div key={label} className="rounded-2xl bg-white/10 p-4">
            <p className="text-xs !text-white/70">{label}</p>
            <p className="mt-1 text-2xl font-extrabold !text-white">{value}</p>
            <p className="text-[11px] !text-white/60">{note}</p>
          </div>
        ))}
      </section>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <h2 className="font-extrabold">Spending heatmap</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] border-separate border-spacing-1 text-center text-[11px]">
              <thead><tr><th />{months.map((m) => <th key={m.id} className="text-slate-500">{m.label}</th>)}</tr></thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category}>
                    <th className="pr-2 text-left">{category}</th>
                    {months.map((m) => {
                      const value = cell(category, m.id);
                      const heat = value / hottest;
                      return <td key={m.id} className="rounded-lg px-1 py-3 font-bold" style={{ background: value ? `rgba(109, 40, 217, ${0.15 + heat * 0.85})` : "#f1f5f9", color: heat > 0.45 ? "#fff" : "#0A2D4D" }}>{value ? money(value) : "-"}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className={card}>
          <h2 className="font-extrabold">Payment methods</h2>
          <div className="mx-auto mt-4 flex h-36 w-36 items-center justify-center rounded-full" style={{ background: donut }}>
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-sm font-extrabold">{money(all)}</span>
          </div>
          <ul className="mt-4 space-y-1 text-xs">
            {slices.map((s) => (
              <li key={s.name} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} /><span className="flex-1">{s.name}</span><strong>{Math.round(s.share)}%</strong></li>
            ))}
          </ul>
        </section>
        <section className={`${card} lg:col-span-2`}>
          <h2 className="font-extrabold">Total spending in {year}</h2>
          {running ? <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="mt-4 h-40 w-full" role="img" aria-label={`Total so far ${money(running)}`}>
            <polygon points={`0,100 ${points} 300,100`} fill="#2563eb" opacity="0.12" />
            <polyline points={points} fill="none" stroke="#2563eb" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg> : empty}
          <p className="flex justify-between text-[11px] text-slate-500"><span>January</span><span>{now.toLocaleString("en-US", { month: "long" })}</span></p>
        </section>
        <section className={card}>
          <h2 className="font-extrabold">By weekday</h2>
          <div className="mt-4 space-y-2">
            {weekdays.map((d) => (
              <div key={d.name} title={money(d.sum)} className="flex items-center gap-2 text-[11px]">
                <span className="w-8 text-slate-500">{d.name}</span>
                <span className="h-2.5 flex-1 rounded-full bg-slate-100"><span className="block h-full rounded-full bg-teal-500" style={{ width: `${(d.sum / busiest) * 100}%` }} /></span>
                <strong className="w-16 text-right">{money(d.sum)}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <section className={card}>
          <h2 className="font-extrabold">Where most money went</h2>
          <ol className="mt-4 space-y-3">
            {payees.map(([name, sum], i) => (
              <li key={name} className="flex items-center gap-3 text-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white" style={{ background: colors[i] }}>{i + 1}</span>
                <span className="min-w-0 flex-1 truncate font-bold">{name}</span>
                <strong>{money(sum)}</strong>
              </li>
            ))}
          </ol>
          {!payees.length && empty}
        </section>
        <section className={card}>
          <h2 className="font-extrabold">Recent activity</h2>
          <ul className="mt-4 space-y-4 border-l-2 border-blue-100 pl-4">
            {recent.map((r) => (
              <li key={r.id} className="relative text-sm">
                <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-600" />
                <p className="flex justify-between gap-3 font-bold"><span className="min-w-0 truncate">{r.name}</span><span>{money(Number(r.amount))}</span></p>
                <p className="text-[11px] text-slate-500">{r.date} {"\u00B7"} {r.type}</p>
              </li>
            ))}
          </ul>
          {!recent.length && empty}
        </section>
      </div>
    </div>
  );
}
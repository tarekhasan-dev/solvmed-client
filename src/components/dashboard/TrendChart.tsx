const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SERIES = [
  { name: "Completed", color: "#2F6DB5", data: [135, 130, 225, 138, 163, 135, 88] },
  { name: "Rescheduled", color: "#8FB4D9", data: [30, 22, 50, 22, 38, 18, 25] },
  { name: "Cancelled", color: "#E58A8A", data: [15, 10, 30, 12, 15, 25, 10] },
];
const W = 600;
const H = 215;
const PL = 36;
const PR = 10;
const PT = 12;
const PB = 28;
const MAX = 240;
const innerW = W - PL - PR;
const innerH = H - PT - PB;
const baseY = PT + innerH;
const xAt = (i: number) => PL + (i * innerW) / (DAYS.length - 1);
const yAt = (v: number) => PT + innerH - (v / MAX) * innerH;
type Pt = { x: number; y: number };
function smoothPath(pts: Pt[]) {
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = Math.min(p1.y + (p2.y - p0.y) / 6, baseY);
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = Math.min(p2.y - (p3.y - p1.y) / 6, baseY);
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}
export default function TrendChart() {
  const completedPts = SERIES[0].data.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
  const areaPath = `${smoothPath(completedPts)} L ${xAt(6).toFixed(1)} ${baseY} L ${xAt(0).toFixed(1)} ${baseY} Z`;
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[17px] font-semibold text-[#0A2D4D]">
            Platform Appointment Trends
          </h3>
          <p className="mt-0.5 text-[12px] text-slate-500">
            Daily Appointments: Mon-Sun
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-slate-600">
          {SERIES.map((s) => (
            <span key={s.name} className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              {s.name}
            </span>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto"><svg
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto mt-3 h-auto w-full min-w-[460px] max-w-[760px]"
        role="img"
        aria-label="Weekly appointment trends chart"
      >
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2F6DB5" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#2F6DB5" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 60, 120, 180, 240].map((v) => (
          <g key={v}>
            <line
              x1={PL}
              x2={W - PR}
              y1={yAt(v)}
              y2={yAt(v)}
              stroke="#E2E8F0"
              strokeDasharray="3 4"
            />
            <text
              x={PL - 10}
              y={yAt(v) + 4}
              textAnchor="end"
              fontSize="11"
              fill="#64748B"
            >
              {v}
            </text>
          </g>
        ))}
        <path d={areaPath} fill="url(#trendFill)" />
        {[...SERIES].reverse().map((s) => {
          const pts = s.data.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
          const main = s.name === "Completed";
          return (
            <g key={s.name}>
              <path
                d={smoothPath(pts)}
                fill="none"
                stroke={s.color}
                strokeWidth={main ? 2.4 : 2}
                strokeLinecap="round"
              />
              {pts.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={main ? 4 : 3.2}
                  fill={s.color}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          );
        })}
        {DAYS.map((d, i) => (
          <text
            key={d}
            x={xAt(i)}
            y={H - 6}
            textAnchor="middle"
            fontSize="11.5"
            fill="#475569"
          >
            {d}
          </text>
        ))}
      </svg></div>
    </div>
  );
}
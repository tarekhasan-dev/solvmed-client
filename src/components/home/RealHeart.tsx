"use client";
import { motion } from "framer-motion";
const beat = { duration: 1.4, repeat: Infinity, repeatDelay: 0.25 };
const body = "M118 118C74 112 46 146 54 192C64 248 120 298 188 322C204 326 214 316 224 298C250 254 270 204 258 164C246 126 206 114 180 128C160 112 138 112 118 118Z";
export default function RealHeart() {
  return (
    <motion.svg viewBox="0 0 300 340" role="img" aria-label="Beating heart illustration" className="absolute left-1/2 top-1/2 -ml-[155px] -mt-[176px] h-[352px] w-[310px] drop-shadow-[0_28px_24px_rgba(120,10,30,0.35)]" animate={{ scale: [1, 1.07, 0.99, 1.04, 1] }} transition={beat}>
      <defs>
        <radialGradient id="rh-body" cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor="#F4706E" />
          <stop offset="0.35" stopColor="#D32C37" />
          <stop offset="0.72" stopColor="#98101F" />
          <stop offset="1" stopColor="#4E0610" />
        </radialGradient>
        <linearGradient id="rh-red" x1="0" x2="1">
          <stop offset="0" stopColor="#7C0D1B" />
          <stop offset="0.45" stopColor="#E2474C" />
          <stop offset="1" stopColor="#8B101F" />
        </linearGradient>
        <linearGradient id="rh-blue" x1="0" x2="1">
          <stop offset="0" stopColor="#2B3F78" />
          <stop offset="0.45" stopColor="#7C97D0" />
          <stop offset="1" stopColor="#33497F" />
        </linearGradient>
        <filter id="rh-soft"><feGaussianBlur stdDeviation="7" /></filter>
        <clipPath id="rh-clip"><path d={body} /></clipPath>
      </defs>
      <g fill="none" strokeLinecap="round">
        <path d="M82 40V150" stroke="url(#rh-blue)" strokeWidth="30" />
        <path d="M134 70L124 22M164 62L170 14M190 72L214 32" stroke="url(#rh-red)" strokeWidth="17" />
        <path d="M128 140V98C128 46 208 46 208 104V148" stroke="url(#rh-red)" strokeWidth="40" />
        <path d="M172 154C170 112 150 92 112 88M164 120C186 98 214 94 244 100" stroke="url(#rh-blue)" strokeWidth="28" />
      </g>
      <path d="M82 120C48 118 36 158 60 186C86 184 110 164 118 134C110 122 98 118 82 120Z" fill="#8E1322" />
      <path d="M208 122C244 112 270 136 260 166C238 176 212 162 198 140Z" fill="#B21E2C" />
      <path d={body} fill="url(#rh-body)" />
      <g clipPath="url(#rh-clip)">
        <ellipse cx="112" cy="166" rx="34" ry="22" fill="#FFC2B8" opacity="0.45" filter="url(#rh-soft)" transform="rotate(-30 112 166)" />
        <path d="M262 170C250 250 215 310 180 330C236 330 290 250 262 170Z" fill="#2E0309" opacity="0.55" filter="url(#rh-soft)" />
        <path d="M164 132C150 170 168 196 162 228C157 258 176 286 196 312" fill="none" stroke="#F1C27A" strokeWidth="13" opacity="0.45" />
        <g fill="none" strokeLinecap="round">
          <path d="M162 130C150 170 168 196 162 228C157 258 176 286 194 312" stroke="#E4545A" strokeWidth="6" />
          <path d="M160 170Q130 184 112 214T82 236M164 206Q192 216 208 244T232 262M162 244Q142 256 134 282M112 214Q112 232 122 248M208 244Q204 262 208 276" stroke="#E86A6C" strokeWidth="3" />
          <path d="M176 134C186 168 214 178 212 208C210 232 228 240 238 252M60 160C92 158 108 140 138 142M76 182Q100 196 98 220" stroke="#4A62A8" strokeWidth="4" opacity="0.85" />
          <path d="M84 198C92 244 136 290 180 310" stroke="#FF9A94" strokeWidth="7" opacity="0.25" />
        </g>
      </g>
      <path d="M132 96C134 64 170 54 190 68" fill="none" stroke="#FFB4AE" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
      {[[96, 176], [206, 150], [178, 262]].map(([x, y]) => (
        <g key={x}>
          <motion.circle cx={x} cy={y} fill="none" stroke="#fff" strokeWidth="2" animate={{ r: [6, 16], opacity: [0.9, 0] }} transition={beat} />
          <circle cx={x} cy={y} r="5.5" fill="#0B6FAE" stroke="#fff" strokeWidth="2" />
        </g>
      ))}
    </motion.svg>
  );
}
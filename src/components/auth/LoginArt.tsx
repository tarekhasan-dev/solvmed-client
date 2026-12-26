export default function LoginArt() {
  return (
    <aside className="relative hidden min-h-[600px] overflow-hidden rounded-[28px] lg:block">
      <svg viewBox="0 0 500 620" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6f4a72" />
            <stop offset="0.35" stopColor="#f2a987" />
            <stop offset="0.55" stopColor="#f8d79a" />
            <stop offset="1" stopColor="#b9a3d6" />
          </linearGradient>
        </defs>
        <rect width="500" height="620" fill="url(#sky)" />
        <circle cx="350" cy="210" r="62" fill="#fff4dc" />
        <path d="M0 380 Q120 270 250 360 T500 330 V620 H0 Z" fill="#8d74ad" />
        <path d="M0 440 Q150 360 300 440 T500 420 V620 H0 Z" fill="#5c4a82" />
        <path d="M0 520 Q170 440 330 520 T500 500 V620 H0 Z" fill="#2f2a4f" />
        <rect x="300" y="420" width="90" height="62" rx="6" fill="#f4f0fa" />
        <path d="M290 424 L345 388 L400 424 Z" fill="#c2607a" />
        <path d="M339 434 h12 v12 h12 v12 h-12 v12 h-12 v-12 h-12 v-12 h12 Z" fill="#c2607a" />
        <g fill="#1d1a36">
          <path d="M70 420 l26 70 h-52 Z M118 450 l22 60 h-44 Z M440 430 l24 66 h-48 Z" />
        </g>
      </svg>
      <p className="absolute bottom-8 left-8 right-8 text-2xl font-semibold text-white">Your health, all in one place.</p>
    </aside>
  );
}
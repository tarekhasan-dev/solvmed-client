"use client";
const hues = [350, 25, 48, 135, 188, 262, 305];
function light(el: HTMLElement, i: number) {
  el.getAnimations().forEach((a) => a.cancel());
  const color = `hsl(${hues[i % hues.length]} 90% 62%)`;
  const tilt = i % 2 ? 9 : -9;
  el.animate(
    [
      { color: "#fff", transform: "rotate(0deg)", offset: 0 },
      { color, transform: `rotate(${tilt}deg) translateY(-4px)`, offset: 0.08 },
      { color, transform: `rotate(${-tilt / 2}deg)`, offset: 0.16 },
      { color, transform: "rotate(0deg)", offset: 0.25 },
      { color, offset: 0.65 },
      { color: "#fff", transform: "rotate(0deg)", offset: 1 },
    ],
    { duration: 2600, easing: "ease-out" },
  );
}
export default function RainbowTitle({ className }: { className: string }) {
  return (
    <h1 aria-label="SOLVMED" className={`w-fit select-none whitespace-nowrap text-white ${className}`}>
      {"SOLVMED".split("").map((letter, i) => (
        <span key={i} aria-hidden onPointerEnter={(e) => light(e.currentTarget, i)} className="inline-block">
          {letter}
        </span>
      ))}
    </h1>
  );
}
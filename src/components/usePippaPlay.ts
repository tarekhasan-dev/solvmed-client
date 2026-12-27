"use client";
import { useEffect, useRef } from "react";
const antics: { say: string; time: number; frames: Keyframe[] }[] = [  {
    say: "Boing! Boing! I am a happy ball!",
    time: 1500,
    frames: [{ transform: "none" }, { transform: "scale(1.25, .7)" }, { transform: "translateY(-55px) scale(.9, 1.15)" }, { transform: "scale(1.2, .75)" }, { transform: "translateY(-30px)" }, { transform: "none" }],
  },
  {
    say: "Psst! I am hiding. You cannot see me!",
    time: 2000,
    frames: [{ transform: "none", opacity: 1 }, { transform: "scale(.4) rotate(-20deg)", opacity: 0.2, offset: 0.35 }, { transform: "scale(.4) rotate(20deg)", opacity: 0.2, offset: 0.65 }, { transform: "scale(1.25)", opacity: 1, offset: 0.85 }, { transform: "none", opacity: 1 }],
  },
  {
    say: "Rocket mode! 3, 2, 1... just kidding!",
    time: 1900,
    frames: [{ transform: "none" }, { transform: "translateX(-5px) rotate(-6deg)" }, { transform: "translateX(5px) rotate(6deg)" }, { transform: "translateX(-5px) rotate(-6deg)" }, { transform: "translateY(-110px) scale(.85, 1.2)" }, { transform: "scale(1.2, .75)" }, { transform: "none" }],
  },
  {
    say: "Watch this! Olympic level flip!",
    time: 1200,
    frames: [{ transform: "none" }, { transform: "scale(1.2, .7)" }, { transform: "translateY(-60px) rotate(180deg)" }, { transform: "translateY(0) rotate(360deg)" }, { transform: "rotate(360deg) scale(1.25, .75)" }, { transform: "rotate(360deg)" }],
  },
  {
    say: "Aaa... aaa... ACHOO! Excuse me!",
    time: 1600,
    frames: [{ transform: "none" }, { transform: "rotate(12deg) scale(1.1)", offset: 0.3 }, { transform: "rotate(18deg) scale(1.2)", offset: 0.55 }, { transform: "translateX(-45px) rotate(-30deg) scale(.8)", offset: 0.65 }, { transform: "none" }],
  },
  {
    say: "Oh no, I ate too much data!",
    time: 2000,
    frames: [{ transform: "none" }, { transform: "scale(1.6)", offset: 0.4 }, { transform: "scale(1.65) rotate(8deg)", offset: 0.6 }, { transform: "scale(.6)", offset: 0.8 }, { transform: "none" }],
  },
  {
    say: "Peekaboo! Did you miss me?",
    time: 2200,
    frames: [{ transform: "none" }, { transform: "translateY(130px)", offset: 0.25 }, { transform: "translateY(130px)", offset: 0.55 }, { transform: "translateY(20px) rotate(-20deg)", offset: 0.7 }, { transform: "translateY(-25px) scale(1.2)", offset: 0.85 }, { transform: "none" }],
  },
  {
    say: "Dance break! Do not judge me.",
    time: 1800,
    frames: [{ transform: "none" }, { transform: "translate(-20px, -15px) rotate(-30deg)" }, { transform: "translate(0, 0) rotate(0)" }, { transform: "translate(20px, -15px) rotate(30deg)" }, { transform: "translate(0, 0) rotate(0)" }, { transform: "translate(-20px, -15px) rotate(-30deg)" }, { transform: "none" }],
  },
  {
    say: "Spinning... now I see two of you!",
    time: 1800,
    frames: [{ transform: "none" }, { transform: "rotate(1080deg)", offset: 0.6 }, { transform: "rotate(1100deg) translateX(-12px)", offset: 0.75 }, { transform: "rotate(1060deg) translateX(12px)", offset: 0.88 }, { transform: "rotate(1080deg)" }],
  },
];
export default function usePippaPlay(paused: boolean, setSay: (text: string) => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    box.style.translate = "0px 0px";
    if (paused) return;
    let step = 0;
    const play = () => {
      const button = box.querySelector('button[aria-label="Open Pippa guide"]');
      if (!button || box.matches(":hover") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const antic = antics[step++ % antics.length];
      setSay(antic.say);
      (button as HTMLElement).style.willChange = "transform";
      button.animate(
        antic.frames.map((frame) => ({ ...frame, easing: "cubic-bezier(0.45, 0, 0.55, 1)" })),
        { duration: antic.time * 1.6, easing: "linear" },
      );
    };
    const idle = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? undefined
      : box.querySelector('button[aria-label="Open Pippa guide"] img')?.animate(
          [
            { transform: "translateY(0) rotate(-4deg) scale(1)" },
            { transform: "translateY(-10px) rotate(4deg) scale(1.06)" },
            { transform: "translateY(0) rotate(-4deg) scale(1)" },
          ],
          { duration: 2400, iterations: Infinity, easing: "ease-in-out" },
        );    const first = setTimeout(play, 1500);
    const timer = setInterval(play, 10000);
    return () => {
      clearTimeout(first);
      idle?.cancel();
      clearInterval(timer);
    };
  }, [paused, setSay]);
  return ref;
}
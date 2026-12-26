"use client";
import { useEffect } from "react";
export default function HomeMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animations: Animation[] = [];
    const frames: number[] = [];
    const up = [{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "translateY(0)" }];
    const play = (el: Element, delay: number) =>
      animations.push(el.animate(up, { duration: 800, delay, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }));
    const hero = document.querySelector("#home > div");
    if (hero) {
      const blocks = Array.from(hero.children);
      blocks.forEach((block) => {
        if (block.tagName === "IMG") play(block, 250);
        else Array.from(block.children).forEach((child, i) => play(child, i * 110));
      });
    }
    const numbers = Array.from(document.querySelectorAll<HTMLElement>("#home .text-2xl.font-extrabold"));
    const originals = numbers.map((el) => el.textContent ?? "");
    numbers.forEach((el, n) => {
      const text = originals[n];
      const target = parseFloat(text.replace(/,/g, ""));
      if (Number.isNaN(target)) return;
      const decimals = text.includes(".") ? 1 : 0;
      const suffix = text.replace(/[0-9.,]/g, "");
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / 1800, 1);
        const value = target * (1 - Math.pow(1 - p, 3));
        el.textContent = p === 1 ? text : value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
        if (p < 1) frames[n] = requestAnimationFrame(tick);
      };
      frames[n] = requestAnimationFrame(tick);
    });
    const hidden = new Set<HTMLElement>();
    const observer = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((entry, i) => {
        const el = entry.target as HTMLElement;
        el.style.opacity = "";
        hidden.delete(el);
        play(el, i * 120);
        observer.unobserve(el);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll("section:not(#home)").forEach((section) => {
      let items = Array.from(section.children);
      if (items.length === 1) items = Array.from(items[0].children);
      items.forEach((item) => {
        const el = item as HTMLElement;
        el.style.opacity = "0";
        hidden.add(el);
        observer.observe(el);
      });
    });
    return () => {
      observer.disconnect();
      hidden.forEach((el) => (el.style.opacity = ""));
      animations.forEach((a) => a.cancel());
      frames.forEach((f) => cancelAnimationFrame(f));
      numbers.forEach((el, n) => (el.textContent = originals[n]));
    };
  }, []);
  return null;
}
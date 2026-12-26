"use client";
import { useEffect, useRef, useState } from "react";
export default function PasswordRules() {
  const list = useRef<HTMLUListElement>(null);
  const [value, setValue] = useState("");
  const long = value.length >= 16;
  const mixed = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9\s]/].every((rule) => rule.test(value));
  const phrase = value.split(/[\s_-]+|(?=[A-Z])/).filter((word) => /^[A-Za-z]{3,}$/.test(word)).length >= 4;
  const valid = long && (mixed || phrase);
  useEffect(() => {
    const input = list.current?.closest("form")?.querySelector<HTMLInputElement>('input[type="password"]');
    if (!input) return;
    const read = () => setValue(input.value);
    input.addEventListener("input", read);
    read();
    return () => input.removeEventListener("input", read);
  }, []);
  useEffect(() => {
    const form = list.current?.closest("form");
    if (!form) return;
    const check = (event: Event) => {
      if (valid) return;
      event.preventDefault();
      event.stopPropagation();
      list.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    };
    form.addEventListener("submit", check);
    return () => form.removeEventListener("submit", check);
  }, [valid]);
  useEffect(() => {
    const changed: { el: HTMLElement; maxWidth: string; width: string }[] = [];
    let el = list.current?.closest("form")?.parentElement ?? null;
    while (el && el !== document.body) {
      if (getComputedStyle(el).maxWidth !== "none") {
        changed.push({ el, maxWidth: el.style.maxWidth, width: el.style.width });
        el.style.maxWidth = "min(1630px, 96vw)";
        el.style.width = "100%";
      }
      el = el.parentElement;
    }
    return () => changed.forEach((item) => {
      item.el.style.maxWidth = item.maxWidth;
      item.el.style.width = item.width;
    });
  }, []);const items = [
    { ok: long, text: "At least 16 characters" },
    { ok: mixed || phrase, text: "Uppercase, lowercase, number and symbol, or a passphrase of 4+ words" },
  ];
  return (
    <ul ref={list} aria-live="polite" className="auth-rules">
      {items.map(({ ok, text }) => (
        <li key={text} className={ok ? "ok" : ""}>{ok ? "✓" : "○"} {text}</li>
      ))}
      <li>Tip: use a different password for every account.</li>
    </ul>
  );
}
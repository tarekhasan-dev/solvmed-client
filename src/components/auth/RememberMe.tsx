"use client";
import { useEffect, useRef } from "react";
const KEY = "solvmed-email";
export default function RememberMe() {
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const check = box.current;
    const form = check?.closest("form");
    const email = form?.querySelector<HTMLInputElement>('input[type="email"]');
    if (!check || !form || !email) return;
    const saved = localStorage.getItem(KEY);
    if (saved) {
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setValue?.call(email, saved);
      email.dispatchEvent(new Event("input", { bubbles: true }));
      check.checked = true;
    }
    const save = () => {
      if (check.checked) localStorage.setItem(KEY, email.value);
      else localStorage.removeItem(KEY);
    };
    form.addEventListener("submit", save);
    return () => form.removeEventListener("submit", save);
  }, []);
  return (
    <label className="auth-remember">
      <input ref={box} type="checkbox" /> Remember me
    </label>
  );
}
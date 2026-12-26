"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
export default function ResetPasswordPage() {
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch(`${API}/api/auth/reset-password`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: window.location.hash.slice(1), password: value }) });
      const result = await response.json();
      setMessage(result.message);
    } catch {
      setMessage("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eceef6] px-4 text-[#0f2a4a]">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-xl">
        <h1 className="text-2xl font-extrabold">Set a new password</h1>
        <input type="password" required value={value} onChange={(e) => setValue(e.target.value)} placeholder="New password" aria-label="New password" className="mt-6 w-full rounded-xl bg-[#eef0f6] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#6d28d9]" />
        <button type="submit" disabled={busy} className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#3b2f73] to-[#6d28d9] py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? "Please wait..." : "Update password"}</button>
        <p role="status" className="mt-4 text-sm text-slate-600">{message}</p>
        <Link href="/login" className="mt-3 inline-block text-sm font-bold text-[#6d28d9]">Back to Sign In</Link>
      </form>
    </main>
  );
}
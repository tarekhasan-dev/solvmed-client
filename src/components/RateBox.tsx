"use client";
import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const words = ["Tap a star", "Very poor", "Poor", "Okay", "Good", "Excellent"];
export default function RateBox({ name, email }: { name: string; email: string }) {
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const shown = hover || stars;
  async function send() {
    if (!name || !email) return void toast.error("Add your name and email in the ticket form first.");
    setState("busy");
    try {
      const res = await fetch(`${API}/api/tickets`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, category: "Something else", priority: "Normal", contactBy: "Email", subject: `Rating: ${stars}/5`, message: comment.trim() || `User rating: ${words[stars]}` }) });
      if (!res.ok) throw new Error();
      setState("done");
    } catch {
      toast.error("Could not send your rating. Please try again.");
      setState("idle");
    }
  }
  return (
    <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-white p-5 text-center shadow-sm ring-1 ring-amber-200">
      <h2 className="font-extrabold">Rate your experience</h2>
      {state === "done" ? (
        <p role="status" className="mt-3 text-sm font-bold text-emerald-600">Thank you! You gave us {stars} out of 5.</p>
      ) : (
        <>
          <div className="mt-2 flex justify-center gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={`${n} star`} aria-pressed={stars === n} onClick={() => setStars(n)} onMouseEnter={() => setHover(n)} className="p-1 transition-transform hover:scale-125 active:scale-95">
                <Star size={30} className={n <= shown ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
              </button>
            ))}
          </div>
          <p className="text-xs font-bold text-amber-700">{words[shown]}</p>
          {stars > 0 && (
            <>
              <textarea aria-label="Comment" rows={2} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Tell us more (optional)" className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-amber-400" />
              <button type="button" onClick={send} disabled={state === "busy"} className="mt-2 w-full rounded-full bg-gradient-to-r from-amber-500 to-orange-600 py-2.5 text-sm font-bold text-white disabled:opacity-50">{state === "busy" ? "Sending..." : "Submit rating"}</button>
            </>
          )}
        </>
      )}
    </div>
  );
}
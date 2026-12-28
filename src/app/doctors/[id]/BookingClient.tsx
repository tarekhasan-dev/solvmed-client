"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "");
const slots = ["10:00 AM", "11:00 AM", "12:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "07:00 PM", "08:00 PM"];
const day = (offset: number) => new Date(Date.now() + 6 * 3_600_000 + offset * 86_400_000).toISOString().slice(0, 10);
const field = "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#15151A]";
const week = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
type Slot = { date: string; time: string; fee: number; mode: string };
type Doctor = { chamber?: { name: string; days: number[]; time: string; slots: string[] }; chamberDays?: number[]; name: string; photo?: string; department: string; specialization?: string; qualification?: string[]; experience?: number; location?: string; bio?: string; fee: number };
export default function BookingClient() {
  const { id } = useParams<{ id: string }>();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [error, setError] = useState("");
  const [range, setRange] = useState({ min: "", max: "" });
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [open, setOpen] = useState<Slot[]>([]);
  const [symptoms, setSymptoms] = useState("");
  const [message, setMessage] = useState("");
  const [needLogin, setNeedLogin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [appointmentId, setAppointmentId] = useState("");
  useEffect(() => {
    fetch(`${API}/api/appointments/available/${id}`).then((r) => r.json()).then((d) => setOpen(d.slots ?? [])).catch(() => setMessage("Could not load slots."));
    fetch(`${API}/api/doctors/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setDoctor(data.doctor);
      })
      .catch(() => setError("Could not load this doctor."));
  }, [id]);
  async function book(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const token = localStorage.getItem("solvmed_token");
    if (!token) {
      setNeedLogin(true);
      return;
    }
    if (!date || !timeSlot) {
      setMessage("Please choose a date and time.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${API}/api/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId: id, date, timeSlot, symptoms }),
      });
      const data = await res.json();
      if (res.status === 401) setNeedLogin(true);
      if (!res.ok) throw new Error(res.status === 403 ? "Only patient accounts can book." : data.message);
      if (!data.appointmentId) {
        throw new Error("Appointment was created, but its ID was not returned.");
      }
      setAppointmentId(String(data.appointmentId));
      setDone(true);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not book. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  const dates = Array.from(new Set(open.map((s) => s.date))).slice(0, 12);const slug = doctor?.name.toLowerCase().replace(/^dr[.\s_-]*/, "").trim().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className="flex flex-1 flex-col bg-[#F2F2F4]">

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-20 pt-8 text-[#15151A]">
        <Link href="/doctors" className="text-sm font-bold">&larr; All doctors</Link>
        {error && <p className="mt-4 rounded-3xl bg-white p-8 text-center">{error}</p>}
        {!error && !doctor && <p className="mt-4 rounded-3xl bg-white p-8 text-center">Loading...</p>}
        {doctor && (
          <div className="mt-4 grid items-start gap-5 md:grid-cols-[320px_1fr]">
            <section className="rounded-3xl bg-white p-4 shadow-md">
              <img src={doctor.photo || `/images/doctors/${slug}.jpg`} alt={doctor.name} onError={(e) => { e.currentTarget.style.display = "none"; }} className="mb-3 h-36 w-36 rounded-2xl object-cover object-top" />
              <h1 className="text-xl font-extrabold">{doctor.name}</h1>
              <p className="text-sm text-slate-500">{doctor.department}{doctor.specialization ? ` - ${doctor.specialization}` : ""}</p>
              <p className="mt-2 text-sm">{doctor.qualification?.join(", ")}</p>
              <p className="text-sm">{doctor.experience ?? 0} years experience</p>
              <p className="text-sm">{doctor.location}</p>
              <p className="mt-1 text-base font-bold">Fee: &#2547;{doctor.fee}</p>              <div className="mt-2 rounded-2xl bg-sky-50 p-3">
                <p className="text-sm font-extrabold">{doctor.chamber?.name}</p>
                <p className="text-sm">{doctor.location}</p>
                </div>
              {doctor.bio && <p className="mt-2 text-sm text-slate-600">{doctor.bio}</p>}
            </section>
            <div className="space-y-4">
            {done ? (
              <section role="status" className="rounded-3xl bg-white p-6 shadow-md">
                <h2 className="text-xl font-extrabold">Appointment requested</h2>
                <p className="mt-2 text-sm">{doctor.name}, {date} at {timeSlot}. Status: Pending.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href={`/dashboard/patient/checkout?appointment=${appointmentId}`} className="inline-block rounded-full bg-[#15151A] px-5 py-2.5 text-sm font-bold text-white">Proceed to Payment</Link>
                  <Link href="/appointments" className="inline-block rounded-full border border-slate-200 px-5 py-2.5 text-sm font-bold">My appointments</Link>
                </div>
              </section>
            ) : (
              <form onSubmit={book} className="space-y-4 rounded-3xl bg-white p-6 shadow-md">
                <h2 className="text-xl font-extrabold">Book Appointment</h2>
                <div>
                  <p className="text-sm font-bold">Date</p>
                  <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {dates.map((d) => (
                      <button key={d} type="button" aria-pressed={date === d} onClick={() => { setDate(d); setTimeSlot(""); }} className={`rounded-2xl border px-2 py-2 text-xs font-bold ${date === d ? "border-[#15151A] bg-[#15151A] text-white" : "border-slate-200"}`}>{new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-bold">Time</p>
                  <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
                    {["Morning", "Afternoon", "Evening"].map((part) => {
                      const list = open.filter((s) => {
                        const hour = (Number(s.time.slice(0, 2)) % 12) + (s.time.endsWith("PM") ? 12 : 0);
                        return s.date === date && part === (hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening");
                      });
                      return list.length > 0 && (
                        <div key={part} className="col-span-full">
                          <p className="mb-1 text-xs font-bold text-slate-500">{part}</p>
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {list.map((s) => (
                              <button key={s.time} type="button" aria-pressed={timeSlot === s.time} onClick={() => setTimeSlot(s.time)} className={`rounded-2xl border px-2 py-2 text-xs font-bold ${timeSlot === s.time ? "border-[#15151A] bg-[#15151A] text-white" : "border-slate-200"}`}>{s.time}<span className="block font-normal">{s.mode} | BDT {s.fee}</span></button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    {!date && dates.length > 0 && <p className="col-span-full text-sm text-slate-500">Choose a date first.</p>}{!dates.length && <p className="col-span-full text-sm text-slate-500">No slots available right now.</p>}</div>
                </div>
                <label className="block text-sm font-bold">Your problem (optional)
                  <textarea rows={3} maxLength={500} value={symptoms} onChange={(e) => setSymptoms(e.target.value)} className={`${field} mt-1`} />
                </label>
                {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
                {needLogin && <p role="alert" className="text-sm">Please <Link href="/login" className="font-bold underline">log in</Link> as a patient, then open this doctor again.</p>}
                <button type="submit" disabled={busy} className="w-full rounded-full bg-[#15151A] py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? "Booking..." : "Confirm Booking"}</button>
              </form>
            )}
              <section className="rounded-3xl bg-white p-6 shadow-md">
                <h2 className="text-lg font-extrabold">Before your visit</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  <li>Arrive 15 minutes before your time.</li>
                  <li>Bring previous prescriptions and test reports.</li>
                  <li>Make a list of the medicines you take now.</li>
                  <li>Write down your symptoms and questions.</li>
                </ul>
              </section>
              <section className="rounded-3xl bg-rose-50 p-5 text-sm text-rose-700">
                <p className="font-extrabold">Emergency?</p>
                <p>For chest pain or trouble breathing, do not wait for an appointment. <a href="tel:999" className="font-bold underline">Call 999</a>.</p>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
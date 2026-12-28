import { jsPDF } from "jspdf";
import QRCode from "qrcode";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
export async function call(path: string, method = "GET", body?: object) {
  const res = await fetch(API + path, {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("solvmed_token") },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
function inWords(n: number): string {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const join = (a: string, b: string) => (b ? a + " " + b : a);
  if (n < 20) return ones[n];
  if (n < 100) return join(tens[Math.floor(n / 10)], ones[n % 10]);
  if (n < 1000) return join(ones[Math.floor(n / 100)] + " Hundred", inWords(n % 100));
  if (n < 100000) return join(inWords(Math.floor(n / 1000)) + " Thousand", inWords(n % 1000));
  return join(inWords(Math.floor(n / 100000)) + " Lakh", inWords(n % 100000));
}
export async function receipt(p: any) {
  const me = (await call("/api/auth/me").catch(() => null))?.user;
  const a = p.appointment;
  const doc = new jsPDF();
  const ink = "#1E293B", gray = "#64748B", violet = "#5B2BD9", blue = "#2563EB", soft = "#EEF2FF";
  const money = "BDT " + Number(p.amount).toLocaleString("en-US");
  const day = (v: string) => new Date(v).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const write = (value: string, x: number, y: number, size = 10, color = ink, bold = false, align: "left" | "right" | "center" = "left") => {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size).setTextColor(color);
    doc.text(value, x, y, { align });
  };
  const fill = (x: number, y: number, w: number, h: number, color: string) => {
    doc.setFillColor(color);
    doc.rect(x, y, w, h, "F");
  };
  const pairs = (rows: string[][], x: number, y: number, gap: number) =>
    rows.forEach(([k, v], i) => {
      write(k, x, y + i * 6.5, 9, gray);
      write(v, x + gap, y + i * 6.5, 9, ink, true);
    });
  doc.setFillColor("#DDD6FE"); doc.circle(196, 4, 46, "F");
  doc.setFillColor("#C7D2FE"); doc.circle(212, 34, 24, "F");
  fill(176, 14, 16, 16, violet);
  fill(182, 17, 4, 10, "#FFFFFF"); fill(179, 20, 10, 4, "#FFFFFF");
  write("SolvMed", 171, 22, 18, violet, true, "right");
  write("Your health, our priority", 171, 28, 8, ink, false, "right");
  write("INVOICE", 18, 26, 26, ink, true);
  pairs([["Invoice no", p.transactionId], ["Invoice date", day(p.paidAt)], ["Booking ID", a?._id ?? "-"]], 18, 37, 28);
  write("BILLED TO", 18, 68, 9, violet, true);
  write(me?.name ?? "Patient", 18, 75, 12, ink, true);
  write(me?.email ?? "", 18, 81, 9, gray);
  write(me?.phone ?? "", 18, 86, 9, gray);
  write("CONSULTING DOCTOR", 192, 68, 9, violet, true, "right");
  write(a?.doctor?.user?.name ?? "Doctor", 192, 75, 12, ink, true, "right");
  write(day(a?.appointmentDate) + " at " + (a?.timeSlot ?? "-"), 192, 81, 9, gray, false, "right");
  fill(18, 96, 174, 11, violet);
  write("SL", 25, 103, 10, "#FFFFFF", true, "center");
  write("Description", 36, 103, 10, "#FFFFFF", true);
  write("Price", 128, 103, 10, "#FFFFFF", true, "right");
  write("Qty", 150, 103, 10, "#FFFFFF", true, "center");
  write("Total", 188, 103, 10, "#FFFFFF", true, "right");
  fill(18, 107, 14, 16, soft);
  write("1", 25, 117, 10, ink, true, "center");
  write("Doctor consultation", 36, 114, 10, ink, true);
  write("Appointment on " + day(a?.appointmentDate), 36, 120, 8, gray);
  write(money, 128, 117, 10, ink, false, "right");
  write("1", 150, 117, 10, ink, false, "center");
  write(money, 188, 117, 10, ink, true, "right");
  doc.setDrawColor("#CBD5E1"); doc.line(18, 123, 192, 123);
  if (Number.isInteger(p.amount)) {
    write("Amount in words", 18, 132, 8, gray);
    write(inWords(p.amount) + " Taka Only", 18, 139, 10, ink, true);
  }
  write("Subtotal", 140, 132, 10, gray); write(money, 188, 132, 10, ink, true, "right");
  doc.line(136, 137, 192, 137);
  fill(136, 141, 56, 12, violet);
  write("TOTAL PAID", 140, 149, 10, "#FFFFFF", true);
  write(money, 188, 149, 11, "#FFFFFF", true, "right");
  const heading = (title: string, y: number) => {
    fill(18, y, 100, 9, blue);
    write(title, 22, y + 6.2, 11, "#FFFFFF", true);
  };
  heading("Payment info", 164);
  fill(18, 173, 100, 30, soft);
  pairs([["Gateway", "SSLCommerz"], ["Method", p.method ?? "Online"], ["Transaction", p.transactionId], ["Paid at", new Date(p.paidAt).toLocaleString("en-GB")]], 22, 179, 24);
  heading("Please note", 210);
  fill(18, 219, 100, 26, soft);
  ["Arrive 10 minutes before your appointment.", "Bring this invoice and your previous reports.", "Keep this invoice for your records."]
    .forEach((line, i) => write("-  " + line, 22, 226 + i * 7, 9, gray));
  doc.setDrawColor("#047857"); doc.setLineWidth(1.2); doc.roundedRect(138, 180, 48, 22, 3, 3, "S");
  write("PAID", 162, 195, 22, "#047857", true, "center");
  write("Computer generated invoice", 162, 212, 8, gray, false, "center");
  write("No signature required", 162, 217, 8, gray, false, "center");
  const qr = await QRCode.toDataURL(
    ["SolvMed invoice", "No: " + p.transactionId, "Amount: " + money, "Doctor: " + (a?.doctor?.user?.name ?? "Doctor"), "Visit: " + day(a?.appointmentDate) + " " + (a?.timeSlot ?? "")].join("\n"),
    { margin: 1, width: 300 }
  );
  doc.addImage(qr, "PNG", 149, 221, 26, 26);
  write("Scan for invoice details", 162, 251, 8, gray, false, "center");
  doc.setDrawColor(violet); doc.setLineWidth(0.8); doc.line(36, 258, 174, 258);
  [["Booked", a?.createdAt ? day(a.createdAt) : "Done"], ["Paid", day(p.paidAt)], ["Consultation", day(a?.appointmentDate)]].forEach(([label, date], i) => {
    const x = 36 + i * 69;
    doc.setFillColor(i < 2 ? violet : "#FFFFFF"); doc.circle(x, 258, 2.2, i < 2 ? "F" : "FD");
    write(label + " - " + date, x, 265, 8, ink, i === 2, "center");
  });
  fill(0, 270, 12, 27, violet);
  fill(12, 270, 198, 27, soft);
  write("Thank you for choosing SolvMed", 22, 281, 13, violet, true);
  write("Questions about this payment? Contact us and share your invoice number.", 22, 289, 9, gray);
  write("Emergency: 999", 192, 281, 11, "#DC2626", true, "right");
  doc.save("SolvMed-invoice-" + p.transactionId + ".pdf");
}

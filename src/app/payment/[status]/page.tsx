import Link from "next/link";
export const instant = false;
const text: Record<string, string> = {
  success: "Payment successful.",
  fail: "Payment failed. You can try again.",
  cancel: "Payment cancelled. You can pay later.",
  processing: "Payment received by the gateway. Verification is still processing. Please check your payment history before trying again.",
};
export default async function Page({ params }: { params: Promise<{ status: string }> }) {
  const { status } = await params;
  return (
    <main className="p-10 text-center">
      <h1 className="text-2xl font-bold">{text[status] ?? text.fail}</h1>
      <Link href="/dashboard/patient/checkout" className="mt-6 inline-block underline">Back to payments</Link>
    </main>
  );
}
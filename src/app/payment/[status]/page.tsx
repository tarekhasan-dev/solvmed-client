import PaymentResult from "@/components/payment/PaymentResult";
export const instant = false;
export default async function Page({ params }: { params: Promise<{ status: string }> }) {
  const { status } = await params;
  return <PaymentResult status={status} />;
}
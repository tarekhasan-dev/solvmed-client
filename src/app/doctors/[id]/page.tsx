import { Suspense } from "react";
import BookingClient from "./BookingClient";
export default function Page() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Loading...</p>}>
      <BookingClient />
    </Suspense>
  );
}
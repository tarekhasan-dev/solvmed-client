"use client";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
const authPages = ["/login", "/register", "/forgot-password", "/reset-password"];
function Gate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const check = () => setShow(!!localStorage.getItem("solvmed_token") && !authPages.some((p) => pathname.startsWith(p)));
    check();
    window.addEventListener("storage", check);
    return () => window.removeEventListener("storage", check);
  }, [pathname]);
  return show ? <>{children}</> : null;
}
export default function MembersOnly({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
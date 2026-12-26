"use client";
import { usePathname } from "next/navigation";
import Footer from "@/components/home/Footer";
const hidden = ["/dashboard", "/login", "/register", "/forgot-password", "/reset-password"];
export default function SiteFooter() {
  const pathname = usePathname();
  return hidden.some((path) => pathname.startsWith(path)) ? null : <Footer />;
}
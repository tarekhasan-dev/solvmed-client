import MembersOnly from "@/components/MembersOnly";
import PippaGuide from "@/components/PippaGuide";
import PippaPopup from "@/components/PippaPopup";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Anton, Inter, Plus_Jakarta_Sans } from "next/font/google";
import SmartToaster from "@/components/SmartToaster";
import "./globals.css";
import { ThemeSync } from "@/components/user-menu/MenuExtras";
import { Suspense } from "react";
import SiteFooter from "@/components/home/SiteFooter";
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});
export const metadata: Metadata = {
  title: "SolvMed",
  description: "SolvMed Healthcare Platform",
};
export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${anton.variable} ${jakarta.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        {children}
        <Suspense fallback={null}><SiteFooter /></Suspense>
        <ThemeSync />
        <MembersOnly><PippaPopup /></MembersOnly>
        <Suspense fallback={null}>
          <MembersOnly><PippaGuide /></MembersOnly>
        </Suspense>
        <SmartToaster />
      </body>
    </html>
  );
}
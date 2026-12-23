import HeroSection from "@/components/home/HeroSection";
import TrustSection from "@/components/home/TrustSection";
import DepartmentsSection from "@/components/home/DepartmentsSection";
export default function HomePage() {
  return (
    <main className="min-h-screen bg-white font-home text-[#0A2D4D]">
      <HeroSection />
      <TrustSection />
      <DepartmentsSection />
    </main>
  );
}
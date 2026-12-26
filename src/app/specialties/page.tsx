import Navbar from "@/components/home/Navbar";
import Specialties from "@/components/home/HowItWorks";
export default function SpecialtiesPage() {
  return (
    <div className="specialties-page flex-1 bg-white">
      <style>{`.specialties-page main a[class~="bg-[#0A2D4D]"] { background-image: linear-gradient(135deg, #6d28d9, #2563eb); }`}</style>
      <Navbar />
      <main className="pt-28">
        <Specialties />
      </main>
    </div>
  );
}
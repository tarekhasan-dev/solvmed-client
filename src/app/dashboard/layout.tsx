import { Suspense, type ReactNode } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
function DashboardFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB]">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#0B84C6]/20 border-t-[#0B84C6]" />
        <p className="mt-4 text-sm font-semibold text-slate-500">
          Loading dashboard...
        </p>
      </div>
    </main>
  );
}
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardLayout>{children}</DashboardLayout>
    </Suspense>
  );
}
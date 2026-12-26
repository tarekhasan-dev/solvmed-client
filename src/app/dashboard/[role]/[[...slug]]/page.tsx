import DashboardPageClient from "./DashboardPageClient";
export const instant = false;
type PageProps = {
  params: Promise<{
    role: string;
    slug?: string[];
  }>;
};
export default async function DashboardPage({ params }: PageProps) {
  const { role, slug } = await params;
  return (
    <DashboardPageClient
      role={role}
      slug={slug ?? []}
    />
  );
}

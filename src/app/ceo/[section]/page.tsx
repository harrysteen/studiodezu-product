import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";

// Sidebar sections whose screens are designed but not built yet.
const SECTIONS: Record<string, string> = {
  calendar: "Calendar",
  team: "Team and HR",
  finance: "Finance",
  sales: "Sales",
  marketing: "Marketing",
  internal: "Internal",
  compliance: "Taxes and compliance",
  admin: "Admin",
  settings: "Settings",
};

export function generateStaticParams() {
  return Object.keys(SECTIONS).map((section) => ({ section }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return { title: SECTIONS[section] };
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const title = SECTIONS[section];
  if (!title) notFound();
  return <ComingSoon eyebrow="Studio Dezu" title={title} />;
}

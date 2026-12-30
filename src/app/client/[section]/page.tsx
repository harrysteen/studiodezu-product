import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";

const SECTIONS: Record<string, { eyebrow: string; title: string }> = {
  team: { eyebrow: "Who is working with you", title: "Team" },
  calendar: { eyebrow: "Calls, meetings and deadlines", title: "Calendar" },
  finance: { eyebrow: "Budget, invoices and tax details", title: "Finance" },
  feedback: { eyebrow: "Rate the work, or raise anything with Himajaa", title: "Feedback" },
  profile: { eyebrow: "Settings", title: "My profile" },
  support: { eyebrow: "Settings", title: "Help and support" },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(SECTIONS).map((section) => ({ section }));
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const s = SECTIONS[section];
  if (!s) notFound();
  return <ComingSoon eyebrow={s.eyebrow} title={s.title} home="/client" />;
}

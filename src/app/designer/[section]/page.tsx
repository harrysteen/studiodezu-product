import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";

const SECTIONS: Record<string, { eyebrow: string; title: string }> = {
  calendar: { eyebrow: "Meetings, reviews and deadlines", title: "Calendar" },
  reviews: { eyebrow: "Feedback from leads and clients", title: "Reviews" },
  docs: { eyebrow: "SOPs, templates and policies", title: "Docs and resources" },
  hr: { eyebrow: "Leave, holidays and payslips", title: "HR" },
  admin: { eyebrow: "Tools and logins", title: "Admin · Subscriptions" },
  account: { eyebrow: "Settings", title: "Account and privacy" },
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
  return <ComingSoon eyebrow={s.eyebrow} title={s.title} home="/designer" />;
}

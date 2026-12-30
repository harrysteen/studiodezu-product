import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { DESIGNER_PROJECTS, isMine } from "@/lib/designerProjects";

export const dynamicParams = false;

export function generateStaticParams() {
  return DESIGNER_PROJECTS.filter(isMine).map((p) => ({ slug: p.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = DESIGNER_PROJECTS.find((x) => x.slug === slug);
  if (!p) notFound();
  return <ComingSoon eyebrow={`${p.client} · ${p.type}`} title={p.name} home="/designer/projects" />;
}

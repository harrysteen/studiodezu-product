import { ProjectDetail } from "@/components/project-detail/ProjectDetail";

export const metadata = { title: "Project" };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProjectDetail slug={slug} />;
}

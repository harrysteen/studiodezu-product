import type { Metadata } from "next";
import { DesignerProjects } from "@/components/designer/DesignerProjects";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <DesignerProjects />;
}

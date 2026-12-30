import type { Metadata } from "next";
import { DesignerHome } from "@/components/designer/DesignerHome";

export const metadata: Metadata = { title: "Overview" };

export default function Page() {
  return <DesignerHome />;
}

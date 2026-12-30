import type { Metadata } from "next";
import { DesignerProfile } from "@/components/designer/DesignerProfile";

export const metadata: Metadata = { title: "My profile" };

export default function Page() {
  return <DesignerProfile />;
}

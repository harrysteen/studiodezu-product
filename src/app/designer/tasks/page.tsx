import type { Metadata } from "next";
import { DesignerTasks } from "@/components/designer/DesignerTasks";

export const metadata: Metadata = { title: "My tasks" };

export default function Page() {
  return <DesignerTasks />;
}

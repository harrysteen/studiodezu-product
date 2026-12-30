import type { Metadata } from "next";
import { ClientProject } from "@/components/client/ClientProject";

export const metadata: Metadata = { title: "Website redesign" };

export default function Page() {
  return <ClientProject />;
}

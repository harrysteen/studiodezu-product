import type { Metadata } from "next";
import { ClientHome } from "@/components/client/ClientHome";

export const metadata: Metadata = { title: "Overview" };

export default function Page() {
  return <ClientHome />;
}

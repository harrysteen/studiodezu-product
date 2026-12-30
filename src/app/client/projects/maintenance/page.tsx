import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Website maintenance" };

export default function Page() {
  return <ComingSoon eyebrow="Evoque Impact · Retainer" title="Website maintenance" home="/client" />;
}

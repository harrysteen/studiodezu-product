import type { Metadata } from "next";
import { ClientWelcome } from "@/components/client/ClientWelcome";

export const metadata: Metadata = { title: "Welcome" };

export default function Page() {
  return <ClientWelcome />;
}

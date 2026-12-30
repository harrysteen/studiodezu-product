import { Suspense } from "react";
import { ClientSidebar } from "@/components/shell/ClientSidebar";
import { ClientProvider } from "@/lib/client";
import { RoleGate } from "@/lib/session";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGate role="client">
      <ClientProvider>
        <div className="relative flex min-h-screen flex-wrap">
          <Suspense>
            <ClientSidebar />
          </Suspense>
          <Suspense>{children}</Suspense>
        </div>
      </ClientProvider>
    </RoleGate>
  );
}

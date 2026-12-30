import { Suspense } from "react";
import { CeoSidebar } from "@/components/shell/CeoSidebar";
import { RoleGate } from "@/lib/session";

export default function CeoLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGate role="ceo">
      <div className="relative flex min-h-screen flex-wrap">
        <Suspense>
          <CeoSidebar />
        </Suspense>
        <Suspense>{children}</Suspense>
      </div>
    </RoleGate>
  );
}

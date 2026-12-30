import { Suspense } from "react";
import { DesignerSidebar } from "@/components/shell/DesignerSidebar";
import { DesignerProvider } from "@/lib/designer";
import { RoleGate } from "@/lib/session";

export default function DesignerLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGate role="designer">
      <DesignerProvider>
        <div className="relative flex min-h-screen flex-wrap">
          <Suspense>
            <DesignerSidebar />
          </Suspense>
          <Suspense>{children}</Suspense>
        </div>
      </DesignerProvider>
    </RoleGate>
  );
}

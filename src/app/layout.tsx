import type { Metadata } from "next";
import { Bai_Jamjuree } from "next/font/google";
import { Suspense } from "react";
import { Sidebar } from "@/components/Sidebar";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const bai = Bai_Jamjuree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bai-jamjuree",
});

export const metadata: Metadata = {
  title: { default: "Studio Dezu", template: "%s · Studio Dezu" },
  description: "Studio Dezu operations: tasks, projects, finance and team.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={bai.variable}>
      <body>
        <StoreProvider>
          <div className="relative flex min-h-screen flex-wrap">
            <Suspense>
              <Sidebar />
            </Suspense>
            <Suspense>{children}</Suspense>
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}

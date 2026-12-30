import type { Metadata } from "next";
import { Albert_Sans, Bai_Jamjuree, Bakbak_One } from "next/font/google";
import { SessionProvider } from "@/lib/session";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const albert = Albert_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-albert-sans" });
const bai = Bai_Jamjuree({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-bai-jamjuree" });
const bakbak = Bakbak_One({ subsets: ["latin"], weight: "400", variable: "--font-bakbak-one" });

export const metadata: Metadata = {
  title: { default: "Dezu Studio OS", template: "%s · Dezu Studio" },
  description: "Studio Dezu OS: projects, tasks, finance, team and client portal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${albert.variable} ${bai.variable} ${bakbak.variable}`}>
      <body>
        <SessionProvider>
          <StoreProvider>{children}</StoreProvider>
        </SessionProvider>
      </body>
    </html>
  );
}

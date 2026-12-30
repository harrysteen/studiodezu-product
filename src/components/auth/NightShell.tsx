import type { ReactNode } from "react";
import { Logo } from "../shell/Logo";

/** Dark brand frame for login and logout. */
export function NightShell({ children }: { children: ReactNode }) {
  return (
    <div className="theme-night box-border flex min-h-screen flex-col bg-night-2 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-10 py-5">
        <a href="https://www.studiodezu.com" aria-label="Studio Dezu home" className="inline-flex min-h-11 items-center no-underline">
          <Logo tone="white" size={28} />
        </a>
        <a
          href="https://www.studiodezu.com"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#d9d2e6] no-underline hover:text-lime"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Back to website
        </a>
      </header>
      <main className="box-border flex flex-1 items-start justify-center px-6 pt-14 pb-16">{children}</main>
    </div>
  );
}

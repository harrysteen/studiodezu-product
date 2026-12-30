import Link from "next/link";
import { cn } from "@/lib/cn";

/** The "dezu." wordmark. Bakbak One is reserved for the logo, never UI text. */
export function Logo({ tone = "violet", size = 24, className }: { tone?: "violet" | "white"; size?: number; className?: string }) {
  return (
    <span
      className={cn("font-logo leading-none", tone === "white" ? "text-white" : "text-violet-deep", className)}
      style={{ fontSize: size }}
    >
      dezu.
    </span>
  );
}

/** Logo plus the "OS" badge; sits at the top of every side menu and links to that person's home. */
export function MenuLogo({ home }: { home: string }) {
  return (
    <Link href={home} aria-label="Home" className="flex min-h-11 items-center gap-2.5 px-2 no-underline">
      <Logo size={26} />
      <span className="rounded-md bg-lime-soft px-[7px] py-0.5 text-[11px] font-bold tracking-[0.08em] text-violet-deep">OS</span>
    </Link>
  );
}

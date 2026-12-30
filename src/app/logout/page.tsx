import Link from "next/link";
import { NightShell } from "@/components/auth/NightShell";
import { ClearSession } from "@/components/auth/ClearSession";

export const metadata = { title: "Logged out" };

export default function Page() {
  return (
    <NightShell>
      <ClearSession />
      <div className="box-border mt-4 flex w-full max-w-[560px] flex-col items-start gap-6 rounded-3xl border border-white/10 bg-night px-12 py-11">
        <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-lime/12 text-lime">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
            <path d="M10 17l-5-5 5-5M5 12h11" />
          </svg>
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="m-0 font-sans text-[40px] leading-[1.05] font-extrabold tracking-[-0.02em]">You&apos;re logged out.</h1>
          <p className="m-0 text-[17px] leading-normal text-[#c4bad3]">
            See you soon. Anything you saved is safe, and drafts you didn&apos;t post are kept for 7 days.
          </p>
        </div>
        <Link
          href="/login"
          className="flex min-h-[60px] items-center justify-center self-stretch rounded-[14px] bg-lime text-base font-extrabold tracking-[0.04em] text-violet-deep uppercase no-underline"
        >
          Log in again
        </Link>
        <p className="m-0 text-[14.5px] leading-normal text-[#a99dbd]">
          On a shared computer? Close this browser window too. Lost a device? Ask Himajaa to log you out everywhere.
        </p>
      </div>
    </NightShell>
  );
}

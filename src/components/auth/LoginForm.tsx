"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { ROLE_HOME, useSession, type Role } from "@/lib/session";

const ROLES: { key: Role; name: string; emailLabel: string; emailHint: string; line: string }[] = [
  { key: "ceo", name: "Admin", emailLabel: "Work email", emailHint: "you@studiodezu.com", line: "For Himajaa (CEO): the whole studio, including finance, sales and team." },
  { key: "designer", name: "Designer", emailLabel: "Work email", emailHint: "name@studiodezu.com", line: "Your tasks, projects, reviews and docs. Your login comes from Himajaa or HR." },
  { key: "developer", name: "Developer", emailLabel: "Work email", emailHint: "name@studiodezu.com", line: "Your builds, handoffs, tasks and docs. Your login comes from Himajaa or HR." },
  { key: "client", name: "Client", emailLabel: "Email", emailHint: "The email we invited you with", line: "Your project’s progress, files and invoices. Use the email from your invite." },
];

const field = "min-h-[60px] rounded-[14px] border border-white/18 bg-night-3 text-lg text-white placeholder:text-[#8f84a3]";

export function LoginForm() {
  const router = useRouter();
  const { login } = useSession();
  const [role, setRole] = useState<Role>("ceo");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [tried, setTried] = useState(false);
  const r = ROLES.find((x) => x.key === role)!;
  const home = ROLE_HOME[role];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!home) {
          setTried(true);
          return;
        }
        login(role, remember);
        router.push(home);
      }}
      className="box-border flex w-full max-w-[600px] flex-col gap-7 rounded-3xl border border-white/10 bg-night px-12 py-11"
    >
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-sans text-[44px] leading-[1.05] font-extrabold tracking-[-0.02em]">Login to enter the Dezu world.</h1>
        <p className="m-0 text-[17px] leading-normal text-[#c4bad3]">Log in to your Dezu Studio dashboard.</p>
      </div>

      <div className="flex flex-col gap-[18px]">
        <label className="flex flex-col gap-2">
          <span className="text-[15px] font-semibold text-[#e6e0ee]">{r.emailLabel}</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={r.emailHint}
            autoComplete="username"
            className={cn(field, "px-[18px]")}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="flex items-baseline justify-between gap-2.5">
            <span className="text-[15px] font-semibold text-[#e6e0ee]">Password</span>
            <a href="#forgot" className="text-sm font-semibold text-lime no-underline hover:text-[#d4ffa3]">
              Forgot password?
            </a>
          </span>
          <span className={cn(field, "flex items-center pl-[18px]")}>
            <input
              type={showPw ? "text" : "password"}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
              className="min-h-[58px] min-w-0 flex-1 border-0 bg-transparent text-lg text-white outline-none placeholder:text-[#8f84a3]"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? "Hide password" : "Show password"}
              className="min-h-12 min-w-[72px] flex-none cursor-pointer border-0 bg-transparent text-sm font-bold text-lime"
            >
              {showPw ? "Hide" : "Show"}
            </button>
          </span>
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-[#c4bad3]">
          <input type="checkbox" checked={remember} onChange={() => setRemember((v) => !v)} className="m-0 size-[18px] accent-lime" />
          Keep me logged in on this device
        </label>
      </div>

      <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
        <legend className="mb-2.5 p-0 text-[13px] font-bold tracking-[0.06em] text-[#c4bad3] uppercase">Logging in as</legend>
        <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.25fr)] gap-1.5 rounded-[14px] border border-white/10 bg-night-2 p-[5px]">
          {ROLES.map((x) => {
            const on = x.key === role;
            const client = x.key === "client";
            return (
              <button
                key={x.key}
                type="button"
                aria-pressed={on}
                onClick={() => (setRole(x.key), setTried(false))}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-[7px] rounded-[10px] px-2 text-sm font-bold",
                  client
                    ? cn("ml-1.5 border border-lime", on ? "bg-lime text-violet-deep" : "bg-violet-deep text-lime")
                    : cn("border-0", on ? "bg-lime text-violet-deep" : "bg-transparent text-[#d9d2e6]"),
                )}
              >
                {client && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 7h18v13H3z" />
                    <path d="M8 7V4h8v3" />
                    <path d="M3 13h18" />
                  </svg>
                )}
                {x.name}
              </button>
            );
          })}
        </div>
        <p className="m-0 text-[13.5px] leading-[1.45] text-[#a99fba]">{r.line}</p>
      </fieldset>

      <button
        type="submit"
        className="flex min-h-[60px] cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border-0 bg-lime text-base font-extrabold tracking-[0.04em] text-violet-deep uppercase"
      >
        Log in as {r.name}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      </button>
      {tried && !home && (
        <p role="status" className="m-0 rounded-xl bg-violet-deep px-3.5 py-3 text-sm leading-[1.45] text-white">
          The {r.name.toLowerCase()} dashboard is not designed yet, so there is nowhere to log in to for now.
        </p>
      )}

      <p className="m-0 border-t border-white/10 pt-[18px] text-sm leading-normal text-[#a99fba]">
        Trouble logging in? Ask Himajaa or HR to reset your access.
      </p>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "../ui/Icon";

const PENDING = 7;

/** Last weekday of the month is salary day. */
function salaryDay(now: Date): Date {
  const d = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1);
  return d;
}

/** Shown from five days before salary day until salaries are paid. */
export function SalaryBanner() {
  // Computed after mount so server and client render the same markup.
  const [info, setInfo] = useState<{ days: number; label: string } | null>(null);
  useEffect(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = salaryDay(now);
    setInfo({
      days: Math.round((due.getTime() - now.getTime()) / 864e5),
      label: due.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
    });
  }, []);

  if (!info || info.days > 5) return null;
  const { days, label } = info;
  const title =
    days < 0
      ? `Salaries overdue by ${-days} ${-days === 1 ? "day" : "days"}`
      : days === 0
        ? "Salaries are due today"
        : `Salaries due in ${days} ${days === 1 ? "day" : "days"} · ${label}`;

  return (
    <Link
      href="/ceo/team"
      role="status"
      className={cn(
        "flex flex-wrap items-center gap-3.5 rounded-[14px] px-[18px] py-3.5 no-underline",
        days <= 1 ? "bg-[#fee4e2] text-[#912018]" : "bg-warn-faint text-warn-ink",
      )}
    >
      <span className="flex size-10 flex-none items-center justify-center rounded-full bg-white/70">
        <Icon name="wallet" />
      </span>
      <span className="flex min-w-0 flex-[1_1_280px] flex-col gap-0.5">
        <span className="text-base font-bold">{title}</span>
        <span className="text-[13.5px]">{PENDING} team members still to be paid</span>
      </span>
      <span className="inline-flex min-h-[38px] flex-none items-center rounded-lg bg-ink px-3.5 text-[13.5px] font-semibold text-white">
        Open payroll
      </span>
    </Link>
  );
}

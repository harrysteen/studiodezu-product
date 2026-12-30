"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { fmtShort, fmtWeekday, offsetDays, today, ymd } from "@/lib/dates";
import { CURRENT_USER } from "@/lib/people";
import { useStore } from "@/lib/store";
import { CATEGORY_STYLE, PRIORITY_CLASS, TASK_CATEGORIES, type TaskCategory } from "@/lib/tasks";
import { PageMain } from "../PageMain";
import { Avatar } from "../ui/Avatar";
import { AddButton, CirclePlus, IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { PageHeader } from "../ui/PageHeader";
import { ProgressBar } from "../ui/ProgressBar";
import { Segmented } from "../ui/Segmented";
import { TaskDialog, type TaskDraft } from "./TaskDialog";

type Range = "today" | "week" | "month" | "custom";

function windowFor(range: Range, from: string, to: string): [string, string] {
  const now = new Date();
  const wd = (now.getDay() + 6) % 7;
  switch (range) {
    case "today":
      return [today(), today()];
    case "week":
      return [
        ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - wd)),
        ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - wd + 6)),
      ];
    case "month":
      return [ymd(new Date(now.getFullYear(), now.getMonth(), 1)), ymd(new Date(now.getFullYear(), now.getMonth() + 1, 0))];
    case "custom":
      return [from, to];
  }
}

export function TasksPage() {
  const { tasks, setTasks } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const catParam = params.get("cat");
  const cat = TASK_CATEGORIES.includes(catParam as TaskCategory) ? (catParam as TaskCategory) : null;

  const [range, setRange] = useState<Range>("today");
  const [from, setFrom] = useState(() => offsetDays(0));
  const [to, setTo] = useState(() => offsetDays(14));
  const [dialog, setDialog] = useState<{ open: boolean; editId: string | null; draft: TaskDraft }>({
    open: false,
    editId: null,
    draft: { name: "", desc: "", cat: "Projects", pri: "Medium", due: today(), who: CURRENT_USER.name },
  });

  const openNew = () =>
    setDialog({
      open: true,
      editId: null,
      draft: { name: "", desc: "", cat: cat ?? "Projects", pri: "Medium", due: today(), who: CURRENT_USER.name },
    });

  // "Add new task" from the dashboard menu links here with ?new=1.
  useEffect(() => {
    if (params.get("new") === "1") {
      openNew();
      router.replace(pathname + (cat ? `?cat=${cat}` : ""));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const t0 = today();
  const tomorrow = offsetDays(1);
  const win = windowFor(range, from, to);

  const list = useMemo(() => {
    // Open tasks show if due by the end of the window, so overdue work never drops off.
    const inRange = (due: string, done: boolean) =>
      done ? due >= win[0] && due <= win[1] : due <= win[1] && (range === "custom" ? due >= win[0] : true);
    return tasks
      .filter((t) => inRange(t.due, t.done))
      .filter((t) => !cat || t.cat === cat)
      .sort((a, b) => Number(a.done) - Number(b.done) || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  }, [tasks, cat, range, win[0], win[1]]);

  const doneCount = list.filter((t) => t.done).length;
  const pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;
  const rangeLabel =
    range === "today" ? `${fmtWeekday(t0)} · includes overdue` : `${fmtShort(win[0])} – ${fmtShort(win[1])}`;

  const toggle = (id: string) => setTasks((all) => all.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));

  return (
    <PageMain maxWidth={1100}>
      <PageHeader
        eyebrow="My tasks"
        title={cat ? `${cat} tasks` : "All my tasks"}
        action={<AddButton onClick={openNew}>Add new task</AddButton>}
      />

      <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface px-[22px] py-[18px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Date range"
            size="md"
            value={range}
            onChange={setRange}
            options={[
              { value: "today", label: "Today" },
              { value: "week", label: "This week" },
              { value: "month", label: "This month" },
              { value: "custom", label: "Custom" },
            ]}
          />
          {range === "custom" && (
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ["From", from, setFrom],
                  ["To", to, setTo],
                ] as const
              ).map(([l, v, set]) => (
                <label key={l} className="flex items-center gap-1.5 text-[13px] text-muted">
                  {l}
                  <input
                    type="date"
                    value={v}
                    onChange={(e) => set(e.target.value)}
                    className="min-h-9 rounded-lg border border-line-input px-2 text-sm text-ink"
                  />
                </label>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-semibold">
              {doneCount} of {list.length} completed
            </span>
            <span className="flex items-baseline gap-3.5">
              <span className="text-muted">{rangeLabel}</span>
              <Link href="/ceo/tasks/completed" className="font-semibold text-accent no-underline">
                View completed
              </Link>
            </span>
          </div>
          <ProgressBar pct={pct} height={10} />
        </div>
      </section>

      <section aria-label="Tasks" className="flex flex-col gap-2.5">
        {list.length === 0 && (
          <div className="rounded-[14px] border border-line bg-surface p-7 text-center text-[15px] text-muted">
            No tasks here. Use Add new task to create one.
          </div>
        )}
        {list.map((t, i) => {
          const overdue = !t.done && t.due < t0;
          const dueLabel =
            t.due === t0 ? "Today" : overdue ? `Overdue · ${fmtShort(t.due)}` : t.due === tomorrow ? "Tomorrow" : fmtWeekday(t.due);
          const edit = () =>
            setDialog({
              open: true,
              editId: t.id,
              draft: { name: t.name, desc: t.desc, cat: t.cat, pri: t.pri, due: t.due, who: t.who },
            });
          return (
            <div
              key={t.id}
              className={cn(
                "flex flex-wrap items-center gap-3.5 rounded-[14px] border border-line bg-surface px-4 py-3.5",
                t.done && "opacity-70",
                overdue && "shadow-[inset_3px_0_0_var(--color-danger-dot)]",
              )}
            >
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggle(t.id)}
                aria-label={`Mark ${t.name} done`}
                className="m-0 size-[22px] flex-none cursor-pointer accent-accent"
              />
              <span className="w-[22px] flex-none text-sm font-semibold text-faint">{i + 1}.</span>
              <button
                type="button"
                onClick={edit}
                className="flex min-w-0 flex-[1_1_260px] cursor-pointer flex-col gap-0.5 border-0 bg-transparent p-0 text-left"
              >
                <span className={cn("text-[15.5px] font-semibold", t.done && "text-faint line-through")}>{t.name}</span>
                <span className="max-w-full truncate text-[13px] text-muted">{t.desc}</span>
              </button>
              <span className="flex flex-none items-center gap-1.5">
                <span
                  className="rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold"
                  style={{ background: CATEGORY_STYLE[t.cat].bg, color: CATEGORY_STYLE[t.cat].color }}
                >
                  {t.cat}
                </span>
                <span className={cn("rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold", PRIORITY_CLASS[t.pri])}>
                  {t.pri}
                </span>
              </span>
              <Avatar name={t.who} />
              <span
                className={cn(
                  "w-[104px] flex-none text-right text-[13px]",
                  overdue ? "font-semibold text-danger" : t.due === t0 && !t.done ? "font-semibold text-ink" : "text-muted",
                )}
              >
                {dueLabel}
              </span>
              <IconButton
                label={`Edit ${t.name}`}
                onClick={edit}
                className="size-9 rounded-lg bg-transparent text-muted hover:bg-seg"
              >
                <Icon name="edit" size={18} />
              </IconButton>
            </div>
          );
        })}
        <button
          type="button"
          onClick={openNew}
          className="mt-2 flex cursor-pointer flex-col items-center gap-1.5 self-center border-0 bg-transparent text-sm font-semibold text-subtle"
        >
          <CirclePlus />
          Add new task
        </button>
      </section>

      <TaskDialog
        open={dialog.open}
        initial={dialog.draft}
        editing={!!dialog.editId}
        onClose={() => setDialog((d) => ({ ...d, open: false }))}
        onSave={(draft) => {
          if (dialog.editId) setTasks((all) => all.map((x) => (x.id === dialog.editId ? { ...x, ...draft } : x)));
          else setTasks((all) => [...all, { id: `t${Date.now()}`, ...draft, done: false }]);
          setDialog((d) => ({ ...d, open: false }));
        }}
        onDelete={() => {
          setTasks((all) => all.filter((x) => x.id !== dialog.editId));
          setDialog((d) => ({ ...d, open: false }));
        }}
      />
    </PageMain>
  );
}

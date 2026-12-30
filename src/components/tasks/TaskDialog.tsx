"use client";

import { useEffect, useState } from "react";
import { CURRENT_USER, PEOPLE } from "@/lib/people";
import { PRIORITIES, TASK_CATEGORIES, type Task } from "@/lib/tasks";
import { Button, IconButton } from "../ui/Button";
import { Input, Label, Select, Textarea } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { Modal } from "../ui/Modal";

export type TaskDraft = Omit<Task, "id" | "done">;

type Props = {
  open: boolean;
  initial: TaskDraft;
  editing: boolean;
  onClose: () => void;
  onSave: (draft: TaskDraft) => void;
  onDelete: () => void;
};

export function TaskDialog({ open, initial, editing, onClose, onSave, onDelete }: Props) {
  const [form, setForm] = useState<TaskDraft>(initial);
  const [confirmDel, setConfirmDel] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initial);
      setConfirmDel(false);
    }
  }, [open, initial]);

  const set = <K extends keyof TaskDraft>(k: K, v: TaskDraft[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="task-dialog-title"
      onSubmit={() => form.name.trim() && onSave({ ...form, name: form.name.trim() })}
      className="flex flex-col gap-4 p-6"
    >
      <div className="flex items-center justify-between">
        <h2 id="task-dialog-title" className="m-0 text-[22px] font-bold">
          {editing ? "Edit task" : "Add new task"}
        </h2>
        <IconButton label="Close" onClick={onClose} className="size-10 rounded-full bg-chip">
          <Icon name="close" size={18} strokeWidth={2} />
        </IconButton>
      </div>

      <Label label="Task name">
        <Input
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="What needs doing?"
          required
          autoFocus
        />
      </Label>
      <Label label="Description">
        <Textarea
          value={form.desc}
          onChange={(e) => set("desc", e.target.value)}
          placeholder="Details, links, context"
          className="min-h-24 resize-y"
        />
      </Label>

      <div className="grid grid-cols-2 gap-3">
        <Label label="Category">
          <Select value={form.cat} onChange={(e) => set("cat", e.target.value as TaskDraft["cat"])}>
            {TASK_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Label>
        <Label label="Priority">
          <Select value={form.pri} onChange={(e) => set("pri", e.target.value as TaskDraft["pri"])}>
            {PRIORITIES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </Label>
        <Label label="Deadline">
          <Input type="date" value={form.due} onChange={(e) => set("due", e.target.value)} className="px-2.5" />
        </Label>
        <Label label="Assign to">
          <Select value={form.who} onChange={(e) => set("who", e.target.value)}>
            {PEOPLE.map((n) => (
              <option key={n} value={n}>
                {n === CURRENT_USER.name ? `Me (${n})` : n}
              </option>
            ))}
          </Select>
        </Label>
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-2.5">
        <span>
          {editing && (
            <Button
              variant="danger"
              onClick={() => (confirmDel ? onDelete() : setConfirmDel(true))}
            >
              {confirmDel ? "Tap again to delete" : "Delete"}
            </Button>
          )}
        </span>
        <span className="flex gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="px-[22px]">
            {editing ? "Save changes" : "Add task"}
          </Button>
        </span>
      </div>
    </Modal>
  );
}

import { cn } from "@/lib/cn";
import { personColor } from "@/lib/people";

type Size = 24 | 26 | 30 | 32 | 36 | 38 | 44;

const TEXT: Record<Size, string> = {
  24: "text-[10.5px]",
  26: "text-[11px]",
  30: "text-xs",
  32: "text-xs",
  36: "text-sm",
  38: "text-sm",
  44: "text-[17px]",
};

type Props = {
  name: string;
  size?: Size;
  title?: string;
  /** Accent ring marks the project lead. */
  ring?: boolean;
  bordered?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

export function Avatar({ name, size = 30, title, ring, bordered, className, style }: Props) {
  return (
    <span
      title={title ?? name}
      className={cn(
        "flex flex-none items-center justify-center rounded-full font-bold text-white",
        TEXT[size],
        bordered && "border-2 border-surface",
        ring && "shadow-[0_0_0_2px_var(--color-accent)]",
        className,
      )}
      style={{ width: size, height: size, background: personColor(name), ...style }}
    >
      {name[0]}
    </span>
  );
}

type StackProps = {
  people: { name: string; title?: string; ring?: boolean }[];
  size?: Size;
};

/** Overlapping avatars, as on project cards. */
export function AvatarStack({ people, size = 30 }: StackProps) {
  const overlap = size >= 32 ? 8 : size >= 30 ? 6 : 5;
  return (
    <span className="flex" style={{ paddingLeft: overlap }}>
      {people.map((p) => (
        <Avatar
          key={p.name}
          name={p.name}
          title={p.title}
          ring={p.ring}
          size={size}
          bordered
          style={{ marginLeft: -overlap }}
        />
      ))}
    </span>
  );
}

import Link from "next/link";
import { PageMain } from "./PageMain";
import { PageHeader } from "./ui/PageHeader";

export function ComingSoon({ eyebrow, title, home = "/ceo" }: { eyebrow: string; title: string; home?: string }) {
  return (
    <PageMain>
      <PageHeader eyebrow={eyebrow} title={title} />
      <div className="rounded-2xl border border-line bg-surface p-7 text-[15px] text-muted">
        This screen is designed but not built yet.{" "}
        <Link href={home} className="font-semibold text-accent no-underline">
          Back to the dashboard
        </Link>
      </div>
    </PageMain>
  );
}

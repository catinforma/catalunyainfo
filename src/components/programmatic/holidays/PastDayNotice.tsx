import Link from "next/link";

import type { NextAfterPast } from "@/lib/programmatic/holidays/past-day";

/** Plan 2.4: "This date has passed. The next … is <date> (name)." Nothing while the date is today or ahead. */
export function PastDayNotice({ next }: { next: NextAfterPast | null }) {
  if (!next) return null;
  return (
    <p className="ci-today-note" data-past-day="">
      {next.before} {next.href ? <Link href={next.href}>{next.label}</Link> : next.label}
      {next.after}
    </p>
  );
}

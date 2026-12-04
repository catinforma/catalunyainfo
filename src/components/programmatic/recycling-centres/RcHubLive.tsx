"use client";

import Link from "next/link";

import { useMadridClock } from "@/components/live/useMadridClock";
import { unpackDays, type PackedDays } from "@/lib/live/town-day";
import { hubAnswerCell, hubLead, nowNote, nowNoteLive } from "@/lib/programmatic/recycling-centres/copy";
import type { Hhmm } from "@/lib/programmatic/recycling-centres/hours";
import { firstCentreOn } from "@/lib/programmatic/recycling-centres/today";
import type { RcLocale } from "@/lib/programmatic/recycling-centres/types";

/**
 * The date-dependent parts of the recycling-centre hub (lead date and the
 * "today" column), redone in the browser with Catalonia's clock, like the
 * town pages (RcLive). The first render is the server's date, so the HTML
 * without JavaScript is the server's answer; the cells only depend on the
 * date (no time), so a stale cached copy is put right on mount.
 */

export interface RcHubLiveData {
  locale: RcLocale;
  /** One row per pilot town, in the pilot's order (same index as `days.own`). */
  rows: { slug: string; href: string; name: string; comarca: string; count: number; hours: Parameters<typeof firstCentreOn>[0] }[];
  days: PackedDays;
  localThrough: string;
  initial: { date: string; time: Hhmm };
}

export function RcHubLead({ data }: { data: RcHubLiveData }) {
  const { now } = useMadridClock(data.initial);
  return <>{hubLead(data.locale, now.date)}</>;
}

export function RcHubNowNote({ data, className }: { data: RcHubLiveData; className?: string }) {
  const { live } = useMadridClock(data.initial);
  return <p className={className}>{live ? nowNoteLive(data.locale) : nowNote(data.locale)}</p>;
}

/** The table body: town, comarca, points, and the first readable centre's answer for today. */
export function RcHubRows({ data }: { data: RcHubLiveData }) {
  const { now } = useMadridClock(data.initial);
  return (
    <>
      {data.rows.map((r, i) => (
        <tr key={r.slug}>
          <th scope="row">
            <Link href={r.href}>{r.name}</Link>
          </th>
          <td>{r.comarca}</td>
          <td>{r.count}</td>
          <td>{hubAnswerCell(firstCentreOn(r.hours, unpackDays(data.days, i), now.date, data.localThrough), data.locale)}</td>
        </tr>
      ))}
    </>
  );
}

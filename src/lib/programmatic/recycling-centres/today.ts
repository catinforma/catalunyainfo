/**
 * "Open today? Open now?" for one town, from data the page embeds: no
 * snapshot import, no clock of its own, so the browser can run it
 * (`components/programmatic/recycling-centres/RcLive.tsx`) and the server can
 * run the very same code for the first HTML (`data.ts`).
 *
 * Why in the browser: the pages are ISR (revalidate 1800) and Next serves a
 * stale copy first after a quiet spell; on 4 Dec 2026 at 13:41 the live Salt
 * page said "A les 12:53 h és oberta: tanca a les 13 h" (x-nextjs-cache:
 * STALE). The browser now redoes the answer with Catalonia's clock on mount
 * and every minute, like the blue-zone and holiday status boxes.
 */

import {
  dayHours,
  nowState,
  type DayAnswer,
  type ParsedHours,
  type Hhmm,
  type NowState,
} from "./hours";
import type { Centre } from "./types";
import { addDays, dayFrom, type Day, type TownDay } from "@/lib/live/town-day";

export type { Day, TownDay } from "@/lib/live/town-day";
export { dayFrom, madridNow } from "@/lib/live/town-day";

export interface CentreToday {
  centre: Centre;
  answer: DayAnswer;
  /** Only for a day with an answer (not `holiday-unknown`). */
  now: NowState | null;
}

/** Each centre's hours on `iso` and where `time` falls in them (centres with readable hours only). */
export function centresOn(
  centres: readonly Centre[],
  iso: string,
  time: Hhmm,
  day: Day,
): CentreToday[] {
  return centres
    .filter((c) => c.hours)
    .map((centre) => {
      const answer = dayHours(centre.hours!, iso, day.kind);
      return {
        centre,
        answer,
        now:
          answer.kind === "holiday-unknown"
            ? null
            : nowState(answer.intervals, time),
      };
    });
}

/**
 * The hub's "today" answer for a town: its first readable centre's hours on `iso` (null: no centre with
 * readable hours). The hub (`HubPage.tsx`, `RcHubLive.tsx`) runs it on the server for the first HTML and in
 * the browser with Catalonia's clock; a test holds it equal to `townToday(…)[0]` for every pilot town.
 */
export function firstCentreOn(
  hours: ParsedHours | null,
  days: readonly TownDay[] | null,
  iso: string,
  localThrough: string,
): DayAnswer | null {
  if (!hours) return null;
  return dayHours(hours, iso, dayFrom(days, iso, localThrough).kind);
}

/** A coming day worth naming: a holiday, or a date the council gives its own hours for. */
export interface ComingDay {
  iso: string;
  /** The holiday's name, or null for a dated day that is not a holiday (24 Dec). */
  name: string | null;
  centres: { centre: Centre; answer: DayAnswer }[];
}

/**
 * The town's next holidays and council-dated days after `today` (not today: the answer above covers it),
 * within `within` days, at most `max`. Only days the holiday data covers (no guess past `localThrough` for
 * local days; Catalonia-wide days of next year are in the list).
 */
export function comingDays(
  centres: readonly Centre[],
  days: readonly TownDay[] | null,
  today: string,
  localThrough: string,
  within = 45,
  max = 4,
): ComingDay[] {
  const until = addDays(today, within);
  const readableCentres = centres.filter((c) => c.hours);
  const dated = new Set(
    readableCentres.flatMap((c) => Object.keys(c.hours!.onDates ?? {})),
  );
  const isoList = [...new Set([...(days ?? []).map((r) => r.d), ...dated])]
    .filter((d) => d > today && d <= until)
    .sort();
  return isoList.slice(0, max).map((iso) => {
    const day = dayFrom(days, iso, localThrough);
    return {
      iso,
      name: day.name,
      centres: readableCentres.map((centre) => ({
        centre,
        answer: dayHours(centre.hours!, iso, day.kind),
      })),
    };
  });
}

/** The one place on the map for a centre (OpenStreetMap, from the register's UTM). */
export function mapUrl(c: Pick<Centre, "lat" | "lon">): string | null {
  if (c.lat === null || c.lon === null) return null;
  return `https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lon}#map=17/${c.lat}/${c.lon}`;
}

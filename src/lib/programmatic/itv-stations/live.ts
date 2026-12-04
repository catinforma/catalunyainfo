/**
 * "Open today? Open now? When does it open next?" for one ITV station, from
 * data the page embeds (the station's schedule and its town's holidays): no
 * snapshot import, no clock of its own, so the browser runs it
 * (`components/programmatic/itv-stations/ItvLive.tsx`) and the server runs
 * the very same code for the first HTML (`data.ts`: `stationOn`). Worker 43C,
 * 4 Dec 2026, on the recycling-centre pattern of worker 42E (shared parts in
 * `lib/live/town-day.ts`).
 *
 * Never "open" on a day the schedule does not answer: a public holiday the
 * register does not name, an eve, an unclear day or a day of next year (see
 * schedule.ts); those days are listed as "no consta" and the next opening
 * skips them only to say which firm day comes after.
 */

import { addDays, dayFrom, type Day, type TownDay } from "@/lib/live/town-day";

import { EVES, dayAnswer, stationNow, weekdayIndex, type DayAnswer, type Hhmm, type NowState, type Schedule } from "./schedule";
import type { Station } from "./types";

export type { Day, TownDay };

/** What a station page embeds for the browser. */
export interface ItvLiveStation {
  station: Station;
  /** With the operator's exceptions; `quote` and `note` emptied (the page prints them on the server). */
  schedule: Schedule;
  /** The town's holidays of this year and next (DOGC data), or Catalonia's only when the town has no holiday page. */
  days: TownDay[] | null;
  /** Last day the local holidays cover ("" when the list holds no local days: a local holiday cannot be ruled out). */
  localThrough: string;
}

export interface StationDay {
  station: Station;
  date: string;
  day: Day;
  answer: DayAnswer;
  /** Only for an answer with hours, at the page's time on its own date. */
  now: NowState | null;
}

export function liveDay(st: ItvLiveStation, iso: string): Day {
  return dayFrom(st.days, iso, st.localThrough);
}

export function liveOn(st: ItvLiveStation, iso: string, time: Hhmm | null = null): StationDay {
  const day = liveDay(st, iso);
  const answer = dayAnswer(st.schedule, iso, day.kind);
  return { station: st.station, date: iso, day, answer, now: time ? stationNow(answer, time) : null };
}

/** The next Saturday on or after `iso` (today when it is one). */
export function nextSaturday(iso: string): string {
  return addDays(iso, (5 - weekdayIndex(iso) + 7) % 7);
}

/** True when the answer is hours with at least one interval. */
export const opensOn = (a: DayAnswer): boolean => a.kind === "hours" && a.intervals.length > 0;

/** True when the first screen should say when it opens next: closed for the rest of today, or today has no firm answer. */
export function wantsNextOpening(sd: StationDay): boolean {
  return sd.now === null || sd.now.state === "after" || sd.now.state === "closed-all-day";
}

export interface NextOpening {
  date: string;
  at: Hhmm;
  /** False: a day of next year, on this year's general hours (the register has no text for it yet). */
  firm: boolean;
  /** Days in between the schedule gives no answer for, though the general hours would open: never skipped silently. */
  doubtful: StationDay[];
}

/** The first opening after `time` on `iso`, within `within` days; null when none of those days gives one. */
export function nextOpening(st: ItvLiveStation, iso: string, time: Hhmm, within = 14): NextOpening | null {
  const doubtful: StationDay[] = [];
  for (let i = 0; i <= within; i++) {
    const date = addDays(iso, i);
    const sd = liveOn(st, date);
    const a = sd.answer;
    const later = (intervals: readonly (readonly [Hhmm, Hhmm])[]) => intervals.find(([from]) => i > 0 || from > time);
    if (a.kind === "hours") {
      const next = later(a.intervals);
      if (next) return { date, at: next[0], firm: true, doubtful };
      continue;
    }
    if (a.kind === "other-year") {
      const next = later(a.weekdayIntervals);
      if (next) return { date, at: next[0], firm: false, doubtful };
      continue;
    }
    // A holiday, an eve or an unclear day: today's is in the lead already; a later one is named.
    if (i > 0 && a.weekdayIntervals.length) doubtful.push(sd);
  }
  return null;
}

/** A coming holiday, eve or day the operator dates, after `today`. */
export type ComingDay = StationDay;

/**
 * The next public holidays of the town, the eves (24 and 31 Dec, 5 Jan) and the days the operator's own page
 * dates, after `today`, within `within` days, at most `max`, each with the station's answer. These are the
 * days a reader checks before going; the other special days of the register are in the page's list below.
 */
export function comingDays(st: ItvLiveStation, today: string, within = 31, max = 5): ComingDay[] {
  const until = addDays(today, within);
  const years = [Number(today.slice(0, 4)), Number(until.slice(0, 4))];
  const eves = [...new Set(years)].flatMap((y) => EVES.map((md) => `${y}-${md}`));
  const dates = [...(st.days ?? []).map((r) => r.d), ...eves, ...(st.schedule.operator?.days ?? []).map((d) => d.date)];
  return [...new Set(dates)]
    .filter((d) => d > today && d <= until)
    .sort()
    .map((d) => liveOn(st, d))
    // A day the station never opens on anyway (a holiday or an eve on its closed Sunday or Saturday) needs no line.
    .filter((sd) => sd.answer.kind === "hours" || sd.answer.weekdayIntervals.length > 0)
    .slice(0, max);
}

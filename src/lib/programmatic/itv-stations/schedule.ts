/**
 * The opening hours of an ITV station, structured by hand from the free text
 * of the Generalitat's register (`horari_de_servei`), and the answer to "is it
 * open on this day, at this time?". Pure: no data, no clock.
 *
 * Reading rules (the same for the 50 stations; `schedules.ts` holds the data):
 *  - Days the text does not name are closed (Sundays, and Saturdays when it
 *    names only Monday to Friday).
 *  - A single date the text names ("22, 23, 29 i 30 desembre: Oberta de 7 a
 *    14h") gives that day's hours whatever the weekday (2 May and 31 Oct 2026
 *    are Saturdays; Puigcerdà's 2, 9, 23 and 30 Aug are Sundays).
 *  - A date range ("Del 4 agost al 12 setembre") gives its hours Monday to
 *    Friday; its Saturdays are "unknown" (the text does not say whether the
 *    Saturday hours or the range's apply).
 *  - Where a period is only partly described ("Agost: del 3 al 28 de dilluns
 *    a divendres"), the days it leaves out are "unknown".
 *  - Public holidays: the register never mentions them, so a holiday is
 *    "unknown" unless the text names that very date. Never "open".
 *  - 24 and 31 December and 5 January ("eves"): unknown unless the text names
 *    them (also in another year).
 *  - The text is for one year ("General 2026"): another year's day gets the
 *    weekly hours flagged as not yet confirmed, never a firm answer (and a
 *    holiday or an eve stays unknown).
 *  - Stations whose text lists no special days at all (TÜV Rheinland, TÜV SÜD,
 *    Itevelesa) answer with their general hours, flagged so the page says the
 *    register publishes no special days for them.
 */

import { nowState, weekdayIndex, type Hhmm, type Interval, type NowState, type Week } from "@/lib/programmatic/recycling-centres/hours";

export type { Hhmm, Interval, NowState, Week };
export { nowState, weekdayIndex };

export interface WeekPart {
  /** Months (1-12) this week applies in; null = the rest of the year. */
  months: readonly number[] | null;
  week: Week;
}

/** Which weekdays of a date range a rule covers. Single dates cover every weekday. */
export type RuleDays = "all" | "mon-fri" | "mon-thu" | "fri" | "sat" | "mon-sat";

export interface Rule {
  /** "MM-DD". */
  from: string;
  to: string;
  days: RuleDays;
  /** The day's hours (empty = closed), or "unknown" when the text leaves the day open to doubt. */
  hours: readonly Interval[] | "unknown";
}

export interface Schedule {
  /** Station code (`estaci`). */
  id: string;
  /** The year the text is for. */
  year: number;
  weeks: readonly WeekPart[];
  /** Applied in order: a later rule wins over an earlier one for the same day. */
  rules: readonly Rule[];
  /** False when the text lists no special day at all (the page then says so). */
  specialDaysListed: boolean;
  /** The register's text this schedule was written from, exactly (a test compares it with the snapshot). */
  quote: string;
  /** How a doubtful bit of the text was read (English, for the code reader). */
  note?: string;
  /** The operator's own station page: closures and short days it lists (operator-exceptions.ts). */
  operator?: OperatorExceptions;
}

/**
 * Closures and short days an operator publishes on its own station page (the
 * operator is the authority on its station's opening days). They win over
 * the register for the dates they name; for the months in `covers`, a date
 * the register names but the operator's list does not is a conflict and gets
 * no answer ("unknown").
 */
export interface OperatorExceptions {
  url: string;
  /** The day the page was read. */
  read: string;
  /** The page's words, verbatim (original language). */
  quote: string;
  /** ISO dates: their hours (empty = closed). */
  days: readonly { date: string; hours: readonly Interval[] }[];
  /** "YYYY-MM" months whose special days the operator lists in full. */
  covers: readonly string[];
}

/* -------------------------------------------------------------------------- */
/* Builders (used by schedules.ts)                                            */
/* -------------------------------------------------------------------------- */

const pad = (n: number) => String(n).padStart(2, "0");

/** "7-21" -> [["07:00","21:00"]]; "8-14,15-17"; "6:30-21:05". */
export function t(spec: string): Interval[] {
  return spec.split(",").map((part) => {
    const [a, b] = part.split("-").map((x) => {
      const [h, m] = x.trim().split(":");
      return `${pad(Number(h))}:${m ?? "00"}`;
    });
    if (!a || !b || a >= b) throw new Error(`bad interval ${spec}`);
    return [a, b] as const;
  });
}

/** A Monday-first week from day keys: mf (Mon-Fri), mt (Mon-Thu), tf (Tue-Fri), ts (Tue-Sat), fri, sat, sun. */
export function week(spec: { mf?: string; mt?: string; tf?: string; ts?: string; fri?: string; sat?: string; sun?: string }): Week {
  const out: Interval[][] = Array.from({ length: 7 }, () => []);
  const set = (days: number[], s?: string) => {
    if (s) for (const d of days) out[d] = t(s);
  };
  set([0, 1, 2, 3, 4], spec.mf);
  set([0, 1, 2, 3], spec.mt);
  set([1, 2, 3, 4], spec.tf);
  set([1, 2, 3, 4, 5], spec.ts);
  set([4], spec.fri);
  set([5], spec.sat);
  set([6], spec.sun);
  return out;
}

/** Single dates ("12-22") with their hours. */
export function on(dates: string[], hours: string): Rule[] {
  return dates.map((d) => ({ from: d, to: d, days: "all" as const, hours: t(hours) }));
}

/** A range given Monday to Friday, its Saturdays unknown. */
export function range(from: string, to: string, hours: string): Rule[] {
  return [
    { from, to, days: "mon-fri", hours: t(hours) },
    { from, to, days: "sat", hours: "unknown" },
  ];
}

/** A stretch the text leaves partly undescribed: Monday to Saturday unknown (a later rule fills what it describes). */
export function unknown(from: string, to: string): Rule {
  return { from, to, days: "mon-sat", hours: "unknown" };
}

export function rule(from: string, to: string, days: RuleDays, hours: string): Rule {
  return { from, to, days, hours: t(hours) };
}

/* -------------------------------------------------------------------------- */
/* Answers                                                                    */
/* -------------------------------------------------------------------------- */

/** Days that are often shortened or closed and that the register only covers when it names them. */
export const EVES = ["12-24", "12-31", "01-05"] as const;

export type DayKind = "ordinary" | "regional" | "local";

export type DayAnswer =
  /** The hours of the day from the text (`special`: a date or range the text names). */
  | { kind: "hours"; intervals: readonly Interval[]; special: boolean; byOperator?: true }
  /** A public holiday the text does not name: no answer. */
  | { kind: "holiday-unknown"; weekdayIntervals: readonly Interval[] }
  /** 24 or 31 December or 5 January, not named in the text: no answer. */
  | { kind: "eve-unknown"; weekdayIntervals: readonly Interval[] }
  /** A day the text covers ambiguously. */
  | { kind: "unknown"; weekdayIntervals: readonly Interval[] }
  /** A day outside the text's year: its weekly hours, unconfirmed. */
  | { kind: "other-year"; weekdayIntervals: readonly Interval[] };

function covers(days: RuleDays, wd: number): boolean {
  switch (days) {
    case "all":
      return true;
    case "mon-fri":
      return wd <= 4;
    case "mon-thu":
      return wd <= 3;
    case "fri":
      return wd === 4;
    case "sat":
      return wd === 5;
    case "mon-sat":
      return wd <= 5;
  }
}

export function weekFor(s: Schedule, iso: string): Week {
  const month = Number(iso.slice(5, 7));
  return (s.weeks.find((w) => w.months?.includes(month)) ?? s.weeks.find((w) => w.months === null)!).week;
}

/** The last rule that covers the date, or null. */
export function ruleFor(s: Schedule, iso: string): Rule | null {
  const md = iso.slice(5);
  const wd = weekdayIndex(iso);
  let hit: Rule | null = null;
  for (const r of s.rules) if (md >= r.from && md <= r.to && covers(r.days, wd)) hit = r;
  return hit;
}

/** The hours of one day, given whether it is a public holiday in the station's town. */
export function dayAnswer(s: Schedule, iso: string, day: DayKind): DayAnswer {
  const wd = weekdayIndex(iso);
  const weekday = weekFor(s, iso)[wd] ?? [];
  const isEve = (EVES as readonly string[]).includes(iso.slice(5)) && wd !== 6;
  const own = s.operator?.days.find((d) => d.date === iso);
  if (own) return { kind: "hours", intervals: own.hours, special: true, byOperator: true };
  if (Number(iso.slice(0, 4)) !== s.year) {
    if (day !== "ordinary") return { kind: "holiday-unknown", weekdayIntervals: weekday };
    if (isEve) return { kind: "eve-unknown", weekdayIntervals: weekday };
    return { kind: "other-year", weekdayIntervals: weekday };
  }
  const r = ruleFor(s, iso);
  const named = r !== null && r.from === r.to && r.hours !== "unknown";
  // The register names the day, the operator's full list for that month does not: the sources disagree.
  if (named && s.operator?.covers.includes(iso.slice(0, 7))) return { kind: "unknown", weekdayIntervals: weekday };
  if (named) return { kind: "hours", intervals: r.hours as readonly Interval[], special: true };
  if (day !== "ordinary") return { kind: "holiday-unknown", weekdayIntervals: weekday };
  if (isEve) return { kind: "eve-unknown", weekdayIntervals: weekday };
  if (r?.hours === "unknown") return { kind: "unknown", weekdayIntervals: weekday };
  if (r) return { kind: "hours", intervals: r.hours as readonly Interval[], special: true };
  return { kind: "hours", intervals: weekday, special: false };
}

/** The named single dates from `from` (inclusive) to the end of the schedule's year, with their hours. */
export function specialDaysFrom(s: Schedule, from: string): { date: string; intervals: readonly Interval[]; byOperator?: true; conflict?: true }[] {
  const out = new Map<string, { date: string; intervals: readonly Interval[]; byOperator?: true; conflict?: true }>();
  if (Number(from.slice(0, 4)) <= s.year) {
    const start = Number(from.slice(0, 4)) < s.year ? "01-01" : from.slice(5);
    for (const r of s.rules) {
      if (r.from !== r.to || r.hours === "unknown" || r.from < start) continue;
      const date = `${s.year}-${r.from}`;
      out.set(date, s.operator?.covers.includes(date.slice(0, 7)) ? { date, intervals: r.hours, conflict: true } : { date, intervals: r.hours });
    }
  }
  for (const d of s.operator?.days ?? []) if (d.date >= from) out.set(d.date, { date: d.date, intervals: d.hours, byOperator: true });
  return [...out.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Ranges (not single dates) still to come, for the "special days" list. */
export function specialRangesFrom(s: Schedule, from: string): { from: string; to: string; days: RuleDays; hours: readonly Interval[] | "unknown" }[] {
  if (Number(from.slice(0, 4)) > s.year) return [];
  const start = Number(from.slice(0, 4)) < s.year ? "01-01" : from.slice(5);
  return s.rules.filter((r) => r.from !== r.to && r.to >= start && r.hours !== "unknown").map((r) => ({ from: `${s.year}-${r.from}`, to: `${s.year}-${r.to}`, days: r.days, hours: r.hours }));
}

export type { NowState as StationNow };
export function stationNow(a: DayAnswer, time: Hhmm): NowState | null {
  return a.kind === "hours" ? nowState(a.intervals, time) : null;
}

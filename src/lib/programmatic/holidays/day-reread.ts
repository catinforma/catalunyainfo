import { addDays } from "./format";

/**
 * Plan item 2.3 (1 Dec 2026): every day page is re-read four weeks before its
 * date. Two families answer "is <date> a holiday?":
 *  - the Catalonia date pages, /ca/festius/dia/<d>/ (+ es, en): `DATE_PAGES`;
 *  - the Spain-wide 2027 day pages, /es/festivos/2027/dia/<d>/ (+ ca, en):
 *    `DAY_PAGES` (spain-2027/days.ts).
 *
 * What "re-read" means for a date: open again, on the official site, every
 * text the page's facts for that date come from, and correct the data if one
 * of them changed. In practice:
 *  - Catalonia: Treball's calendar page of the year (the twelve days), the
 *    DOGC record of that year's local-holiday order (`numTotalAffectations`:
 *    a new amending order?) or, for 2027, `npm run holidays:snapshot -- watch`
 *    (is the order out?), and the open data's rows for the date;
 *  - Spain: the BOE's "Referencias posteriores" of the year's resolution
 *    (BOE-A-2026-21254 for 2027: a correction?), and the community bulletins
 *    the page cites for that date (sources.ts).
 *
 * Then record the reading here: `{ on: <the day>, read: <what was read> }`.
 * A reading counts for a date when it was made in the five weeks before it
 * (`REREAD_EARLIEST_DAYS`), so one session a week covers the dates whose
 * window opens in the next seven days. The window opens 28 days before the
 * date (`REREAD_DAYS_BEFORE`); from then until the date itself a test fails
 * while the date has no reading that counts (tests/day-pages-reread.test.ts).
 *
 * `DAY_PAGES_REREAD_BY` is the next day a window opens without a reading: a
 * literal, so `scripts/date_guards.py` lists it a week ahead; the same test
 * holds it to the computed value.
 */

/** The window opens four weeks before the date. */
export const REREAD_DAYS_BEFORE = 28;
/** A reading counts from five weeks before the date (a weekly session covers the next week's windows). */
export const REREAD_EARLIEST_DAYS = 35;
/** Dates before this one are not held to the rule: it started on 1 Dec 2026. */
export const REREAD_RULE_FROM = "2026-12-01";

export interface DayReread {
  /** ISO day of the reading. */
  on: string;
  /** What was read, with the result. */
  read: string;
}

/* The readings of 1 Dec 2026, worker 22A. */
const CAT_2026 =
  "Treball, «Calendari oficial de festes laborals a Catalunya 2026» (treball.gencat.cat, the same twelve days: 8, 25 and 26 Dec among them, Aran's 26 Dec swap); DOGC record of Ordre EMT/208/2025 (documentId 1032232): numTotalAffectations still 1 (Ordre EMT/3/2026); open data b4eh-r8up, 2026 rows (2,794, last updated 2.3.2026): 7 Dec 53 rows, 24 Dec 3, 31 Dec 8; the snapshot's lists match the order, the open data still lacks Gallifa (corrected in local.ts) and Puigpelat (2 Apr and 31 Dec in the DOGC text, in the snapshot); BOE-A-2025-21667: no later correction.";
const CAT_2027 =
  "Treball, «Calendari oficial de festes laborals a Catalunya 2027» (the same twelve days as Ordre EMT/52/2026: 1 and 6 Jan among them); `holidays:snapshot -- watch`: DOGC read to núm. 9806 (1.12.2026), no 2027 local-holiday order yet, open data 0 rows for 2027 (the council acts stay the source); BOE-A-2026-21254: no later correction (only the AGE's 2027 non-working days, BOE-A-2026-23826).";
const SPAIN_2027 =
  "BOE-A-2026-21254, «Referencias posteriores» read on boe.es: no correction (only the AGE's 2027 non-working days, BOE-A-2026-23826); 1 January is in every column.";

/** The readings, by date (one entry for both families when the date has both pages). */
export const DAY_REREADS: Readonly<Record<string, DayReread>> = {
  "2026-12-07": { on: "2026-12-01", read: CAT_2026 },
  "2026-12-08": { on: "2026-12-01", read: CAT_2026 },
  "2026-12-24": { on: "2026-12-01", read: CAT_2026 },
  "2026-12-25": { on: "2026-12-01", read: CAT_2026 },
  "2026-12-26": { on: "2026-12-01", read: CAT_2026 },
  "2026-12-31": { on: "2026-12-01", read: CAT_2026 },
  "2027-01-01": { on: "2026-12-01", read: `${CAT_2027} ${SPAIN_2027}` },
  "2027-01-05": { on: "2026-12-01", read: CAT_2027 },
};

/** The next day a re-read window opens with no reading that counts (held to `nextRereadBy` by a test). */
export const DAY_PAGES_REREAD_BY = "2026-12-09";

/** The day the date's window opens. */
export function rereadOpens(iso: string): string {
  return addDays(iso, -REREAD_DAYS_BEFORE);
}

/** The reading that counts for this date, if any. */
export function rereadFor(iso: string): DayReread | null {
  const r = DAY_REREADS[iso];
  return r && r.on >= addDays(iso, -REREAD_EARLIEST_DAYS) && r.on <= iso ? r : null;
}

/** The day the page's facts were last read: the reading that counts, else `fallback` (the data's own read date). */
export function dayReadOn(iso: string, fallback: string): string {
  const r = rereadFor(iso);
  return r && r.on > fallback ? r.on : fallback;
}

/** The dates whose window is open on `today` and that have no reading that counts. */
export function rereadsDue(dates: readonly string[], today: string): string[] {
  return [...new Set(dates)].filter((iso) => iso >= REREAD_RULE_FROM && today >= rereadOpens(iso) && today <= iso && !rereadFor(iso)).sort();
}

/** The first day a window opens with no reading that counts; null when every date has one. */
export function nextRereadBy(dates: readonly string[]): string | null {
  const open = [...new Set(dates)].filter((iso) => iso >= REREAD_RULE_FROM && !rereadFor(iso)).map(rereadOpens).sort();
  return open[0] ?? null;
}

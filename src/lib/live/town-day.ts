/**
 * "Is today a holiday in this town, and what time is it in Catalonia?" from
 * data a page embeds: no snapshot import and no clock of its own, so the
 * browser and the server run the very same code. Shared by the families whose
 * pages answer "open today?" (recycling centres since worker 42E, ITV stations
 * and both hubs since worker 43C, 4 Dec 2026).
 *
 * Why in the browser: the pages are ISR (revalidate 1800) and Next serves a
 * stale copy first after a quiet spell; on 4 Dec 2026 at 13:41 the live Salt
 * recycling-centre page said "A les 12:53 h és oberta: tanca a les 13 h"
 * (x-nextjs-cache: STALE).
 */

/** "HH:MM", 24 h, Europe/Madrid. */
export type Clock = string;

/** What a date is in a town: an ordinary day, a Catalonia-wide holiday or one of its local holidays. */
export type TownDayKind = "ordinary" | "regional" | "local";

/** One holiday of the town (this year and next): date, Catalonia-wide or local, name in the page's language. */
export interface TownDay {
  d: string;
  k: "regional" | "local";
  n: string;
}

export interface Day {
  kind: TownDayKind;
  /** The holiday's name in the page's language. */
  name: string | null;
  /** False when `iso` lies beyond the published local holidays: a local holiday cannot be ruled out. */
  localKnown: boolean;
}

/** What `iso` is in the town, from its holiday list (`localThrough`: last day the DOGC local holidays cover; "" = none). */
export function dayFrom(days: readonly TownDay[] | null, iso: string, localThrough: string): Day {
  const localKnown = iso <= localThrough;
  if (!days) return { kind: "ordinary", name: null, localKnown: false };
  const row = days.find((r) => r.d === iso);
  if (!row) return { kind: "ordinary", name: null, localKnown };
  return { kind: row.k, name: row.n, localKnown };
}

/** Madrid's date and time ("2026-12-01", "09:05") of a moment. */
export function madridNow(now: Date = new Date()): { date: string; time: Clock } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${hour}:${get("minute")}` };
}

/** The ISO date `n` days after `iso`. */
export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Whole days from `a` to `b` (ISO dates). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000);
}

/* -------------------------------------------------------------------------- */
/* Holiday lists of many towns, packed for a hub                              */
/* -------------------------------------------------------------------------- */

/** Many towns' holiday lists: the rows every town has once, each town's own rows apart (null: no holiday data). */
export interface PackedDays {
  shared: TownDay[];
  own: (TownDay[] | null)[];
}

const key = (r: TownDay) => `${r.d}|${r.k}|${r.n}`;

/** Packs the lists (same order out as in); `unpackDays` gives each list back, sorted by date. */
export function packDays(lists: readonly (readonly TownDay[] | null)[]): PackedDays {
  const present = lists.filter((l): l is readonly TownDay[] => l !== null);
  const counts = new Map<string, number>();
  for (const l of present) for (const k of new Set(l.map(key))) counts.set(k, (counts.get(k) ?? 0) + 1);
  const sharedKeys = new Set([...counts].filter(([, n]) => n === present.length && present.length > 1).map(([k]) => k));
  const first = present[0] ?? [];
  return {
    shared: first.filter((r) => sharedKeys.has(key(r))),
    own: lists.map((l) => (l === null ? null : l.filter((r) => !sharedKeys.has(key(r))))),
  };
}

/** Town `i`'s list from a pack, sorted by date (stable). */
export function unpackDays(p: PackedDays, i: number): TownDay[] | null {
  const own = p.own[i];
  if (own === null || own === undefined) return null;
  return [...p.shared, ...own].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
}

/* -------------------------------------------------------------------------- */
/* Answers worked out on the server for a run of days                         */
/* -------------------------------------------------------------------------- */

/**
 * Short answers ("De 7 a 21 h", "Festiu: confirma-ho") of many rows for a run
 * of days from `from`, worked out on the server with the page's own code: a
 * hub's browser picks the day its clock says instead of embedding every
 * schedule (the ITV hub's 50 schedules weigh 60 kB). `rows[key][i]` is the
 * index in `texts` of day `from + i`, times two, plus one when that answer is
 * "opens that day".
 */
export interface DayWindow {
  from: string;
  texts: string[];
  rows: Record<string, number[]>;
}

export function buildWindow(from: string, length: number, keys: readonly string[], answer: (key: string, iso: string) => { text: string; opens: boolean }): DayWindow {
  const texts: string[] = [];
  const index = new Map<string, number>();
  const rows: Record<string, number[]> = {};
  for (const k of keys) {
    rows[k] = [];
    for (let i = 0; i < length; i++) {
      const a = answer(k, addDays(from, i));
      let t = index.get(a.text);
      if (t === undefined) {
        t = texts.length;
        texts.push(a.text);
        index.set(a.text, t);
      }
      rows[k]!.push(t * 2 + (a.opens ? 1 : 0));
    }
  }
  return { from, texts, rows };
}

/** Row `key`'s answer on `iso`, or null outside the window (the caller keeps the server's). */
export function windowAt(w: DayWindow, key: string, iso: string): { text: string; opens: boolean } | null {
  const v = w.rows[key]?.[daysBetween(w.from, iso)];
  if (v === undefined) return null;
  return { text: w.texts[v >> 1]!, opens: (v & 1) === 1 };
}

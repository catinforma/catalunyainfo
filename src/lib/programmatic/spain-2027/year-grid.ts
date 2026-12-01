import type { Region } from "@/lib/programmatic/holidays/boe-2027";
import { MONTHS, type DateLocale } from "@/lib/programmatic/holidays/format";

import { communityDays, weekday, YEAR } from "./calendar";
import { cityCalendar, councilDays, type City } from "./cities";

/**
 * The 2027 calendar month by month (1 Dec 2026, plan item 1.7: a calendar
 * people can print): twelve Monday-first grids with each day off marked by
 * who fixes it. Computed only from what the page already prints
 * (`cityCalendar` for a city, the BOE column for a community): nothing new is
 * stated here.
 *
 *  - "boe": a national or regional day of the BOE table;
 *  - "island": Canarias' island day (Decreto 115/2026);
 *  - "local": a local day from the bulletin;
 *  - "council": a local day the council has approved and the bulletin has
 *    not yet listed (status "council"), drawn apart and labelled as such.
 */

export type GridKind = "boe" | "island" | "local" | "council";

export interface GridDay {
  date: string;
  day: number;
  /** 0 Monday … 6 Sunday. */
  column: number;
  weekend: boolean;
  holiday: { kind: GridKind; name: string | null } | null;
}

export interface GridMonth {
  month: number;
  name: string;
  /** Rows of seven, Monday first; null pads the first and last week. */
  weeks: (GridDay | null)[][];
  /** Weekdays (Monday to Friday) that are not a day off in this calendar. */
  workingDays: number;
}

export interface GridInput {
  date: string;
  kind: GridKind;
  name: string | null;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Twelve months of `YEAR`, the given days off marked (a later kind in GridKind order never hides an earlier one on the same date). */
export function yearGrid(days: readonly GridInput[], locale: DateLocale): GridMonth[] {
  const rank: Record<GridKind, number> = { local: 0, council: 1, island: 2, boe: 3 };
  const byDate = new Map<string, GridInput>();
  for (const d of days) {
    const seen = byDate.get(d.date);
    if (!seen || rank[d.kind] < rank[seen.kind]) byDate.set(d.date, d);
  }
  return MONTHS[locale].map((name, m) => {
    const length = new Date(Date.UTC(YEAR, m + 1, 0)).getUTCDate();
    const cells: (GridDay | null)[] = [];
    let workingDays = 0;
    for (let day = 1; day <= length; day++) {
      const date = `${YEAR}-${pad(m + 1)}-${pad(day)}`;
      const column = (weekday(date) + 6) % 7;
      if (day === 1) for (let i = 0; i < column; i++) cells.push(null);
      const off = byDate.get(date) ?? null;
      const weekend = column >= 5;
      if (!weekend && !off) workingDays++;
      cells.push({ date, day, column, weekend, holiday: off ? { kind: off.kind, name: off.name } : null });
    }
    while (cells.length % 7) cells.push(null);
    const weeks: (GridDay | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    return { month: m + 1, name: name.charAt(0).toUpperCase() + name.slice(1), weeks, workingDays };
  });
}

/** A city's days off as its page prints them: the BOE days, the island day, the local days (the council's, apart, while the bulletin is pending). */
export function cityGridDays(c: City): GridInput[] {
  const council = new Set(councilDays(c));
  return cityCalendar(c).map((d) => ({
    date: d.date,
    name: d.name,
    kind: d.kind === "local" ? (council.has(d.date) ? "council" : "local") : d.kind === "island" ? "island" : "boe",
  }));
}

/** A community's BOE days (the page's own table). */
export function communityGridDays(region: Region): GridInput[] {
  return communityDays(region).map((d) => ({ date: d.date, name: d.name, kind: "boe" as const }));
}

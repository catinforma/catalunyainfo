/**
 * Hours the parser refuses but a reader can state with certainty, written by
 * hand. Each one holds the exact text it was written for: when the register
 * changes that text, the snapshot script drops the override (the centre gets
 * no "open today" answer) and says so, and this file must be re-read.
 */

import type { ParsedHours } from "./hours";

export interface HoursOverride {
  /** `idequipament`. */
  id: string;
  /** The "Horari|…" text, exactly as the register had it when the override was written (trimmed). */
  text: string;
  hours: ParsedHours;
  why: string;
}

const WEEK = (mon_sat: [string, string][], sun: [string, string][]) => [mon_sat, mon_sat, mon_sat, mon_sat, mon_sat, mon_sat, sun] as const;

export const OVERRIDES: readonly HoursOverride[] = [
  {
    // Read 1 Dec 2026. "excepte" stops the parser. Manresa's two local holidays in the DOGC order
    // for 2026 are 21 Feb (la Llum) and 31 Aug (the Monday of the Festa Major); the text names both,
    // so "closed on the local holidays" is what it says. Nadal, Sant Esteve, Cap d'Any are fixed days.
    id: "14111",
    text: "De dilluns a dissabte de 10 a 14h i de 16 a 20h, Diumenges i festius de 10 a 14h, excepte Nadal, Sant Esteve, Cap d'Any, la Llum i Festa Major.",
    hours: {
      periods: [{ months: null, week: WEEK([["10:00", "14:00"], ["16:00", "20:00"]], [["10:00", "14:00"]]) }],
      holidays: { kind: "hours", intervals: [["10:00", "14:00"]] },
      closedOn: ["12-25", "12-26", "01-01"],
      closedOnLocalHolidays: true,
    },
    why: "Manresa: 'excepte Nadal, Sant Esteve, Cap d'Any, la Llum i Festa Major' (closed those days; la Llum and the Festa Major are the town's two local holidays).",
  },
];

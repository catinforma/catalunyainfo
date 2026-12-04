/**
 * What a council's own page adds to the register's hours, read by hand
 * (worker 42E, 4 Dec 2026; TOP-3 check of "deixalleria girona" and
 * "deixalleria manresa": the council page ranks first and is the one source
 * that names the holiday and Christmas hours). Pure data, no clock: it is
 * merged into a centre's hours by `data.ts` (`readable`), never into the
 * committed snapshot, so the snapshot test still checks the register's text.
 *
 * Only what the council page says in so many words. Each entry keeps the
 * quote and the read day; a date guard (tests/recycling-centres-today.test.ts)
 * fails on `reReadBy`, when the page must be read again (the Christmas hours
 * carry no year on the page, so they are tied to the dates of this season).
 */

import type { HolidayRule, Interval } from "./hours";

export interface CouncilCheck {
  /** The register's `idequipament`. */
  id: string;
  /** Pilot town slug (for the reader of this file). */
  town: string;
  url: string;
  /** The day the page was read (Madrid). */
  readOn: string;
  /** The page's words, as published (Catalan). */
  quote: string;
  /** Replaces the register's holiday rule when the council page states its own. */
  holidays?: HolidayRule;
  /** Hours for named dates ("YYYY-MM-DD"). */
  onDates?: Readonly<Record<string, readonly Interval[]>>;
  /** Re-read the page by this day. */
  reReadBy: string;
}

export const COUNCIL_CHECKS: readonly CouncilCheck[] = [
  {
    // Register: "Festius intersetmanals tancat" (a Saturday holiday was left open). The council page
    // says every holiday, and gives Christmas Eve and New Year's Eve hours. Its week (Mon-Sat 9-20,
    // Sun 10-14) is the register's. Its phone (972 244 400) differs from the register's (972 244 737):
    // not changed here, both are official; the head decides.
    id: "14152",
    town: "girona",
    url: "https://web.girona.cat/netejairesidus/deixalleria/fixa",
    readOn: "2026-12-04",
    quote:
      "De dilluns a dissabte, de 9 a 20 h Diumenge, de 10 a 14 h Els dies festius la deixalleria estarà tancada. HORARI DE NADAL 24 i 31 de desembre De 9 a 18 h",
    holidays: { kind: "closed" },
    onDates: {
      "2026-12-24": [["09:00", "18:00"]],
      "2026-12-31": [["09:00", "18:00"]],
    },
    reReadBy: "2026-12-18",
  },
  {
    // Confirms the hand override of overrides.ts (closed 25 and 26 Dec, 1 Jan, la Llum, Festa Major;
    // Sundays and holidays 10-14): nothing to change, the page is cited as the council's word.
    id: "14111",
    town: "manresa",
    url: "https://web.manresa.cat/web/article/4388-servei-de-deixalleria",
    readOn: "2026-12-04",
    quote:
      "Horari: De dilluns a dissabte, de 10.00 a 14.00 i de 16.00 a 20.00 hores Diumenges i festius: de 10.00 a 14.00 hores Tancat: Per les dues festes locals (La Llum i Festa Major), 1 de gener, 25 i 26 desembre",
    reReadBy: "2026-12-18",
  },
];

const BY_ID = new Map(COUNCIL_CHECKS.map((c) => [c.id, c]));

export function councilCheck(id: string): CouncilCheck | null {
  return BY_ID.get(id) ?? null;
}

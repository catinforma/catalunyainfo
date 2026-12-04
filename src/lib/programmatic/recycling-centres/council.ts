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
  /**
   * The council's own phone for the centre (9 digits), printed instead of the
   * register's when they differ (owner, 4 Dec 2026: "use the council's local
   * number"). `phoneQuote` is the page's words around it.
   */
  phone?: string;
  phoneQuote?: string;
  /** Re-read the page by this day. */
  reReadBy: string;
}

export const COUNCIL_CHECKS: readonly CouncilCheck[] = [
  {
    // Register: "Festius intersetmanals tancat" (a Saturday holiday was left open). The council page
    // says every holiday, and gives Christmas Eve and New Year's Eve hours. Its week (Mon-Sat 9-20,
    // Sun 10-14) is the register's. Its phone (972 244 400) differs from the register's (972 244 737):
    // the page prints the council's (owner, 4 Dec 2026); re-read by worker 44B on 4 Dec 2026.
    id: "14152",
    town: "girona",
    url: "https://web.girona.cat/netejairesidus/deixalleria/fixa",
    readOn: "2026-12-04",
    quote:
      "De dilluns a dissabte, de 9 a 20 h Diumenge, de 10 a 14 h Els dies festius la deixalleria estarà tancada. HORARI DE NADAL 24 i 31 de desembre De 9 a 18 h",
    holidays: { kind: "closed" },
    phone: "972244400",
    phoneQuote: "Zona de serveis de la carretera de Santa Coloma, al costat dels bombers. Telèfon: 972 244 400",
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
  {
    // Phone only (worker 44B, 4 Dec 2026; owner: "use the council's local number"). The register gives
    // 872 012 018 (the operator, NORA, noraselva.cat); the council page gives 972 338 092 at the same
    // address. Its weekday hours are the register's; it adds a summer Saturday afternoon (15 Apr - 15 Oct,
    // 16-19 h) the register lacks: not taken (no year on the page, and out of season until April).
    id: "14242",
    town: "blanes",
    url: "https://www.blanes.cat/deixalleria",
    readOn: "2026-12-04",
    quote:
      "De dilluns a divendres de 10:00 a 13:30 h i de 16:00 a 19:00 h Dissabtes de 10:00 a 13:30 h A partir del 15 d'abril fins al 15 d’octubre també dissabte de 16 a 19h. Telèfon 972338092 Adreça Carretera Malgrat, 14",
    phone: "972338092",
    phoneQuote: "Telèfon 972338092 Adreça Carretera Malgrat, 14",
    reReadBy: "2026-12-18",
  },
];

const BY_ID = new Map(COUNCIL_CHECKS.map((c) => [c.id, c]));

export function councilCheck(id: string): CouncilCheck | null {
  return BY_ID.get(id) ?? null;
}

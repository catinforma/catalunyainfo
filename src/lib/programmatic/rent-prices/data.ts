import snapshotJson from "./snapshot.json" with { type: "json" };
import type { ComarcaTown, PilotTown, Quarter, QuarterValue, RentSnapshot } from "./types";

/**
 * The rent-price family's data (PLA-10K 13.2 pilot): the committed snapshot
 * of the Incasòl deposit statistics (scripts/rent-prices-snapshot.ts).
 * Server-side only: nothing here touches the network.
 *
 * "Is <town> a tensioned zone?" is not answered here (2 Dec 2026, head:
 * held for cannibalisation): the zona tensionada checker
 * (/ca/calculadores/zona-tensionada/) owns that query, and the town pages
 * only link it in one sentence.
 *
 * ## Read on 1 Dec 2026
 *
 *  - qww9-bvhh and hepw-33ik (analisi.transparenciacatalunya.cat), through
 *    `npm run rent-prices:snapshot -- build`: latest quarter 2026-Q2
 *    (abril-juny), both datasets "rowsUpdatedAt" 2 Nov 2026, attribution
 *    "Departament de Territori, Habitatge i Transició Ecològica". The
 *    municipal dataset gives no rent for nearly every town in Jan-Mar 2026
 *    (650 of 686 rows have no `renda`; Barcelona and Badalona do): the pages
 *    print "not published" for it. It has no €/m² column.
 *  - The licence page (web.gencat.cat, "Llicència oberta d'ús d'informació -
 *    Catalunya"): "Cal citar la font de la informació de la manera següent:
 *    Generalitat de Catalunya. Departament de [nom departament]." and "S'ha
 *    d'informar de la darrera data d'actualització de la informació." Both
 *    are met by the source line (department + dataset update date).
 *  - Re-read on 2 Dec 2026 (worker 32B): `npm run rent-prices:snapshot -- check`
 *    "live 2026-Q2 (dataset updated 2026-11-02)", and curl of
 *    /api/views/qww9-bvhh.json ("Preu mitjà del lloguer d’habitatges per
 *    municipi", rowsUpdatedAt 2026-11-02) and of the newest `any, periode`
 *    rows (2026 "abril-juny" the last quarter): no newer quarter.
 *
 * ## Do not print
 *
 * A rent per m² (not in the open data), any figure for a quarter the open
 * data leaves empty, a comarca or Catalonia figure worked out from the towns
 * (the supramunicipal dataset gives them), a portal's asking price, or a
 * tensioned-zone answer (the checker's job).
 */

export const SNAPSHOT = snapshotJson as unknown as RentSnapshot;

/** The day the snapshot was read; the date guard asks for a rebuild 100 days on (a new quarter is out by then). */
export const RENT_PRICES_AS_OF = "2026-12-01";
export const RENT_PRICES_MAX_AGE_DAYS = 100;
/** The day the data on every page of the family was last read: sitemap lastmod, Dataset dateModified, the page's "read on". */
export function rentDataDate(): string {
  return SNAPSHOT.readOn;
}

const BY_SLUG = new Map(SNAPSHOT.pilot.map((t) => [t.slug, t]));

export function pilotTowns(): PilotTown[] {
  return SNAPSHOT.pilot;
}

export function rentTownBySlug(slug: string): PilotTown | null {
  return BY_SLUG.get(slug) ?? null;
}

export function latest(series: readonly QuarterValue[]): QuarterValue {
  return series.at(-1)!;
}

/** The same quarter a year earlier (four quarters back). */
export function yearAgo(series: readonly QuarterValue[]): QuarterValue | null {
  return series.length >= 5 ? series.at(-5)! : null;
}

export interface Change {
  from: number;
  to: number;
  /** Euros, to the cent (the difference of two published figures). */
  euros: number;
  /** Percent, unrounded; the copy prints one decimal and says it is worked out. */
  pct: number;
}

export function change(series: readonly QuarterValue[]): Change | null {
  const now = latest(series).rent;
  const then = yearAgo(series)?.rent ?? null;
  if (now === null || then === null) return null;
  return { from: then, to: now, euros: Math.round((now - then) * 100) / 100, pct: ((now - then) / then) * 100 };
}

export function comarcaSeries(comarca: string): QuarterValue[] {
  const c = SNAPSHOT.comarques[comarca];
  if (!c) throw new Error(`no comarca ${comarca} in the rent snapshot`);
  return c.series;
}

/** The comarca's towns with a published rent in the latest quarter, most leases first. */
export function comarcaTowns(comarca: string): ComarcaTown[] {
  return SNAPSHOT.comarcaTowns.filter((t) => t.comarca === comarca);
}

/** "Hospitalet de Llobregat, l'" → "l'Hospitalet de Llobregat": the open data puts the article last. */
export function openDataName(name: string): string {
  const m = name.match(/^(.*), (el|la|els|les|l')$/i);
  if (!m) return name;
  const article = m[2]!.toLowerCase();
  return article.endsWith("'") ? `${article}${m[1]}` : `${article} ${m[1]}`;
}

/**
 * Other pilot towns to link from a town page: its comarca first (by
 * population), then the same province, up to six. Province = the first two
 * digits of the INE code.
 */
export function neighbours(town: PilotTown, max = 6): PilotTown[] {
  const others = SNAPSHOT.pilot.filter((t) => t.slug !== town.slug);
  const same = others.filter((t) => t.comarca === town.comarca);
  const province = others.filter((t) => t.comarca !== town.comarca && t.ine.slice(0, 2) === town.ine.slice(0, 2));
  return [...same, ...province].slice(0, max);
}

export function quarterParts(q: Quarter): { year: number; n: 1 | 2 | 3 | 4 } {
  const [y, n] = q.split("-Q").map(Number) as [number, 1 | 2 | 3 | 4];
  return { year: y, n };
}

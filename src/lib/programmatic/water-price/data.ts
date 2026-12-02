import snapshotJson from "./snapshot.json" with { type: "json" };
import type { WpMean, WpSnapshot, WpTown, WpYear } from "./types";

/**
 * The water-price family's data (PLA-10K 13.2 pilot B, 2 Dec 2026): the ACA's
 * open dataset for the 50 pilot towns (scripts/water-price-snapshot.ts).
 * Server-side and pure: nothing here touches the network.
 *
 * ## Read on 2 Dec 2026 (verify-official-source)
 *
 *  - `6st4-ptsi` "Preu de l'aigua per municipi a Catalunya"
 *    (analisi.transparenciacatalunya.cat), HTTP 200: 9.471 rows, 2017 (948
 *    municipalities) and 2018-2026 (947 each); rowsUpdatedAt 11 Nov 2026,
 *    published 17 Sep 2026; attribution "Agència Catalana de l'Aigua (ACA)",
 *    department "Territori, Habitatge i Transició Ecològica", update
 *    frequency "Anual". Every total is the sum of its three parts (the build
 *    checks it). Description: "Els preus corresponen a les tarifes vigents a
 *    1 de gener de cada any i s'expressen sense IVA. Les dades fan referència
 *    a l'ús domèstic i es calculen a partir d'un consum de referència de
 *    12 m³ al mes." and "s'ha considerat un habitatge tipus de tres persones,
 *    situat al nucli urbà i amb comptador de tipus C". The price includes
 *    "Quotes de conservació de comptadors i altres recàrrecs associats".
 *  - ACA, "Preu de l'aigua, composició, serveis i altres conceptes" (cànon,
 *    clavegueram and VAT quotes in page.ts), "Tipus de gestió" (direct and
 *    indirect management), "Factura de l'aigua i estructura de la tarifa"
 *    (fixed part and rising blocks), "Preu per municipis i evolució" and the
 *    social tariff of the cànon campaign page: all HTTP 200, quoted in page.ts.
 *  - Licence: the Generalitat's open licence (read for task 13.1, as the
 *    recycling-centre family): cite "Generalitat de Catalunya. Departament de
 *    …" and the last update date; the source lines give both.
 *
 * ## Do not print
 *
 * A bill for another consumption than 12 m³ a month (tariffs have a fixed
 * part and rising blocks: the ACA's own simulator does it); VAT added to the
 * price (10 % on supply, 21 % on meter fees, sewerage depends: no single
 * rate); a 2027 price before the dataset has 2027 rows; why a town's cànon is
 * 0,517 and not 0,738 (the ACA pages read do not say).
 */

export const SNAPSHOT = snapshotJson as unknown as WpSnapshot;

/** The day the dataset was read (the snapshot's readOn). */
export const WP_AS_OF = "2026-12-02";
/** The year the pages print. */
export const WP_YEAR = 2026;
/** The ACA's reference household: 12 m³ a month. */
export const REFERENCE_M3 = 12;
/**
 * The 2027 tariffs (and cànon) take effect on 1 January 2027, but the
 * dataset adds a year in the autumn (the 2026 rows: published 17 Sep 2026,
 * updated 11 Nov 2026). From this day a test fails until someone re-reads the
 * dataset and the ACA's cànon page and decides what the pages say about 2027.
 */
export const WP_2027_REREAD_BY = "2027-01-20";
/** The dataset's 2027 rows are due in the autumn of 2027: check for them, rebuild the snapshot and move the year. */
export const WP_DATASET_2027_CHECK_BY = "2027-10-15";

const TOWNS: readonly WpTown[] = SNAPSHOT.towns;
const BY_SLUG = new Map(TOWNS.map((t) => [t.slug, t]));

export function wpTowns(): readonly WpTown[] {
  return TOWNS;
}

export function wpTownBySlug(slug: string): WpTown | null {
  return BY_SLUG.get(slug) ?? null;
}

/** The town's row for a year, or null. */
export function yearOf(t: WpTown, year: number): WpYear | null {
  return t.series.find((y) => y.year === year) ?? null;
}

/** The latest year's row (the snapshot's year; the build refuses a town without it). */
export function latest(t: WpTown): WpYear {
  return yearOf(t, SNAPSHOT.year)!;
}

export function cataloniaMean(year: number = SNAPSHOT.year): WpMean {
  return SNAPSHOT.catalonia[String(year)]!;
}

/* ------------------------------------------------------------- the maths */

/**
 * What the reference household pays a month, to the cent: €/m³ × m³, in
 * integer arithmetic (the price has three decimals). Only true for the ACA's
 * reference consumption, which is why the pages only print it for 12 m³.
 */
export function monthlyCost(pricePerM3: number, m3: number = REFERENCE_M3): number {
  return Math.round(Math.round(pricePerM3 * 1000) * m3 / 10) / 100;
}

/** Twelve months of the reference bill: the monthly cost × 12, to the cent. */
export function yearlyCost(pricePerM3: number): number {
  return Math.round(monthlyCost(pricePerM3) * 100 * 12) / 100;
}

/** Change from one price to another: euros per m³ (three decimals) and per cent (one decimal); null per cent from 0. */
export function change(from: number, to: number): { eur: number; pct: number | null } {
  const eur = Math.round((to - from) * 1000) / 1000;
  return { eur, pct: from > 0 ? Math.round(((to - from) / from) * 1000) / 10 : null };
}

/** Position among the 50 (1 = the dearest), ties share the better place. */
export function pilotRank(slug: string): { rank: number; of: number } {
  const t = wpTownBySlug(slug);
  if (!t) throw new Error(`unknown town ${slug}`);
  const total = latest(t).total;
  return { rank: 1 + TOWNS.filter((x) => latest(x).total > total).length, of: TOWNS.length };
}

/** The 50 ranked, dearest first (ties by name). */
export function rankedTowns(): WpTown[] {
  return [...TOWNS].sort((a, b) => latest(b).total - latest(a).total || a.name.localeCompare(b.name, "ca"));
}

/** Other pilot towns of the same comarca, largest first (up to 6); with fewer than 2, topped up with the closest prices among the 50 (up to 5 in all). */
export function neighbours(t: WpTown): WpTown[] {
  const same = TOWNS.filter((x) => x.slug !== t.slug && x.comarca === t.comarca);
  if (same.length >= 2) return same.slice(0, 6);
  const p = latest(t).total;
  const close = TOWNS.filter((x) => x.slug !== t.slug && x.comarca !== t.comarca).sort((a, b) => Math.abs(latest(a).total - p) - Math.abs(latest(b).total - p) || a.slug.localeCompare(b.slug));
  return [...same, ...close.slice(0, 5 - same.length)];
}

/** Other pilot towns with the same operator and the same price (Aigües de Barcelona's metropolitan tariff). */
export function sameTariff(t: WpTown): WpTown[] {
  const now = latest(t);
  return TOWNS.filter((x) => x.slug !== t.slug && x.operator === t.operator && latest(x).supply === now.supply);
}

/** How many municipalities share the town's cànon in the latest year. */
export function canonShare(canon: number): number {
  return SNAPSHOT.canonGroups.find((g) => g.canon === canon)?.count ?? 0;
}

export function lastDataDate(): string {
  return [SNAPSHOT.readOn, WP_AS_OF].sort().at(-1)!;
}

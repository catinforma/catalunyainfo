import { ORDINANCE_CHECKS, ordinanceCheck } from "./checks";
import snapshotJson from "./snapshot.json" with { type: "json" };
import type { Ivtm, LtSnapshot, TownTaxes } from "./types";

/**
 * The municipal-taxes family's data (PLA-10K 13.2, 2 Dec 2026): Hisenda's
 * 2026 file for the 50 most populous Catalan towns (scripts/local-taxes-
 * snapshot.ts), with the three cells where the council's ordinance says
 * otherwise replaced by the ordinance (checks.ts). Server-side and pure.
 *
 * ## Read on 2 Dec 2026 (verify-official-source)
 *
 *  - Hisenda, SGFAL "Consulta de información impositiva municipal"
 *    (serviciostelematicosext.hacienda.gob.es): HTTP 200; the per-province
 *    download `ImpuestosExcel.aspx?provincia=NN&anosel=2026` is an HTML table
 *    ("Datos 2026"): Barcelona 303, Girona 213, Lleida 223, Tarragona 177
 *    municipalities (916; the Basque Country and Navarra are not in it, nor
 *    31 Catalan municipalities). The portal: "La consulta permite seleccionar
 *    por provincia y municipio los principales elementos determinantes de la
 *    cuota tributaria a partir del ejercicio 2000", and on the IBI column "se
 *    puede consultar el tipo aplicable a los inmuebles urbanos de uso
 *    residencial y rústicos".
 *  - datos.gob.es, dataset e05250001 "Imposición local. Tipos de gravamen,
 *    índices y coeficientes": annual ("years": 1.0), publisher E05250001
 *    (Ministerio de Hacienda); the API metadata carries no licence field.
 *  - Reuse notice: www.hacienda.gob.es (Aviso legal) does not answer from the
 *    VPS (connection refused, curl and WebFetch). Not read. The pages cite
 *    "Origen de los datos: Ministerio de Hacienda" with the read date.
 *  - Plusvalía (IIVTNU): the file's percentages and rates are 0 for every
 *    municipality of 2026: the pages print none and link the calculator.
 *  - Law: TRLRHL (BOE-A-2004-4214, consolidated, read the same day): arts.
 *    65-66 (base imponible, base liquidable), 67-68 (reduction, 9 years),
 *    71-72 (cuota, rate limits 0,4-1,10 % urban, 0,3-0,90 % rustic, 72.4
 *    differentiated non-residential rates), 87 (IAE 0,4-3,8), 95 (IVTM table,
 *    coefficient ≤ 2, rebates up to 75 % and 100 %), 96 (quarterly pro rata),
 *    102.3 (ICIO ≤ 4 %).
 *
 * ## Do not print
 *
 * A 2027 rate before the council's 2027 ordinance is read; payment dates;
 * a rebate of a given town (each ordinance has its own); "what you pay"
 * (the pages print the cuota íntegra: base liquidable × rate).
 */

export const SNAPSHOT = snapshotJson as unknown as LtSnapshot;

/** The day Hisenda's file was read (the snapshot's readOn). */
export const LT_AS_OF = "2026-12-02";
/** The figures' year: every figure the pages print carries it. */
export const LT_YEAR = 2026;
/**
 * From this day the pages still print 2026 figures while 2027 bills are being
 * set: re-read the 2027 ordinances of the 50 towns (BOPB/BOPGi/BOPLL/BOPT and
 * CIDO, published late December) and decide what the pages say. A test fails
 * from this day until it is moved (tests/local-taxes.test.ts).
 */
export const LT_2027_ORDINANCES_REREAD_BY = "2027-01-15";
/** Hisenda's 2027 file is due in December 2027 (its methodology, as quoted in the brief of 2 Dec 2026; not re-read here): check for it then. */
export const LT_HACIENDA_2027_FILE_CHECK_BY = "2027-12-20";

/** Art. 95.1 TRLRHL (BOE-A-2004-4214, read 2 Dec 2026): the minimum quotas, which a council may multiply by up to 2 (art. 95.4). */
export const IVTM_MINIMUM: Ivtm = {
  cars: [12.62, 34.08, 71.94, 89.61, 112.0],
  buses: [83.3, 118.64, 148.3],
  trucks: [42.28, 83.3, 118.64, 148.3],
  tractors: [17.67, 27.77, 83.3],
  trailers: [17.67, 27.77, 83.3],
  mopeds: 4.42,
  motorcycles: [4.42, 7.57, 15.15, 30.29, 60.58],
};
export const IVTM_MAX_COEFFICIENT = 2;
/** Art. 72.1: urban 0,4 % to 1,10 % (plus the points of art. 72.3); rustic 0,3 % to 0,90 %. */
export const IBI_LIMITS = { urbanMin: 0.4, urbanMax: 1.1, rusticMin: 0.3, rusticMax: 0.9, biceMin: 0.4, biceMax: 1.3 } as const;
/** Art. 102.3: the ICIO rate "no podrá exceder del cuatro por cien". */
export const ICIO_MAX = 4;
/** Art. 87.2: IAE situation coefficient between 0,4 and 3,8. */
export const IAE_COEF = { min: 0.4, max: 3.8 } as const;

/** The towns as the pages print them: the file, with the ordinance's value where it differs. */
const TOWNS: readonly TownTaxes[] = SNAPSHOT.towns.map((t) => {
  const o = ordinanceCheck(t.slug)?.overrides;
  return o ? { ...t, ibi: { ...t.ibi, urban: o.urban ?? t.ibi.urban, rustic: o.rustic ?? t.ibi.rustic, bice: o.bice ?? t.ibi.bice } } : t;
});

const BY_SLUG = new Map(TOWNS.map((t) => [t.slug, t]));

export function ltTowns(): readonly TownTaxes[] {
  return TOWNS;
}

export function ltTownBySlug(slug: string): TownTaxes | null {
  return BY_SLUG.get(slug) ?? null;
}

/** Hisenda's own cell, before any ordinance override (for the "the file says" note). */
export function hacTown(slug: string): TownTaxes | null {
  return SNAPSHOT.towns.find((t) => t.slug === slug) ?? null;
}

/** The fields where the ordinance replaced the file, with both values. */
export function overriddenFields(slug: string): { field: "urban" | "rustic" | "bice"; file: number; ordinance: number }[] {
  const o = ordinanceCheck(slug)?.overrides;
  const h = hacTown(slug);
  if (!o || !h) return [];
  return (["urban", "rustic", "bice"] as const).flatMap((field) => {
    const v = o[field];
    const file = h.ibi[field];
    return v !== undefined && file !== null && v !== file ? [{ field, file, ordinance: v }] : [];
  });
}

export const checkedSlugs = (): string[] => ORDINANCE_CHECKS.map((c) => c.slug);

/* ------------------------------------------------------------- the maths */

export { EXAMPLE_BASE, coefficientOf, ibiQuota, rateUnits } from "./engine";

/** Position of the town's urban rate among the 50 (1 = highest), ties share the better place. */
export function urbanRank(slug: string): { rank: number; of: number } {
  const t = ltTownBySlug(slug);
  if (!t) throw new Error(`unknown town ${slug}`);
  return { rank: 1 + TOWNS.filter((x) => x.ibi.urban > t.ibi.urban).length, of: TOWNS.length };
}

/** Whether every IVTM quota is the legal maximum (twice the minimum, with Hisenda's cent rounding). */
export function ivtmAtMaximum(t: TownTaxes): boolean {
  const pairs = ivtmPairs(t.ivtm);
  return pairs.every(([q, min]) => Math.abs(q - min * IVTM_MAX_COEFFICIENT) <= 0.011);
}

export function ivtmPairs(v: Ivtm): [number, number][] {
  const m = IVTM_MINIMUM;
  return [
    ...v.cars.map((q, i) => [q, m.cars[i]!] as [number, number]),
    ...v.buses.map((q, i) => [q, m.buses[i]!] as [number, number]),
    ...v.trucks.map((q, i) => [q, m.trucks[i]!] as [number, number]),
    ...v.tractors.map((q, i) => [q, m.tractors[i]!] as [number, number]),
    ...v.trailers.map((q, i) => [q, m.trailers[i]!] as [number, number]),
    [v.mopeds, m.mopeds],
    ...v.motorcycles.map((q, i) => [q, m.motorcycles[i]!] as [number, number]),
  ];
}

/** Other pilot towns of the same comarca, largest first (up to 6); with fewer than 2, topped up with the province's largest (up to 5 in all). */
export function neighbours(t: TownTaxes): TownTaxes[] {
  const same = TOWNS.filter((x) => x.slug !== t.slug && x.comarca === t.comarca);
  if (same.length >= 2) return same.slice(0, 6);
  const prov = TOWNS.filter((x) => x.slug !== t.slug && x.province === t.province && x.comarca !== t.comarca);
  return [...same, ...prov.slice(0, 5 - same.length)];
}

export function lastDataDate(): string {
  return [SNAPSHOT.readOn, LT_AS_OF].sort().at(-1)!;
}

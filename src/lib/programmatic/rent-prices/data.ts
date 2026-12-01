import { DATA as ZT_DATA, checkerContext, checkerTown, declaration } from "@/lib/programmatic/zona-tensionada/data";
import { townAnswer, type Answer } from "@/lib/programmatic/zona-tensionada/copy";
import { RULES_AS_OF } from "@/lib/programmatic/zona-tensionada/rules";

import snapshotJson from "./snapshot.json" with { type: "json" };
import type { ComarcaTown, PilotTown, Quarter, QuarterValue, RentSnapshot, RpLocale } from "./types";

/**
 * The rent-price family's data (PLA-10K 13.2 pilot): the committed snapshot
 * of the Incasòl deposit statistics (scripts/rent-prices-snapshot.ts) and,
 * for "is it a tensioned zone?", the declarations file the zona tensionada
 * checker already reads (lib/programmatic/zona-tensionada/declarations.json).
 * Server-side only: nothing here touches the network.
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
 *  - Zones: `node --experimental-strip-types scripts/zonas-tensionadas-snapshot.ts check`
 *    re-read the BOE title search (15 documents, all known: no list after
 *    BOE-A-2026-23088, the 3rd quarter of 2026, which has no Catalan town),
 *    the Ministry's "Consultar zonas" page ("Desde el 16 de marzo de 2024
 *    hasta el 16 de marzo de 2027" and "Desde el 10 de octubre de 2024 hasta
 *    el 10 de octubre de 2027" for Catalonia) and the DOGC acts TER/3739/2026
 *    and TER/3740/2026: "up to date". So on 1 Dec 2026 the 53 towns of
 *    TER/3740/2026 are declared but not yet in force, and the new end date
 *    of the 118 towns extended by TER/3739/2026 is not yet set.
 *
 * ## Do not print
 *
 * A rent per m² (not in the open data), any figure for a quarter the open
 * data leaves empty, a comarca or Catalonia figure worked out from the towns
 * (the supramunicipal dataset gives them), an end date for the extended
 * zone, or a date for the next BOE list.
 */

export const SNAPSHOT = snapshotJson as unknown as RentSnapshot;

/** The day the snapshot was read; the date guard asks for a rebuild 100 days on (a new quarter is out by then). */
export const RENT_PRICES_AS_OF = "2026-12-01";
export const RENT_PRICES_MAX_AGE_DAYS = 100;
/** The day the zone data was last checked against the BOE, the Ministry and the DOGC for these pages. */
export const RENT_ZONES_AS_OF = "2026-12-01";
/** Re-check by then: the Ministry's list for the 4th quarter of 2026 will bring in the 53 towns of TER/3740/2026. */
export const RENT_ZONES_RECHECK_BY = "2026-12-31";

/** The day the zone facts on these pages speak for: this family's own check, or the checker's if it is newer. */
export const ZONES_AS_OF = [RENT_ZONES_AS_OF, RULES_AS_OF].sort().at(-1)!;

/** The day the data on every page of the family was last read: sitemap lastmod, Dataset dateModified, the page's "read on". */
export function rentDataDate(): string {
  return [SNAPSHOT.readOn, ZONES_AS_OF].sort().at(-1)!;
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

/* ---------------------------------------------------------------- zones */

export interface ZoneFacts {
  answer: Answer;
  /** The declaration that applies (the newest BOE-listed one, else the pending one); null when the town is in none. */
  act: { id: string; text: string; bulletin: string | null; url: string | null; boe: string | null; boeUrl: string | null; from: string | null; until: string | null } | null;
  /** TER/3739/2026, for a town of the 2024 zone (extended, or left out of the extension). */
  extension: { number: string; date: string; bulletin: string; published: string; url: string; extended: boolean } | null;
}

/** The checker's answer for the town (same words as /ca/calculadores/zona-tensionada/), dated `ZONES_AS_OF`. */
export function zoneFacts(town: Pick<PilotTown, "ine">, locale: RpLocale): ZoneFacts {
  const ct = checkerTown(town.ine);
  const answer = townAnswer(ct, { ...checkerContext(), asOf: ZONES_AS_OF }, locale);
  const zones = ct.zones.map((z) => ({ z, d: declaration(z.decl) }));
  const pick = zones.find(({ d }) => d.boe) ?? zones[0];
  if (!pick) return { answer, act: null, extension: null };
  const d = pick.d;
  const x = ZT_DATA.extension;
  return {
    answer,
    act: { id: d.id, text: d.act, bulletin: d.bulletin, url: d.url, boe: d.boe, boeUrl: d.boe ? `https://www.boe.es/diario_boe/txt.php?id=${d.boe}` : null, from: d.from, until: d.until },
    extension: pick.z.extension ? { number: x.number, date: x.date, bulletin: x.bulletin, published: x.published, url: x.url, extended: pick.z.extension === "extended" } : null,
  };
}

/** Each declaration a pilot town is in that has a last day, for the date guard. */
export function pilotZoneEnds(): { decl: string; until: string; towns: string[] }[] {
  const out = new Map<string, { decl: string; until: string; towns: string[] }>();
  for (const t of SNAPSHOT.pilot) {
    for (const z of checkerTown(t.ine).zones) {
      const d = declaration(z.decl);
      if (!d.until) continue;
      const e = out.get(d.id) ?? { decl: d.id, until: d.until, towns: [] };
      e.towns.push(t.slug);
      out.set(d.id, e);
    }
  }
  return [...out.values()];
}

export function quarterParts(q: Quarter): { year: number; n: 1 | 2 | 3 | 4 } {
  const [y, n] = q.split("-Q").map(Number) as [number, 1 | 2 | 3 | 4];
  return { year: y, n };
}

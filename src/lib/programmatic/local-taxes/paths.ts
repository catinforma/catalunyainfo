/**
 * URLs of the municipal-taxes family (PLA-10K 13.2, 2 Dec 2026). No data
 * here, so another family's town page can link a town without pulling the
 * snapshot into its bundle.
 *
 *   ca  /ca/impostos-municipals/              hub: the 50 towns + the IBI calculator
 *       /ca/impostos-municipals/<municipi>/   one town: IBI, impost de circulació (IVTM), ICIO, IAE
 *   es  /es/impuestos-municipales/ …          the same, in Spanish
 *   en  /en/local-taxes/ …                    the same, in English
 *
 * One URL per town and topic: the IBI brief (informes/2026-12-02-temes-diners-
 * habitatge.md, Brief A) and the IVTM brief (2026-12-02-temes-cotxe.md, Brief 2)
 * read the same Hisenda file, so a town's IBI and its car tax live on one page.
 * The calculator (base liquidable × the town's rate) is on the hub and on
 * every town page, not on a URL of its own: "calcular IBI <town>" lands on the
 * town page. Slugs are the holiday pages' slugs; one route folder per
 * language, any other locale 404s.
 */

import { caA, esName } from "@/lib/programmatic/holidays/names";

import type { LtLocale } from "./types";

export const LT_LOCALES: readonly LtLocale[] = ["ca", "es", "en"];

export const LT_ROUTE: Record<LtLocale, string> = { ca: "impostos-municipals", es: "impuestos-municipales", en: "local-taxes" };

/** The 50 pilot towns, as slugs, largest first (Idescat population, holiday snapshot); the snapshot's `towns` must hold the same (a test checks). */
export const LT_TOWN_SLUGS = [
  "barcelona", "l-hospitalet-de-llobregat", "terrassa", "badalona", "sabadell", "lleida", "tarragona", "mataro", "santa-coloma-de-gramenet", "reus",
  "girona", "sant-cugat-del-valles", "cornella-de-llobregat", "sant-boi-de-llobregat", "rubi", "manresa", "vilanova-i-la-geltru", "castelldefels", "viladecans", "el-prat-de-llobregat",
  "granollers", "mollet-del-valles", "vic", "figueres", "gava", "esplugues-de-llobregat", "sant-feliu-de-llobregat", "lloret-de-mar", "blanes", "vilafranca-del-penedes",
  "igualada", "el-vendrell", "ripollet", "olot", "sant-adria-de-besos", "montcada-i-reixac", "cambrils", "tortosa", "sant-joan-despi", "salt",
  "sant-pere-de-ribes", "calafell", "sitges", "salou", "pineda-de-mar", "premia-de-mar", "martorell", "sant-vicenc-dels-horts", "molins-de-rei", "sant-andreu-de-la-barca",
] as const;

const SLUGS: ReadonlySet<string> = new Set(LT_TOWN_SLUGS);

export function hasLocalTaxesPage(slug: string): boolean {
  return SLUGS.has(slug);
}

export function ltHubPath(locale: LtLocale): string {
  return `/${locale}/${LT_ROUTE[locale]}/`;
}

export function ltTownPath(locale: LtLocale, slug: string): string {
  return `/${locale}/${LT_ROUTE[locale]}/${slug}/`;
}

export function ltHubTranslations(): Record<LtLocale, string> {
  return { ca: ltHubPath("ca"), es: ltHubPath("es"), en: ltHubPath("en") };
}

export function ltTownTranslations(slug: string): Record<LtLocale, string> {
  return { ca: ltTownPath("ca", slug), es: ltTownPath("es", slug), en: ltTownPath("en", slug) };
}

/** The link label other families' town pages use (town hub): the target's subject, in the reader's language. */
export function ltTownLinkLabel(name: string, locale: LtLocale): string {
  if (locale === "ca") return `IBI i impost de circulació ${caA(name)} el 2026`;
  if (locale === "es") return `IBI e impuesto de circulación en ${esName(name)} en 2026`;
  return `${esName(name)} property tax (IBI) and road tax 2026`;
}

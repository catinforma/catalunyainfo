/**
 * URLs of the rent-price family (PLA-10K 13.2 pilot, 1 Dec 2026). No data
 * here, so a page of another family can link a town without pulling the
 * snapshot into its bundle.
 *
 *   ca  /ca/lloguer/              hub: Catalonia and the 50 towns
 *       /ca/lloguer/<municipi>/   one town (slug = the holiday pages' slug)
 *   es  /es/alquiler/ …           the same
 *   en  /en/rent/ …               the same
 *
 * The calculators keep their own paths (/ca/calculadores/actualitzar-lloguer/,
 * /es/calculadoras/actualizar-alquiler/, /en/calculators/rent-increase-spain/,
 * and the zona tensionada checker), so nothing clashes. Each route folder
 * serves one locale and 404s for the others; the `[...slug]` catch-all never
 * sees these paths.
 */

import { caA, esName } from "@/lib/programmatic/holidays/names";

import type { RpLocale } from "./types";

export const RP_LOCALES: readonly RpLocale[] = ["ca", "es", "en"];

export const RP_ROUTE: Record<RpLocale, string> = { ca: "lloguer", es: "alquiler", en: "rent" };

/**
 * The 50 towns of the pilot, as slugs (the snapshot's `pilot` must hold the
 * same; a test checks). Kept here so `hasRentPage` needs no data.
 */
export const RENT_TOWN_SLUGS = [
  "barcelona", "l-hospitalet-de-llobregat", "terrassa", "badalona", "sabadell", "lleida", "tarragona", "mataro", "santa-coloma-de-gramenet", "reus",
  "girona", "sant-cugat-del-valles", "cornella-de-llobregat", "sant-boi-de-llobregat", "rubi", "manresa", "vilanova-i-la-geltru", "castelldefels", "viladecans", "el-prat-de-llobregat",
  "granollers", "mollet-del-valles", "vic", "figueres", "gava", "esplugues-de-llobregat", "sant-feliu-de-llobregat", "lloret-de-mar", "blanes", "vilafranca-del-penedes",
  "igualada", "el-vendrell", "ripollet", "olot", "sant-adria-de-besos", "montcada-i-reixac", "cambrils", "tortosa", "sant-joan-despi", "salt",
  "sant-pere-de-ribes", "calafell", "sitges", "salou", "pineda-de-mar", "premia-de-mar", "martorell", "sant-vicenc-dels-horts", "molins-de-rei", "sant-andreu-de-la-barca",
] as const;

const SLUGS: ReadonlySet<string> = new Set(RENT_TOWN_SLUGS);

export function hasRentPage(slug: string): boolean {
  return SLUGS.has(slug);
}

export function rentHubPath(locale: RpLocale): string {
  return `/${locale}/${RP_ROUTE[locale]}/`;
}

export function rentTownPath(locale: RpLocale, slug: string): string {
  return `/${locale}/${RP_ROUTE[locale]}/${slug}/`;
}

export function rentHubTranslations(): Record<RpLocale, string> {
  return { ca: rentHubPath("ca"), es: rentHubPath("es"), en: rentHubPath("en") };
}

export function rentTownTranslations(slug: string): Record<RpLocale, string> {
  return { ca: rentTownPath("ca", slug), es: rentTownPath("es", slug), en: rentTownPath("en", slug) };
}

/** The link label the other families' town pages use (town hub): the target's subject, in the reader's language. */
export function rentTownLinkLabel(name: string, locale: RpLocale): string {
  if (locale === "ca") return `Preu del lloguer ${caA(name)} i zona tensionada`;
  if (locale === "es") return `Precio del alquiler en ${esName(name)} y zona tensionada`;
  return `Average rent in ${esName(name)} and rent-control status`;
}

/**
 * URLs of the water-price family (PLA-10K 13.2 pilot B, 2 Dec 2026). No data
 * here, so another family's town page can link a town without pulling the
 * snapshot into its bundle.
 *
 *   ca  /ca/preu-aigua/              hub: the 50 towns ranked, the Catalan mean, the dearest and cheapest
 *       /ca/preu-aigua/<municipi>/   one town: 2026 breakdown, 12 m³ bill, 2017-2026 series, operator, social tariff
 *   es  /es/precio-agua/ …           the same, in Spanish
 *   en  /en/water-price/ …           the same, in English
 *
 * Folders as the brief (informes/2026-12-02-temes-diners-habitatge.md, Brief B)
 * and the neighbours (preu-llum / precio-luz, impostos-municipals / local-taxes):
 * one route folder per language, any other locale 404s. The towns are the
 * municipal-taxes pilot's 50 (the two pilots link each other through the
 * town hub); slugs are the holiday pages'.
 */

import { caA, esName } from "@/lib/programmatic/holidays/names";
import { LT_TOWN_SLUGS } from "@/lib/programmatic/local-taxes/paths";

import type { WpLocale } from "./types";

export const WP_LOCALES: readonly WpLocale[] = ["ca", "es", "en"];

export const WP_ROUTE: Record<WpLocale, string> = { ca: "preu-aigua", es: "precio-agua", en: "water-price" };

/** The 50 pilot towns, largest first: the municipal-taxes pilot's list (a test holds the snapshot to it). */
export const WP_TOWN_SLUGS: readonly string[] = LT_TOWN_SLUGS;

const SLUGS: ReadonlySet<string> = new Set(WP_TOWN_SLUGS);

export function hasWaterPricePage(slug: string): boolean {
  return SLUGS.has(slug);
}

export function wpHubPath(locale: WpLocale): string {
  return `/${locale}/${WP_ROUTE[locale]}/`;
}

export function wpTownPath(locale: WpLocale, slug: string): string {
  return `/${locale}/${WP_ROUTE[locale]}/${slug}/`;
}

export function wpHubTranslations(): Record<WpLocale, string> {
  return { ca: wpHubPath("ca"), es: wpHubPath("es"), en: wpHubPath("en") };
}

export function wpTownTranslations(slug: string): Record<WpLocale, string> {
  return { ca: wpTownPath("ca", slug), es: wpTownPath("es", slug), en: wpTownPath("en", slug) };
}

/** The link label other families' town pages use (town hub): short, the target's subject. */
export function wpTownLinkLabel(name: string, locale: WpLocale): string {
  if (locale === "ca") return `Preu de l'aigua ${caA(name)} el 2026`;
  if (locale === "es") return `Precio del agua en ${esName(name)} en 2026`;
  return `${esName(name)} water price 2026`;
}

import { ltTownBySlug, ltTowns } from "./data";
import { LT_ROUTE } from "./paths";
import type { LtLocale, TownTaxes } from "./types";

/**
 * Which request each route folder of the family answers: `impostos-municipals`
 * serves ca, `impuestos-municipales` es, `local-taxes` en. Any other
 * `[locale]` value, or a slug outside the 50, resolves to null and the page
 * calls `notFound()`.
 */

const LOCALES = ["ca", "es", "en"] as const;

export function ltLocaleFor(folder: string, locale: string): LtLocale | null {
  return LOCALES.find((l) => l === locale && LT_ROUTE[l] === folder) ?? null;
}

export function resolveLtTown(folder: string, locale: string, slug: string): { locale: LtLocale; town: TownTaxes } | null {
  const l = ltLocaleFor(folder, locale);
  const town = l ? ltTownBySlug(slug) : null;
  return l && town ? { locale: l, town } : null;
}

export function ltTownStaticParams(folder: string): { locale: LtLocale; municipi: string }[] {
  return LOCALES.filter((l) => LT_ROUTE[l] === folder).flatMap((locale) => ltTowns().map((t) => ({ locale, municipi: t.slug })));
}

export function ltHubStaticParams(folder: string): { locale: LtLocale }[] {
  return LOCALES.filter((l) => LT_ROUTE[l] === folder).map((locale) => ({ locale }));
}

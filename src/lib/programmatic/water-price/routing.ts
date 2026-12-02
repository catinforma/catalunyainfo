import { wpTownBySlug, wpTowns } from "./data";
import { WP_ROUTE } from "./paths";
import type { WpLocale, WpTown } from "./types";

/**
 * Which request each route folder of the family answers: `preu-aigua` serves
 * ca, `precio-agua` es, `water-price` en. Any other `[locale]` value, or a
 * slug outside the 50, resolves to null and the page calls `notFound()`.
 */

const LOCALES = ["ca", "es", "en"] as const;

export function wpLocaleFor(folder: string, locale: string): WpLocale | null {
  return LOCALES.find((l) => l === locale && WP_ROUTE[l] === folder) ?? null;
}

export function resolveWpTown(folder: string, locale: string, slug: string): { locale: WpLocale; town: WpTown } | null {
  const l = wpLocaleFor(folder, locale);
  const town = l ? wpTownBySlug(slug) : null;
  return l && town ? { locale: l, town } : null;
}

export function wpTownStaticParams(folder: string): { locale: WpLocale; municipi: string }[] {
  return LOCALES.filter((l) => WP_ROUTE[l] === folder).flatMap((locale) => wpTowns().map((t) => ({ locale, municipi: t.slug })));
}

export function wpHubStaticParams(folder: string): { locale: WpLocale }[] {
  return LOCALES.filter((l) => WP_ROUTE[l] === folder).map((locale) => ({ locale }));
}

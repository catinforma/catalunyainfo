import { SNAPSHOT, rcTownBySlug } from "./data";
import { RC_ROUTE } from "./paths";
import type { PilotTown, RcLocale } from "./types";

/**
 * Which request each route of the family answers. `deixalleries` serves ca
 * and es, `recycling-centres` serves en: any other `[locale]` value, or a
 * slug that is not a pilot town, resolves to null and the page calls
 * `notFound()`.
 */

/** The locale a request on route folder `folder` speaks, or null. */
export function rcLocaleFor(folder: string, locale: string): RcLocale | null {
  return (["ca", "es", "en"] as const).find((l) => l === locale && RC_ROUTE[l] === folder) ?? null;
}

export function resolveRcTown(folder: string, locale: string, slug: string): { locale: RcLocale; town: PilotTown } | null {
  const l = rcLocaleFor(folder, locale);
  const town = l ? rcTownBySlug(slug) : null;
  return l && town ? { locale: l, town } : null;
}

export function rcTownStaticParams<K extends string>(folder: string, key: K): ({ locale: RcLocale } & Record<K, string>)[] {
  const locales = (["ca", "es", "en"] as const).filter((l) => RC_ROUTE[l] === folder);
  return locales.flatMap((locale) => SNAPSHOT.pilot.map((t) => ({ locale, [key]: t.slug }) as { locale: RcLocale } & Record<K, string>));
}

export function rcHubStaticParams(folder: string): { locale: RcLocale }[] {
  return (["ca", "es", "en"] as const).filter((l) => RC_ROUTE[l] === folder).map((locale) => ({ locale }));
}

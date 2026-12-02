import { SNAPSHOT, stationBySlug } from "./data";
import { ITV_ROUTE } from "./paths";
import type { ItvLocale, Station } from "./types";

/**
 * Which request each route of the family answers. `itv` serves ca and es,
 * `itv-stations-catalonia` serves en: any other `[locale]` value, or a slug
 * that is not a station, resolves to null and the page calls `notFound()`.
 */

export function itvLocaleFor(folder: string, locale: string): ItvLocale | null {
  return (["ca", "es", "en"] as const).find((l) => l === locale && ITV_ROUTE[l] === folder) ?? null;
}

export function resolveItvStation(folder: string, locale: string, slug: string): { locale: ItvLocale; station: Station } | null {
  const l = itvLocaleFor(folder, locale);
  const station = l ? stationBySlug(slug) : null;
  return l && station ? { locale: l, station } : null;
}

export function itvStationStaticParams<K extends string>(folder: string, key: K): ({ locale: ItvLocale } & Record<K, string>)[] {
  const locales = (["ca", "es", "en"] as const).filter((l) => ITV_ROUTE[l] === folder);
  return locales.flatMap((locale) => SNAPSHOT.stations.map((s) => ({ locale, [key]: s.slug }) as { locale: ItvLocale } & Record<K, string>));
}

export function itvHubStaticParams(folder: string): { locale: ItvLocale }[] {
  return (["ca", "es", "en"] as const).filter((l) => ITV_ROUTE[l] === folder).map((locale) => ({ locale }));
}

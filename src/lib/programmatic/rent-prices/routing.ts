import { SNAPSHOT, rentTownBySlug } from "./data";
import type { PilotTown, RpLocale } from "./types";

/**
 * Which request each route of the family answers. Every route folder serves
 * one locale (`lloguer` = ca, `alquiler` = es, `rent` = en): any other
 * `[locale]` value, or a slug that is not a pilot town, resolves to null and
 * the page calls `notFound()`.
 */

export function rentHubAllowed(route: RpLocale, locale: string): boolean {
  return route === locale;
}

export function resolveRentTown(route: RpLocale, locale: string, slug: string): PilotTown | null {
  if (route !== locale) return null;
  return rentTownBySlug(slug);
}

export function rentTownStaticParams<K extends string>(route: RpLocale, key: K): ({ locale: RpLocale } & Record<K, string>)[] {
  return SNAPSHOT.pilot.map((t) => ({ locale: route, [key]: t.slug }) as { locale: RpLocale } & Record<K, string>);
}

export function rentHubStaticParams(route: RpLocale): { locale: RpLocale }[] {
  return [{ locale: route }];
}

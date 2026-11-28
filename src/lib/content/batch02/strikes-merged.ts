import type { Locale } from "@/lib/i18n/config";

import { B2_PATHS, MERGED_INTO, type B2Key } from "./shared";
import { STRIKE_11N_CITY_REFS, STRIKE_11N_SPAIN_PATHS } from "./strike-11n-city-paths";

/**
 * 28 Nov 2026: the strike event pages merged into the permanent strike hubs
 * (docs/SEO_EXPERIMENTS.md, same day; audit informes/2026-11-28, actions 1-2).
 * Every day of each strike is on or before 28 Nov 2026. One permanent redirect
 * per path, to the hub of the same language, is a row of migration/redirects.csv;
 * the hubs carry each strike in their past-strikes section.
 *
 * - Catalonia hub (/ca/guies/vaga-avui-catalunya/, /es/guias/huelga-hoy-cataluna/,
 *   /en/guides/strike-barcelona-catalonia-today/): the 26 Nov education strike
 *   guide and the 26 Nov day page.
 * - Spain hub (/ca/guies/vagues-espanya/, /es/guias/huelgas-espana/,
 *   /en/guides/strikes-spain/): the 11 Nov general strike, its Spain-wide page
 *   and its 13 city pages, the 17 Nov rail strike, the 19, 20 and 23 Nov day pages.
 *
 * Not merged: the Renfe guide (vaga-renfe-rodalies-novembre ...), the standing
 * "is there a Renfe strike now?" page, which follows the next rail strike
 * (guideEntry) and is under its own experiment until 22 Dec 2026.
 *
 * The publish group `strikes-merged` archives these rows (lib/content/archive-paths.ts)
 * so that no database surface lists them, purges them from the CDN and tells
 * IndexNow; until then lib/seo/redirected.ts keeps them out of the sitemap.
 */
export interface MergedStrikePath {
  locale: Locale;
  /** After `/<locale>/`, no slashes at either end, as entry_translations.path stores it. */
  path: string;
  hub: "strikes" | "strikesSpain";
}

const LOCALES: Locale[] = ["ca", "es", "en"];

function keyed(): MergedStrikePath[] {
  return (Object.entries(MERGED_INTO) as [B2Key, "strikes" | "strikesSpain"][]).flatMap(([key, hub]) =>
    LOCALES.map((locale) => ({ locale, path: B2_PATHS[key][locale], hub })),
  );
}

export const MERGED_STRIKE_PATHS: readonly MergedStrikePath[] = [
  ...keyed(),
  ...LOCALES.map((locale) => ({ locale, path: STRIKE_11N_SPAIN_PATHS[locale], hub: "strikesSpain" as const })),
  ...STRIKE_11N_CITY_REFS.flatMap((city) => LOCALES.map((locale) => ({ locale, path: city.paths[locale], hub: "strikesSpain" as const }))),
];

/** "/es/guias/huelga-26-noviembre/" */
export function mergedHref(item: MergedStrikePath): string {
  return `/${item.locale}/${item.path}/`;
}

/** "/es/guias/huelga-hoy-cataluna/": the redirect's destination, the hub root. */
export function mergedHubHref(item: MergedStrikePath): string {
  return `/${item.locale}/${B2_PATHS[item.hub][item.locale]}/`;
}

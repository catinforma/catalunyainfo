import type { Locale } from "@/lib/i18n/config";
import { englishHubPath, weekendHubPath } from "@/lib/programmatic/weekend/paths";

import { EVERGREEN } from "./evergreen";

/**
 * 4 Dec 2026: the evergreen weekend guide (`weekend-guide-catalunya`,
 * /ca/agenda/que-fer-aquest-cap-de-setmana-catalunya/,
 * /es/agenda/que-hacer-este-fin-de-semana-cataluna/,
 * /en/agenda/things-to-do-catalonia-this-weekend/) merged into the weekend hub
 * of its language (/ca/cap-de-setmana/, /es/fin-de-semana/, /en/weekend/).
 * Search Console split "que fer aquest cap de setmana" between the two (hub
 * 35, guide 41, 7 Nov - 4 Dec); both listed the same official agenda. Owner
 * approved ("fes tot el que creguis"). docs/SEO_EXPERIMENTS.md, same day.
 *
 * - One permanent redirect (308) per path is a row of migration/redirects.csv;
 *   the four near-miss Spanish spellings that pointed at the guide now point at
 *   the hub straight away (no chain).
 * - What the guide said that the hub did not (how to choose a plan, rain,
 *   without a car, long weekends, check before you go) is the hub's "Com triar
 *   un pla" section (lib/programmatic/weekend/plan-tips.ts).
 * - Every internal link to the guide now goes to the hub (home-tools.ts,
 *   features/shared.ts `weekend`, pessebres, the zone pages, the daily page).
 * - The publish group `weekend-merged` archives the three rows
 *   (lib/content/archive-paths.ts) so no database surface lists them, purges
 *   them and the hubs from the CDN and tells IndexNow; until then
 *   lib/seo/redirected.ts keeps them out of the sitemap and hreflang. The
 *   `articles` group no longer republishes the guide (it would un-archive it).
 */
export interface MergedWeekendPath {
  locale: Locale;
  /** After `/<locale>/`, no slashes at either end, as entry_translations.path stores it. */
  path: string;
}

export const MERGED_WEEKEND_PATHS: readonly MergedWeekendPath[] = (["ca", "es", "en"] as const).map((locale) => ({
  locale,
  path: EVERGREEN[locale].path,
}));

/** The weekend hub of a language: where the guide's URL now redirects. */
export function weekendHubHref(locale: Locale): string {
  return locale === "en" ? englishHubPath() : weekendHubPath(locale);
}

/** "/ca/agenda/que-fer-aquest-cap-de-setmana-catalunya/" */
export function mergedWeekendHref(item: MergedWeekendPath): string {
  return `/${item.locale}/${item.path}/`;
}

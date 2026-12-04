import type { EntryDetail } from "@/lib/content/types";

/**
 * Guides that report a dated news event, marked up as NewsArticle.
 *
 * schema.org's NewsArticle is "an article whose content reports news, or
 * provides background context and supporting materials for understanding the
 * news". These pages do exactly that, each for one event on a fixed date:
 * the strikes of November 2026 (minimum-services orders, what runs) and the
 * 29 November 2026 general election (how to vote, postal vote, polling-station
 * duty, candidates, election night). They stay in the Guides section; only the
 * type in their markup changes. Everything else (evergreen guides, travel,
 * calendars) remains Article.
 *
 * Keyed by `entries.key`, which the publisher sets from each spec's
 * `entryKey`; tests/discover-news.test.ts checks every key here still exists.
 * Remove an event's keys once it is history (the results pages that replace
 * them are reference, not news).
 */
export const NEWS_CYCLE_ENTRY_KEYS: ReadonlySet<string> = new Set([
  // Strikes, November 2026.
  "guide-strikes-catalonia-today",
  "guide-general-strike-11-november-2026",
  "guide-strike-renfe-november-2026",
  "guide-strike-education-november-2026",
  "guide-strikes-spain",
  "guide-rail-strike-17-november-2026-spain",
  "guide-strike-19-november-2026-spain",
  "guide-strike-20-november-2026-spain",
  "guide-strike-23-november-2026-spain",
  "guide-strike-26-november-2026-spain",
  // General election, 29 November 2026.
  "guide-how-to-vote-catalonia",
  "guide-postal-vote",
  "guide-polling-station-duty",
  "guide-general-election-candidates-catalonia",
  "guide-election-night-results-spain",
]);

export function isNewsArticle(entry: Pick<EntryDetail, "type" | "key">): boolean {
  return entry.type === "news" || Boolean(entry.key && NEWS_CYCLE_ENTRY_KEYS.has(entry.key));
}

/**
 * Whether a recently published page may stand in the Google News sitemap
 * (app/news-sitemap.xml): only the pages marked up as NewsArticle, never an
 * evergreen guide that happened to be published in the last 48 hours (4 Dec
 * 2026, lot 46C: "Què canvia l'1 de gener" was listed next to the news), and
 * never a page kept out of the index (lib/seo/low-demand.ts, passed in so this
 * module stays small).
 */
export function inNewsSitemap(
  row: Pick<EntryDetail, "type" | "key" | "locale" | "path">,
  isNoindex: (path: string) => boolean,
): boolean {
  return isNewsArticle(row) && !isNoindex(`/${row.locale}/${row.path}/`);
}

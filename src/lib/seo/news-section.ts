import { hasByline } from "@/lib/content/author";
import type { Locale } from "@/lib/i18n/config";
import type { EntrySummary } from "@/lib/content/types";
import { checkHeadline } from "@/lib/seo/headline-rule";

/**
 * The news section index (/ca/actualitat/, /es/actualidad/, /en/news/), plan
 * 15.2 (1 Dec 2026): open to Google only when it lists enough dated, signed
 * service pieces.
 *
 * The pieces themselves reach Google on their own (the news sitemap for 48
 * hours, lib/seo/feeds.ts; the link from their hub's row, strike-news.ts).
 * The index is only a list of them, and a list of one or two links is a thin
 * page that repeats the hubs' rows. So it stays noindex until it lists
 * NEWS_INDEX_MIN_PIECES service pieces, and while it is noindex its links are
 * still followed (robots "noindex, follow"), so a piece listed there is never
 * a dead end for the crawler. Before 1 Dec 2026 it was indexable from the
 * first entry of any kind, and "noindex, nofollow" when empty.
 *
 * A service piece is: a `news` entry, with a publication date (the page prints
 * it with the time, lib/seo/article-dates.ts), signed (every `news` entry is,
 * by the site's author at least: lib/content/author.ts hasByline), whose
 * headline passes the headline rule (lib/seo/headline-rule.ts).
 *
 * Why 5: the strike pieces are merged into their hub a week after the strike
 * (strike-news.ts, "AFTER"), so the index only reaches 5 when several big
 * events are live at once; that is when a list of them helps a reader. The
 * owner can lower it; tests/news-section.test.ts pins the value.
 */
export const NEWS_INDEX_MIN_PIECES = 5;

/** How many entries the index check reads: enough to find the minimum among non-qualifying ones. */
export const NEWS_INDEX_SCAN = 50;

export type NewsSummary = Pick<EntrySummary, "type" | "title" | "publishedAt" | "authorName">;

export function isServicePiece(entry: NewsSummary): boolean {
  if (entry.type !== "news") return false;
  if (!entry.publishedAt) return false;
  if (!hasByline(entry.type) && !entry.authorName) return false;
  return checkHeadline(entry.title).ok;
}

export function servicePieceCount(entries: readonly NewsSummary[]): number {
  return entries.filter(isServicePiece).length;
}

/** Whether the news section index may be indexed. */
export function newsIndexIndexable(entries: readonly NewsSummary[]): boolean {
  return servicePieceCount(entries) >= NEWS_INDEX_MIN_PIECES;
}

/**
 * The hreflang cluster of the news index: only the languages whose index may
 * be indexed. The English index has no pieces yet (the service pieces are ca
 * and es), so it is noindex, and naming it as the alternate (and the
 * x-default) of the indexable Catalan and Spanish indexes pointed Google at a
 * page it may not index (4 Dec 2026, lot 46C). The main sitemap's entry for
 * the index uses the same rule (app/sitemap.ts).
 */
export function newsIndexTranslations(
  translations: Partial<Record<Locale, string>>,
  indexable: Partial<Record<Locale, boolean>>,
): Partial<Record<Locale, string>> {
  return Object.fromEntries(
    Object.entries(translations).filter(([locale, path]) => Boolean(path) && indexable[locale as Locale] === true),
  ) as Partial<Record<Locale, string>>;
}

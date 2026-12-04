import { listRecentlyModified } from "@/lib/content/repository";
import { NEWS_WINDOW_MS, buildNewsSitemap } from "@/lib/seo/feeds";
import { isNoindexPath } from "@/lib/seo/low-demand";
import { inNewsSitemap } from "@/lib/seo/news-cycle";
import { SITE, absoluteUrl, indexingAllowed } from "@/lib/site";

/**
 * `/news-sitemap.xml`: the Google News sitemap (lib/seo/feeds.ts), listed in
 * robots.txt next to the main sitemap. Only written pieces published in the
 * last 48 hours, as Google's news sitemap rules require (buildNewsSitemap
 * drops the older ones the modified-since query returns). On a quiet day the
 * file lists the home page as one plain <url>: Search Console flags an empty
 * <urlset> as an error.
 *
 * Revalidated every 15 minutes, so an item leaves the file soon after its two
 * days are up, and at once by every publish (FEED_PATHS). Nothing is listed on
 * a deployment that may not be indexed, as with the main sitemap.
 *
 * Only NewsArticle pages (the `news` pieces and the dated-event guides of
 * news-cycle.ts) and only indexable ones: an evergreen guide published in the
 * last two days is in the main sitemap, not here (lot 46C, 4 Dec 2026).
 */
export const revalidate = 900;

export async function GET() {
  const now = new Date();
  const rows = indexingAllowed()
    ? await listRecentlyModified(new Date(now.getTime() - NEWS_WINDOW_MS), {
        strict: process.env.NEXT_PHASE !== "phase-production-build",
      })
    : [];

  const xml = buildNewsSitemap(
    SITE.name,
    rows.filter((row) => inNewsSitemap(row, (path) => isNoindexPath(path))).map((row) => ({
      url: absoluteUrl(`/${row.locale}/${row.path}/`),
      locale: row.locale,
      title: row.title,
      publishedAt: row.publishedAt,
      updatedAt: row.updatedAt,
    })),
    now,
    indexingAllowed() ? absoluteUrl("/ca/") : undefined,
  );

  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
}

import "server-only";

import { and, eq, inArray } from "drizzle-orm";

import { requireDb, schema } from "@/lib/db/client";
import type { Locale } from "@/lib/i18n/config";

/**
 * Takes published translations out of every database surface (sitemap, feeds,
 * section listings, related cards, hreflang clusters, IndexNow-all) by setting
 * them to `archived`, the status the editor uses for the same thing. The rows
 * are kept, so the record of what the page said stays in the database.
 *
 * Only for URLs that `next.config.ts` already redirects (migration/redirects.csv):
 * the redirect answers the URL; this removes what still lists it.
 *
 * 28 Nov 2026: the strike event pages merged into their hubs (publish group
 * `strikes-merged`, lib/content/batch02/strikes-merged.ts). Idempotent.
 */
export async function archiveTranslations(paths: readonly { locale: Locale; path: string }[]): Promise<{ locale: Locale; path: string; archived: number }[]> {
  const db = requireDb();
  const out: { locale: Locale; path: string; archived: number }[] = [];
  for (const locale of ["ca", "es", "en"] as const) {
    const wanted = paths.filter((item) => item.locale === locale).map((item) => item.path);
    if (wanted.length === 0) continue;
    const rows = await db
      .update(schema.entryTranslations)
      .set({ status: "archived" })
      .where(and(eq(schema.entryTranslations.locale, locale), inArray(schema.entryTranslations.path, wanted), eq(schema.entryTranslations.status, "published")))
      .returning({ path: schema.entryTranslations.path });
    for (const path of wanted) out.push({ locale, path, archived: rows.filter((row) => row.path === path).length });
  }
  return out;
}

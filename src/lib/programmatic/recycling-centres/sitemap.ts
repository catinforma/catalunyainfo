import type { MetadataRoute } from "next";

import { absoluteUrl, indexingAllowed } from "@/lib/site";

import { SNAPSHOT, rcDataDate } from "./data";
import { RC_LOCALES, rcHubPath, rcHubTranslations, rcTownPath, rcTownTranslations } from "./paths";
import type { RcLocale } from "./types";

export interface RcPath {
  path: string;
  /** The day the register was read: sitemap lastmod and Dataset dateModified. */
  lastModified: string;
  translations: Record<RcLocale, string>;
}

/** Every URL of the family, hubs first (sitemap, publish group `deixalleries`, IndexNow). */
export function recyclingCentresPaths(): RcPath[] {
  const date = rcDataDate();
  const out: RcPath[] = [];
  for (const locale of RC_LOCALES) out.push({ path: rcHubPath(locale), lastModified: date, translations: rcHubTranslations() });
  for (const locale of RC_LOCALES) {
    for (const t of SNAPSHOT.pilot) out.push({ path: rcTownPath(locale, t.slug), lastModified: date, translations: rcTownTranslations(t.slug) });
  }
  return out;
}

/** Sitemap entries with hreflang (the three editions, x-default English), nothing on a deployment that may not be indexed. */
export function recyclingCentresSitemapEntries(): MetadataRoute.Sitemap {
  if (!indexingAllowed()) return [];
  return recyclingCentresPaths().map((entry) => {
    const languages: Record<string, string> = {};
    for (const locale of RC_LOCALES) languages[locale] = absoluteUrl(entry.translations[locale]);
    languages["x-default"] = absoluteUrl(entry.translations.en);
    return {
      url: absoluteUrl(entry.path),
      lastModified: new Date(`${entry.lastModified}T00:00:00Z`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
      alternates: { languages },
    };
  });
}

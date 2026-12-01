import type { MetadataRoute } from "next";

import { absoluteUrl, indexingAllowed } from "@/lib/site";

import { SNAPSHOT, rentDataDate } from "./data";
import { RP_LOCALES, rentHubPath, rentHubTranslations, rentTownPath, rentTownTranslations } from "./paths";
import type { RpLocale } from "./types";

export interface RentPath {
  path: string;
  /** The day the figures on the page were read (snapshot and zone check): sitemap lastmod and Dataset dateModified. */
  lastModified: string;
  translations: Record<RpLocale, string>;
}

/** Every URL of the family, hubs first (sitemap, publish group `lloguer`, IndexNow). */
export function rentPricesPaths(): RentPath[] {
  const date = rentDataDate();
  const out: RentPath[] = [];
  for (const locale of RP_LOCALES) out.push({ path: rentHubPath(locale), lastModified: date, translations: rentHubTranslations() });
  for (const locale of RP_LOCALES) {
    for (const t of SNAPSHOT.pilot) out.push({ path: rentTownPath(locale, t.slug), lastModified: date, translations: rentTownTranslations(t.slug) });
  }
  return out;
}

/** Sitemap entries with hreflang (the three editions, x-default English), nothing on a deployment that may not be indexed. */
export function rentPricesSitemapEntries(): MetadataRoute.Sitemap {
  if (!indexingAllowed()) return [];
  return rentPricesPaths().map((entry) => {
    const languages: Record<string, string> = {};
    for (const locale of RP_LOCALES) languages[locale] = absoluteUrl(entry.translations[locale]);
    languages["x-default"] = absoluteUrl(entry.translations.en);
    return {
      url: absoluteUrl(entry.path),
      lastModified: new Date(`${entry.lastModified}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: { languages },
    };
  });
}

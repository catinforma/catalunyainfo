import type { MetadataRoute } from "next";

import { absoluteUrl, indexingAllowed } from "@/lib/site";

import { lastDataDate, wpTowns } from "./data";
import { WP_LOCALES, wpHubPath, wpHubTranslations, wpTownPath, wpTownTranslations } from "./paths";
import type { WpLocale } from "./types";

export interface WpPath {
  path: string;
  /** The day the ACA's dataset was read: sitemap lastmod and the Dataset's dateModified. */
  lastModified: string;
  translations: Record<WpLocale, string>;
}

/** Every URL of the family, hubs first (sitemap, publish group `preu-aigua`, IndexNow). */
export function waterPricePaths(): WpPath[] {
  const date = lastDataDate();
  const out: WpPath[] = [];
  for (const locale of WP_LOCALES) out.push({ path: wpHubPath(locale), lastModified: date, translations: wpHubTranslations() });
  for (const locale of WP_LOCALES) for (const t of wpTowns()) out.push({ path: wpTownPath(locale, t.slug), lastModified: date, translations: wpTownTranslations(t.slug) });
  return out;
}

/** Sitemap entries with hreflang (x-default English); nothing on a deployment that may not be indexed. */
export function waterPriceSitemapEntries(): MetadataRoute.Sitemap {
  if (!indexingAllowed()) return [];
  return waterPricePaths().map((entry) => {
    const languages: Record<string, string> = {};
    for (const locale of WP_LOCALES) languages[locale] = absoluteUrl(entry.translations[locale]);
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

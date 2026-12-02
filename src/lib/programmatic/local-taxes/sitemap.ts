import type { MetadataRoute } from "next";

import { absoluteUrl, indexingAllowed } from "@/lib/site";

import { lastDataDate, ltTowns } from "./data";
import { LT_LOCALES, ltHubPath, ltHubTranslations, ltTownPath, ltTownTranslations } from "./paths";
import type { LtLocale } from "./types";

export interface LtPath {
  path: string;
  /** The day Hisenda's file (and the ordinances) were read: sitemap lastmod. */
  lastModified: string;
  translations: Record<LtLocale, string>;
}

/** Every URL of the family, hubs first (sitemap, publish group `impostos-municipals`, IndexNow). */
export function localTaxesPaths(): LtPath[] {
  const date = lastDataDate();
  const out: LtPath[] = [];
  for (const locale of LT_LOCALES) out.push({ path: ltHubPath(locale), lastModified: date, translations: ltHubTranslations() });
  for (const locale of LT_LOCALES) for (const t of ltTowns()) out.push({ path: ltTownPath(locale, t.slug), lastModified: date, translations: ltTownTranslations(t.slug) });
  return out;
}

/** Sitemap entries with hreflang (x-default English); nothing on a deployment that may not be indexed. */
export function localTaxesSitemapEntries(): MetadataRoute.Sitemap {
  if (!indexingAllowed()) return [];
  return localTaxesPaths().map((entry) => {
    const languages: Record<string, string> = {};
    for (const locale of LT_LOCALES) languages[locale] = absoluteUrl(entry.translations[locale]);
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

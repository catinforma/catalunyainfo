import type { MetadataRoute } from "next";

import { absoluteUrl, indexingAllowed } from "@/lib/site";

import { SNAPSHOT, itvDataDate } from "./data";
import { ITV_LOCALES, itvHubPath, itvHubTranslations, itvStationPath, itvStationTranslations } from "./paths";
import type { ItvLocale } from "./types";

export interface ItvPath {
  path: string;
  /** The day the register was read: sitemap lastmod and Dataset dateModified. */
  lastModified: string;
  translations: Record<ItvLocale, string>;
}

/** Every URL of the family, hubs first (sitemap, publish group `itv-estacions`, IndexNow). */
export function itvStationsPaths(): ItvPath[] {
  const date = itvDataDate();
  const out: ItvPath[] = [];
  for (const locale of ITV_LOCALES) out.push({ path: itvHubPath(locale), lastModified: date, translations: itvHubTranslations() });
  for (const locale of ITV_LOCALES) {
    for (const s of SNAPSHOT.stations) out.push({ path: itvStationPath(locale, s.slug), lastModified: date, translations: itvStationTranslations(s.slug) });
  }
  return out;
}

/** Sitemap entries with hreflang (the three editions, x-default English), nothing on a deployment that may not be indexed. */
export function itvStationsSitemapEntries(): MetadataRoute.Sitemap {
  if (!indexingAllowed()) return [];
  return itvStationsPaths().map((entry) => {
    const languages: Record<string, string> = {};
    for (const locale of ITV_LOCALES) languages[locale] = absoluteUrl(entry.translations[locale]);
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

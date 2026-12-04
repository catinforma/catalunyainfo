import type { Metadata } from "next";

import { SITE, absoluteUrl, indexingAllowed, siteOrigin } from "@/lib/site";
import { photoMetaImage } from "@/lib/content/place-photos";
import { feedPath, feedTitle } from "@/lib/seo/feed-paths";
import { isNoindexPath } from "@/lib/seo/low-demand";
import { isRedirectSource } from "@/lib/seo/redirected";
import { SHARE_CARD } from "@/lib/seo/share-card";
import { topicPhoto } from "@/lib/seo/topic-photos";
import {
  HTML_LANG,
  LOCALES,
  OG_LOCALE,
  X_DEFAULT_LOCALE,
  type Locale,
} from "@/lib/i18n/config";

const TITLE_MAX = 62;
const DESCRIPTION_MAX = 165;

export function clampTitle(title: string): string {
  return title.length <= TITLE_MAX ? title : `${title.slice(0, TITLE_MAX - 1).trimEnd()}…`;
}

export function clampDescription(text: string | null | undefined): string | undefined {
  if (!text) return undefined;
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return undefined;
  return clean.length <= DESCRIPTION_MAX
    ? clean
    : `${clean.slice(0, DESCRIPTION_MAX - 1).trimEnd()}…`;
}

export interface AlternatesInput {
  /** Site-relative path of the current page, e.g. `/ca/guies/`. */
  path: string;
  /** Site-relative paths of the sibling language editions. */
  translations: Partial<Record<Locale, string>>;
  /** Overrides the self-referencing canonical. Rarely needed. */
  canonicalOverride?: string | null;
}

/**
 * Canonical + hreflang.
 *
 * Rules applied here:
 *  - The canonical is always absolute and always on the production host.
 *  - A page only advertises hreflang alternates that actually exist and are
 *    indexable; a missing translation is simply not listed.
 *  - `x-default` points at the English edition when it exists, because users
 *    who match none of ca/es/en are, by definition, international.
 *  - Every set is self-referential: the page lists itself among its alternates.
 */
export function buildAlternates({
  path,
  translations,
  canonicalOverride,
}: AlternatesInput): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  const cluster = indexableCluster(path, translations);

  for (const locale of LOCALES) {
    const href = cluster[locale];
    if (href) languages[HTML_LANG[locale]] = absoluteUrl(href);
  }

  if (Object.keys(languages).length > 0) {
    const xDefault = isHomeCluster(cluster) ? "/" : (cluster[X_DEFAULT_LOCALE] ?? cluster.ca ?? path);
    if (xDefault) languages["x-default"] = absoluteUrl(xDefault);
  }

  return {
    canonical: canonicalOverride ?? absoluteUrl(path),
    languages: Object.keys(languages).length > 0 ? languages : undefined,
  };
}

/**
 * The editions that may stand in an hreflang cluster: the indexable ones.
 *
 * The low-demand pages (lib/seo/low-demand.ts) are decided per language, so
 * an indexable town page often has a noindex sibling: /ca/eleccions/pineda-de-mar/
 * is indexed, /es/elecciones/pineda-de-mar/ is not. Listing that sibling as an
 * alternate names a noindex URL in the HTML and in the sitemap's xhtml:link,
 * and Google drops the pair anyway (site audit, 17 Nov 2026: 400 sitemap URLs,
 * 2,506 pages in all). So a noindex sibling is left out of the cluster, and a
 * low-demand page itself is in none: it lists no alternates at all, as Google
 * ignores hreflang on a page it does not index. The language switcher is not
 * affected; it reads the translations, not these alternates.
 */
export function indexableCluster(
  path: string,
  translations: Partial<Record<Locale, string>>,
): Partial<Record<Locale, string>> {
  if (isNoindexPath(path) || isRedirectSource(path)) return {};
  const out: Partial<Record<Locale, string>> = {};
  for (const locale of LOCALES) {
    const href = translations[locale];
    // 28 Nov 2026: nor a URL that now redirects (lib/seo/redirected.ts).
    if (href && !isNoindexPath(href) && !isRedirectSource(href)) out[locale] = href;
  }
  return out;
}

/**
 * The same rule for a sitemap entry's `alternates.languages` (hreflang code ->
 * absolute URL), built by each family's own sitemap module: noindex editions
 * are dropped, and an x-default that pointed at one falls back the way
 * `buildAlternates` chooses it (English, then Catalan, then the page itself),
 * so the sitemap and the HTML keep naming the same cluster.
 */
export function indexableSitemapLanguages(
  url: string,
  languages: Record<string, string> | undefined,
): Record<string, string> | undefined {
  if (!languages) return languages;
  const kept: Record<string, string> = {};
  for (const [code, href] of Object.entries(languages)) {
    if (code !== "x-default" && !isNoindexPath(href) && !isRedirectSource(href)) kept[code] = href;
  }
  if (Object.keys(kept).length === 0) return undefined;
  const xDefault = languages["x-default"];
  if (xDefault !== undefined) {
    kept["x-default"] = !isNoindexPath(xDefault) && !isRedirectSource(xDefault)
      ? xDefault
      : (kept[HTML_LANG[X_DEFAULT_LOCALE]] ?? kept[HTML_LANG.ca] ?? url);
  }
  return kept;
}

export interface PageMetadataInput {
  locale: Locale;
  path: string;
  title: string;
  description?: string | null;
  translations?: Partial<Record<Locale, string>>;
  image?: { url: string; width?: number | null; height?: number | null; alt?: string } | null;
  type?: "website" | "article";
  /**
   * `article:published_time` / `article:modified_time`. A string is passed
   * through as it is (lib/seo/article-dates.ts: the same value as the JSON-LD,
   * a bare day when the time is not known).
   */
  publishedTime?: Date | string | null;
  modifiedTime?: Date | string | null;
  authors?: string[];
  /**
   * The byline, as `<meta name="author">` and `<link rel="author">` to the
   * author page; replaces the layout's site-wide author for this page.
   */
  authorLink?: { name: string; path: string } | null;
  /** Force noindex regardless of environment (search pages, previews, demo). */
  noindex?: boolean;
  /**
   * With `noindex`: keep the page's links followed ("noindex, follow"), for a
   * list page held out of the index while its items are indexable (the news
   * section index below its minimum, lib/seo/news-section.ts). Production only.
   */
  noindexFollow?: boolean;
  canonicalOverride?: string | null;
}

/**
 * Google shows roughly sixty characters of a title. The layout appends
 * " · CatalunyaInfo" to every page, which on 39 of 117 pages pushed the title
 * past that and spent the visible part of the result on the brand while the
 * part that answers the query was cut off.
 *
 * The suffix is kept when the whole thing fits and dropped when it does not.
 * The brand is still in the URL, the site name and the Organization markup;
 * the title is the one place where every character is competing for the click.
 */
export const TITLE_BUDGET = 60;
const BRAND_SUFFIX = ` · ${SITE.name}`;

/**
 * Pages whose title is inside a logged measurement window.
 *
 * Changing the suffix changes the rendered title, so these keep the old
 * behaviour until their window closes - see docs/SEO_EXPERIMENTS.md. After the
 * date the general rule applies to them automatically.
 */
const TITLE_FROZEN_UNTIL: Record<string, string> = {
  "/en/events/sitges-film-festival-guide/": "2026-10-08",
  "/ca/guies/calendari-laboral-catalunya/": "2026-10-22",
  "/es/guias/calendario-laboral-cataluna/": "2026-10-22",
  "/en/guides/catalonia-public-holidays/": "2026-10-22",
  "/ca/guies/taxa-turistica-barcelona-catalunya/": "2026-10-23",
  "/es/guias/tasa-turistica-barcelona-cataluna/": "2026-10-23",
  "/en/guides/barcelona-catalonia-tourist-tax/": "2026-10-23",
  // es-festiu-avui (CA/ES/EN) was frozen to 3 Nov; the owner lifted the
  // freezes on 28 Oct and the new titles need the full 60 characters.
};

export function composeTitle(
  title: string,
  path: string,
  today: string = new Date().toISOString().slice(0, 10),
): string | { absolute: string } {
  const frozenUntil = TITLE_FROZEN_UNTIL[path];
  if (frozenUntil && today <= frozenUntil) return title;
  if (title.length + BRAND_SUFFIX.length <= TITLE_BUDGET) return title;
  return { absolute: title };
}

/** Snippet and preview limits for indexable pages: none, and large images. */
export const PREVIEW_DIRECTIVES = {
  "max-image-preview": "large",
  "max-snippet": -1,
  "max-video-preview": -1,
} as const;

export function buildMetadata(input: PageMetadataInput): Metadata {
  const {
    locale,
    path,
    title,
    description,
    translations,
    image,
    type = "website",
    publishedTime,
    modifiedTime,
    authors,
    authorLink,
    noindex = false,
    noindexFollow = false,
    canonicalOverride,
  } = input;

  // A page kept out of the index (noindex) lists no hreflang alternates, as a
  // low-demand page does (indexableCluster): its siblings are usually noindex
  // too, and Google ignores hreflang on a page it does not index (site audit,
  // 19 Nov 2026: the three author indexes named each other). The language
  // switcher reads the page's translations, not these alternates.
  const effectiveTranslations = noindex ? {} : (translations ?? { [locale]: path });
  const desc = clampDescription(description);
  // Templated pages with almost no search demand, and the thin ones of the
  // 1 Dec 2026 audit, stay out of the index but keep their links followed
  // (lib/seo/low-demand.ts).
  const lowDemand = isNoindexPath(path);
  const robotsIndexable = indexingAllowed() && !noindex && !lowDemand;

  // The page's own image; else its topic photograph (home, news hub,
  // calculators, electricity price, Rodalies, fuel: lib/seo/topic-photos.ts);
  // else the 16:9 brand card. Discover wants 16:9 at 1,200 px or more and no
  // logo or text card (28 Nov 2026 audit), so the card is the last resort.
  const shareImage = image ?? photoMetaImage(topicPhoto(path, locale));
  const ogImages = shareImage
    ? [
        {
          url: shareImage.url.startsWith("http") ? shareImage.url : absoluteUrl(shareImage.url),
          width: shareImage.width ?? undefined,
          height: shareImage.height ?? undefined,
          alt: shareImage.alt ?? title,
        },
      ]
    : [{ url: absoluteUrl(SHARE_CARD.url), width: SHARE_CARD.width, height: SHARE_CARD.height, alt: SITE.name }];

  return {
    metadataBase: new URL(siteOrigin()),
    title: composeTitle(title, path),
    description: desc,
    ...(authorLink ? { authors: [{ name: authorLink.name, url: absoluteUrl(authorLink.path) }] } : {}),
    alternates: {
      ...buildAlternates({
        path,
        translations: effectiveTranslations,
        canonicalOverride: canonicalOverride ?? null,
      }),
      // Feed autodiscovery: this language's RSS (lib/seo/feeds.ts). Set here
      // because a page's `alternates` replaces the layout's whole object.
      types: {
        "application/rss+xml": [{ url: absoluteUrl(feedPath(locale)), title: feedTitle(SITE.name, locale) }],
      },
    },
    // Large image previews in the generic robots meta as well as googlebot's:
    // Discover shows a large image only when max-image-preview:large is set,
    // and Bing and other engines read only `robots`.
    robots: robotsIndexable
      ? {
          index: true,
          follow: true,
          ...PREVIEW_DIRECTIVES,
          googleBot: {
            index: true,
            follow: true,
            ...PREVIEW_DIRECTIVES,
          },
        }
      : indexingAllowed() && ((lowDemand && !noindex) || (noindex && noindexFollow))
        ? { index: false, follow: true }
        : { index: false, follow: false, nocache: true },
    openGraph: {
      type,
      siteName: SITE.name,
      locale: OG_LOCALE[locale],
      // Only the languages the page exists in (4 Dec 2026, lot 46C): every news piece, published in ca and
      // es only, announced an en_GB edition.
      alternateLocale: LOCALES.filter((l) => l !== locale && Boolean(effectiveTranslations[l])).map((l) => OG_LOCALE[l]),
      title,
      description: desc,
      url: absoluteUrl(path),
      images: ogImages,
      ...(type === "article"
        ? {
            publishedTime: typeof publishedTime === "string" ? publishedTime : publishedTime?.toISOString(),
            modifiedTime: typeof modifiedTime === "string" ? modifiedTime : modifiedTime?.toISOString(),
            authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: ogImages.map((i) => i.url),
      ...(SITE.twitter ? { site: `@${SITE.twitter}` } : {}),
    },
  };
}

/**
 * The three locale roots. `/` negotiates between them by Accept-Language and
 * Google already treats it as the canonical of `/ca/`, so for this one cluster
 * `x-default` names `/` (Google's guidance for language-selector homepages)
 * instead of the English edition. See docs/SEO_EXPERIMENTS.md, 2026-10-24.
 */
export function isHomeCluster(translations: Partial<Record<string, string>>): boolean {
  const hrefs = Object.values(translations).filter(Boolean) as string[];
  return hrefs.length > 0 && hrefs.every((href) => /^\/(ca|es|en)\/$/.test(href));
}

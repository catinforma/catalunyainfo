import type { Locale } from "@/lib/i18n/config";

/**
 * "Add to favorites" on Google (plan 14.1 and 14.2, 1 Dec 2026).
 *
 * Google's documentation, read 1 Dec 2026 (page "Last updated 2026-12-01 UTC"):
 * https://developers.google.com/search/docs/appearance/favorites (the old
 * /preferred-sources URL now serves the same page).
 *  - Deeplink: "Use the following URL format and replace example.com with your
 *    publication's domain name … https://www.google.com/preferences/favorites?q=Your_Website's_URL".
 *    It replaces the old "source" deeplink of 12 Nov 2026.
 *  - Wording: "If you have a custom design asset or deeplink implementation with
 *    "Preferred Sources" branding, update your implementation to use the "Add to
 *    favorites" text."
 *  - Badge: "You can design your own custom promotion badge or download official
 *    translated graphic assets provided by Google". The zip
 *    (/static/search/docs/appearance/favorites-button-assets.zip, read the same
 *    day) holds English images only ("Add to favorites" with the Google "G"), so
 *    the ca and es pages would carry an English image: we use our own text badge
 *    in each language instead, which the same sentence allows.
 *  - Effect: "When a user adds your site to their favorites, your content is more
 *    likely to appear in "Top Stories", highlighted with a "Favorite" badge. In AI
 *    Mode and AI Overviews, your content is more likely to appear as a supporting link".
 *  - Discover (plan 14.2): Google's announcement of 1 Dec 2026
 *    (blog.google/products-and-platforms/products/search/discovery-updates-insights/):
 *    "combining Preferred Sources in Search and Follows in Discover into one simple
 *    feature — Favorites … When a user favorites a publisher or creator, that
 *    preference will apply across Top Stories, AI features in Search, and Discover."
 *    So this one link is also the Discover "Follow" button. The old Discover
 *    follow-feed page (developers.google.com/search/docs/appearance/google-discover/follow-feed)
 *    answered 404 on 1 Dec 2026; nothing else is needed for Discover.
 *
 * A plain link, not Google's `publisher.js` button: no third-party script, so the
 * CSP, the consent model and the layout are untouched (the JS button renders
 * after load and would shift the text under it). Google lists the deeplink as a
 * supported implementation.
 *
 * Measured by GA4's enhanced measurement `click` event (outbound link; its
 * `link_url` is this URL, the page is `page_location`): lib/analytics/clicks.ts
 * leaves google.com links to it, so nothing is counted twice. Baseline: 1 click
 * from 12 Nov to 1 Dec 2026 with the old link (GA4, property 554310792).
 */
export const PREFERRED_SOURCE_DOMAIN = "catalunyainfo.com";

export const PREFERRED_SOURCE_URL = `https://www.google.com/preferences/favorites?q=${PREFERRED_SOURCE_DOMAIN}`;

/** The link text: Google's "Add to favorites", in each language. */
export const PREFERRED_SOURCE_LABEL: Record<Locale, string> = {
  ca: "Afegeix CatalunyaInfo als preferits de Google",
  es: "Añade CatalunyaInfo a tus favoritos de Google",
  en: "Add CatalunyaInfo to favorites on Google",
};

/** What it does for the reader, from Google's own description (above). */
export const PREFERRED_SOURCE_NOTE: Record<Locale, string> = {
  ca: "Així et sortirem més a «Notícies destacades», al Discover i a les respostes d'IA de Google.",
  es: "Así te saldremos más en «Noticias destacadas», en Discover y en las respuestas de IA de Google.",
  en: "You will then see us more often in Top Stories, Discover and Google's AI answers.",
};

export const NEW_TAB_NOTE: Record<Locale, string> = {
  ca: " (s'obre en una pestanya nova)",
  es: " (se abre en una pestaña nueva)",
  en: " (opens in a new tab)",
};

/**
 * Content pages (EntryArticle) that show the line after their first answer
 * block, besides the strike and election pages, which get it with their "keep
 * it" block (components/ReturnStep.tsx): the holiday hubs of hubs.md and the
 * shops guide, which carried the old link beside its byline since 12 Nov 2026.
 */
export const PREFERRED_SOURCE_ENTRY_KEYS: readonly string[] = [
  "guide-public-holidays-catalonia", // calendari laboral (2027 work calendar)
  "guide-local-holidays-catalonia", // festius locals
  "guide-is-today-a-holiday-catalonia", // és festiu avui
  "guide-bridges-2027-catalonia", // ponts 2027
  "guide-shops-open-holidays-catalonia", // botigues obertes en festius
];

export function preferredSourceForEntry(key: string | null | undefined): boolean {
  return Boolean(key && PREFERRED_SOURCE_ENTRY_KEYS.includes(key));
}

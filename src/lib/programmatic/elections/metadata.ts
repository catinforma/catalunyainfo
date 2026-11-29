import type { Metadata } from "next";

import { photoMetaImage, townPhoto } from "@/lib/content/place-photos";
import type { Locale } from "@/lib/i18n/config";
import { cardImage } from "@/lib/seo/cards";
import { buildMetadata } from "@/lib/seo/metadata";

import { electionPhase } from "./election-day";
import { comarcaPath, comarcaTranslations, electionPath, electionTranslations, hubPath, hubTranslations, type ComarcaGroup, type ComarcaLocale } from "./pages";
import { comarcaMetaDescription, comarcaMetaTitle, hubMetaFor, townDescription, townTitle } from "./results-snippets";
import type { Municipality } from "./types";

// Titles and descriptions follow the phase the page renders in (results-snippets.ts): from Mon 30 Nov 00:00 Madrid they
// talk about the 29N results. `now` is the server clock at render time (the routes regenerate every 60 s to 7 Dec).

export function electionComarcaMetadata(locale: ComarcaLocale, g: ComarcaGroup, now: Date = new Date()): Metadata {
  const phase = electionPhase(now);
  return buildMetadata({
    locale,
    path: comarcaPath(locale, g.slug),
    title: comarcaMetaTitle(locale, g, phase),
    description: comarcaMetaDescription(locale, g, phase),
    translations: comarcaTranslations(g.slug),
    type: "website",
  });
}

/** Same builder as every other page: canonical, hreflang + x-default, robots, Open Graph. */
export function electionMetadata(locale: Locale, m: Municipality, now: Date = new Date()): Metadata {
  const phase = electionPhase(now);
  return buildMetadata({
    locale,
    path: electionPath(locale, m.slug),
    title: townTitle(locale, m, phase),
    description: townDescription(locale, m, phase),
    translations: electionTranslations(m),
    type: "website",
    // The town's licensed photograph, when it has one (lib/content/place-photos.ts); else the site card.
    image: photoMetaImage(townPhoto(m.slug, locale)),
  });
}

export function electionsHubMetadata(locale: Locale, now: Date = new Date()): Metadata {
  const meta = hubMetaFor(locale, electionPhase(now));
  return buildMetadata({
    locale,
    path: hubPath(locale),
    title: meta.title,
    description: meta.description,
    translations: hubTranslations(),
    type: "website",
    // Its own share card (H1, 29N date, brand) instead of the site-wide one: lib/seo/cards.ts.
    image: cardImage("elections", locale),
  });
}

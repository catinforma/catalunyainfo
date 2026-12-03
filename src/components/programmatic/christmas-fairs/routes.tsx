import type { Metadata } from "next";

import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { fairEventImages, fairPagePhoto, hubPhoto, photoImageObject, photoMetaImage } from "@/lib/content/place-photos";
import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { hubMeta, townDescription, townTitle } from "@/lib/programmatic/christmas-fairs/copy";
import { familyLastChecked, type Town } from "@/lib/programmatic/christmas-fairs/data";
import { fairsHubPath, hubTranslations, townPath, townTranslations, type FairsLocale } from "@/lib/programmatic/christmas-fairs/paths";
import { christmasFairEvents } from "@/lib/programmatic/christmas-fairs/structured";
import { breadcrumbSchema, graph } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

import { faqNode, hubFaqItems, townFaqFor } from "@/lib/programmatic/christmas-fairs/page-facts";

import { HubPage, hubCounts, hubCrumbs } from "./HubPage";
import { TownPage, townCrumbs } from "./TownPage";

/**
 * Route bodies for the Christmas fairs family. Each `page.tsx` under
 * `app/(public)/[locale]/{fires-de-nadal,mercados-navidad,christmas-markets}`
 * is a thin wrapper that fixes its locale and calls one of these, so the three
 * editions cannot drift. Everything renders from the committed snapshot and
 * `organisers.ts`: no network, no database; the only clock is the Madrid day
 * (seasonal link, and the town title/description's dated snippets).
 */

export const NOT_FOUND_METADATA: Metadata = { robots: { index: false, follow: false } };

export function hubMetadata(locale: FairsLocale): Metadata {
  const meta = hubMeta(locale, hubCounts(), familyLastChecked());
  return buildMetadata({
    locale,
    path: fairsHubPath(locale),
    title: meta.title,
    description: meta.description,
    translations: hubTranslations(),
    // A licensed photograph of a Catalan Christmas fair instead of the site card (lib/content/place-photos.ts).
    image: photoMetaImage(hubPhoto("fairs", locale)),
  });
}

export function HubRoute({ locale }: { locale: FairsLocale }) {
  return (
    <>
      <SiteHeader locale={locale} translations={hubTranslations()} activeSection={null} />
      <main id="main">
        <HubPage locale={locale} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(hubCrumbs(locale)), faqNode(hubFaqItems(locale)), photoImageObject(hubPhoto("fairs", locale), fairsHubPath(locale))])} />
      <SiteFooter locale={locale} />
    </>
  );
}

export function townMetadata(locale: FairsLocale, town: Town): Metadata {
  return buildMetadata({
    locale,
    path: townPath(locale, town.slug),
    // The render's Madrid day picks a dated snippet (copy.ts LIVE_SNIPPETS, lapsing SNIPPET_HOLDS);
    // the 00:05 cron re-renders those towns on their switch nights (christmas-fairs/snippet-refresh.ts).
    title: townTitle(town, locale, todayInCatalonia()),
    description: townDescription(town, locale, todayInCatalonia()),
    translations: townTranslations(town),
    // The fair's own licensed photograph, else the town's (lib/content/place-photos.ts); else the site card.
    image: photoMetaImage(fairPagePhoto(town.slug, locale)),
  });
}

export function TownRoute({ locale, town }: { locale: FairsLocale; town: Town }) {
  return (
    <>
      <SiteHeader locale={locale} translations={townTranslations(town)} activeSection={null} />
      <main id="main">
        <TownPage town={town} locale={locale} />
      </main>
      <JsonLd
        json={graph([
          breadcrumbSchema(townCrumbs(town, locale)),
          // `image` only when the photograph shows the fair itself, never a picture of the town.
          // Fairs that ended before the render day get no Event (the cron re-renders the town the night after: snippet-refresh.ts).
          ...christmasFairEvents(town.fairs, townPath(locale, town.slug), locale, { today: todayInCatalonia(), image: fairEventImages(town.slug) }),
          photoImageObject(fairPagePhoto(town.slug, locale), townPath(locale, town.slug)),
          faqNode(townFaqFor(town, locale)),
        ])}
      />
      <SiteFooter locale={locale} />
    </>
  );
}

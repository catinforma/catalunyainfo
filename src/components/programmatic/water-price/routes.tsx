import type { Metadata } from "next";

import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { madridToday } from "@/lib/programmatic/calculators/rules-year";
import { hubDescription, hubTitle, perM3, townDescription, townTitle } from "@/lib/programmatic/water-price/copy";
import { cataloniaMean, latest, monthlyCost, wpTowns } from "@/lib/programmatic/water-price/data";
import { wpHubPath, wpHubTranslations, wpTownPath, wpTownTranslations } from "@/lib/programmatic/water-price/paths";
import { wpHubDataset, wpTownDataset } from "@/lib/programmatic/water-price/structured";
import type { WpLocale, WpTown } from "@/lib/programmatic/water-price/types";
import { breadcrumbSchema, graph } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

import { WpHubPage } from "./HubPage";
import { WpTownPage, hubCrumbs, townCrumbs } from "./TownPage";

/**
 * The bodies of the six route files of the water-price family (hub and town
 * page in ca, es and en). The figures come from the committed snapshot (a
 * deploy plus the `preu-aigua` publish group changes them); the daily
 * revalidation only moves the town-hub block's dated links. No client script.
 */

export const NOT_FOUND_METADATA: Metadata = { robots: { index: false, follow: false } };

export function wpHubMetadata(locale: WpLocale): Metadata {
  return buildMetadata({ locale, path: wpHubPath(locale), title: hubTitle(locale), description: hubDescription(locale, wpTowns().length, perM3(cataloniaMean().total, locale)), translations: wpHubTranslations() });
}

export function wpTownMetadata(locale: WpLocale, town: WpTown): Metadata {
  const y = latest(town);
  return buildMetadata({ locale, path: wpTownPath(locale, town.slug), title: townTitle(town, locale), description: townDescription(town, locale, y, monthlyCost(y.total)), translations: wpTownTranslations(town.slug) });
}

export function WpHubRoute({ locale }: { locale: WpLocale }) {
  return (
    <>
      <SiteHeader locale={locale} translations={wpHubTranslations()} activeSection={null} />
      <main id="main">
        <WpHubPage locale={locale} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(hubCrumbs(locale)), wpHubDataset(locale)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

export function WpTownRoute({ locale, town }: { locale: WpLocale; town: WpTown }) {
  return (
    <>
      <SiteHeader locale={locale} translations={wpTownTranslations(town.slug)} activeSection={null} />
      <main id="main">
        <WpTownPage town={town} locale={locale} today={madridToday()} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(townCrumbs(town, locale)), wpTownDataset(town, locale)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

import type { Metadata } from "next";

import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { hubDescription, hubTitle, townDescription, townTitle } from "@/lib/programmatic/rent-prices/copy";
import { rentHubPath, rentHubTranslations, rentTownPath, rentTownTranslations } from "@/lib/programmatic/rent-prices/paths";
import { rentHubDataset, rentTownDataset } from "@/lib/programmatic/rent-prices/structured";
import type { PilotTown, RpLocale } from "@/lib/programmatic/rent-prices/types";
import { breadcrumbSchema, graph } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

import { RentHubPage } from "./HubPage";
import { RentTownPage, hubCrumbs, townCrumbs } from "./TownPage";

/**
 * The bodies of the six route files of the rent-price family (a hub and a
 * town page in each language). The wrappers under `app/` only resolve the
 * parameters and declare the cache: the figures come from the committed
 * snapshot (a deploy plus the `lloguer` publish group changes them); the
 * daily revalidation only keeps the town-hub links (a Christmas fair still
 * to come) right.
 */

export const NOT_FOUND_METADATA: Metadata = { robots: { index: false, follow: false } };

export function rentHubMetadata(locale: RpLocale): Metadata {
  return buildMetadata({ locale, path: rentHubPath(locale), title: hubTitle(locale), description: hubDescription(locale), translations: rentHubTranslations() });
}

export function rentTownMetadata(locale: RpLocale, town: PilotTown): Metadata {
  return buildMetadata({ locale, path: rentTownPath(locale, town.slug), title: townTitle(town, locale), description: townDescription(town, locale), translations: rentTownTranslations(town.slug) });
}

export function RentHubRoute({ locale }: { locale: RpLocale }) {
  return (
    <>
      <SiteHeader locale={locale} translations={rentHubTranslations()} activeSection={null} />
      <main id="main">
        <RentHubPage locale={locale} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(hubCrumbs(locale)), rentHubDataset(locale)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

export function RentTownRoute({ locale, town }: { locale: RpLocale; town: PilotTown }) {
  return (
    <>
      <SiteHeader locale={locale} translations={rentTownTranslations(town.slug)} activeSection={null} />
      <main id="main">
        <RentTownPage town={town} locale={locale} today={todayInCatalonia()} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(townCrumbs(town, locale)), rentTownDataset(town, locale)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

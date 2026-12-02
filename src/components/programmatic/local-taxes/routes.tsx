import type { Metadata } from "next";

import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { madridToday } from "@/lib/programmatic/calculators/rules-year";
import { hubDescription, hubTitle, townDescription, townTitle } from "@/lib/programmatic/local-taxes/copy";
import { ltTowns } from "@/lib/programmatic/local-taxes/data";
import { ltHubPath, ltHubTranslations, ltTownPath, ltTownTranslations } from "@/lib/programmatic/local-taxes/paths";
import { ltAppSchema } from "@/lib/programmatic/local-taxes/structured";
import type { LtLocale, TownTaxes } from "@/lib/programmatic/local-taxes/types";
import { breadcrumbSchema, graph } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

import { LtHubPage } from "./HubPage";
import { LtTownPage, hubCrumbs, townCrumbs } from "./TownPage";

/**
 * The bodies of the six route files of the municipal-taxes family (hub and
 * town page in ca, es and en). The figures come from the committed snapshot
 * (a deploy plus the `impostos-municipals` publish group changes them); the
 * daily revalidation only moves the town-hub block's dated links.
 */

export const NOT_FOUND_METADATA: Metadata = { robots: { index: false, follow: false } };

export function ltHubMetadata(locale: LtLocale): Metadata {
  return buildMetadata({ locale, path: ltHubPath(locale), title: hubTitle(locale), description: hubDescription(locale, ltTowns().length), translations: ltHubTranslations() });
}

export function ltTownMetadata(locale: LtLocale, town: TownTaxes): Metadata {
  return buildMetadata({
    locale,
    path: ltTownPath(locale, town.slug),
    title: townTitle(town, locale),
    description: townDescription(town, locale, town.ibi.urban, town.ivtm.cars[1]),
    translations: ltTownTranslations(town.slug),
  });
}

export function LtHubRoute({ locale }: { locale: LtLocale }) {
  return (
    <>
      <SiteHeader locale={locale} translations={ltHubTranslations()} activeSection={null} />
      <main id="main">
        <LtHubPage locale={locale} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(hubCrumbs(locale)), ltAppSchema(locale, null)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

export function LtTownRoute({ locale, town }: { locale: LtLocale; town: TownTaxes }) {
  return (
    <>
      <SiteHeader locale={locale} translations={ltTownTranslations(town.slug)} activeSection={null} />
      <main id="main">
        <LtTownPage town={town} locale={locale} today={madridToday()} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(townCrumbs(town, locale)), ltAppSchema(locale, town)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

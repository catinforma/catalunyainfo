import type { Metadata } from "next";

import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { hubDescription, hubTitle, townDescription, townTitle } from "@/lib/programmatic/recycling-centres/copy";
import { madridNow } from "@/lib/programmatic/recycling-centres/data";
import { rcHubPath, rcHubTranslations, rcTownPath, rcTownTranslations } from "@/lib/programmatic/recycling-centres/paths";
import { rcHubDataset, rcTownNodes } from "@/lib/programmatic/recycling-centres/structured";
import type { PilotTown, RcLocale } from "@/lib/programmatic/recycling-centres/types";
import { breadcrumbSchema, graph } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

import { RcHubPage } from "./HubPage";
import { RcTownPage, hubCrumbs, townCrumbs } from "./TownPage";

/**
 * The bodies of the four route files of the recycling-centre family (hub and
 * town page; `deixalleries` serves ca and es, `recycling-centres` en). The
 * wrappers under `app/` resolve the parameters and declare the cache
 * (revalidate 1800): the data comes from the committed snapshot (a deploy
 * plus the `deixalleries` publish group changes it); the half-hourly
 * revalidation only moves "today" and "now", which the page names (date and
 * time) so a cached copy says when it was true. On the town page the
 * date-dependent parts are client islands (`RcLive.tsx`, 4 Dec 2026): the
 * first HTML is the server's answer and the browser redoes it with
 * Catalonia's clock, because a quiet ISR page is served stale first.
 */

export const NOT_FOUND_METADATA: Metadata = { robots: { index: false, follow: false } };

export function rcHubMetadata(locale: RcLocale): Metadata {
  return buildMetadata({ locale, path: rcHubPath(locale), title: hubTitle(locale), description: hubDescription(locale), translations: rcHubTranslations() });
}

export function rcTownMetadata(locale: RcLocale, town: PilotTown): Metadata {
  return buildMetadata({ locale, path: rcTownPath(locale, town.slug), title: townTitle(town, locale), description: townDescription(town, locale), translations: rcTownTranslations(town.slug) });
}

export function RcHubRoute({ locale }: { locale: RcLocale }) {
  const { date, time } = madridNow();
  return (
    <>
      <SiteHeader locale={locale} translations={rcHubTranslations()} activeSection={null} />
      <main id="main">
        <RcHubPage locale={locale} today={date} time={time} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(hubCrumbs(locale)), rcHubDataset(locale)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

export function RcTownRoute({ locale, town }: { locale: RcLocale; town: PilotTown }) {
  const { date, time } = madridNow();
  return (
    <>
      <SiteHeader locale={locale} translations={rcTownTranslations(town.slug)} activeSection={null} />
      <main id="main">
        <RcTownPage town={town} locale={locale} today={date} time={time} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(townCrumbs(town, locale)), ...rcTownNodes(town, locale)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

import type { Metadata } from "next";

import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { hubDescription, hubTitle, stationDescription, stationTitle } from "@/lib/programmatic/itv-stations/copy";
import { madridNow } from "@/lib/programmatic/itv-stations/data";
import { itvHubPath, itvHubTranslations, itvStationPath, itvStationTranslations } from "@/lib/programmatic/itv-stations/paths";
import { itvHubDataset, itvStationNodes } from "@/lib/programmatic/itv-stations/structured";
import type { ItvLocale, Station } from "@/lib/programmatic/itv-stations/types";
import { breadcrumbSchema, graph } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

import { ItvHubPage } from "./HubPage";
import { ItvStationPage, hubCrumbs, stationCrumbs } from "./StationPage";

/**
 * The bodies of the four route files of the ITV station family (hub and
 * station page; `itv` serves ca and es, `itv-stations-catalonia` en). The
 * wrappers under `app/` resolve the parameters and declare the cache
 * (revalidate 1800): the data comes from the committed snapshot (a deploy
 * plus the `itv-estacions` publish group changes it); the half-hourly
 * revalidation only moves "today" and "now", which the page names (date and
 * time) so a cached copy says when it was true; since worker 43C (4 Dec
 * 2026) the browser redoes those answers with Catalonia's clock (ItvLive).
 */

export const NOT_FOUND_METADATA: Metadata = { robots: { index: false, follow: false } };

export function itvHubMetadata(locale: ItvLocale): Metadata {
  return buildMetadata({ locale, path: itvHubPath(locale), title: hubTitle(locale), description: hubDescription(locale), translations: itvHubTranslations() });
}

export function itvStationMetadata(locale: ItvLocale, s: Station): Metadata {
  return buildMetadata({ locale, path: itvStationPath(locale, s.slug), title: stationTitle(s, locale), description: stationDescription(s, locale), translations: itvStationTranslations(s.slug) });
}

export function ItvHubRoute({ locale }: { locale: ItvLocale }) {
  const { date, time } = madridNow();
  return (
    <>
      <SiteHeader locale={locale} translations={itvHubTranslations()} activeSection={null} />
      <main id="main">
        <ItvHubPage locale={locale} today={date} time={time} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(hubCrumbs(locale)), itvHubDataset(locale)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

export function ItvStationRoute({ locale, station }: { locale: ItvLocale; station: Station }) {
  const { date, time } = madridNow();
  return (
    <>
      <SiteHeader locale={locale} translations={itvStationTranslations(station.slug)} activeSection={null} />
      <main id="main">
        <ItvStationPage station={station} locale={locale} today={date} time={time} />
      </main>
      <JsonLd json={graph([breadcrumbSchema(stationCrumbs(station, locale)), ...itvStationNodes(station, locale, date)])} />
      <SiteFooter locale={locale} />
    </>
  );
}

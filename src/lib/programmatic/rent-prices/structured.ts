/**
 * Dataset markup for the rent-price pages (Google Dataset Search; Dataset is
 * in Google's structured-data gallery, unlike FAQ and HowTo rich results).
 * The page's main content is a table of the Generalitat's open data filtered
 * by place, so the creator and licence are the Generalitat's, never ours.
 * Name and description are the page's own H1 and meta description: the
 * markup says nothing the page does not. No FAQPage: Google stopped showing
 * FAQ rich results in May 2026.
 */

import { GENCAT_OPEN_DATA_LICENCE, datasetSchema, townPlaceId } from "@/lib/seo/jsonld";

import { RENT_DATA_CREATOR, hubDescription, hubH1, townDescription, townH1, townName } from "./copy";
import { SNAPSHOT, rentDataDate } from "./data";
import { rentHubPath, rentTownPath } from "./paths";
import type { PilotTown, RpLocale } from "./types";

const CATALONIA: Record<RpLocale, string> = { ca: "Catalunya", es: "Cataluña", en: "Catalonia" };

/** "2024-07-01/2026-06-30": the 8 quarters the page's table covers. */
export function rentTemporalCoverage(): string {
  const first = SNAPSHOT.quarters[0]!;
  const last = SNAPSHOT.quarters.at(-1)!;
  const start = (q: string) => `${q.slice(0, 4)}-${String((Number(q.slice(-1)) - 1) * 3 + 1).padStart(2, "0")}-01`;
  const endMonth = Number(last.slice(-1)) * 3;
  const endDay = new Date(Date.UTC(Number(last.slice(0, 4)), endMonth, 0)).getUTCDate();
  return `${start(first)}/${last.slice(0, 4)}-${String(endMonth).padStart(2, "0")}-${endDay}`;
}

const basedOn = () => [SNAPSHOT.sources.municipal.url, SNAPSHOT.sources.supra.url];

export function rentTownDataset(t: PilotTown, locale: RpLocale) {
  return datasetSchema({
    path: rentTownPath(locale, t.slug),
    name: townH1(t, locale),
    description: townDescription(t, locale),
    locale,
    creator: RENT_DATA_CREATOR,
    license: GENCAT_OPEN_DATA_LICENCE,
    isBasedOn: basedOn(),
    spatialCoverage: `${townName(t, locale)}, ${CATALONIA[locale]}`,
    spatialId: townPlaceId(t.ine),
    temporalCoverage: rentTemporalCoverage(),
    dateModified: rentDataDate(),
  });
}

export function rentHubDataset(locale: RpLocale) {
  return datasetSchema({
    path: rentHubPath(locale),
    name: hubH1(locale),
    description: hubDescription(locale),
    locale,
    creator: RENT_DATA_CREATOR,
    license: GENCAT_OPEN_DATA_LICENCE,
    isBasedOn: basedOn(),
    spatialCoverage: CATALONIA[locale],
    temporalCoverage: rentTemporalCoverage(),
    dateModified: rentDataDate(),
  });
}

/**
 * Structured data of the recycling-centre pages (schema skill, 1 Dec 2026):
 *
 *  - Dataset: the page's tables are the Generalitat's open data filtered by
 *    town (creator and licence are the Generalitat's, never ours), as on the
 *    family's siblings (rent, holidays). Dataset is in Google's gallery.
 *  - RecyclingCenter (a schema.org LocalBusiness subtype) for each centre
 *    the page shows with readable hours: name, address, phone, geo, and
 *    `openingHoursSpecification` only when the hours are the same all year
 *    (a seasonal week has no year to date it with, and a holiday rule is
 *    not expressible without dates). It describes what the page prints, for
 *    semantic consumers (Bing, answer engines); Google's local-business
 *    appearance comes from Business Profile, so no rich result is expected.
 *  - No FAQPage (Google stopped FAQ rich results in May 2026).
 */

import { GENCAT_OPEN_DATA_LICENCE, datasetSchema, townPlaceId } from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/site";

import { centreName, hubDescription, hubH1, streetText, townDescription, townH1, townName } from "./copy";
import { SNAPSHOT, rcDataDate, readable } from "./data";
import { rcHubPath, rcTownPath } from "./paths";
import type { Centre, PilotTown, RcLocale } from "./types";

const CATALONIA: Record<RcLocale, string> = { ca: "Catalunya", es: "Cataluña", en: "Catalonia" };
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

/** "Generalitat de Catalunya. Departament de la Presidència. Direcció General de …", as the licence asks. */
export const RC_DATA_CREATOR = `Generalitat de Catalunya. Departament de la ${SNAPSHOT.source.department}. ${SNAPSHOT.source.attribution}`;

const basedOn = () => [SNAPSHOT.source.url];

export function centreNodeId(locale: RcLocale, t: PilotTown, c: Centre): string {
  return `${absoluteUrl(rcTownPath(locale, t.slug))}#centre-${c.id}`;
}

export function recyclingCenterSchema(t: PilotTown, c: Centre, locale: RcLocale): Record<string, unknown> {
  const h = c.hours;
  const allYear = h && h.periods.length === 1 && h.periods[0]!.months === null;
  const spec = allYear
    ? h!.periods[0]!.week.flatMap((intervals, i) => intervals.map(([opens, closes]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: `https://schema.org/${DAYS[i]}`, opens, closes })))
    : [];
  return {
    "@type": "RecyclingCenter",
    "@id": centreNodeId(locale, t, c),
    name: centreName(c, t),
    address: {
      "@type": "PostalAddress",
      streetAddress: streetText(c),
      ...(c.postcode ? { postalCode: c.postcode } : {}),
      addressLocality: townName(t, locale),
      addressRegion: CATALONIA[locale],
      addressCountry: "ES",
    },
    ...(c.phone && /^\d{9}$/.test(c.phone) ? { telephone: `+34 ${c.phone}` } : {}),
    ...(c.lat !== null && c.lon !== null ? { geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lon } } : {}),
    ...(spec.length ? { openingHoursSpecification: spec } : {}),
    containedInPlace: { "@id": townPlaceId(t.ine) },
  };
}

export function rcTownDataset(t: PilotTown, locale: RcLocale) {
  return datasetSchema({
    path: rcTownPath(locale, t.slug),
    name: townH1(t, locale),
    description: townDescription(t, locale),
    locale,
    creator: RC_DATA_CREATOR,
    license: GENCAT_OPEN_DATA_LICENCE,
    isBasedOn: basedOn(),
    spatialCoverage: `${townName(t, locale)}, ${CATALONIA[locale]}`,
    spatialId: townPlaceId(t.ine),
    dateModified: rcDataDate(),
  });
}

export function rcTownNodes(t: PilotTown, locale: RcLocale) {
  return [rcTownDataset(t, locale), ...readable(t).map((c) => recyclingCenterSchema(t, c, locale))];
}

export function rcHubDataset(locale: RcLocale) {
  return datasetSchema({
    path: rcHubPath(locale),
    name: hubH1(locale),
    description: hubDescription(locale),
    locale,
    creator: RC_DATA_CREATOR,
    license: GENCAT_OPEN_DATA_LICENCE,
    isBasedOn: basedOn(),
    spatialCoverage: CATALONIA[locale],
    dateModified: rcDataDate(),
  });
}

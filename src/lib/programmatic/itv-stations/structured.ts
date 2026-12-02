/**
 * Structured data of the ITV station pages (schema skill, 2 Dec 2026):
 *
 *  - Dataset: the page's tables are the Generalitat's open data filtered by
 *    station (creator and licence are the Generalitat's, never ours), as on
 *    the recycling-centre and holiday pages.
 *  - AutomotiveBusiness (a schema.org LocalBusiness subtype) for the station:
 *    name, operator (brand), address, phone, geo, the weekly hours as
 *    `openingHoursSpecification` only when one week holds all year, and the
 *    special days still to come that the register names, as
 *    `specialOpeningHoursSpecification` with their dates. It describes what
 *    the page prints, for semantic consumers; Google's local appearance comes
 *    from Business Profile, so no rich result is expected.
 *  - No FAQPage (Google stopped FAQ rich results in May 2026).
 */

import {
  GENCAT_OPEN_DATA_LICENCE,
  datasetSchema,
  townPlaceId,
} from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/site";

import {
  hubDescription,
  hubH1,
  stationDescription,
  stationH1,
  stationLabel,
  townName,
} from "./copy";
import { SNAPSHOT, itvDataDate, scheduleOf } from "./data";
import { OPERATORS } from "./operators";
import { itvHubPath, itvStationPath } from "./paths";
import { specialDaysFrom } from "./schedule";
import type { ItvLocale, Station } from "./types";

const CATALONIA: Record<ItvLocale, string> = {
  ca: "Catalunya",
  es: "Cataluña",
  en: "Catalonia",
};
const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

/** "Generalitat de Catalunya. Departament d'Empresa i Treball.", as the licence asks. */
export const ITV_DATA_CREATOR = `Generalitat de Catalunya. ${SNAPSHOT.source.attribution}`;

const basedOn = () => [SNAPSHOT.source.url];

export function stationNodeId(locale: ItvLocale, s: Station): string {
  return `${absoluteUrl(itvStationPath(locale, s.slug))}#station`;
}

export function stationSchema(
  s: Station,
  locale: ItvLocale,
  today: string,
): Record<string, unknown> {
  const sc = scheduleOf(s);
  const allYear = sc.weeks.length === 1 && sc.weeks[0]!.months === null;
  const spec = allYear
    ? sc.weeks[0]!.week.flatMap((intervals, i) =>
        intervals.map(([opens, closes]) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: `https://schema.org/${DAYS[i]}`,
          opens,
          closes,
        })),
      )
    : [];
  // Closed days carry no interval; days the register and the operator disagree on are left out.
  const special = specialDaysFrom(sc, today)
    .filter((d) => !d.conflict)
    .flatMap(({ date, intervals }) =>
      intervals.map(([opens, closes]) => ({
        "@type": "OpeningHoursSpecification",
        validFrom: date,
        validThrough: date,
        opens,
        closes,
      })),
    );
  const op = OPERATORS[s.operator];
  return {
    "@type": "AutomotiveBusiness",
    "@id": stationNodeId(locale, s),
    name: stationLabel(s, locale),
    brand: { "@type": "Brand", name: op.brand },
    address: {
      "@type": "PostalAddress",
      streetAddress: s.street,
      ...(s.postcode ? { postalCode: s.postcode } : {}),
      addressLocality: townName(s, locale),
      addressRegion: CATALONIA[locale],
      addressCountry: "ES",
    },
    ...(s.phone ? { telephone: `+34 ${s.phone}` } : {}),
    geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lon },
    ...(spec.length ? { openingHoursSpecification: spec } : {}),
    ...(special.length ? { specialOpeningHoursSpecification: special } : {}),
    ...(op.booking
      ? { potentialAction: { "@type": "ReserveAction", target: op.booking } }
      : {}),
    containedInPlace: { "@id": townPlaceId(s.ine) },
  };
}

export function itvStationDataset(s: Station, locale: ItvLocale) {
  return datasetSchema({
    path: itvStationPath(locale, s.slug),
    name: stationH1(s, locale),
    description: stationDescription(s, locale),
    locale,
    creator: ITV_DATA_CREATOR,
    license: GENCAT_OPEN_DATA_LICENCE,
    isBasedOn: basedOn(),
    spatialCoverage: `${townName(s, locale)}, ${CATALONIA[locale]}`,
    spatialId: townPlaceId(s.ine),
    dateModified: itvDataDate(),
  });
}

export function itvStationNodes(s: Station, locale: ItvLocale, today: string) {
  return [itvStationDataset(s, locale), stationSchema(s, locale, today)];
}

export function itvHubDataset(locale: ItvLocale) {
  return datasetSchema({
    path: itvHubPath(locale),
    name: hubH1(locale),
    description: hubDescription(locale),
    locale,
    creator: ITV_DATA_CREATOR,
    license: GENCAT_OPEN_DATA_LICENCE,
    isBasedOn: basedOn(),
    spatialCoverage: CATALONIA[locale],
    dateModified: itvDataDate(),
  });
}

/**
 * Structured data of the water-price pages (schema skill, 2 Dec 2026):
 *
 *  - Dataset: the tables are the ACA's open data filtered by town (creator
 *    and licence are the Generalitat's, never ours), as on the recycling and
 *    holiday families. Dataset is in Google's gallery.
 *  - BreadcrumbList (routes.tsx).
 *  - No WebApplication (no calculator: tariffs have a fixed part and rising
 *    blocks, so only the 12 m³ reference is printed) and no FAQPage (Google
 *    stopped FAQ rich results in May 2026).
 */

import { GENCAT_OPEN_DATA_LICENCE, datasetSchema, townPlaceId } from "@/lib/seo/jsonld";

import { hubDescription, hubH1, perM3, townDescription, townH1, townName } from "./copy";
import { SNAPSHOT, cataloniaMean, lastDataDate, latest, monthlyCost, wpTowns } from "./data";
import { wpHubPath, wpTownPath } from "./paths";
import type { WpLocale, WpTown } from "./types";

const CATALONIA: Record<WpLocale, string> = { ca: "Catalunya", es: "Cataluña", en: "Catalonia" };

/** "Generalitat de Catalunya. Departament de Territori, Habitatge i Transició Ecològica. Agència Catalana de l'Aigua (ACA)", as the licence asks. */
export const WP_DATA_CREATOR = `Generalitat de Catalunya. Departament de ${SNAPSHOT.source.department}. ${SNAPSHOT.source.publisher}`;

export function wpTownDataset(t: WpTown, locale: WpLocale) {
  const y = latest(t);
  return datasetSchema({
    path: wpTownPath(locale, t.slug),
    name: townH1(t, locale),
    description: townDescription(t, locale, y, monthlyCost(y.total)),
    locale,
    creator: WP_DATA_CREATOR,
    license: GENCAT_OPEN_DATA_LICENCE,
    isBasedOn: [SNAPSHOT.source.url],
    spatialCoverage: `${townName(t, locale)}, ${CATALONIA[locale]}`,
    spatialId: townPlaceId(t.ine),
    temporalCoverage: `${SNAPSHOT.firstYear}/${SNAPSHOT.year}`,
    dateModified: lastDataDate(),
  });
}

export function wpHubDataset(locale: WpLocale) {
  return datasetSchema({
    path: wpHubPath(locale),
    name: hubH1(locale),
    description: hubDescription(locale, wpTowns().length, perM3(cataloniaMean().total, locale)),
    locale,
    creator: WP_DATA_CREATOR,
    license: GENCAT_OPEN_DATA_LICENCE,
    isBasedOn: [SNAPSHOT.source.url],
    spatialCoverage: CATALONIA[locale],
    temporalCoverage: `${SNAPSHOT.firstYear}/${SNAPSHOT.year}`,
    dateModified: lastDataDate(),
  });
}

/**
 * URLs of the ITV station family (informes/2026-12-02-temes-cotxe.md brief 1,
 * 2 Dec 2026). No data here, so another family's town page can link a
 * station without pulling the snapshot into its bundle.
 *
 *   ca  /ca/itv/                          hub: the 50 stations
 *       /ca/itv/<station>/                one station (slug = the town's; Barcelona: town + station name)
 *   es  /es/itv/ …                        the same, in Spanish ("itv" is the word in both)
 *   en  /en/itv-stations-catalonia/ …     the same, in English
 *
 * One route folder (`itv`) serves ca and es; `itv-stations-catalonia` serves
 * en; any other locale 404s. The calculator "when is my ITV due" stays at
 * /ca/calculadores/itv/ (and twins): different question, linked both ways.
 */

import { caDe, esName } from "@/lib/programmatic/holidays/names";

import type { ItvLocale } from "./types";

export const ITV_LOCALES: readonly ItvLocale[] = ["ca", "es", "en"];

export const ITV_ROUTE: Record<ItvLocale, string> = { ca: "itv", es: "itv", en: "itv-stations-catalonia" };

/** [station slug, holiday-family town slug, station name when the town has several] (a test holds it equal to the snapshot). */
export const ITV_STATIONS: readonly (readonly [string, string, string | null])[] = [
  ["badalona", "badalona", null],
  ["viladecavalls", "viladecavalls", null],
  ["vic", "vic", null],
  ["sant-just-desvern", "sant-just-desvern", null],
  ["manresa", "manresa", null],
  ["viladecans", "viladecans", null],
  ["argentona", "argentona", null],
  ["olerdola", "olerdola", null],
  ["barcelona-puigmadrona", "barcelona", "Puigmadrona"],
  ["cornella-de-llobregat", "cornella-de-llobregat", null],
  ["igualada", "igualada", null],
  ["berga", "berga", null],
  ["barcelona-diputacio", "barcelona", "Diputació"],
  ["barcelona-motors", "barcelona", "Motors"],
  ["barcelona-corsega", "barcelona", "Còrsega"],
  ["vilanova-i-la-geltru", "vilanova-i-la-geltru", null],
  ["granollers", "granollers", null],
  ["barcelona-avila", "barcelona", "Àvila"],
  ["santa-perpetua-de-mogoda", "santa-perpetua-de-mogoda", null],
  ["sant-andreu-de-la-barca", "sant-andreu-de-la-barca", null],
  ["sant-cugat-del-valles", "sant-cugat-del-valles", null],
  ["barcelona-caracas", "barcelona", "Caracas"],
  ["sabadell", "sabadell", null],
  ["sant-fruitos-de-bages", "sant-fruitos-de-bages", null],
  ["sant-celoni", "sant-celoni", null],
  ["celra", "celra", null],
  ["vilamalla", "vilamalla", null],
  ["olot", "olot", null],
  ["puigcerda", "puigcerda", null],
  ["palamos", "palamos-i-sant-joan", null],
  ["blanes", "blanes", null],
  ["ripoll", "ripoll", null],
  ["girona", "girona", null],
  ["lleida", "lleida", null],
  ["tremp", "tremp", null],
  ["montferrer-i-castellbo", "montferrer-i-castellbo", null],
  ["granyanella", "granyanella", null],
  ["solsona", "solsona", null],
  ["artesa-de-segre", "artesa-de-segre", null],
  ["vielha-e-mijaran", "vielha-e-mijaran", null],
  ["sort", "sort", null],
  ["el-pont-de-suert", "el-pont-de-suert", null],
  ["les-borges-blanques", "les-borges-blanques", null],
  ["reus", "reus", null],
  ["tortosa", "tortosa", null],
  ["mora-la-nova", "mora-la-nova", null],
  ["montblanc", "montblanc", null],
  ["tarragona", "tarragona", null],
  ["bellvei", "bellvei", null],
  ["amposta", "amposta", null],
];

/**
 * The stations the ITV calculator lists by name: the "itv + municipi" queries
 * Google Trends ranked highest in ES-CT over 12 months (informes/2026-12-02-temes-cotxe.md,
 * section 2), as [station slug, town name]. Barcelona's six are reached through the hub.
 */
export const ITV_FEATURED: readonly (readonly [string, string])[] = [
  ["sant-cugat-del-valles", "Sant Cugat del Vallès"],
  ["badalona", "Badalona"],
  ["granollers", "Granollers"],
  ["sabadell", "Sabadell"],
  ["girona", "Girona"],
  ["tarragona", "Tarragona"],
  ["reus", "Reus"],
  ["lleida", "Lleida"],
];

export const ITV_STATION_SLUGS: readonly string[] = ITV_STATIONS.map(([slug]) => slug);

export function itvHubPath(locale: ItvLocale): string {
  return `/${locale}/${ITV_ROUTE[locale]}/`;
}

export function itvStationPath(locale: ItvLocale, slug: string): string {
  return `/${locale}/${ITV_ROUTE[locale]}/${slug}/`;
}

export function itvHubTranslations(): Record<ItvLocale, string> {
  return { ca: itvHubPath("ca"), es: itvHubPath("es"), en: itvHubPath("en") };
}

export function itvStationTranslations(slug: string): Record<ItvLocale, string> {
  return { ca: itvStationPath("ca", slug), es: itvStationPath("es", slug), en: itvStationPath("en", slug) };
}

/** The stations in a town (holiday-family slug), as [slug, station name or null]. */
export function itvStationsInTown(townSlug: string): { slug: string; part: string | null }[] {
  return ITV_STATIONS.filter(([, town]) => town === townSlug).map(([slug, , part]) => ({ slug, part }));
}

/** The link label other families' town pages use: the target's subject, in the reader's language. */
export function itvStationLinkLabel(townName: string, part: string | null, locale: ItvLocale): string {
  const n = locale === "ca" ? townName : esName(townName);
  const p = part ? ` (${part})` : "";
  if (locale === "ca") return `ITV ${caDe(n)}${p}: horari d'avui i cita prèvia`;
  if (locale === "es") return `ITV de ${n}${p}: horario de hoy y cita previa`;
  return `${n}${p} ITV station: opening hours today and booking`;
}

/** The town-hub label for a town with several stations (Barcelona), linking the hub. */
export function itvTownStationsLabel(townName: string, count: number, locale: ItvLocale): string {
  const n = locale === "ca" ? townName : esName(townName);
  if (locale === "ca") return `Les ${count} estacions d'ITV ${caDe(n)}: horari d'avui i cita`;
  if (locale === "es") return `Las ${count} estaciones de ITV de ${n}: horario de hoy y cita`;
  return `The ${count} ITV stations in ${n}: hours today and booking`;
}

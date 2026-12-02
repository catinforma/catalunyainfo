/**
 * "Aquest pont (5-8 de desembre)" on the Christmas fairs hub (2 Dec 2026,
 * worker 28A, docs/SEO_EXPERIMENTS.md). GSC 29 Nov-1 Dec: /ca/fires-de-nadal/
 * 996 impressions at 5.3, "fira nadal caldes de montbui 2026" at 6.6; Google
 * Trends ES the same day: Christmas markets for the December long weekend.
 * The hub listed every fair by date, but nothing answered "which ones are on
 * this long weekend": this is that list, computed from FAIRS.
 *
 * Only fairs whose dates someone confirmed: the open calendar's own dates
 * (not "to be confirmed") or an organiser's page; a calendar row whose
 * organiser still shows an older edition (`unconfirmed`) stays out of this
 * list (it is still in the full list below, with its warning). A fair closed
 * on every day of the window is left out too.
 *
 * The hub is static (`revalidate = false`), so the section cannot switch
 * itself off: `tests/christmas-fairs-bridge-2dec.test.ts` fails from
 * FAIRS_BRIDGE.removeBy until it is removed (or moved to next season).
 */

import type { Fair } from "./types";
import type { FairsLocale } from "./paths";

export const FAIRS_BRIDGE = { from: "2026-12-05", to: "2026-12-08", removeBy: "2026-12-09" } as const;

/** The section's anchor on the hub: /ca/fires-de-nadal/#pont. */
export const FAIRS_BRIDGE_ANCHOR = "pont";

function addDays(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** The window's days, both ends included. */
export function bridgeDays(): string[] {
  const out: string[] = [];
  for (let d: string = FAIRS_BRIDGE.from; d <= FAIRS_BRIDGE.to; d = addDays(d, 1)) out.push(d);
  return out;
}

/** Open on at least one day of the long weekend, with confirmed dates. In the hub's date order. */
export function bridgeFairs(fairs: readonly Fair[]): Fair[] {
  const days = bridgeDays();
  return fairs.filter(
    (f) => !f.toConfirm && !f.unconfirmed && days.some((d) => f.start <= d && f.end >= d && !(f.closed ?? []).includes(d)),
  );
}

export function bridgeHeading(locale: FairsLocale): string {
  if (locale === "ca") return "Fires de Nadal aquest pont de la Puríssima (5-8 de desembre de 2026)";
  if (locale === "es") return "Ferias de Navidad este puente de la Purísima (5-8 de diciembre de 2026)";
  return "Christmas markets over the December long weekend (5-8 December 2026)";
}

export function bridgeIntro(locale: FairsLocale, count: number): string {
  if (locale === "ca") {
    return `${count} fires de Nadal amb data confirmada obren almenys un dia entre el dissabte 5 i el dimarts 8 de desembre. Algunes només fan un o dos dies: mireu-ne les dates i l'horari a la fitxa de cada poble abans de sortir.`;
  }
  if (locale === "es") {
    return `${count} ferias de Navidad con fecha confirmada abren al menos un día entre el sábado 5 y el martes 8 de diciembre. Algunas solo duran uno o dos días: mirad las fechas y el horario en la ficha de cada pueblo antes de salir.`;
  }
  return `${count} Christmas markets with confirmed dates are open on at least one day between Saturday 5 and Tuesday 8 December. Some last only a day or two: check the dates and hours on each town's page before you set off.`;
}

/**
 * Weather: links only, no forecast copied (it changes several times a day).
 * Both pages opened with curl on 2 Dec 2026: "El temps a Barcelona. Predicció
 * municipal | Meteocat" and "Avisos meteorológicos - Agencia Estatal de
 * Meteorología - AEMET" (the AEMET warnings for Catalonia, `k=cat`).
 */
export const FAIRS_BRIDGE_WEATHER = {
  meteocat: "https://www.meteo.cat/prediccio/municipal",
  aemetWarnings: { ca: "https://www.aemet.es/ca/eltiempo/prediccion/avisos?k=cat", es: "https://www.aemet.es/es/eltiempo/prediccion/avisos?k=cat", en: "https://www.aemet.es/en/eltiempo/prediccion/avisos?k=cat" },
  checked: "2026-12-02",
} as const;

export function bridgeWeather(locale: FairsLocale): {
  before: string;
  forecast: { label: string; href: string };
  middle: string;
  warnings: { label: string; href: string };
  after: string;
} {
  const forecast = { href: FAIRS_BRIDGE_WEATHER.meteocat, label: locale === "ca" ? "la previsió del Meteocat per municipis" : locale === "es" ? "la previsión del Meteocat por municipios" : "the Meteocat forecast by town" };
  const warnings = { href: FAIRS_BRIDGE_WEATHER.aemetWarnings[locale], label: locale === "ca" ? "els avisos de l'AEMET a Catalunya" : locale === "es" ? "los avisos de la AEMET en Cataluña" : "AEMET's weather warnings for Catalonia" };
  if (locale === "ca") return { before: "Moltes són a l'aire lliure: abans d'anar-hi, mireu", forecast, middle: " i", warnings, after: ". Quins dies són festius aquest pont, a" };
  if (locale === "es") return { before: "Muchas son al aire libre: antes de ir, mirad", forecast, middle: " y", warnings, after: ". Qué días son festivos este puente, en" };
  return { before: "Many are outdoors: before you go, check", forecast, middle: " and", warnings, after: ". Which days are public holidays this long weekend:" };
}

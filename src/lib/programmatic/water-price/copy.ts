import { caA, caComarca, caDe, caStart, esName } from "@/lib/programmatic/holidays/names";
import { caEl, dayMonthYear } from "@/lib/programmatic/holidays/format";
import { euros, num } from "@/lib/programmatic/rent-update/copy";

import type { WpLocale, WpManagement, WpTown, WpYear } from "./types";

/**
 * Words of the water-price pages. Every figure is passed in by the caller
 * from data.ts; nothing here reads the snapshot.
 */

export const TITLE_MIN = 50;
export const TITLE_MAX = 60;

const L = <T,>(locale: WpLocale, v: Record<WpLocale, T>): T => v[locale];

/** "Mataró", "l'Hospitalet de Llobregat" in Catalan running text; "L'Hospitalet de Llobregat" in Spanish and English. */
export function townName(t: Pick<WpTown, "name">, locale: WpLocale): string {
  return locale === "ca" ? t.name : esName(t.name);
}

/** Start of a line or a table cell. */
export function displayTown(t: Pick<WpTown, "name">, locale: WpLocale): string {
  return caStart(townName(t, locale));
}

/** A plain number with three decimals, as the ACA's cells: "2,617", "0,000". */
export function m3Num(n: number, locale: WpLocale): string {
  return num(n, 3, locale);
}

/** "2,617 €/m³" / "€2.617/m³". */
export function perM3(n: number, locale: WpLocale): string {
  return locale === "en" ? `€${num(n, 3, locale)}/m³` : `${num(n, 3, locale)} €/m³`;
}

/** "31,40 €" / "€31.40". */
export function money(n: number, locale: WpLocale): string {
  return euros(n, locale);
}

/** "+0,267 €/m³" with a sign. */
export function signedPerM3(n: number, locale: WpLocale): string {
  const s = n > 0 ? "+" : n < 0 ? "−" : "";
  return `${s}${perM3(Math.abs(n), locale)}`;
}

/** "70,6 %" / "70.6%": one decimal. */
export function pctText(n: number, locale: WpLocale): string {
  const v = num(n, 1, locale);
  return locale === "en" ? `${v}%` : `${v} %`;
}

/** "+8,3 %" / "+8.3%". */
export function signedPct(n: number, locale: WpLocale): string {
  const s = n > 0 ? "+" : n < 0 ? "−" : "";
  const v = num(Math.abs(n), 1, locale);
  return locale === "en" ? `${s}${v}%` : `${s}${v} %`;
}

export function dayText(iso: string, locale: WpLocale): string {
  return dayMonthYear(iso, locale);
}

/** "el Vallès Occidental" (ca), "Vallès Occidental" (es, en). */
export function comarcaText(comarca: string, locale: WpLocale): string {
  return locale === "ca" ? caComarca(comarca) : comarca;
}

export function managementText(m: WpManagement, locale: WpLocale): string {
  return L(locale, {
    ca: { direct: "directa", indirect: "indirecta", none: "no presta el servei" },
    es: { direct: "directa", indirect: "indirecta", none: "no presta el servicio" },
    en: { direct: "direct", indirect: "indirect (contracted out)", none: "does not provide the service" },
  })[m];
}

/* ------------------------------------------------------------- metadata */

/** The fullest title of 50-60 characters; else the fullest that fits in 60. */
export function pickTitle(candidates: string[]): string {
  return candidates.find((c) => c.length >= TITLE_MIN && c.length <= TITLE_MAX) ?? candidates.find((c) => c.length <= TITLE_MAX) ?? candidates.at(-1)!;
}

export function townTitle(t: Pick<WpTown, "name">, locale: WpLocale): string {
  const n = townName(t, locale);
  return pickTitle(
    L(locale, {
      ca: [`Preu de l'aigua ${caA(n)} 2026: €/m³, desglossament i factura`, `Preu de l'aigua ${caA(n)} 2026: €/m³ i desglossament`, `Preu de l'aigua ${caA(n)} 2026: €/m³`, `Preu de l'aigua ${caA(n)} 2026`],
      es: [`Precio del agua en ${n} 2026: €/m³, desglose y factura`, `Precio del agua en ${n} 2026: €/m³ y desglose`, `Precio del agua en ${n} 2026: €/m³`, `Precio del agua en ${n} 2026`],
      en: [`Water price in ${n} 2026: cost per m³, breakdown and bill`, `Water price in ${n} 2026: cost per m³ and breakdown`, `${n} water price 2026: cost per m³`, `${n} water price 2026`],
    }),
  );
}

export function townDescription(t: WpTown, locale: WpLocale, y: WpYear, month: number): string {
  const n = townName(t, locale);
  const p = perM3(y.total, locale);
  const m = money(month, locale);
  return L(locale, {
    ca: `Aigua ${caA(n)} el 2026: ${p} sense IVA (subministrament, cànon i clavegueram; ACA). 12 m³ al mes: ${m}. Evolució i gestora.`,
    es: `Agua en ${n} en 2026: ${p} sin IVA (suministro, canon y alcantarillado; ACA). 12 m³ al mes: ${m}. Evolución y gestora.`,
    en: `Water in ${n} in 2026: ${p} before VAT (supply, water tax, sewerage; Catalan Water Agency). 12 m³ a month: ${m}. Trend and operator.`,
  });
}

export function townH1(t: Pick<WpTown, "name">, locale: WpLocale): string {
  const n = townName(t, locale);
  return L(locale, {
    ca: `Preu de l'aigua ${caA(n)} el 2026`,
    es: `Precio del agua en ${n} en 2026`,
    en: `Water price in ${n} in 2026`,
  });
}

export function hubTitle(locale: WpLocale): string {
  return L(locale, {
    ca: "Preu de l'aigua per municipi a Catalunya 2026: €/m³",
    es: "Precio del agua por municipio en Cataluña 2026: €/m³",
    en: "Water price by town in Catalonia 2026: cost per m³",
  });
}

export function hubH1(locale: WpLocale): string {
  return L(locale, {
    ca: "Preu de l'aigua el 2026 als 50 municipis més poblats de Catalunya",
    es: "Precio del agua en 2026 en los 50 municipios más poblados de Cataluña",
    en: "Water price in 2026 in Catalonia's 50 largest towns",
  });
}

export function hubDescription(locale: WpLocale, count: number, catMean: string): string {
  return L(locale, {
    ca: `Preu de l'aigua del 2026 en €/m³ sense IVA a ${count} municipis catalans, amb subministrament, cànon i clavegueram (ACA). Mitjana de Catalunya: ${catMean}.`,
    es: `Precio del agua de 2026 en €/m³ sin IVA en ${count} municipios catalanes, con suministro, canon y alcantarillado (ACA). Media de Cataluña: ${catMean}.`,
    en: `2026 water price in €/m³ before VAT in ${count} Catalan towns: supply, water tax and sewerage (Catalan Water Agency). Catalan mean: ${catMean}.`,
  });
}

/* ------------------------------------------------------------- the lead */

export function townLead(t: WpTown, locale: WpLocale, y: WpYear, month: number): string {
  const n = townName(t, locale);
  const N = (x: number) => m3Num(x, locale);
  return L(locale, {
    ca: `${caStart(caA(n))}, l'aigua d'ús domèstic costa ${perM3(y.total, locale)} el 2026: subministrament ${N(y.supply)} + cànon ${N(y.canon)} + clavegueram ${N(y.sewer)}, sense IVA. Amb 12 m³ al mes (una llar de tres persones, la referència de l'ACA) són ${money(month, locale)} al mes.`,
    es: `En ${n}, el agua de uso doméstico cuesta ${perM3(y.total, locale)} en 2026: suministro ${N(y.supply)} + canon ${N(y.canon)} + alcantarillado ${N(y.sewer)}, sin IVA. Con 12 m³ al mes (un hogar de tres personas, la referencia de la ACA) son ${money(month, locale)} al mes.`,
    en: `In ${n}, household water costs ${perM3(y.total, locale)} in 2026: supply ${N(y.supply)} + water tax (cànon) ${N(y.canon)} + sewerage ${N(y.sewer)}, before VAT. At 12 m³ a month (a three-person home, the Catalan Water Agency's reference) that is ${money(month, locale)} a month.`,
  });
}

/** What the figures are and for which year: under the lead on every page. */
export function yearNote(locale: WpLocale, readOn: string, rowsUpdatedOn: string): string {
  const r = dayText(readOn, locale);
  const u = dayText(rowsUpdatedOn, locale);
  return L(locale, {
    ca: `Tarifes vigents l'1 de gener de 2026, segons les dades obertes de l'Agència Catalana de l'Aigua (actualitzades ${caEl(u)}, llegides ${caEl(r)}). Un canvi de tarifa a mig any no hi surt fins a l'any següent.`,
    es: `Tarifas vigentes el 1 de enero de 2026, según los datos abiertos de la Agència Catalana de l'Aigua (actualizados el ${u}, leídos el ${r}). Un cambio de tarifa a mitad de año no aparece hasta el año siguiente.`,
    en: `Tariffs in force on 1 January 2026, from the Catalan Water Agency's open data (updated on ${u}, read on ${r}). A tariff change during the year only shows the following year.`,
  });
}

/* ------------------------------------------------------------- labels */

export function words(locale: WpLocale) {
  return L(locale, {
    ca: {
      facts: { total: "Preu 2026", month: "12 m³ al mes", change: "Respecte al 2025", rank: "Posició a Catalunya" },
      breakdownH2: "Preu el 2026 i desglossament",
      billH2: "Què paga una llar amb 12 m³ al mes",
      seriesH2: "Evolució 2017-2026",
      compareH2: "Comparació amb la comarca i Catalunya",
      operatorH2: "Qui gestiona l'aigua",
      socialH2: "Tarifa social",
      nearH2: "Municipis propers",
      y2027H2: "I el 2027?",
      faqH2: "Preguntes freqüents",
      sourcesH2: "Fonts",
      cols: { part: "Concepte", price: "€/m³ 2026", share: "Part del preu", year: "Any", supply: "Subministrament", canon: "Cànon", sewer: "Clavegueram", total: "Total €/m³", place: "Àmbit", town: "Municipi", comarca: "Comarca", month: "12 m³/mes", rank: "Posició", catMean: "Mitjana de Catalunya" },
      supply: "Subministrament (tarifa de l'aigua)",
      canon: "Cànon de l'aigua (Generalitat)",
      sewer: "Clavegueram",
      total: "Total, sense IVA",
      catalonia: "Catalunya",
      meanOf: (n: number) => `mitjana de ${n} municipis`,
      hub: "Els 50 municipis",
      yes: "Sí",
      notStated: "No consta",
    },
    es: {
      facts: { total: "Precio 2026", month: "12 m³ al mes", change: "Respecto a 2025", rank: "Posición en Cataluña" },
      breakdownH2: "Precio en 2026 y desglose",
      billH2: "Qué paga un hogar con 12 m³ al mes",
      seriesH2: "Evolución 2017-2026",
      compareH2: "Comparación con la comarca y Cataluña",
      operatorH2: "Quién gestiona el agua",
      socialH2: "Tarifa social",
      nearH2: "Municipios cercanos",
      y2027H2: "¿Y en 2027?",
      faqH2: "Preguntas frecuentes",
      sourcesH2: "Fuentes",
      cols: { part: "Concepto", price: "€/m³ 2026", share: "Parte del precio", year: "Año", supply: "Suministro", canon: "Canon", sewer: "Alcantarillado", total: "Total €/m³", place: "Ámbito", town: "Municipio", comarca: "Comarca", month: "12 m³/mes", rank: "Posición", catMean: "Media de Cataluña" },
      supply: "Suministro (tarifa del agua)",
      canon: "Canon del agua (Generalitat)",
      sewer: "Alcantarillado (clavegueram)",
      total: "Total, sin IVA",
      catalonia: "Cataluña",
      meanOf: (n: number) => `media de ${n} municipios`,
      hub: "Los 50 municipios",
      yes: "Sí",
      notStated: "No consta",
    },
    en: {
      facts: { total: "2026 price", month: "12 m³ a month", change: "Change on 2025", rank: "Rank in Catalonia" },
      breakdownH2: "2026 price and breakdown",
      billH2: "What a home using 12 m³ a month pays",
      seriesH2: "2017-2026 trend",
      compareH2: "Compared with the comarca and Catalonia",
      operatorH2: "Who runs the water service",
      socialH2: "Social tariff",
      nearH2: "Nearby towns",
      y2027H2: "What about 2027?",
      faqH2: "Questions",
      sourcesH2: "Sources",
      cols: { part: "Item", price: "€/m³ 2026", share: "Share of price", year: "Year", supply: "Supply", canon: "Water tax", sewer: "Sewerage", total: "Total €/m³", place: "Area", town: "Town", comarca: "Comarca", month: "12 m³/month", rank: "Rank", catMean: "Catalan mean" },
      supply: "Supply (water tariff)",
      canon: "Water tax (cànon, Generalitat)",
      sewer: "Sewerage (clavegueram)",
      total: "Total, before VAT",
      catalonia: "Catalonia",
      meanOf: (n: number) => `mean of ${n} towns`,
      hub: "The 50 towns",
      yes: "Yes",
      notStated: "Not stated",
    },
  });
}

/** "del Vallès Occidental" etc. for "la mitjana del Vallès Occidental". */
export function caDeComarca(comarca: string): string {
  return caDe(caComarca(comarca));
}

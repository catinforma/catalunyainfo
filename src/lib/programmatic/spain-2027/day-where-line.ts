import type { Region } from "@/lib/programmatic/holidays/boe-2027";
import type { DateLocale } from "@/lib/programmatic/holidays/format";

import { YEAR } from "./calendar";
import { names } from "./communities";
import { dayCityRows } from "./day-cities";
import { caIn, regionName } from "./day-copy-intl";
import { dayWeekdayDate } from "./day-faq";
import type { SpainDay } from "./days";
import { SOURCES, type OfficialText } from "./sources";

/**
 * 3 Dec 2026 (worker 36C, owner: "fes tot per a que pugem la posició, el CTR i
 * tot"): the answer-first "where" line under the lead of every Spain-wide 2027
 * day page that is not a holiday everywhere.
 *
 * Search Console, 20 Nov-3 Dec 2026: "corpus christi 2027" 648 impressions at
 * position 9.9 and no click on /es/festivos/2027/dia/27-mayo/. The page knew
 * the answer (Castilla-La Mancha's decree, and 18 cities whose 2027 local
 * holidays fall that day, Sevilla and Granada first), but the first screen
 * only said "solo en Castilla-La Mancha": the decree and the cities were 19
 * table rows further down. The page ranking above us (diainternacionalde.com)
 * names "Castilla-La Mancha, Granada, Sevilla" on its first screen, without a
 * source.
 *
 * Nothing typed: the regional part names the community's own 2027 calendar
 * text (`sources.ts`) and quotes it when one of its `quotes` (read on the
 * bulletin) names this date and is short enough to read in a line, for days
 * held by three territories at most (more than that, the lead already lists
 * them); the local part is `dayCityRows` (cities-data.ts, each city's
 * bulletin or council act). Null when neither applies, and on the national
 * days (the lead says "en toda España").
 *
 * Checked 3 Dec 2026 (curl + grep): DOCM Decreto 34/2026 «se ha optado por
 * reconocer como festivo el día 27 de mayo, celebración de la Fiesta del
 * Corpus Christi, en sustitución de la fiesta correspondiente al día 19 de
 * marzo, San José»; BOJA núm. 210 (fiestas locales 2027) rows «SEVILLA | 14 DE
 * ABRIL | 27 DE MAYO» and «GRANADA | 27 DE MAYO | 23 DE AGOSTO».
 */

export interface RegionalHolder {
  region: Region;
  /** The decree's words for this date, or null when none is short and specific enough. */
  quote: string | null;
  /** "Decreto 34/2026": the title up to its first ", de " or " por el que ". */
  short: string;
  text: OfficialText;
}

export interface DayWhereLine {
  regional: RegionalHolder[];
  /** Every city in the day's table, most populous first. */
  cities: string[];
  /** The full sentence, as printed (plain text, also used in the FAQ schema). */
  text: string;
}

const MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Most territories named; above this the lead already names them all. */
export const MAX_NAMED = 3;
/** Longest quote printed in the line; a longer one is named by its reference only. */
export const MAX_QUOTE = 180;
/** Cities named in the line; the table under "¿Dónde es festivo…?" has them all. */
export const CITIES_NAMED = 5;

/** "27 de mayo" in a decree's Spanish text, not "127 de mayo". */
export function namesDate(quote: string, iso: string): boolean {
  const day = Number(iso.slice(8, 10));
  const month = MONTHS_ES[Number(iso.slice(5, 7)) - 1]!;
  return new RegExp(`(^|[^0-9])0?${day} de ${month}`, "i").test(quote);
}

/** A row copied from a table ("1 de marzo (…) Lunes En sustitución…") reads badly as a quote. */
function tableRow(quote: string): boolean {
  return /\S\s+(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo)\b/.test(quote);
}

function shortTitle(title: string): string {
  return title.split(/, de | por el que | por la que /)[0] ?? title;
}

/** The territories holding the day on the BOE's table whose own 2027 calendar text is published, with its words when they fit. */
export function regionalHolders(day: SpainDay): RegionalHolder[] {
  if (day.national || day.moved || day.holders.length > MAX_NAMED) return [];
  const out: RegionalHolder[] = [];
  for (const h of day.holders) {
    if (h.basis !== "boe") continue;
    const decree = SOURCES[h.region].decree;
    if (decree.status !== "published") continue;
    const found = (decree.quotes ?? []).find((q) => namesDate(q, day.date));
    const quote = found && found.length <= MAX_QUOTE && !tableRow(found) ? found.replace(/[.;,]\s*$/, "") : null;
    out.push({ region: h.region, quote, short: shortTitle(decree.text.title), text: decree.text });
  }
  return out;
}

/** "en el País Vasco", "al País Basc", "in the Basque Country": the place after its preposition. */
function inPlace(r: Region, locale: DateLocale): string {
  if (locale === "ca") return caIn(regionName(r, "ca"));
  if (locale === "en") return `in ${regionName(r, "en")}`;
  const n = names(r);
  return `en ${n.full === `el ${n.short}` ? n.full : n.short}`;
}

function list(items: readonly string[], locale: DateLocale): string {
  if (items.length <= 1) return items.join("");
  const and = locale === "ca" ? " i " : locale === "es" ? " y " : " and ";
  return `${items.slice(0, -1).join(", ")}${and}${items[items.length - 1]}`;
}

interface Words {
  label: (date: string) => string;
  regional: (inPlace: string) => string;
  open: string;
  close: string;
  /** After the regional part, or (`besides`) after a lead that already lists the communities. */
  cities: (n: number, names: string, more: boolean) => string;
  besides: (n: number, names: string, more: boolean) => string;
  only: (n: number, names: string, more: boolean) => string;
}

const city = { es: ["1 ciudad", "ciudades"], ca: ["1 ciutat", "ciutats"], en: ["1 city", "cities"] } as const;
const count = (n: number, L: DateLocale) => (n === 1 ? city[L][0] : `${n} ${city[L][1]}`);

const WORDS: Record<DateLocale, Words> = {
  es: {
    label: (d) => `Dónde es festivo el ${d} de ${YEAR}:`,
    regional: (p) => `${p}, como festivo autonómico`,
    open: "«",
    close: "»",
    cities: (n, names, more) => `Además, es fiesta local en ${count(n, "es")} con sus festivos de ${YEAR} ya publicados: ${more ? `entre ellas, ${names}` : names}.`,
    besides: (n, names, more) => `además de en esas comunidades, es fiesta local en ${count(n, "es")} con sus festivos de ${YEAR} ya publicados: ${more ? `entre ellas, ${names}` : names}.`,
    only: (n, names, more) => `es fiesta local en ${count(n, "es")} con sus festivos de ${YEAR} ya publicados: ${more ? `entre ellas, ${names}` : names}.`,
  },
  ca: {
    label: (d) => `On és festiu el ${d} de ${YEAR}:`,
    regional: (p) => `${p}, com a festiu autonòmic`,
    open: "«",
    close: "»",
    cities: (n, names, more) => `A més, és festa local a ${count(n, "ca")} amb les festes del ${YEAR} ja publicades: ${more ? `entre d'altres, ${names}` : names}.`,
    besides: (n, names, more) => `a més d'aquestes comunitats, és festa local a ${count(n, "ca")} amb les festes del ${YEAR} ja publicades: ${more ? `entre d'altres, ${names}` : names}.`,
    only: (n, names, more) => `és festa local a ${count(n, "ca")} amb les festes del ${YEAR} ja publicades: ${more ? `entre d'altres, ${names}` : names}.`,
  },
  en: {
    label: (d) => `Where ${d} ${YEAR} is a holiday:`,
    regional: (p) => `${p}, as a regional holiday`,
    open: "«",
    close: "»",
    cities: (n, names, more) => `It is also a local holiday in ${count(n, "en")} whose ${YEAR} local holidays are already published: ${more ? `among them ${names}` : names}.`,
    besides: (n, names, more) => `besides those regions, it is a local holiday in ${count(n, "en")} whose ${YEAR} local holidays are already published: ${more ? `among them ${names}` : names}.`,
    only: (n, names, more) => `it is a local holiday in ${count(n, "en")} whose ${YEAR} local holidays are already published: ${more ? `among them ${names}` : names}.`,
  },
};

/** The line, or null on a national day and on a day with no regional text and no city. */
export function dayWhereLine(day: SpainDay, locale: DateLocale, today?: string): DayWhereLine | null {
  if (day.national || day.moved) return null;
  const regional = regionalHolders(day);
  const cities = dayCityRows(day.date, locale, today).map((c) => c.name);
  if (regional.length === 0 && cities.length === 0) return null;
  const w = WORDS[locale];
  const named = list(cities.slice(0, CITIES_NAMED), locale);
  const more = cities.length > CITIES_NAMED;
  const parts: string[] = [];
  if (regional.length > 0) {
    const regions = regional.map((r) => {
      const quote = r.quote ? `: ${w.open}${r.quote}${w.close}` : "";
      // The text's own name stays in its language; in ca and en it goes in «» like the BOE's names.
      const title = locale === "es" ? r.short : `«${r.short}»`;
      return `${w.regional(inPlace(r.region, locale))}${quote} (${title}, ${r.text.ref})`;
    });
    parts.push(`${regions.join("; ")}.`);
    if (cities.length > 0) parts.push(w.cities(cities.length, named, more));
  } else {
    parts.push(day.regions.length > 0 ? w.besides(cities.length, named, more) : w.only(cities.length, named, more));
  }
  return { regional, cities, text: `${w.label(dayWeekdayDate(day.date, locale))} ${parts.join(" ")}` };
}

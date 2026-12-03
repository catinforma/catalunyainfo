import type { StatusLabels } from "@/components/programmatic/holidays/HolidayStatus";
import { BOE_2026_ROWS, REGION_WIDE_LOCAL } from "@/lib/programmatic/holidays/boe-2026";
import type { DateLocale } from "@/lib/programmatic/holidays/format";
import type { Coverage, DayInfo } from "@/lib/programmatic/holidays/status";

import { YEAR } from "./calendar";
import { citiesOf, local2027, officialCalendar, type City } from "./cities";
import { caIn, caOf } from "./city-copy-intl";
import { holidayLabel } from "./copy-intl";
import { editionCityName, editionNames, type Edition } from "./editions";
import { TOP3_COMPARE_2026 } from "./top3-compare";
import { cityGridDays, yearGrid } from "./year-grid";

/**
 * The 2027 city pages' body blocks of 3 Dec 2026 (lot 37C, owner: "fes tot per
 * a que pugem la posició, el CTR i tot"), in the three editions:
 *
 * - "Today and next holiday": the Catalan town pages' live box
 *   (HolidayStatus, answered in the browser, `data-nosnippet`) fed with the
 *   city's own days: the rest of 2026 from the BOE's 2026 table and the local
 *   days the page holds, then the bulletin's 2027 calendar
 *   (`officialCalendar`: a council's days are not counted until the bulletin
 *   lists them). Where the page does not hold the local days of a year, the
 *   box says so instead of answering "not a holiday".
 * - The year's working days, summed from the month grid the page prints, where
 *   the grid prints them (the bulletin's list, one area).
 * - Up to four other cities of the province with their 2027 local days, under
 *   the calendar table.
 *
 * Nothing here states a fact of its own: every date comes from the BOE rows,
 * the bulletins in `cities-data.ts` or the 2026 lists already on the page.
 *
 * Top-3 portfolio (config/top3-portfolio.json, frozen 2 Dec 2026): the pairs
 * P1 and P2 are Spanish city pages of this template. Their four URLs keep the
 * body they had until the day-28 read window closes (`TOP3_FROZEN_THROUGH`);
 * the next publish of `calendario-2027-espana` after that date adds the blocks.
 */

/** Last day of the P1/P2 measurement window (data to 30 Dec 2026, read on 2 Jan 2027). */
export const TOP3_FROZEN_THROUGH = "2026-12-30";

/** P1 and P2 of config/top3-portfolio.json, treatment and control (a test holds the list to that file). */
export const TOP3_FROZEN_PATHS: readonly string[] = [
  "/es/festivos/2027/andalucia/marbella/",
  "/es/festivos/2027/madrid/alcobendas/",
  "/es/festivos/2027/cantabria/torrelavega/",
  "/es/festivos/2027/madrid/valdemoro/",
];

/** True while the page must render exactly as it did on 2 Dec 2026 (render date `today`, YYYY-MM-DD). */
export function bodyFrozen(path: string, today: string): boolean {
  return today <= TOP3_FROZEN_THROUGH && TOP3_FROZEN_PATHS.includes(path);
}

/* ------------------------------------------------------------ Live box --- */

/** The December 2026 names the 2027 tables do not carry, in Catalan and English. */
const NAMES_2026: Record<string, Record<Edition, string>> = {
  "Lunes siguiente al Día de la Constitución Española": { ca: "Dilluns següent al Dia de la Constitució", en: "Monday after Constitution Day" },
  "San Esteban": { ca: "Sant Esteve", en: "St Stephen's Day" },
  "San Francisco Javier": { ca: "Sant Francesc Xavier", en: "St Francis Xavier" },
};

/**
 * The 2026 days the box looks at: from 1 December, the month the pages are
 * rebuilt in (every earlier day is past for any reader of a page built now).
 */
const FROM_2026 = "2026-12-01";

function name2026(name: string, locale: DateLocale): string {
  if (locale === "es") return name;
  return NAMES_2026[name]?.[locale] ?? holidayLabel(name, locale);
}

function name2027(name: string, locale: DateLocale): string {
  return locale === "es" ? name : holidayLabel(name, locale);
}

function localLabel(name: string | null, locale: DateLocale): string {
  return name ?? (locale === "es" ? "Fiesta local" : locale === "ca" ? "Festa local" : "Local holiday");
}

/** The city's 2026 local days, where the page holds them: the 2026 list of a pending city, or the top-3 block's. */
function local2026Days(c: City): { date: string; name: string | null }[] | null {
  if (c.local2026) return c.local2026.days;
  return TOP3_COMPARE_2026[`${c.community.slug}/${c.slug}`]?.days ?? null;
}

/** Canary Islands pages read the clock an hour behind the mainland. */
export function cityTimeZone(c: City): string {
  return c.region === "CN" ? "Atlantic/Canary" : "Europe/Madrid";
}

/** Which local days the page does not hold: those of 2026, of 2027, of both, or none. */
export type LocalGap = "none" | "2026" | "2027" | "both";

export function localGap(c: City): LocalGap {
  // An island's 2026 day is not on the page either: a Canary city's 2026 is known for the BOE days only.
  const known2026 = local2026Days(c) !== null && !c.island;
  const known2027 = c.status2027 === "published";
  return known2026 ? (known2027 ? "none" : "2027") : known2027 ? "2026" : "both";
}

export function cityStatusCoverage(c: City): Coverage {
  const gap = localGap(c);
  return {
    regionalThrough: `${YEAR}-12-31`,
    localThrough: gap === "none" || gap === "2026" ? `${YEAR}-12-31` : `${YEAR - 1}-12-31`,
    ...(gap === "2026" || gap === "both" ? { localFrom: `${YEAR}-01-01` } : {}),
  };
}

/**
 * Every day off the box knows, one per date, in date order: December 2026
 * (BOE, Navarra's community-wide local day, the city's 2026 local days) and
 * the 2027 calendar as the bulletins publish it, with the other areas' local
 * days named by area where the bulletin splits the municipality.
 */
export function cityStatusDays(c: City, locale: DateLocale): DayInfo[] {
  const out: DayInfo[] = [];
  for (const r of BOE_2026_ROWS) {
    if (r.date >= FROM_2026 && r.marks[c.region]) out.push({ d: r.date, k: "boe", n: name2026(r.name, locale) });
  }
  for (const w of REGION_WIDE_LOCAL) {
    if (w.region === c.region && w.date >= FROM_2026) out.push({ d: w.date, k: "local", n: name2026(w.name, locale) });
  }
  for (const d of local2026Days(c) ?? []) {
    if (d.date >= FROM_2026) out.push({ d: d.date, k: "local", n: localLabel(d.name, locale) });
  }
  for (const d of officialCalendar(c)) {
    const n = d.kind === "local" ? localLabel(d.name, locale) : d.kind === "island" ? (d.name ?? "") : name2027(d.name ?? "", locale);
    out.push({ d: d.date, k: d.kind === "local" ? "local" : d.kind === "island" ? "island" : "boe", n });
  }
  const list = c.status2027 === "published" ? local2027(c) : null;
  for (const z of list?.zones ?? []) {
    for (const d of z.days) out.push({ d: d.date, k: "local", n: `${localLabel(d.name, locale)} (${z.place})` });
  }
  const seen = new Set<string>();
  return out
    .sort((a, b) => a.d.localeCompare(b.d))
    .filter((d) => {
      if (seen.has(d.d)) return false;
      seen.add(d.d);
      return true;
    });
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** The box's words for one city: what it cannot answer depends on which local days the page lacks (`localGap`). */
export function cityStatusLabels(c: City, locale: DateLocale): StatusLabels {
  const gap = localGap(c);
  const canary = c.region === "CN";
  if (locale === "es") {
    const region = c.community.en;
    const unknown =
      gap === "2027"
        ? `las fiestas locales de ${YEAR} de ${c.name} aún no están en el boletín oficial`
        : gap === "2026"
          ? `esta página no recoge las fiestas locales de ${YEAR - 1} de ${c.name}`
          : `esta página no recoge las fiestas locales de ${c.name} de {year}`;
    return {
      fallback: `Todos los festivos de ${YEAR} de {place} están en la tabla de arriba. Con JavaScript activo, aquí verás si hoy o mañana es festivo en {place} y cuál es el próximo festivo.`,
      todayHoliday: "Sí: hoy es festivo en {place} ({name}).",
      todayWorking: "No: hoy no es festivo en {place}.",
      todayWeekend: "Hoy no es festivo en {place}, pero es {weekday}.",
      todayLocalUnknown: `Hoy no es festivo nacional ni autonómico ${region}; ${unknown}.`,
      todayUnknown: "El calendario de festivos de {year} todavía no se ha publicado.",
      tomorrow: "Mañana",
      next: "Próximo festivo",
      yes: "Sí",
      no: "No es festivo",
      localUnknownShort: gap === "2027" ? "No es nacional ni autonómico; los locales de {year} aún no se han publicado" : "No es nacional ni autonómico; los locales de {year} no están en esta página",
      unknownShort: "Calendario aún no publicado",
      inDays: "dentro de {n} días",
      inOneDay: "mañana",
      mayBeEarlier: `${cap(gap === "both" || gap === "none" ? `esta página no recoge las fiestas locales de ${c.name}` : unknown)}: puede que alguna caiga antes.`,
      none: "Ningún festivo publicado más adelante",
      timezone: canary ? "Calculado con la hora de Canarias." : "Calculado con la hora peninsular.",
    };
  }
  const name = editionCityName(c, locale);
  const r = editionNames(c.region, locale);
  if (locale === "ca") {
    const unknown =
      gap === "2027"
        ? `les festes locals del ${YEAR} ${caOf(name)} encara no són al butlletí oficial`
        : gap === "2026"
          ? `aquesta pàgina no recull les festes locals del ${YEAR - 1} ${caOf(name)}`
          : `aquesta pàgina no recull les festes locals ${caOf(name)} del {year}`;
    return {
      fallback: `Tots els festius del ${YEAR} ${caOf(name)} són a la taula de dalt. Amb JavaScript actiu, aquí veuràs si avui o demà és festiu ${caIn(name)} i quin és el pròxim festiu.`,
      todayHoliday: "Sí: avui és festiu {place} ({name}).",
      todayWorking: "No: avui no és festiu {place}.",
      todayWeekend: "Avui no és festiu {place}, però és {weekday}.",
      todayLocalUnknown: `Avui no és festiu estatal ni autonòmic ${r.in}; ${unknown}.`,
      todayUnknown: "El calendari de festius del {year} encara no s'ha publicat.",
      tomorrow: "Demà",
      next: "Pròxim festiu",
      yes: "Sí",
      no: "No és festiu",
      localUnknownShort: gap === "2027" ? "No és estatal ni autonòmic; els locals del {year} encara no s'han publicat" : "No és estatal ni autonòmic; els locals del {year} no són en aquesta pàgina",
      unknownShort: "Calendari encara no publicat",
      inDays: "d'aquí a {n} dies",
      inOneDay: "demà",
      mayBeEarlier: `${cap(gap === "both" || gap === "none" ? `aquesta pàgina no recull les festes locals ${caOf(name)}` : unknown)}: potser n'hi ha alguna abans.`,
      none: "Cap festiu publicat més endavant",
      timezone: canary ? "Calculat amb l'hora de Canàries." : "Calculat amb l'hora peninsular.",
    };
  }
  const unknown =
    gap === "2027"
      ? `${name}'s ${YEAR} local holidays are not in the official bulletin yet`
      : gap === "2026"
        ? `this page does not hold ${name}'s ${YEAR - 1} local holidays`
        : `this page does not hold ${name}'s local holidays for {year}`;
  return {
    fallback: `All of {place}'s ${YEAR} holidays are in the table above. With JavaScript on, this box shows whether today or tomorrow is a holiday in {place} and which holiday comes next.`,
    todayHoliday: "Yes: today is a holiday in {place} ({name}).",
    todayWorking: "No: today is not a holiday in {place}.",
    todayWeekend: "Today is not a holiday in {place}, but it is a {weekday}.",
    todayLocalUnknown: `Today is not a national or regional holiday ${r.in}; ${unknown}.`,
    todayUnknown: "The {year} holiday calendar has not been published yet.",
    tomorrow: "Tomorrow",
    next: "Next holiday",
    yes: "Yes",
    no: "Not a holiday",
    localUnknownShort: gap === "2027" ? "Not national or regional; the {year} local holidays are not published yet" : "Not national or regional; the {year} local holidays are not on this page",
    unknownShort: "Calendar not published yet",
    inDays: "in {n} days",
    inOneDay: "tomorrow",
    mayBeEarlier: `${cap(gap === "both" || gap === "none" ? `this page does not hold ${name}'s local holidays` : unknown)}: one may come first.`,
    none: "No published holiday after this",
    timezone: canary ? "Worked out on Canary Islands time." : "Worked out on mainland Spain time.",
  };
}

/** The box's heading. */
export function cityStatusHeading(c: City, locale: DateLocale): string {
  if (locale === "es") return `¿Es festivo hoy en ${c.name}? Próximo festivo`;
  const name = editionCityName(c, locale);
  if (locale === "ca") return `És festiu avui ${caIn(name)}? Pròxim festiu`;
  return `Is today a holiday in ${name}? Next holiday`;
}

/* -------------------------------------------------------- Working days --- */

/**
 * Monday-to-Friday days of 2027 that are not a day off, summed from the month
 * grid the page prints; null where the grid does not print them (local days
 * pending, a council's days only, or a municipality split into areas).
 */
export function cityWorkingDays(c: City): number | null {
  if (c.status2027 !== "published" || local2027(c)?.zones?.length) return null;
  return yearGrid(cityGridDays(c), "es").reduce((n, m) => n + m.workingDays, 0);
}

/* ---------------------------------------------------------- Near cities --- */

/** How many cities the line under the calendar names. */
export const NEAR_CITIES = 4;

/**
 * Other cities of the province with a page, closest in population first (the
 * data holds no distances, so the line never says "near"); `isKept` drops the
 * pages Google does not index in the page's edition. Tops up from the rest of
 * the community when the province has fewer than `NEAR_CITIES`.
 */
export function provinceCities(c: City, isKept: (x: City) => boolean): City[] {
  const others = citiesOf(c.region).filter((x) => x.slug !== c.slug && isKept(x));
  const byGap = (a: City, b: City) => Math.abs(a.population - c.population) - Math.abs(b.population - c.population) || a.slug.localeCompare(b.slug);
  const same = others.filter((x) => x.province === c.province).sort(byGap);
  const rest = others.filter((x) => x.province !== c.province).sort(byGap);
  return [...same, ...rest].slice(0, NEAR_CITIES);
}

/** True when every city of the line is in the page's own province. */
export function allInProvince(c: City, cities: readonly City[]): boolean {
  return cities.every((x) => x.province === c.province);
}

import { SHOPS_TODAY_FROM, SHOPS_TODAY_TO, shopsTodayLines } from "@/lib/content/batch02/shops-today";
import { b2href } from "@/lib/content/batch02/shared";
import { metroDaySentence } from "@/lib/content/metro/tonight";
import { SCHOOL_SOURCE, schoolStatusOn } from "@/lib/content/school/calendar";
import type { Locale } from "@/lib/i18n/config";
import { BOE_2026_ROWS, REGION_WIDE_LOCAL } from "@/lib/programmatic/holidays/boe-2026";
import { REGIONS, regionList, type Region } from "@/lib/programmatic/holidays/boe-2027";
import { GUIDES } from "@/lib/programmatic/holidays/links";
import { hasDayPage, spainDay } from "@/lib/programmatic/spain-2027/days";
import { spainDayPath } from "@/lib/programmatic/spain-2027/paths";

import { addDays, holidayOn, isAranOnly, shortDate, weekdayIndex } from "./calendar";

/**
 * Plan item 2.2 (1 Dec 2026): "¿Es festivo hoy / mañana?" for all of Spain,
 * with what opens. The holiday box (HolidayToday.tsx) answers Catalonia
 * first; these lines follow its facts, each from a text the site already
 * holds and cites:
 *
 *  - Spain: the BOE's tables of fiestas laborales (BOE-A-2025-21667 for 2026,
 *    BOE-A-2026-21254 for 2027; no later correction on 1 Dec 2026) plus the
 *    local days a whole territory shares (Navarra's 3 December; Ceuta's and
 *    Melilla's in 2027). Years without a table: nothing is said.
 *  - Shops: Barcelona's answer of `shops-today.ts` inside its window
 *    (1 Nov 2026 - 6 Jan 2027: Resolució EMT/4342/2025, Ordre EMT/89/2026,
 *    Llei 18/2017); outside it, the rule of Llei 18/2017 (arts. 36-37).
 *  - Metro: TMB's published hours (tmb.cat, re-read 1 Dec 2026: 05:00 to
 *    midnight Monday-Thursday and midweek holidays, to 02:00 on Fridays and
 *    the night before a holiday, all night on Saturdays), Barcelona's local
 *    days included.
 *  - Schools: the general calendar of Ordre EDF/66/2026 (DOGC 9653) and the
 *    Catalonia-wide holidays; each school's free-choice days and local
 *    holidays are named as the exception, never guessed.
 *
 * Every line names its own day ("Hoy", "Mañana" in the box, which carries the
 * date): the page is rebuilt every night (`holidayToday` is day-dependent).
 */

export interface SpainHolidayDay {
  regions: Region[];
}

/** Where `iso` is a holiday in Spain (BOE columns and shared local days); null for a year with no table here. */
export function spainHolidayOn(iso: string): SpainHolidayDay | null {
  if (iso.startsWith("2027-")) return { regions: spainDay(iso)?.regions ?? [] };
  if (iso.startsWith("2026-")) {
    const marked = new Set<Region>(BOE_2026_ROWS.filter((r) => r.date === iso).flatMap((r) => Object.keys(r.marks) as Region[]));
    for (const l of REGION_WIDE_LOCAL) if (l.date === iso) marked.add(l.region);
    return { regions: REGIONS.filter((r) => marked.has(r)) };
  }
  return null;
}

export interface SpainLine {
  text: string;
  /** The page with the date's table, community by community, when there is one. */
  link: { href: string; label: string } | null;
}

const DAY_WORD: Record<Locale, { today: string; tomorrow: string }> = {
  ca: { today: "Avui", tomorrow: "Demà" },
  es: { today: "Hoy", tomorrow: "Mañana" },
  en: { today: "Today", tomorrow: "Tomorrow" },
};

/** "Hoy es festivo en Andalucía, Aragón y …" / "Hoy no es festivo en ninguna comunidad …". */
export function spainLine(iso: string, when: "today" | "tomorrow", locale: Locale): SpainLine | null {
  const day = spainHolidayOn(iso);
  if (!day) return null;
  const w = DAY_WORD[locale][when];
  const n = day.regions.length;
  let text: string;
  if (n === 0) {
    text = {
      ca: `${w} no és festiu a cap comunitat ni ciutat autònoma (taula del BOE); sí que pot ser festa local en algun municipi.`,
      es: `${w} no es festivo en ninguna comunidad ni ciudad autónoma (tabla del BOE); sí puede ser fiesta local en algún municipio.`,
      en: `${w} is not a holiday in any region or autonomous city (the BOE's table); it may still be a local holiday in some towns.`,
    }[locale];
  } else if (n === REGIONS.length) {
    text = { ca: `${w} és festiu a tot Espanya.`, es: `${w} es festivo en toda España.`, en: `${w} is a public holiday all over Spain.` }[locale];
  } else {
    const list = regionList(day.regions, locale);
    text = {
      ca: `${w} és festiu ${n === 1 ? "només " : ""}a ${list}; a la resta d'Espanya és laborable.`,
      es: `${w} es festivo ${n === 1 ? "solo " : ""}en ${list}; en el resto de España es laborable.`,
      en: `${w} is a holiday ${n === 1 ? "only " : ""}in ${list}; it is a working day in the rest of Spain.`,
    }[locale];
  }
  const label = { ca: "comunitat per comunitat", es: "comunidad por comunidad", en: "region by region" }[locale];
  const link = hasDayPage(iso)
    ? { href: spainDayPath(iso, locale), label }
    : iso === "2026-12-07" || iso === "2026-12-08"
      ? { href: b2href("decemberBridgeSpain", locale), label }
      : null;
  return { text, link };
}

/** A Sunday, or a Catalonia-wide holiday (Aran's swapped days left out). */
function festiveInCatalonia(iso: string): boolean {
  return weekdayIndex(iso) === 0 || (holidayOn(iso) !== null && !isAranOnly(iso));
}

export interface OpenLine {
  label: string;
  text: string;
  href: string;
  linkLabel: string;
}

/** Shops: Barcelona's dated answer inside the shops window, the law's rule outside it. */
function shopsLine(today: string, locale: Locale): OpenLine {
  const linkLabel = { ca: "botigues obertes en festiu", es: "tiendas abiertas en festivo", en: "shops open on Sundays and holidays" }[locale];
  const inWindow = today >= SHOPS_TODAY_FROM && today <= SHOPS_TODAY_TO;
  const bcn = inWindow ? shopsTodayLines(today, locale) : null;
  if (bcn) {
    return { label: { ca: "Botigues (Barcelona)", es: "Tiendas (Barcelona)", en: "Shops (Barcelona)" }[locale], text: bcn.today, href: GUIDES.shops[locale], linkLabel };
  }
  const text = festiveInCatalonia(today)
    ? {
        ca: "És diumenge o festiu: les botigues amb horari general només obren si el municipi el té entre els seus dies d'obertura autoritzats. Poden obrir els establiments que la llei deixa fora d'aquest horari, com fleques, pastisseries, botigues de conveniència, floristeries o farmàcies (Llei 18/2017, article 37).",
        es: "Es domingo o festivo: las tiendas con horario general solo abren si el municipio lo tiene entre sus días de apertura autorizados. Pueden abrir los establecimientos que la ley deja fuera de ese horario, como panaderías, pastelerías, tiendas de conveniencia, floristerías o farmacias (Ley 18/2017, artículo 37).",
        en: "It is a Sunday or a holiday: shops on the general timetable open only if the town has it among its authorised opening days. Businesses the law leaves outside that timetable may open, such as bakeries, pastry shops, convenience stores, florists and pharmacies (Llei 18/2017, article 37).",
      }[locale]
    : {
        ca: "No és diumenge ni festiu a Catalunya: les botigues obren amb el seu horari habitual (on avui és festa local, només si l'ajuntament l'ha triat com a dia d'obertura).",
        es: "No es domingo ni festivo en Cataluña: las tiendas abren con su horario habitual (donde hoy es fiesta local, solo si el ayuntamiento lo ha elegido como día de apertura).",
        en: "It is neither a Sunday nor a holiday in Catalonia: shops keep their usual hours (where today is a local holiday, only if the council chose it as an opening day).",
      }[locale];
  return { label: { ca: "Botigues", es: "Tiendas", en: "Shops" }[locale], text, href: GUIDES.shops[locale], linkLabel };
}

/** Schools: the general calendar's answer for the day, or null past the last school year it covers. */
export function schoolLine(today: string, locale: Locale): OpenLine | null {
  const status = schoolStatusOn(today);
  if (status.kind === "unknown") return null;
  const date = (iso: string) => `${locale === "en" ? "" : locale === "ca" && /^1?1 /.test(shortDate(iso, locale)) ? "l'" : "el "}${shortDate(iso, locale)}`;
  let text: string;
  if (status.kind === "christmas" || status.kind === "easter") {
    const what = status.kind === "christmas" ? { ca: "Nadal", es: "Navidad", en: "Christmas" }[locale] : { ca: "Setmana Santa", es: "Semana Santa", en: "Easter" }[locale];
    text = {
      ca: `No hi ha classe: vacances de ${what} fins ${/^1?1 /.test(shortDate(status.until, "ca")) ? "a l'" : "al "}${shortDate(status.until, "ca")}, inclòs.`,
      es: `No hay clase: vacaciones de ${what} hasta ${date(status.until)}, incluido.`,
      en: `No school: ${what} holidays until ${date(status.until)} inclusive.`,
    }[locale];
  } else if (status.kind === "summer") {
    text = {
      ca: `No hi ha classe: vacances d'estiu; el curs ${status.nextStart.label} comença ${date(status.nextStart.start)}.`,
      es: `No hay clase: vacaciones de verano; el curso ${status.nextStart.label} empieza ${date(status.nextStart.start)}.`,
      en: `No school: summer holidays; the ${status.nextStart.label} year starts on ${date(status.nextStart.start)}.`,
    }[locale];
  } else if (weekdayIndex(today) === 0 || weekdayIndex(today) === 6) {
    text = { ca: "No hi ha classe: és cap de setmana.", es: "No hay clase: es fin de semana.", en: "No school: it is the weekend." }[locale];
  } else if (holidayOn(today) !== null && !isAranOnly(today)) {
    text = { ca: "No hi ha classe: és festiu a tot Catalunya.", es: "No hay clase: es festivo en toda Cataluña.", en: "No school: it is a Catalonia-wide holiday." }[locale];
  } else {
    text = {
      ca: "És dia lectiu al calendari escolar general (Ordre EDF/66/2026), tret d'on avui és festa local o si l'escola hi ha posat un dels seus quatre dies de lliure disposició.",
      es: "Es día lectivo en el calendario escolar general (Orden EDF/66/2026), salvo donde hoy es fiesta local o si la escuela ha puesto uno de sus cuatro días de libre disposición.",
      en: "It is a school day in the general school calendar (Ordre EDF/66/2026), except where today is a local holiday or if the school put one of its four free-choice days on it.",
    }[locale];
  }
  return {
    label: { ca: "Escoles", es: "Escuelas", en: "Schools" }[locale],
    text,
    href: GUIDES.school[locale],
    linkLabel: { ca: "calendari escolar", es: "calendario escolar", en: "school calendar" }[locale],
  };
}

/** Shops, the Barcelona metro and schools today, in that order (the order of "what opens"). */
export function openTodayLines(today: string, locale: Locale, barcelonaLocal: readonly string[] = []): OpenLine[] {
  const metro: OpenLine = {
    label: { ca: "Metro de Barcelona", es: "Metro de Barcelona", en: "Barcelona metro" }[locale],
    text: metroDaySentence(today, locale, barcelonaLocal),
    href: GUIDES.metroHours[locale],
    linkLabel: { ca: "horaris del metro", es: "horarios del metro", en: "metro hours" }[locale],
  };
  const school = schoolLine(today, locale);
  return [shopsLine(today, locale), metro, ...(school ? [school] : [])];
}

/** "Ordre EDF/66/2026". */
const ORDER = SCHOOL_SOURCE.name.split(",")[0] ?? SCHOOL_SOURCE.name;

/** The heading over those lines, and the source note under them. */
export const OPEN_TODAY_UI: Record<Locale, { title: string; spain: string; note: string }> = {
  ca: {
    title: "Què obre avui a Catalunya",
    spain: "A la resta d'Espanya",
    note: `Botigues: Llei 18/2017 i el calendari d'obertures de cada municipi; metro: horaris publicats per TMB (poden canviar amb poc avís); escoles: ${ORDER}.`,
  },
  es: {
    title: "Qué abre hoy en Cataluña",
    spain: "En el resto de España",
    note: `Tiendas: Ley 18/2017 y el calendario de aperturas de cada municipio; metro: horarios publicados por TMB (pueden cambiar con poco aviso); escuelas: ${ORDER.replace("Ordre", "Orden")}.`,
  },
  en: {
    title: "What opens today in Catalonia",
    spain: "In the rest of Spain",
    note: `Shops: Llei 18/2017 and each town's opening calendar; metro: hours published by TMB (they can change at short notice); schools: ${ORDER}.`,
  },
};

/** Tomorrow's date, for the Spain line. */
export function tomorrowOf(today: string): string {
  return addDays(today, 1);
}

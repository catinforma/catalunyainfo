import type { Block } from "@/lib/content/blocks";
import { planFor, type Plan } from "@/lib/content/holidays/bridges";
import { WEEKDAY_NAMES, addDays, daysBetween, holidayOn, shortDate, weekdayIndex } from "@/lib/content/holidays/calendar";
import type { Locale } from "@/lib/i18n/config";
import { BOE_2026, REGION_WIDE_LOCAL, boeRegionsOn2026 } from "@/lib/programmatic/holidays/boe-2026";
import { BOE_2027, BOE_2027_ROWS, REGIONS, REGION_NAME, boeDatesFor, boeRegionsOn, type Region } from "@/lib/programmatic/holidays/boe-2027";
import { joinList } from "@/lib/programmatic/holidays/names";
import { datePath } from "@/lib/programmatic/holidays/paths";
import { COMMUNITIES_AZ, names } from "@/lib/programmatic/spain-2027/communities";
import { SPAIN_BRIDGES } from "@/lib/programmatic/spain-2027/main-urls";
import { communityPath, indexableDayPages, spainBridgesPath, spainDayPath, spainHubPath } from "@/lib/programmatic/spain-2027/paths";
import { calcPath } from "@/lib/programmatic/calculators/paths";
import { leavePath } from "@/lib/programmatic/leave-2027/copy";
import { HUB_PATHS as SCHOOL_HUB_PATHS } from "@/lib/content/school-spain/regions";

import { LOCAL_MONDAY_7, runWords, type Run } from "./december-bridge";
import { span } from "./festive";
import { SHOPS } from "./shops";
import { bridgeShopsParagraph } from "./shops-spain-december";
import { trafficBlocks, trafficSources } from "./traffic-dec-2026";
import { b2Related, b2href, b2link, callout, faq, h2, keyFacts, lead, list, paras, table, verifiedLine, type B2Article, type B2Source } from "./shared";

/**
 * "Puente de diciembre 2026" for the whole of Spain: where Monday 7 December
 * is a holiday, Christmas and Epiphany community by community, and how many
 * days off each bridge gives for how many days of leave (6 Nov 2026).
 *
 * Why a Spain-wide page: the site's biggest spikes came from Spain-wide
 * searches with no place name, and holiday demand in Spain is about 6.7 times
 * Catalonia's (research_notes/x10, growth formula of 5 Nov 2026). Searches
 * ramp from early November and peak 4-8 December.
 *
 * Every cell comes from the two national lists in the BOE, re-read on
 * 6 Nov 2026 from the BOE's own HTML table:
 *
 *  - BOE-A-2025-21667 (BOE 259, 28.10.2025), the 2026 list
 *    (`holidays/boe-2026.ts`, held to tests/fixtures/holidays/boe-a-2025-21667.txt):
 *    "7 Lunes siguiente al Día de la Constitución Española" is marked for
 *    Andalucía, Aragón, Asturias, Cantabria, Castilla y León, Extremadura,
 *    Madrid, Murcia, La Rioja and Melilla; 8 and 25 December for all
 *    nineteen; "26 San Esteban" for Illes Balears and Cataluña, with the
 *    BOE's note that Aran swaps it for 17 June. No 24 or 31 December row.
 *  - BOE-A-2026-21254 (BOE 254, 13.10.2026), the 2027 list
 *    (`holidays/boe-2027.ts`): 1 January ("*") and 6 January ("**", none
 *    swapped it) for all nineteen; 6 and 8 December 2027 for all nineteen.
 *
 * No community had changed any of these days by decree: no correction in the
 * BOE, nothing in a regional bulletin (see boe-2026.ts for what was read).
 * The one day the BOE cannot show is Navarra's 3 December (San Francisco
 * Javier), a local holiday common to every Navarrese town (Resolución
 * 390/2025, BON 129, 30.6.2025): the page names it beside the table and
 * counts it in Navarra's bridge.
 *
 * Nothing on this page is typed twice: the table, the region lists, the runs
 * of days off and the leave days are computed from those rows. A test fails
 * after SPAIN_BRIDGE_EXPIRES, so the page is retired or rewritten for
 * December 2027 rather than left answering last season's question.
 *
 * Photo: the Catalan December bridge page's (the shops guide's second
 * picture), with its alt and caption, since media rows are keyed by file.
 */

// 20 Nov 2026: BOE-A-2025-21667 re-read (txt.php, the 7 and 8 December rows and
// the legend; doc.php lists no later reference), plus the regional texts below.
// 28 Nov 2026 (worker 11C): both lists re-read with curl. BOE-A-2025-21667 row
// "7 Lunes siguiente al Día de la Constitución Española." still carries "**" in
// ten columns; its only "Referencias posteriores" is the AGE calendar
// (BOE-A-2025-23702), no correction. BOE-A-2026-21254 ("Resolución de 8 de
// octubre de 2026 ... relación de fiestas laborales para el año 2027"): only
// later reference the AGE calendar for 2027 (BOE-A-2026-23826). The nine
// regional texts of MONDAY_7_RULES re-read the same day (see there).
export const SPAIN_BRIDGE_VERIFIED = "2026-11-28";
/** The last day the page answers a live question (the weekend after Reyes). */
export const SPAIN_BRIDGE_EXPIRES = "2027-01-09";

export const SPAIN_DAYS = {
  navarra: "2026-12-03",
  saturday: "2026-12-05",
  constitution: "2026-12-06",
  monday: "2026-12-07",
  immaculada: "2026-12-08",
  christmasEve: "2026-12-24",
  christmas: "2026-12-25",
  stStephen: "2026-12-26",
  newYearsEve: "2026-12-31",
  newYear: "2027-01-01",
  epiphany: "2027-01-06",
} as const;

/** The table's six days, in its order. */
export const COLUMN_DAYS = [SPAIN_DAYS.monday, SPAIN_DAYS.immaculada, SPAIN_DAYS.christmas, SPAIN_DAYS.stStephen, SPAIN_DAYS.newYear, SPAIN_DAYS.epiphany] as const;

/** December 2027, for the one sentence about next year. */
export const NEXT_DECEMBER = { constitution: "2027-12-06", tuesday: "2027-12-07", immaculada: "2027-12-08" } as const;

/* -------------------------------------------------------------------------- */
/* Which day is a holiday where                                               */
/* -------------------------------------------------------------------------- */

/** A community holiday in the BOE list of that year, or Navarra's common local day. */
export function isHolidayIn(region: Region, iso: string): boolean {
  if (iso.startsWith("2026-")) return boeRegionsOn2026(iso).includes(region) || REGION_WIDE_LOCAL.some((d) => d.region === region && d.date === iso);
  if (iso.startsWith("2027-")) return boeRegionsOn(iso).includes(region);
  throw new Error(`december bridge spain: no holiday list for ${iso}`);
}

/** Where a day is a holiday, in the BOE's column order. */
export function regionsOn(iso: string): Region[] {
  return REGIONS.filter((r) => isHolidayIn(r, iso));
}

/** The nine communities and Melilla where Monday 7 December 2026 is a holiday. */
export const MONDAY_7: readonly Region[] = boeRegionsOn2026(SPAIN_DAYS.monday);
export const MONDAY_7_WORKING: readonly Region[] = REGIONS.filter((r) => !MONDAY_7.includes(r));

/** Off for a Monday-to-Friday worker in that community: weekend, holiday or booked leave. */
export function isOffIn(region: Region, iso: string, leave: readonly string[] = []): boolean {
  const weekday = weekdayIndex(iso);
  return weekday === 0 || weekday === 6 || isHolidayIn(region, iso) || leave.includes(iso);
}

/** The unbroken run of days off around `anchor` (which must itself be off). */
export function runIn(region: Region, anchor: string, leave: readonly string[] = []): Run {
  if (!isOffIn(region, anchor, leave)) throw new Error(`december bridge spain: ${anchor} is not a day off in ${region}`);
  let from = anchor;
  while (isOffIn(region, addDays(from, -1), leave)) from = addDays(from, -1);
  let to = anchor;
  while (isOffIn(region, addDays(to, 1), leave)) to = addDays(to, 1);
  return { from, to, days: daysBetween(from, to) + 1 };
}

/* -------------------------------------------------------------------------- */
/* Names                                                                      */
/* -------------------------------------------------------------------------- */

/** For the table and for short lists: "Madrid", "Baleares". */
const SHORT: Record<Locale, Record<Region, string>> = {
  es: Object.fromEntries(REGIONS.map((r) => [r, names(r).short])) as Record<Region, string>,
  ca: {
    AN: "Andalusia", AR: "Aragó", AS: "Astúries", IB: "Illes Balears", CN: "Canàries", CB: "Cantàbria", CM: "Castella-la Manxa", CL: "Castella i Lleó", CT: "Catalunya",
    EX: "Extremadura", GA: "Galícia", MD: "Madrid", MC: "Múrcia", NC: "Navarra", PV: "País Basc", RI: "La Rioja", VC: "Comunitat Valenciana", CE: "Ceuta", ML: "Melilla",
  },
  en: {
    AN: "Andalusia", AR: "Aragon", AS: "Asturias", IB: "Balearic Islands", CN: "Canary Islands", CB: "Cantabria", CM: "Castile-La Mancha", CL: "Castile and León", CT: "Catalonia",
    EX: "Extremadura", GA: "Galicia", MD: "Madrid", MC: "Murcia", NC: "Navarre", PV: "Basque Country", RI: "La Rioja", VC: "Valencian Community", CE: "Ceuta", ML: "Melilla",
  },
};

export function shortName(region: Region, locale: Locale): string {
  return SHORT[locale][region];
}

/** "Andalucía, Aragón, ... y Melilla", with the articles prose uses ("la Comunidad de Madrid"). */
export function proseList(regions: readonly Region[], locale: Locale): string {
  return joinList(regions.map((r) => REGION_NAME[r][locale]), locale);
}

function shortList(regions: readonly Region[], locale: Locale): string {
  // Catalan prose writes "la Rioja"; only the table's first column capitalises it.
  return joinList(regions.map((r) => (locale === "ca" && r === "RI" ? "la Rioja" : shortName(r, locale))), locale);
}

const cities = (regions: readonly Region[]) => regions.filter((r) => r === "CE" || r === "ML");
const communities = (regions: readonly Region[]) => regions.filter((r) => r !== "CE" && r !== "ML");

const NUMBER_WORDS: Record<Locale, string[]> = {
  es: ["ninguna", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"],
  ca: ["cap", "una", "dues", "tres", "quatre", "cinc", "sis", "set", "vuit", "nou", "deu"],
  en: ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
};

/** "nueve comunidades autónomas y Melilla" / "nou comunitats autònomes i Melilla" / "nine regions and Melilla". */
export function countWords(regions: readonly Region[], locale: Locale): string {
  const n = communities(regions).length;
  const word = NUMBER_WORDS[locale][n] ?? String(n);
  const noun = { es: "comunidades autónomas", ca: "comunitats autònomes", en: "regions" }[locale];
  const extra = cities(regions).map((r) => shortName(r, locale));
  return extra.length > 0 ? `${word} ${noun} ${{ es: "y", ca: "i", en: "and" }[locale]} ${joinList(extra, locale)}` : `${word} ${noun}`;
}

/** "toda España" or the list of places, for one day. */
function whereWords(iso: string, locale: Locale): string {
  const on = regionsOn(iso);
  if (on.length === REGIONS.length) return { es: "toda España", ca: "tot Espanya", en: "all of Spain" }[locale];
  return proseList(on, locale);
}

/* -------------------------------------------------------------------------- */
/* Words for days                                                             */
/* -------------------------------------------------------------------------- */

const wd = (iso: string, locale: Locale) => WEEKDAY_NAMES[locale][weekdayIndex(iso)] ?? "";
const dayNumber = (iso: string) => String(Number(iso.slice(8, 10)));
const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** "de diciembre" / "de desembre" / "December". */
const monthWords = (iso: string, locale: Locale) => shortDate(iso, locale).replace(/^\d+ /, "");

/** "lunes 7 de diciembre" / "dilluns 7 de desembre" / "Monday 7 December". */
export function weekdayDate(iso: string, locale: Locale): string {
  return `${wd(iso, locale)} ${shortDate(iso, locale)}`;
}

/**
 * The leave days of a plan in words, the month said once after its last day:
 * "lunes 7 y del miércoles 9 al viernes 11 de diciembre".
 */
export function leaveWords(days: readonly string[], locale: Locale): string {
  if (days.length === 0) return { es: "Ninguno", ca: "Cap", en: "None" }[locale];
  const sorted = [...days].sort();
  const months: string[][] = [];
  for (const day of sorted) {
    const last = months[months.length - 1];
    if (last && last[0]!.slice(0, 7) === day.slice(0, 7)) last.push(day);
    else months.push([day]);
  }
  const and = { es: "y", ca: "i", en: "and" }[locale];
  const parts = months.map((month) => {
    const runs: string[][] = [];
    for (const day of month) {
      const last = runs[runs.length - 1];
      if (last && addDays(last[last.length - 1]!, 1) === day) last.push(day);
      else runs.push([day]);
    }
    const words = runs.map((r) => {
      const a = r[0]!;
      const b = r[r.length - 1]!;
      const one = (iso: string) => `${wd(iso, locale)} ${dayNumber(iso)}`;
      if (r.length === 1) return one(a);
      if (r.length === 2) return `${one(a)} ${and} ${one(b)}`;
      return locale === "en" ? `${one(a)} to ${one(b)}` : `del ${one(a)} al ${one(b)}`;
    });
    return `${joinList(words, locale)} ${monthWords(month[month.length - 1]!, locale)}`;
  });
  return `${sorted.length} (${parts.join(", ")})`;
}

/* -------------------------------------------------------------------------- */
/* The holiday table                                                          */
/* -------------------------------------------------------------------------- */

const ABBR: Record<Locale, { weekdays: string[]; months: Record<string, string> }> = {
  es: { weekdays: ["Dom.", "Lun.", "Mar.", "Mié.", "Jue.", "Vie.", "Sáb."], months: { "12": "dic.", "01": "ene." } },
  ca: { weekdays: ["Dg.", "Dl.", "Dt.", "Dc.", "Dj.", "Dv.", "Ds."], months: { "12": "des.", "01": "gen." } },
  en: { weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], months: { "12": "Dec", "01": "Jan" } },
};

/** "Lun. 7 dic." / "Vie. 1 ene. 2027": the weekday is computed, never typed. */
export function columnHeader(iso: string, locale: Locale): string {
  const a = ABBR[locale];
  const year = iso.startsWith("2027") ? " 2027" : "";
  return `${a.weekdays[weekdayIndex(iso)]} ${dayNumber(iso)} ${a.months[iso.slice(5, 7)]}${year}`;
}

const CELL: Record<Locale, { holiday: string; working: string; saturday: string; aran: string }> = {
  es: { holiday: "**Festivo**", working: "Laborable", saturday: "No festivo", aran: " (en Arán, no)" },
  ca: { holiday: "**Festiu**", working: "Feiner", saturday: "No festiu", aran: " (a l'Aran, no)" },
  en: { holiday: "**Holiday**", working: "Working day", saturday: "Not a holiday", aran: " (not in Aran)" },
};

export function cell(region: Region, iso: string, locale: Locale): string {
  const c = CELL[locale];
  if (isHolidayIn(region, iso)) return `${c.holiday}${region === "CT" && iso === SPAIN_DAYS.stStephen ? c.aran : ""}`;
  return weekdayIndex(iso) === 6 ? c.saturday : c.working;
}

export function holidayRows(locale: Locale): string[][] {
  return REGIONS.map((r) => [shortName(r, locale), ...COLUMN_DAYS.map((iso) => cell(r, iso, locale))]);
}

function holidayTable(locale: Locale): Block {
  const navarra = REGION_WIDE_LOCAL[0]!;
  const caption = {
    es: "Festivos del puente de diciembre, Navidad y Reyes por comunidad autónoma (2026-2027)",
    ca: "Festius del pont de desembre, Nadal i Reis per comunitat autònoma (2026-2027)",
    en: "December bridge, Christmas and Epiphany holidays by region (2026-2027)",
  }[locale];
  const first = { es: "Comunidad", ca: "Comunitat", en: "Region" }[locale];
  const note = {
    es: `Fuentes: BOE-A-2025-21667 (2026) y BOE-A-2026-21254 (2027). Cada municipio suma sus dos fiestas locales. En Navarra también es festivo el ${weekdayDate(navarra.date, "es")} (${navarra.name}, Resolución 390/2025, BON del 30 de junio de 2025).`,
    ca: `Fonts: BOE-A-2025-21667 (2026) i BOE-A-2026-21254 (2027). Cada municipi hi suma les seves dues festes locals. A Navarra també és festiu el ${weekdayDate(navarra.date, "ca")} (Sant Francesc Xavier, Resolución 390/2025, BON del 30 de juny de 2025).`,
    en: `Sources: BOE-A-2025-21667 (2026) and BOE-A-2026-21254 (2027). Each town adds its own two local holidays. In Navarre, ${weekdayDate(navarra.date, "en")} (St Francis Xavier) is a holiday too (Resolución 390/2025, BON, 30 June 2025).`,
  }[locale];
  return table(caption, [first, ...COLUMN_DAYS.map((iso) => columnHeader(iso, locale))], holidayRows(locale), note);
}

/* -------------------------------------------------------------------------- */
/* Bridges: days off for days of leave                                        */
/* -------------------------------------------------------------------------- */

export interface SpainOption {
  id: string;
  anchor: string;
  /** Leave to book where these days are working days; holidays drop out of it per community. */
  leave: string[];
  /** Only these communities (Navarra's own bridge); every one when absent. */
  regions?: Region[];
  label: Record<Locale, string>;
}

const range = (from: string, to: string): string[] => {
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  return days;
};

export const SPAIN_OPTIONS: SpainOption[] = [
  { id: "bridge", anchor: SPAIN_DAYS.immaculada, leave: [SPAIN_DAYS.monday], label: { es: "Puente de diciembre", ca: "Pont de desembre", en: "December bridge" } },
  { id: "navarra", anchor: SPAIN_DAYS.immaculada, leave: ["2026-12-04", SPAIN_DAYS.monday], regions: ["NC"], label: { es: "Puente de diciembre en Navarra", ca: "Pont de desembre a Navarra", en: "December bridge in Navarre" } },
  { id: "bridgeWeek", anchor: SPAIN_DAYS.immaculada, leave: [SPAIN_DAYS.monday, ...range("2026-12-09", "2026-12-11")], label: { es: "Semana del puente", ca: "Setmana del pont", en: "Bridge week" } },
  { id: "christmas", anchor: SPAIN_DAYS.christmas, leave: [], label: { es: "Navidad", ca: "Nadal", en: "Christmas" } },
  { id: "christmasWeek", anchor: SPAIN_DAYS.christmas, leave: range("2026-12-21", "2026-12-24"), label: { es: "Semana de Navidad", ca: "Setmana de Nadal", en: "Christmas week" } },
  { id: "newYear", anchor: SPAIN_DAYS.newYear, leave: [], label: { es: "Año Nuevo", ca: "Cap d'Any", en: "New Year" } },
  { id: "christmasToNewYear", anchor: SPAIN_DAYS.christmas, leave: range("2026-12-28", "2026-12-31"), label: { es: "De Navidad a Año Nuevo", ca: "De Nadal a Cap d'Any", en: "Christmas to New Year" } },
  { id: "epiphany", anchor: SPAIN_DAYS.epiphany, leave: ["2027-01-04", "2027-01-05"], label: { es: "Puente de Reyes", ca: "Pont de Reis", en: "Epiphany bridge" } },
  { id: "epiphanyWeekend", anchor: SPAIN_DAYS.epiphany, leave: ["2027-01-07", "2027-01-08"], label: { es: "Reyes hasta el fin de semana", ca: "Reis fins al cap de setmana", en: "Epiphany to the weekend" } },
  {
    id: "all",
    anchor: SPAIN_DAYS.christmas,
    leave: [...range("2026-12-21", "2026-12-24"), ...range("2026-12-28", "2026-12-31"), "2027-01-04", "2027-01-05"],
    label: { es: "Las fiestas enteras", ca: "Totes les festes", en: "The whole holidays" },
  },
];

export interface OptionGroup {
  regions: Region[];
  leave: string[];
  run: Run;
}

/** One group per distinct result: the communities where the plan needs the same leave and gives the same run. */
export function optionGroups(option: SpainOption): OptionGroup[] {
  const groups = new Map<string, OptionGroup>();
  for (const region of option.regions ?? REGIONS) {
    const leave = option.leave.filter((d) => !isOffIn(region, d));
    const run = runIn(region, option.anchor, leave);
    const key = `${leave.join(",")}|${run.from}|${run.to}`;
    const group = groups.get(key);
    if (group) group.regions.push(region);
    else groups.set(key, { regions: [region], leave, run });
  }
  return [...groups.values()];
}

const sameSet = (a: readonly Region[], b: readonly Region[]) => a.length === b.length && a.every((r) => b.includes(r));

function groupWhere(regions: readonly Region[], locale: Locale): string {
  if (regions.length === REGIONS.length) return { es: "Toda España", ca: "Tot Espanya", en: "All of Spain" }[locale];
  if (sameSet(regions, MONDAY_7)) return { es: "Donde el lunes 7 es festivo", ca: "On el dilluns 7 és festiu", en: "Where Monday 7th is a holiday" }[locale];
  if (sameSet(regions, MONDAY_7_WORKING)) return { es: "Donde el lunes 7 es laborable", ca: "On el dilluns 7 és feiner", en: "Where Monday 7th is a working day" }[locale];
  return cap(shortList(regions, locale));
}

export function optionRows(locale: Locale): string[][] {
  const days = { es: "días", ca: "dies", en: "days" }[locale];
  return SPAIN_OPTIONS.flatMap((option) =>
    optionGroups(option).map((g) => [option.label[locale], groupWhere(g.regions, locale), leaveWords(g.leave, locale), `${g.run.days} ${days}`, cap(runWords(g.run, locale))]),
  );
}

function optionTable(locale: Locale): Block {
  const caption = { es: "Cuántos días seguidos de fiesta salen en cada puente", ca: "Quants dies seguits de festa surten a cada pont", en: "How many days off in a row each bridge gives" }[locale];
  const headers = {
    es: ["Puente", "Dónde", "Días que pides", "Fiesta seguida", "Fechas"],
    ca: ["Pont", "On", "Dies que demanes", "Festa seguida", "Dates"],
    en: ["Bridge", "Where", "Leave you book", "Days off in a row", "Dates"],
  }[locale];
  const note = {
    es: "Cálculo de CatalunyaInfo para quien trabaja de lunes a viernes, con los festivos de cada comunidad y sin fiestas locales. No sustituye el calendario de tu empresa ni tu convenio.",
    ca: "Càlcul de CatalunyaInfo per a qui treballa de dilluns a divendres, amb els festius de cada comunitat i sense festes locals. No substitueix el calendari de la teva empresa ni el teu conveni.",
    en: "CatalunyaInfo's calculation for a Monday-to-Friday week, with each region's holidays and no local ones. It does not replace your employer's calendar or your collective agreement.",
  }[locale];
  return table(caption, headers, optionRows(locale), note);
}

/** The single result of a plan that is the same everywhere (Christmas, Reyes). */
export function everywhere(id: string): OptionGroup {
  const option = SPAIN_OPTIONS.find((o) => o.id === id);
  const groups = option ? optionGroups(option) : [];
  if (groups.length !== 1 || groups[0]!.regions.length !== REGIONS.length) throw new Error(`december bridge spain: ${id} differs between communities`);
  return groups[0]!;
}

/** The result of a plan in one community. */
export function inRegion(id: string, region: Region): OptionGroup {
  const group = optionGroups(SPAIN_OPTIONS.find((o) => o.id === id)!).find((g) => g.regions.includes(region));
  if (!group) throw new Error(`december bridge spain: ${id} has no result for ${region}`);
  return group;
}

/** December 2027 in one sentence: both days are national, so one run for every community. */
export function nextDecemberRun(): Run {
  const runs = REGIONS.map((r) => runIn(r, NEXT_DECEMBER.immaculada, [NEXT_DECEMBER.tuesday]));
  if (runs.some((r) => r.from !== runs[0]!.from || r.to !== runs[0]!.to)) throw new Error("december bridge spain: December 2027 differs between communities");
  return runs[0]!;
}

/* -------------------------------------------------------------------------- */
/* Who moves Sunday 6 December to Monday 7: each community's own text          */
/* -------------------------------------------------------------------------- */

export interface Monday7Rule {
  /** Short name of the instrument, in Spanish as published. */
  name: string;
  /** Bulletin, number and date. */
  bulletin: string;
  url: string;
  /** The instrument does not name 7 December; the day is in the BOE list (Asturias). */
  silent?: boolean;
}

/**
 * 28 Nov 2026 (worker 11C): the nine texts fetched again with curl and read with
 * pdftotext; each still prints the line quoted below (BOJA "• 7 de diciembre
 * (lunes), Día de la Constitución Española.", BOA "- 7 de diciembre, lunes, en
 * sustitución del día 6, domingo", BOPA the 8 September swap only, BOC "se
 * traslada al lunes 7 de diciembre", BOCYL "Se traslada al lunes.", DOE "los
 * lunes, 2 de noviembre y 7 de diciembre de 2026", BOCM "traslado del Día de la
 * Constitución Española", BORM "que pasa lunes 7", BOME "12.- 7 de diciembre
 * (Lunes siguiente al Día de la Constitución)"). La Rioja: web.larioja.org still
 * answers 403 (Cloudflare "Just a moment...") to the server.
 */
export const MONDAY_7_RULES_READ_ON = "2026-11-28";

/**
 * 20 Nov 2026: "que comunidades pasan el 6 de diciembre al lunes" (52
 * impressions at 8.2 on this page) and the other Monday-7 questions. Each of
 * the ten places in the BOE's 7 December row, with the 2026 calendar it
 * published in its own bulletin. Every text fetched with curl and read with
 * pdftotext on 20 Nov 2026; the line about 7 December, as printed:
 *
 *  - AN BOJA 93: "• 7 de diciembre (lunes), Día de la Constitución Española."
 *  - AR BOA 135: "- 7 de diciembre, lunes, en sustitución del día 6, domingo, Día de la Constitución"
 *  - AS BOPA 57: no December line. The decree only swaps San José / Santiago
 *    for 8 September; Monday 7 is in the BOE list Asturias sent the Ministry.
 *  - CB BOC 147: "(domingo) se traslada al lunes 7 de diciembre." and the
 *    table row "7 de diciembre  Lunes  Día de la Constitución Española"
 *  - CL BOCYL 103: "– 6 de diciembre, Día de la Constitución Española. Se traslada al lunes."
 *  - EX DOE 94, art. 2: "… se disfrutarán los lunes, 2 de noviembre y 7 de diciembre de 2026, por coincidir dichas fiestas en domingo."
 *  - MD BOCM 229: "— 7 de diciembre (lunes), traslado del Día de la Constitución Española."
 *  - MC BORM 163: "Día de la Constitución (Domingo 6 de diciembre que pasa lunes 7) 7 diciembre"
 *  - ML BOME 6315: "12.- 7 de diciembre (Lunes siguiente al Día de la Constitución)"
 *  - RI: not read. larioja.org answers 403 (Cloudflare challenge) to the
 *    server; the row cites the BOE list only.
 *
 * Of the other nine, the same day's reading found the swap in the text itself
 * for Canarias (Decreto 61/2025: "sustituir el descanso laboral
 * correspondiente al día 7 de diciembre (por ser lunes), por el día 30 de
 * mayo"), Castilla-La Mancha (Decreto 44/2025: Corpus Christi "en sustitución
 * del descanso laboral correspondiente al día 6 de diciembre") and Galicia
 * (Decreto 46/2025: "el día 6 de diciembre … se sustituye por el día 24 de
 * junio"); the page prints only what the BOE list says for them.
 */
export const MONDAY_7_RULES: Partial<Record<Region, Monday7Rule>> = {
  AN: { name: "Decreto 101/2025, de 14 de mayo", bulletin: "BOJA núm. 93, 19.5.2025", url: "https://cdn.juntadeandalucia.es/boja/2025/93/BOJA25-093-00002-6889-01_00320489.pdf" },
  AR: { name: "Decreto 70/2025, de 9 de julio", bulletin: "BOA núm. 135, 16.7.2025", url: "https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?CMD=VEROBJ&MLKOB=1403827540808" },
  AS: { name: "Decreto 35/2025, de 7 de marzo", bulletin: "BOPA núm. 57, 24.3.2025", url: "https://www.asturias.es/bopa/2025/03/24/2025-02228.pdf", silent: true },
  CB: { name: "Orden IND/37/2025, de 24 de julio", bulletin: "BOC núm. 147, 1.8.2025", url: "https://boc.cantabria.es/boces/verAnuncioAction.do?idAnuBlob=423185" },
  CL: { name: "Decreto 9/2025, de 29 de mayo", bulletin: "BOCYL núm. 103, 2.6.2025", url: "https://bocyl.jcyl.es/boletines/2025/06/02/pdf/BOCYL-D-02062025-1.pdf" },
  EX: { name: "Decreto 40/2025, de 13 de mayo", bulletin: "DOE núm. 94, 19.5.2025", url: "https://doe.juntaex.es/pdfs/doe/2025/940o/25040070.pdf" },
  MD: { name: "Decreto 75/2025, de 24 de septiembre", bulletin: "BOCM núm. 229, 25.9.2025", url: "https://www.bocm.es/boletin/CM_Orden_BOCM/2025/09/25/BOCM-20250925-16.PDF" },
  MC: { name: "Resolución de la Dirección General de Trabajo (calendario de fiestas laborales de 2026)", bulletin: "BORM núm. 163, 17.7.2025", url: "https://www.borm.es/services/anuncio/ano/2025/numero/3546/pdf?id=837607" },
  ML: { name: "Acuerdo del Consejo de Gobierno de 19 de septiembre de 2025", bulletin: "BOME núm. 6315, 3.10.2025", url: "https://bomemelilla.es/bome/descargar/BOME-A-2025-1033.pdf" },
};

/** One row per place with Monday 7 off: the community and the text that sets it (or the BOE list). */
export function monday7RuleRows(locale: Locale): string[][] {
  const boe = { es: "Relación del BOE (BOE-A-2025-21667)", ca: "Llista del BOE (BOE-A-2025-21667)", en: "BOE list (BOE-A-2025-21667)" }[locale];
  const silent = {
    es: " (no cambia el lunes 7, que figura en la relación del BOE)",
    ca: " (no canvia el dilluns 7, que figura a la llista del BOE)",
    en: " (leaves Monday 7 as it is; the day is in the BOE list)",
  }[locale];
  return MONDAY_7.map((region) => {
    const rule = MONDAY_7_RULES[region];
    if (!rule) return [shortName(region, locale), `[${boe}](${BOE_2026.url})`, "BOE núm. 259, 28.10.2025"];
    return [shortName(region, locale), `[${rule.name}](${rule.url})${rule.silent ? silent : ""}`, rule.bulletin];
  });
}

function monday7RuleTable(locale: Locale): Block {
  const caption = {
    es: "Dónde pasa al lunes 7 el Día de la Constitución en 2026, y la norma que lo fija",
    ca: "On passa al dilluns 7 el Dia de la Constitució el 2026, i la norma que ho fixa",
    en: "Where Constitution Day moves to Monday 7 in 2026, and the text that sets it",
  }[locale];
  const headers = {
    es: ["Comunidad", "Calendario de fiestas de 2026", "Boletín"],
    ca: ["Comunitat", "Calendari de festes del 2026", "Butlletí"],
    en: ["Region", "2026 holiday calendar", "Bulletin"],
  }[locale];
  const note = {
    es: `Leídos en cada boletín oficial el 28 de noviembre de 2026. La Rioja: su boletín no se ha podido consultar desde nuestro servidor, y la fila remite a la relación del BOE, que recoge los calendarios que cada comunidad envía al Ministerio de Trabajo.`,
    ca: `Llegits a cada butlletí oficial el 28 de novembre de 2026. La Rioja: el seu butlletí no s'ha pogut consultar des del nostre servidor, i la fila remet a la llista del BOE, que recull els calendaris que cada comunitat envia al Ministeri de Treball.`,
    en: `Read in each official bulletin on 28 November 2026. La Rioja: its bulletin could not be read from our server, so the row points to the BOE list, which gathers the calendars each region sends to the Ministry of Labour.`,
  }[locale];
  return table(caption, headers, monday7RuleRows(locale), note);
}

/* -------------------------------------------------------------------------- */
/* Sources                                                                    */
/* -------------------------------------------------------------------------- */

const SOURCES: B2Source[] = [
  { name: BOE_2026.name, url: BOE_2026.url, publisher: "BOE" },
  { name: BOE_2027.name, url: BOE_2027.url, publisher: "BOE" },
  { name: "Real Decreto 2001/1983, de 28 de julio, sobre regulación de la jornada de trabajo, jornadas especiales y descansos (artículo 45)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1983-20906", publisher: "BOE" },
  REGION_WIDE_LOCAL[0]!.source,
  { name: "Acuerdo del Consejo de Gobierno de 19 de septiembre de 2025, relativo a calendario laboral para el año 2026 (BOME 6315, 3.10.2025)", url: "https://bomemelilla.es/bome/descargar/BOME-A-2025-1033.pdf", publisher: "Boletín Oficial de la Ciudad de Melilla" },
  { name: "Ordre EMT/66/2025, de 30 d'abril, calendari oficial de festes laborals a Catalunya per a l'any 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1013204&type=01&language=ca_ES", publisher: "DOGC" },
  { name: "Ordre EMT/208/2025, d'11 de desembre, calendari de festes locals a Catalunya per a l'any 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1032232&type=01&language=ca_ES", publisher: "DOGC" },
  // 20 Nov 2026: each community's own 2026 calendar where Monday 7 is a holiday (Melilla's is above).
  ...(Object.entries(MONDAY_7_RULES) as [Region, Monday7Rule][])
    .filter(([region]) => region !== "ML")
    .map(([region, rule]) => ({ name: `${rule.name}, calendario de fiestas laborales de 2026 (${REGION_NAME[region].es})`, url: rule.url, publisher: rule.bulletin.split(" ")[0]! })),
];

/* -------------------------------------------------------------------------- */
/* Meta                                                                       */
/* -------------------------------------------------------------------------- */

function monday7Short(locale: Locale): string {
  return joinList(MONDAY_7.map((r) => (locale === "ca" && r === "RI" ? "la Rioja" : shortName(r, locale))), locale);
}

/**
 * 13 Nov 2026: "festivos puente diciembre" (1,202 impressions in 28 days, 0.3 %
 * CTR; 513 here at 10.5, 689 on the Catalan page at 9.2) asks which days the
 * bridge's holidays are and where it is four days long. The summary box opens
 * with exactly that, then the Catalan exception with its page linked.
 */
function bridgeSummaryFacts(locale: Locale): { label: string; value: string }[] {
  const bridge = runIn("MD", SPAIN_DAYS.immaculada);
  const n7 = countWords(MONDAY_7, locale);
  const rest = joinList(MONDAY_7_WORKING.filter((r) => r !== "CT").map((r) => shortName(r, locale)), locale);
  if (locale === "es") {
    return [
      { label: "Festivos del puente de diciembre", value: `Lunes 7 de diciembre (solo en ${n7}, que pasan a él la Constitución del domingo 6) y martes 8, la Inmaculada (en toda España)` },
      { label: `Puente de ${bridge.days} días sin pedir ninguno`, value: `${cap(runWords(bridge, "es"))}, en ${monday7Short("es")}` },
      { label: "Donde el lunes 7 es laborable", value: `${rest}: hay que pedir el lunes 7. En Cataluña, también: ${b2link("decemberBridge", "es", "solo es festivo el martes 8")}` },
    ];
  }
  if (locale === "ca") {
    return [
      { label: "Festius del pont de desembre", value: `Dilluns 7 de desembre (només en ${n7}, que hi passen la Constitució del diumenge 6) i dimarts 8, la Immaculada (a tot Espanya)` },
      { label: `Pont de ${bridge.days} dies sense demanar-ne cap`, value: `${cap(runWords(bridge, "ca"))}, a ${monday7Short("ca")}` },
      { label: "On el dilluns 7 és feiner", value: `${rest}: cal demanar el dilluns 7. A Catalunya, també: ${b2link("decemberBridge", "ca", "només és festiu el dimarts 8")}` },
    ];
  }
  return [
    { label: "The December bridge holidays", value: `Monday 7 December (only in ${n7}, which move Sunday's Constitution Day to it) and Tuesday 8, the Immaculate Conception (all of Spain)` },
    { label: `${bridge.days}-day break with no leave`, value: `${cap(runWords(bridge, "en"))}, in ${monday7Short("en")}` },
    { label: "Where Monday the 7th is a working day", value: `${rest}: take Monday the 7th off. Catalonia too: ${b2link("decemberBridge", "en", "only Tuesday the 8th is a holiday")}` },
  ];
}

export const SPAIN_BRIDGE_META: Record<Locale, { path: string; title: string; seoTitle: string; seoDescription: string; excerpt: string }> = {
  es: {
    path: "guias/puente-diciembre-espana",
    title: "Puente de diciembre 2026 en España: dónde es festivo el lunes 7, y Navidad y Reyes por comunidad",
    // 12 Nov 2026 (docs/SEO_EXPERIMENTS.md): the page's clicks come from the
    // 7 December queries, and the yes/no ones sit at 6-10 with ~1 % CTR
    // ("el 7 de diciembre de 2026 es festivo" 362 impressions at 6.5,
    // "es festivo el 7 de diciembre de 2026" 300 at 6.7). The title now asks
    // them in their own words, like the EN edition. Was:
    // "Puente de diciembre 2026: lunes 7 festivo en 9 comunidades".
    seoTitle: `¿Es festivo el 7 de diciembre de 2026? Sí, en ${communities(MONDAY_7).length} comunidades`,
    seoDescription: `El lunes 7 de diciembre de 2026 es festivo en ${monday7Short("es")}.`,
    excerpt: "Dónde es festivo el lunes 7 de diciembre de 2026, comunidad por comunidad, los festivos de Navidad y Reyes, y cuántos días hay que pedir para cada puente.",
  },
  ca: {
    path: "guies/pont-desembre-espanya",
    title: "Pont de desembre 2026 a Espanya: on és festiu el dilluns 7, i Nadal i Reis per comunitats",
    seoTitle: `Pont de desembre 2026: dilluns 7 festiu en ${communities(MONDAY_7).length} comunitats`,
    seoDescription: `El dilluns 7 de desembre de 2026 és festiu a ${monday7Short("ca")}.`,
    excerpt: "On és festiu el dilluns 7 de desembre de 2026, comunitat per comunitat, els festius de Nadal i Reis i quants dies cal demanar per a cada pont.",
  },
  en: {
    path: "guides/december-holidays-spain",
    title: "Is 7 December a public holiday in Spain? December 2026, Christmas and Epiphany by region",
    seoTitle: `Is 7 December 2026 a holiday in Spain? Yes, in ${communities(MONDAY_7).length} regions`,
    seoDescription: `Monday 7 December 2026 is a public holiday in ${monday7Short("en")}.`,
    excerpt: "Where Monday 7 December 2026 is a public holiday in Spain, region by region, the Christmas and Epiphany holidays, and how much leave each long weekend takes.",
  },
};

/* -------------------------------------------------------------------------- */
/* Body                                                                       */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* The next long weekends of 2027 (5 Dec 2026, worker 47C)                    */
/* -------------------------------------------------------------------------- */

/**
 * 5 Dec 2026 (worker 47C): after 8 December this page's queries die ("en qué
 * comunidades es festivo el 7 de diciembre", 3,873 impressions at 8.4 in
 * 14 days), so the body also answers "¿cuál es el próximo puente?" for every
 * community, January-June 2027. Every cell comes from the BOE's 2027 list
 * (BOE_2027_ROWS, BOE-A-2026-21254, re-read on boe.es 5 Dec 2026 13:14 CET:
 * "6 Epifanía del Señor" marked in all 19 columns, "25 Jueves Santo" in 17,
 * "26 Viernes Santo" in 19, "29 Lunes de Pascua" in 6, "1 Fiesta del Trabajo"
 * in 19) through `holidays/bridges.ts` (`planFor`, one rule for every page):
 * each community's own BOE days count as off. National days get a row each;
 * Easter is grouped by the run it gives (Thursday-Sunday, Friday-Monday or
 * Thursday-Monday). Days that only some communities have, on a Monday or a
 * Friday (or a Tuesday or Thursday, one day of leave), go in one line under
 * the table. No weekday is printed before a day number (the page's weekday
 * test reads those as December 2026 or January 2027): it goes in brackets.
 * The full year, community by community, is the Spain-wide bridges page,
 * linked at the end.
 */
export const NEXT_SPAIN_FROM = "2027-01-01";
export const NEXT_SPAIN_UNTIL = "2027-06-30";

export interface NextSpainGroup {
  regions: Region[];
  plan: Plan | null;
}

/** The national days (marked in all nineteen columns) of the window, in date order. */
export function nextSpainNationalDays(): string[] {
  return [...new Set(BOE_2027_ROWS.filter((r) => r.date >= NEXT_SPAIN_FROM && r.date <= NEXT_SPAIN_UNTIL && REGIONS.every((g) => r.marks[g])).map((r) => r.date))];
}

/** One group per distinct plan around `iso`, each community counting its own BOE days as off. */
export function nextSpainGroups(iso: string): NextSpainGroup[] {
  const groups = new Map<string, NextSpainGroup>();
  for (const region of REGIONS) {
    const plan = planFor(iso, new Set(boeDatesFor(region)));
    const key = plan ? `${plan.take.join(",")}|${plan.from}|${plan.to}` : "none";
    const group = groups.get(key);
    if (group) group.regions.push(region);
    else groups.set(key, { regions: [region], plan });
  }
  return [...groups.values()];
}

const NEXT_LABEL: Record<string, Record<Locale, string>> = {
  "2027-03-26": { es: "Semana Santa", ca: "Setmana Santa", en: "Easter" },
};

/** "[26 de marzo](/es/festivos/2027/dia/26-marzo/) (viernes)": linked where the day page is indexable. */
function nextDayCell(iso: string, locale: Locale): string {
  const label = shortDate(iso, locale);
  const day = indexableDayPages(locale).includes(iso) ? `[${label}](${spainDayPath(iso, locale)})` : label;
  return `${day} (${wd(iso, locale)})`;
}

/** "4 y 5 de enero": the leave, with no weekday before the numbers. */
function plainDays(dates: readonly string[], locale: Locale): string {
  const sameMonth = dates.every((d) => d.slice(0, 7) === dates[0]?.slice(0, 7));
  return joinList(dates.map((d, i) => (sameMonth && i < dates.length - 1 ? dayNumber(d) : shortDate(d, locale))), locale);
}

export function nextSpainRows(locale: Locale): string[][] {
  const daysWord = { es: "días", ca: "dies", en: "days" }[locale];
  const national = nextSpainNationalDays();
  return national.flatMap((iso) =>
    nextSpainGroups(iso).map((g) => {
      const name = NEXT_LABEL[iso]?.[locale] ?? cap(holidayOn(iso)?.name[locale] ?? "");
      const where = g.regions.length === REGIONS.length ? { es: "Toda España", ca: "Tot Espanya", en: "All of Spain" }[locale] : cap(shortList(g.regions, locale));
      if (!g.plan) return [name, nextDayCell(iso, locale), where, "—", { es: `Sin puente: cae en ${wd(iso, locale)}`, ca: `Sense pont: cau en ${wd(iso, locale)}`, en: `None: it falls on a ${wd(iso, locale)}` }[locale]];
      const plan = g.plan;
      // The run's weekday holidays that are not another row's (Easter: Thursday and Friday, Friday and Monday, or all three).
      const own = boeDatesFor(g.regions[0]!).filter((d) => d >= plan.from && d <= plan.to && (d === iso || !national.includes(d)) && weekdayIndex(d) !== 0 && weekdayIndex(d) !== 6);
      const days = joinList((own.length ? own : [iso]).map((d) => nextDayCell(d, locale)), locale);
      const leave = plan.take.length === 0 ? { es: "Ninguno", ca: "Cap", en: "None" }[locale] : `${plan.take.length} (${plainDays(plan.take, locale)})`;
      return [name, days, where, leave, `${plan.days} ${daysWord}: ${span(plan.from, plan.to, locale)}`];
    }),
  );
}

/** Days only some communities have, January-June 2027, that make a long weekend with no leave or with one day. */
export function nextRegionalDays(): { date: string; regions: Region[]; leave: number }[] {
  const national = new Set(nextSpainNationalDays());
  const dates = [...new Set(BOE_2027_ROWS.filter((r) => r.date > "2027-01-06" && r.date <= NEXT_SPAIN_UNTIL && !national.has(r.date)).map((r) => r.date))].sort();
  return dates.flatMap((date) => {
    const regions = boeRegionsOn(date);
    const k = weekdayIndex(date);
    const leave = k === 1 || k === 5 ? 0 : k === 2 || k === 4 ? 1 : -1;
    // Holy Thursday and Easter Monday are in the Easter rows; a day only Ceuta and Melilla have is left out.
    if (leave < 0 || communities(regions).length === 0 || ["2027-03-25", "2027-03-29"].includes(date)) return [];
    return [{ date, regions, leave }];
  });
}

export function nextSpainBridgesBlocks(locale: Locale): Block[] {
  const rows = nextSpainRows(locale);
  const regional = nextRegionalDays();
  const item = (d: { date: string; regions: Region[] }) => `${nextDayCell(d.date, locale)}, ${shortList(d.regions, locale)}`;
  const free = regional.filter((d) => d.leave === 0).map(item);
  const one = regional.filter((d) => d.leave === 1).map(item);
  const link = `[${{ es: "puentes 2027 en España", ca: "ponts 2027 a Espanya", en: "2027 long weekends in Spain" }[locale]}](${SPAIN_BRIDGES[locale]})`;
  const heading = {
    es: "¿Cuál es el próximo puente? Reyes, Semana Santa y mayo de 2027",
    ca: "Quin és el proper pont? Reis, Setmana Santa i maig del 2027",
    en: "When is the next long weekend? Epiphany, Easter and May 2027",
  }[locale];
  const intro = {
    es: "Pasado el puente de diciembre, estos son los festivos nacionales hasta junio de 2027 y el puente que hace cada uno, comunidad por comunidad, según la relación de fiestas laborales de 2027 (BOE del 13 de octubre de 2026):",
    ca: "Passat el pont de desembre, aquests són els festius nacionals fins al juny del 2027 i el pont que fa cadascun, comunitat per comunitat, segons la relació de festes laborals del 2027 (BOE del 13 d'octubre de 2026):",
    en: "After the December bridge, these are Spain's national holidays up to June 2027 and the long weekend each one makes, region by region, from the 2027 list of public holidays (BOE, 13 October 2026):",
  }[locale];
  const caption = { es: "Próximos puentes en España (enero-junio de 2027)", ca: "Propers ponts a Espanya (gener-juny del 2027)", en: "Next long weekends in Spain (January-June 2027)" }[locale];
  const headers = {
    es: ["Festivo", "Día", "Dónde", "Días que pides", "Puente"],
    ca: ["Festiu", "Dia", "On", "Dies que demanes", "Pont"],
    en: ["Holiday", "Day", "Where", "Leave you book", "Long weekend"],
  }[locale];
  const note = {
    es: "Cálculo de CatalunyaInfo para quien trabaja de lunes a viernes, con los festivos de cada comunidad en el BOE y sin fiestas locales.",
    ca: "Càlcul de CatalunyaInfo per a qui treballa de dilluns a divendres, amb els festius de cada comunitat al BOE i sense festes locals.",
    en: "CatalunyaInfo's calculation for a Monday-to-Friday week, with each region's BOE holidays and no local ones.",
  }[locale];
  const regionalLine = free.length || one.length
    ? {
        es: `Además, hay puentes que solo tienen algunas comunidades.${free.length ? ` Sin pedir días: ${free.join("; ")}.` : ""}${one.length ? ` Pidiendo un día: ${one.join("; ")}.` : ""}`,
        ca: `A més, hi ha ponts que només tenen algunes comunitats.${free.length ? ` Sense demanar dies: ${free.join("; ")}.` : ""}${one.length ? ` Demanant un dia: ${one.join("; ")}.` : ""}`,
        en: `Some regions also have long weekends of their own.${free.length ? ` With no leave: ${free.join("; ")}.` : ""}${one.length ? ` With one day of leave: ${one.join("; ")}.` : ""}`,
      }[locale]
    : "";
  const closing = {
    es: `Todos los puentes de 2027, comunidad por comunidad y hasta diciembre, están en ${link}.`,
    ca: `Tots els ponts del 2027, comunitat per comunitat i fins al desembre, són a ${link}.`,
    en: `Every 2027 long weekend, region by region and through December, is in ${link}.`,
  }[locale];
  return [...h2(heading, intro), table(caption, headers, rows, note), ...paras(...[regionalLine, closing].filter(Boolean))];
}

const RELATED = ["loteriaNadal", "decemberBridge", "workCalendar", "bridges2027", "holidayToday"] as const;

/**
 * 12 Nov 2026: "vacaciones de Navidad 2026" queries (about 4,000 impressions
 * in 14 days) land on the school calendar pages of each community at 6-9;
 * this page gets ~2,000 impressions a day, so it links their hub. No date
 * here: the school holidays are on the hub, each with its community's order.
 */
function schoolChristmasLine(locale: Locale): string {
  const href = `/${locale}/${SCHOOL_HUB_PATHS[locale]}/`;
  return {
    es: `**¿Y las vacaciones escolares de Navidad?** No siguen estos festivos: las fija cada comunidad en su calendario escolar, y cambian de una a otra. Las de todas están en [el calendario escolar 2026-2027 por comunidades](${href}).`,
    ca: `Les vacances escolars de Nadal no segueixen aquests festius: les fixa cada comunitat al seu calendari escolar i canvien d'una a una altra. Les de totes són a [el calendari escolar 2026-2027 per comunitats](${href}).`,
    en: `**School Christmas holidays** do not follow these public holidays: each region sets them in its school calendar, and they differ from one to the next. All of them are in [Spain's 2026-27 school calendar by region](${href}).`,
  }[locale];
}

/**
 * 20 Nov 2026: who answers what. This page owns the Spain-wide questions
 * ("festivos puente diciembre", "el lunes 7 de diciembre es festivo", "qué
 * comunidades pasan el 6 de diciembre al lunes"); the Catalan bridge page and
 * the two date pages own Catalonia. Readers from Catalonia get the date pages,
 * which list the towns with the local holiday and the shops that may open.
 */
function cataloniaDateLine(locale: Locale): string {
  const d7 = datePath(locale, SPAIN_DAYS.monday);
  const d8 = datePath(locale, SPAIN_DAYS.immaculada);
  return {
    es: `Los municipios donde el 7 es fiesta local están en [la lista de municipios de Cataluña con fiesta el 7 de diciembre](${d7}), y qué tiendas pueden abrir allí el martes 8, en [qué abre el 8 de diciembre en Cataluña](${d8}).`,
    ca: `Els municipis on el 7 és festa local són a [la llista de municipis de Catalunya amb festa el 7 de desembre](${d7}), i quines botigues hi poden obrir el dimarts 8, a [què obre el 8 de desembre a Catalunya](${d8}).`,
    en: `The towns where the 7th is a local holiday are in [the list of Catalan towns with a holiday on 7 December](${d7}), and which shops may open there on Tuesday the 8th in [what opens on 8 December in Catalonia](${d8}).`,
  }[locale];
}

/**
 * 26 Nov 2026 (ci-demanda, batch 5B): "donde es festivo el 7 de diciembre de
 * 2026" (GSC 13-26 Nov: 249 impressions at 10.5; 28 d: 747 at 6.7) and "donde es
 * fiesta el 7 de diciembre 2026" (192 at 8.3; 28 d 372 at 5.8), "donde no es
 * festivo el 7 de diciembre de 2026" (58 at 4.7). The lead and the key facts
 * said it in a sentence; the region table had the heading "¿Es festivo...?".
 * Now the section heading asks "¿Dónde...?" and opens with the list, one item
 * per place, then where it is a working day. Every name comes from the BOE row
 * (BOE-A-2025-21667, re-read 26 Nov 2026: row "7 Lunes siguiente al Día de la
 * Constitución Española." marked "**" for Andalucía, Aragón, Asturias,
 * Cantabria, Castilla y León, Extremadura, Com. Madrid, Región Murcia, La Rioja
 * and Ciudad de Melilla), via MONDAY_7; nothing is typed twice.
 */
export const WHERE_MONDAY_7_TITLE: Record<Locale, string> = {
  es: "¿Dónde es festivo el 7 de diciembre de 2026? Comunidad por comunidad",
  ca: "On és festiu el 7 de desembre del 2026? Comunitat per comunitat",
  en: "Where is 7 December 2026 a public holiday in Spain? Region by region",
};

export function whereMonday7Blocks(locale: Locale): Block[] {
  const n7 = countWords(MONDAY_7, locale);
  const working = proseList(MONDAY_7_WORKING, locale);
  const d7 = datePath(locale, SPAIN_DAYS.monday);
  const local = LOCAL_MONDAY_7.municipalities;
  const intro = {
    es: `**El lunes 7 de diciembre de 2026 es festivo en ${n7}:**`,
    ca: `**El dilluns 7 de desembre del 2026 és festiu en ${n7}:**`,
    en: `**Monday 7 December 2026 is a public holiday in ${n7}:**`,
  }[locale];
  const notThere = {
    es: `**Dónde no es festivo:** en ${working}, el lunes 7 es laborable y el único festivo del puente es el martes 8, la Inmaculada, que lo es en toda España. En Cataluña, el 7 es fiesta local en ${local} municipios: están en [la lista de municipios con fiesta el 7 de diciembre](${d7}).`,
    ca: `**On no és festiu:** a ${working}, el dilluns 7 és feiner i l'únic festiu del pont és el dimarts 8, la Immaculada, que ho és a tot Espanya. A Catalunya, el 7 és festa local en ${local} municipis: són a [la llista de municipis amb festa el 7 de desembre](${d7}).`,
    en: `**Where it is not:** in ${working}, Monday the 7th is a working day and the long weekend's only holiday is Tuesday the 8th, the Immaculate Conception, a holiday everywhere in Spain. In Catalonia the 7th is a local holiday in ${local} towns: see [the towns with a holiday on 7 December](${d7}).`,
  }[locale];
  return [
    ...paras(intro),
    list(...MONDAY_7.map((r) => shortName(r, locale))),
    ...paras(notThere),
  ];
}

/**
 * 20 Nov 2026: the searched questions the FAQ did not ask in their own words
 * (GSC 7-20 Nov, this page): "7 y 8 de diciembre es festivo" 104 impressions
 * at 9.2, "festivos puente diciembre" 530 at 10.6, "que comunidades pasan el 6
 * de diciembre al lunes" 52 at 8.2. Every answer is computed from the BOE rows.
 */
function searchedFaq(locale: Locale): { question: string; answer: string }[] {
  const bridge = runIn("MD", SPAIN_DAYS.immaculada);
  const n7 = countWords(MONDAY_7, locale);
  const navarra = REGION_WIDE_LOCAL[0]!;
  if (locale === "es") {
    return [
      {
        question: "¿Son festivos el 7 y el 8 de diciembre de 2026?",
        answer: `El martes 8, sí, en toda España. El lunes 7, solo en ${proseList(MONDAY_7, locale)}: allí son festivos los dos días y el puente va ${runWords(bridge, locale)}. En ${proseList(MONDAY_7_WORKING, locale)}, el 7 es laborable.`,
      },
      {
        question: "¿Qué comunidades pasan el 6 de diciembre al lunes?",
        answer: `${cap(proseList(communities(MONDAY_7), locale))}, además de ${joinList(cities(MONDAY_7).map((r) => shortName(r, locale)), locale)}. Lo fija el calendario de fiestas laborales de 2026 de cada una, y lo recoge la relación del BOE del 28 de octubre de 2025. Las demás no lo pasan al lunes: lo cambiaron por una fiesta propia en otra fecha.`,
      },
      {
        question: "¿Qué días son festivos en el puente de diciembre de 2026?",
        answer: `El martes 8, la Inmaculada, en toda España, y el lunes 7 en ${n7}, que pasan a él el Día de la Constitución (domingo 6). En Navarra también es festivo el ${weekdayDate(navarra.date, locale)}, San Francisco Javier.`,
      },
    ];
  }
  if (locale === "ca") {
    return [
      {
        question: "El 7 i el 8 de desembre de 2026 són festius?",
        answer: `El dimarts 8, sí, a tot Espanya. El dilluns 7, només a ${proseList(MONDAY_7, locale)}: allà són festius els dos dies i el pont va ${runWords(bridge, locale)}. A ${proseList(MONDAY_7_WORKING, locale)}, el 7 és feiner.`,
      },
      {
        question: "Quines comunitats passen el 6 de desembre al dilluns?",
        answer: `${cap(proseList(communities(MONDAY_7), locale))}, a més de ${joinList(cities(MONDAY_7).map((r) => shortName(r, locale)), locale)}. Ho fixa el calendari de festes laborals del 2026 de cadascuna, i ho recull la llista del BOE del 28 d'octubre de 2025. Les altres no el passen al dilluns: el van canviar per una festa pròpia en una altra data.`,
      },
      {
        question: "Quins dies són festius al pont de desembre del 2026?",
        answer: `El dimarts 8, la Immaculada, a tot Espanya, i el dilluns 7 en ${n7}, que hi passen el Dia de la Constitució (diumenge 6). A Navarra també és festiu el ${weekdayDate(navarra.date, locale)}, Sant Francesc Xavier.`,
      },
    ];
  }
  return [
    {
      question: "Are 7 and 8 December 2026 public holidays in Spain?",
      answer: `Tuesday the 8th is, everywhere in Spain. Monday the 7th only in ${proseList(MONDAY_7, locale)}: there both days are holidays and the long weekend runs ${runWords(bridge, locale)}. In ${proseList(MONDAY_7_WORKING, locale)}, the 7th is a working day.`,
    },
    {
      question: "Which regions move 6 December to the Monday?",
      answer: `${cap(proseList(communities(MONDAY_7), locale))}, plus ${joinList(cities(MONDAY_7).map((r) => shortName(r, locale)), locale)}. Each one's 2026 calendar of public holidays sets it, and the BOE list of 28 October 2025 brings them together. The others do not move it: they swapped it for a holiday of their own on another date.`,
    },
    {
      question: "Which days are holidays over the December 2026 bridge?",
      answer: `Tuesday 8, the Immaculate Conception, everywhere in Spain, and Monday 7 in ${n7}, which move Sunday's Constitution Day to it. In Navarre, ${weekdayDate(navarra.date, locale)} (St Francis Xavier) is a holiday too.`,
    },
  ];
}

/**
 * 28 Nov 2026 (worker 11C, docs/SEO_EXPERIMENTS.md): the rising questions in
 * their own words. GSC 31 Oct-27 Nov, this page: "en que comunidades es festivo
 * el 7 de diciembre de 2026" 741 impressions / 57 clicks at 7.2 (+87 impressions
 * on 25-27 Nov against the three days before), "en qué comunidades es festivo el
 * 7 de diciembre" 190 at 7.2, "donde no es festivo el 7 de diciembre de 2026" 62
 * at 4.9; on the Catalan bridge page "puente de la constitución" variants 154 at
 * 8.1. The FAQ asked "¿Es festivo...?" and "¿Dónde...?" only in the H2. Every
 * name and day comes from the BOE rows (MONDAY_7, MONDAY_7_WORKING, runIn).
 */
export function communitiesFaq(locale: Locale): { question: string; answer: string }[] {
  const bridge = runIn("MD", SPAIN_DAYS.immaculada);
  const n7 = countWords(MONDAY_7, locale);
  const working = proseList(MONDAY_7_WORKING, locale);
  const local = LOCAL_MONDAY_7.municipalities;
  if (locale === "es") {
    return [
      {
        question: "¿En qué comunidades es festivo el 7 de diciembre de 2026?",
        answer: `En ${n7}: ${proseList(MONDAY_7, locale)}. Allí el Día de la Constitución (domingo 6) pasa al lunes 7 y el puente va ${runWords(bridge, locale)} sin pedir ningún día. Lo recoge la relación de fiestas laborales de 2026 publicada en el BOE el 28 de octubre de 2025.`,
      },
      {
        question: "¿Dónde no es festivo el 7 de diciembre de 2026?",
        answer: `En ${working}: allí el lunes 7 es laborable y el único festivo del puente es el martes 8, la Inmaculada. En Cataluña, el 7 solo es fiesta local en ${local} municipios.`,
      },
      {
        question: "¿Cuándo es el puente de la Constitución de 2026?",
        answer: `El Día de la Constitución, el 6 de diciembre, cae en domingo en 2026. En ${n7} pasa al lunes 7 y, con el martes 8, el puente va ${runWords(bridge, locale)}. En el resto de España el único festivo es el martes 8: hay que pedir el lunes 7 para tener los mismos días.`,
      },
    ];
  }
  if (locale === "ca") {
    return [
      {
        question: "A quines comunitats és festiu el 7 de desembre de 2026?",
        answer: `En ${n7}: ${proseList(MONDAY_7, locale)}. Allà el Dia de la Constitució (diumenge 6) passa al dilluns 7 i el pont va ${runWords(bridge, locale)} sense demanar cap dia. Ho recull la llista de festes laborals del 2026 publicada al BOE el 28 d'octubre de 2025.`,
      },
      {
        question: "On no és festiu el 7 de desembre de 2026?",
        answer: `A ${working}: allà el dilluns 7 és feiner i l'únic festiu del pont és el dimarts 8, la Immaculada. A Catalunya, el 7 només és festa local en ${local} municipis.`,
      },
      {
        question: "Quan és el pont de la Constitució del 2026?",
        answer: `El Dia de la Constitució, el 6 de desembre, cau en diumenge el 2026. En ${n7} passa al dilluns 7 i, amb el dimarts 8, el pont va ${runWords(bridge, locale)}. A la resta d'Espanya l'únic festiu és el dimarts 8: cal demanar el dilluns 7 per tenir els mateixos dies.`,
      },
    ];
  }
  return [
    {
      question: "In which regions of Spain is 7 December 2026 a public holiday?",
      answer: `In ${n7}: ${proseList(MONDAY_7, locale)}. There Constitution Day (Sunday the 6th) moves to Monday the 7th and the long weekend runs ${runWords(bridge, locale)} without booking leave. It is in the 2026 list of public holidays published in the BOE on 28 October 2025.`,
    },
    {
      question: "Where is 7 December 2026 not a public holiday?",
      answer: `In ${working}: there Monday the 7th is a working day and the long weekend's only holiday is Tuesday the 8th, the Immaculate Conception. In Catalonia the 7th is only a local holiday, in ${local} towns.`,
    },
    {
      question: "When is the 2026 Constitution Day long weekend in Spain?",
      answer: `Constitution Day, 6 December, falls on a Sunday in 2026. In ${n7} it moves to Monday the 7th and, with Tuesday the 8th, the long weekend runs ${runWords(bridge, locale)}. Everywhere else the only holiday is Tuesday the 8th: take Monday the 7th off to get the same days.`,
    },
  ];
}

/**
 * 23 Nov 2026 (docs/SEO_EXPERIMENTS.md): the bridge's other names. GSC 27 Oct-
 * 23 Nov: "puente de la purisima 2026" 1,051 impressions at 6.3 with no click,
 * "puente purisima 2026" 638 at 6.2, "cuando es el puente de la purisima" 285,
 * "puente constitucion 2026" 91 and "puente inmaculada 2026" 85, all on the
 * Catalan bridge page, whose title says "en Cataluña"; this page never said
 * "Purísima". Readers outside Catalonia want this page's answer, so it now
 * names the bridge as they do. Every date is computed from the BOE rows.
 */
export const BRIDGE_NAMES: Record<Locale, string> = {
  es: "Es el puente de la Constitución y la Inmaculada, también llamado puente de la Purísima.",
  ca: "És el pont de la Constitució i la Immaculada, també anomenat pont de la Puríssima.",
  en: "This is the Constitution Day and Immaculate Conception long weekend, also called the puente de la Purísima (or de la Inmaculada).",
};

/**
 * 25 Nov 2026 (docs/SEO_EXPERIMENTS.md): the same names as a short section
 * right under the sources box, so the answer to "puente de la purisima 2026"
 * / "puente de diciembre 2026" (GSC 22-24 Nov: 341 and 245 impressions at 5.6
 * and 7.7, 0 clicks) is not only in the FAQ. All dates and the list of
 * communities come from the BOE rows used above. Body only.
 */
export function purisimaH2(locale: Locale): Block[] {
  const bridge = runIn("MD", SPAIN_DAYS.immaculada);
  const run = cap(runWords(bridge, locale));
  const n7 = countWords(MONDAY_7, locale);
  const rest = proseList(MONDAY_7_WORKING, locale);
  if (locale === "es") {
    return h2(
      "¿Cuándo es el puente de la Purísima de 2026? (Constitución e Inmaculada)",
      `**${run}.** El martes 8, la Purísima o Inmaculada, es festivo en toda España; el domingo 6, Día de la Constitución, pasa al lunes 7 en ${n7}, y allí el puente sale sin pedir ningún día. En ${rest} el lunes 7 se trabaja: hay que pedirlo para tener los mismos días.`,
    );
  }
  if (locale === "ca") {
    return h2(
      "Quan és el pont de la Puríssima del 2026? (Constitució i Immaculada)",
      `**${run}.** El dimarts 8, la Puríssima o Immaculada, és festiu a tot Espanya; el diumenge 6, Dia de la Constitució, passa al dilluns 7 en ${n7}, i allà el pont surt sense demanar cap dia. En ${rest} el dilluns 7 es treballa: cal demanar-lo per tenir els mateixos dies.`,
    );
  }
  return h2(
    "When is the 2026 puente de la Purísima? (Constitution Day and Immaculate Conception)",
    `**${run}.** Tuesday the 8th, the Purísima or Immaculate Conception, is a holiday everywhere in Spain; Sunday the 6th, Constitution Day, moves to Monday the 7th in ${n7}, where the break comes without booking a day. In ${rest} Monday the 7th is a working day: take it off to get the same days.`,
  );
}

export function purisimaFaq(locale: Locale): { question: string; answer: string } {
  const bridge = runIn("MD", SPAIN_DAYS.immaculada);
  const withMonday = inRegion("bridge", "CT");
  const n7 = countWords(MONDAY_7, locale);
  if (locale === "es") {
    return {
      question: "¿Cuándo es el puente de la Purísima de 2026?",
      answer: `En ${n7}, donde el lunes 7 es festivo, el puente de la Purísima va ${runWords(bridge, locale)}: ${bridge.days} días sin pedir ninguno. En el resto de España el único festivo del puente es el martes 8, la Purísima o Inmaculada, y hay que pedir el lunes 7 para tener los mismos ${withMonday.run.days} días.`,
    };
  }
  if (locale === "ca") {
    return {
      question: "Quan és el pont de la Puríssima del 2026?",
      answer: `En ${n7}, on el dilluns 7 és festiu, el pont de la Puríssima va ${runWords(bridge, locale)}: ${bridge.days} dies sense demanar-ne cap. A la resta d'Espanya, Catalunya inclosa, l'únic festiu del pont és el dimarts 8, la Puríssima o Immaculada, i cal demanar el dilluns 7 per tenir els mateixos ${withMonday.run.days} dies.`,
    };
  }
  return {
    question: "When is the Purísima long weekend in 2026?",
    answer: `In ${n7}, where Monday the 7th is a public holiday, the Purísima long weekend runs ${runWords(bridge, locale)}: ${bridge.days} days without booking any leave. Everywhere else the long weekend's only holiday is Tuesday the 8th, the Purísima or Immaculate Conception, and it takes Monday the 7th off to get the same ${withMonday.run.days} days.`,
  };
}

/**
 * "¿Y este diciembre?" on the Spain-wide 2027 hub and community pages (20 Nov
 * 2026; component DecemberBridgeLine): readers of the 2027 calendar in
 * November ask about this December's bridge, and the holiday hubs barely
 * linked this page. One line from the 2026 BOE rows: Monday 7 is or is not a
 * holiday in the community, Tuesday 8 is everywhere. Catalonia links its own
 * bridge page. Null after 8 December 2026.
 */
export function decemberBridgeLine(
  locale: Locale,
  today: string,
  region?: Region,
  inPlace?: string,
): { lead: string; text: string; label: string; href: string } | null {
  if (today > SPAIN_DAYS.immaculada) return null;
  const L = (es: string, ca: string, en: string) => (locale === "es" ? es : locale === "ca" ? ca : en);
  const lead = L("¿Y este diciembre?", "I aquest desembre?", "And this December?");
  const spain = {
    label: L("Los festivos del puente de diciembre 2026 en cada comunidad", "Els festius del pont de desembre 2026 a cada comunitat", "The December 2026 bridge holidays in every region"),
    href: b2href("decemberBridgeSpain", locale),
  };
  if (!region || !inPlace) {
    const n7 = countWords(MONDAY_7, locale);
    return {
      lead,
      text: L(
        `El lunes 7 de diciembre de 2026 es festivo en ${n7}, y el martes 8 en toda España.`,
        `El dilluns 7 de desembre de 2026 és festiu en ${n7}, i el dimarts 8 a tot Espanya.`,
        `Monday 7 December 2026 is a public holiday in ${n7}, and Tuesday the 8th everywhere in Spain.`,
      ),
      ...spain,
    };
  }
  const where = cap(inPlace);
  const navarra = REGION_WIDE_LOCAL.find((d) => d.region === region && d.date < SPAIN_DAYS.monday);
  const text = isHolidayIn(region, SPAIN_DAYS.monday)
    ? L(
        `${where}, el lunes 7 de diciembre de 2026 es festivo (el domingo 6, Día de la Constitución, pasa al lunes) y el martes 8 también: el puente va ${runWords(runIn(region, SPAIN_DAYS.immaculada), "es")} sin pedir días.`,
        `${where}, el dilluns 7 de desembre de 2026 és festiu (el diumenge 6, Dia de la Constitució, passa al dilluns) i el dimarts 8 també: el pont va ${runWords(runIn(region, SPAIN_DAYS.immaculada), "ca")} sense demanar dies.`,
        `${where}, Monday 7 December 2026 is a public holiday (Sunday's Constitution Day moves to it) and so is Tuesday the 8th: the long weekend runs ${runWords(runIn(region, SPAIN_DAYS.immaculada), "en")} with no leave.`,
      )
    : L(
        navarra
          ? `${where}, el lunes 7 de diciembre de 2026 es laborable y el martes 8 es festivo; antes, el ${weekdayDate(navarra.date, "es")}, San Francisco Javier, también lo es.`
          : `${where}, el lunes 7 de diciembre de 2026 es laborable y el único festivo del puente es el martes 8.`,
        navarra
          ? `${where}, el dilluns 7 de desembre de 2026 és feiner i el dimarts 8 és festiu; abans, el ${weekdayDate(navarra.date, "ca")}, Sant Francesc Xavier, també ho és.`
          : `${where}, el dilluns 7 de desembre de 2026 és feiner i l'únic festiu del pont és el dimarts 8.`,
        navarra
          ? `${where}, Monday 7 December 2026 is a working day and Tuesday the 8th a public holiday; before that, ${weekdayDate(navarra.date, "en")}, St Francis Xavier, is one too.`
          : `${where}, Monday 7 December 2026 is a working day and the bridge's only holiday is Tuesday the 8th.`,
      );
  if (region === "CT") {
    return {
      lead,
      text,
      label: L("El puente de diciembre 2026 en Cataluña", "El pont de desembre 2026 a Catalunya", "The December 2026 long weekend in Catalonia"),
      href: b2href("decemberBridge", locale),
    };
  }
  return { lead, text, ...spain };
}

/**
 * 2 Dec 2026 (worker 28A, docs/SEO_EXPERIMENTS.md): the long weekend day by
 * day, with what a reader looks up next: which shops may open and the
 * weather. GSC 29 Nov-1 Dec: this page 1,609 impressions at 9.6 (1 click),
 * "puente de la purisima 2026", "7 y 8 de diciembre es festivo", "en que
 * comunidades es festivo el 7 de diciembre de 2026", "cuándo es el puente de
 * diciembre"; Google Trends ES the same day: the weather for the bridge. The
 * pages above us give the same BOE list; none gives each day with its
 * places, the Catalan day pages, shops and the official forecast together.
 *
 * Every place comes from the BOE rows (regionsOn, MONDAY_7) and Navarra's
 * common local day. Weather: links only, never a forecast copied. AEMET's
 * pages opened with curl on 2 Dec 2026: "El Tiempo. Predicción por
 * municipios - Agencia Estatal de Meteorología - AEMET" and "Avisos
 * meteorológicos - ..." (and their ca/en twins, same titles translated).
 *
 * A `dateWindow`: shown until the end of Tuesday 8 December, then gone by the
 * nightly re-render (day-dependent.ts), with no publish.
 */
export const DAY_BY_DAY_WINDOW = { from: "2026-12-02T00:00:00+01:00", until: "2026-12-09T00:00:00+01:00" } as const;

export const AEMET_LINKS: Record<Locale, { forecast: string; warnings: string }> = {
  es: { forecast: "https://www.aemet.es/es/eltiempo/prediccion/municipios", warnings: "https://www.aemet.es/es/eltiempo/prediccion/avisos" },
  ca: { forecast: "https://www.aemet.es/ca/eltiempo/prediccion/municipios", warnings: "https://www.aemet.es/ca/eltiempo/prediccion/avisos" },
  en: { forecast: "https://www.aemet.es/en/eltiempo/prediccion/municipios", warnings: "https://www.aemet.es/en/eltiempo/prediccion/avisos" },
};
export const AEMET_LINKS_CHECKED = "2026-12-02";

export const DAY_BY_DAY_TITLE: Record<Locale, string> = {
  es: "El puente de diciembre de 2026, día a día: festivos, tiendas y tiempo",
  ca: "El pont de desembre del 2026, dia a dia: festius, botigues i temps",
  en: "The December 2026 long weekend, day by day: holidays, shops and weather",
};

export function dayByDayItems(locale: Locale): string[] {
  const navarra = proseList(regionsOn(SPAIN_DAYS.navarra), locale);
  const n7 = countWords(MONDAY_7, locale);
  // English prose needs the articles ("the Balearic Islands"); ca/es read better with the short names.
  const names = (regions: readonly Region[]) => (locale === "en" ? proseList(regions, locale) : shortList(regions, locale));
  const on7 = names(MONDAY_7);
  const off7 = names(MONDAY_7_WORKING);
  const d7 = datePath(locale, SPAIN_DAYS.monday);
  const d8 = datePath(locale, SPAIN_DAYS.immaculada);
  const day = (iso: string) => `**${cap(weekdayDate(iso, locale))}`;
  if (locale === "es") {
    return [
      `${day(SPAIN_DAYS.navarra)}:** festivo solo en ${navarra} (San Francisco Javier).`,
      `${day(SPAIN_DAYS.constitution)}, Día de la Constitución:** cae en domingo; ${n7} lo pasan al lunes 7.`,
      `${day(SPAIN_DAYS.monday)}:** festivo en ${on7}. Laborable en ${off7}. En Cataluña es fiesta local en algunos municipios: [cuáles](${d7}).`,
      `${day(SPAIN_DAYS.immaculada)}, la Inmaculada:** festivo en toda España. En Cataluña, [qué abre el 8 de diciembre](${d8}).`,
    ];
  }
  if (locale === "ca") {
    return [
      `${day(SPAIN_DAYS.navarra)}:** festiu només a ${navarra} (Sant Francesc Xavier).`,
      `${day(SPAIN_DAYS.constitution)}, Dia de la Constitució:** cau en diumenge; ${n7} el passen al dilluns 7.`,
      `${day(SPAIN_DAYS.monday)}:** festiu a ${on7}. Feiner a ${off7}. A Catalunya és festa local en alguns municipis: [quins](${d7}).`,
      `${day(SPAIN_DAYS.immaculada)}, la Immaculada:** festiu a tot Espanya. A Catalunya, [què obre el 8 de desembre](${d8}).`,
    ];
  }
  return [
    `${day(SPAIN_DAYS.navarra)}:** a holiday only in ${navarra} (St Francis Xavier).`,
    `${day(SPAIN_DAYS.constitution)}, Constitution Day:** falls on a Sunday; ${n7} move it to Monday the 7th.`,
    `${day(SPAIN_DAYS.monday)}:** a holiday in ${on7}. A working day in ${off7}. In Catalonia some towns have a local holiday: [which ones](${d7}).`,
    `${day(SPAIN_DAYS.immaculada)}, Immaculate Conception:** a holiday everywhere in Spain. In Catalonia, [what opens on 8 December](${d8}).`,
  ];
}

function dayByDayAfter(locale: Locale): string {
  const a = AEMET_LINKS[locale];
  const shops = b2link("shopsSpainDecember", locale, locale === "es" ? "qué tiendas pueden abrir el 6, 7 y 8 en cada comunidad" : locale === "ca" ? "quines botigues poden obrir el 6, 7 i 8 a cada comunitat" : "which shops may open on the 6th, 7th and 8th in each region");
  if (locale === "es") return `**Tiendas:** ${shops}. **Tiempo:** la previsión oficial para tu municipio está en la [predicción por municipios de la AEMET](${a.forecast}), y los avisos por nieve, viento o lluvia en carretera y montaña, en los [avisos de la AEMET](${a.warnings}). No copiamos la previsión aquí porque cambia varias veces al día.`;
  if (locale === "ca") return `**Botigues:** ${shops}. **Temps:** la previsió oficial per al teu municipi és a la [predicció per municipis de l'AEMET](${a.forecast}), i els avisos per neu, vent o pluja, als [avisos de l'AEMET](${a.warnings}). No copiem la previsió aquí perquè canvia diverses vegades al dia.`;
  return `**Shops:** ${shops}. **Weather:** the official forecast for your town is on [AEMET's forecast by location](${a.forecast}), and snow, wind or rain warnings on [AEMET's weather warnings](${a.warnings}). We do not copy the forecast here: it changes several times a day.`;
}

/** The section, inside its date window (raw blocks, parsed when the page resolves the window). */
export function dayByDayWindow(locale: Locale): Block {
  return {
    type: "dateWindow",
    from: DAY_BY_DAY_WINDOW.from,
    until: DAY_BY_DAY_WINDOW.until,
    on: [...h2(DAY_BY_DAY_TITLE[locale]), list(...dayByDayItems(locale)), ...paras(dayByDayAfter(locale))],
  };
}

/** The 2027 pages of every community, for the Spanish edition (code routes, Spanish only). */
function communityLinks2027(): string {
  return COMMUNITIES_AZ.map((c) => `[${c.short}](${communityPath(c)})`).join(" · ");
}

function bodyEs(): Block[] {
  const L = "es" as const;
  const bridge = runIn("MD", SPAIN_DAYS.immaculada);
  const withMonday = inRegion("bridge", "CT");
  const week = inRegion("bridgeWeek", "MD");
  const weekOthers = inRegion("bridgeWeek", "CT");
  const navarra = inRegion("navarra", "NC");
  const christmas = everywhere("christmas");
  const newYear = everywhere("newYear");
  const reyes = everywhere("epiphany");
  const reyesWeekend = everywhere("epiphanyWeekend");
  const all = everywhere("all");
  const next = nextDecemberRun();
  const n7 = countWords(MONDAY_7, L);
  const stStephen = regionsOn(SPAIN_DAYS.stStephen);
  const local = LOCAL_MONDAY_7.municipalities;

  return [
    lead(
      `**El lunes 7 de diciembre de 2026 es festivo en ${n7}:** ${proseList(communities(MONDAY_7), L)}. Allí el puente va ${runWords(bridge, L)} sin pedir ningún día. En ${proseList(MONDAY_7_WORKING, L)}, el 7 es laborable y el único festivo del puente es el martes 8, la Inmaculada, que lo es en toda España.`,
    ),
    keyFacts("Festivos del puente de diciembre 2026, Navidad y Reyes, de un vistazo", [
      ...bridgeSummaryFacts(L),
      { label: "Viernes 25 de diciembre", value: `Festivo en ${whereWords(SPAIN_DAYS.christmas, L)} (Navidad)` },
      { label: "Sábado 26 de diciembre", value: `Festivo solo en ${whereWords(SPAIN_DAYS.stStephen, L)} (San Esteban)` },
      { label: "24 y 31 de diciembre", value: "No son festivos en ninguna comunidad" },
      { label: "Viernes 1 de enero de 2027", value: `Festivo en ${whereWords(SPAIN_DAYS.newYear, L)} (Año Nuevo)` },
      { label: "Miércoles 6 de enero de 2027", value: `Festivo en ${whereWords(SPAIN_DAYS.epiphany, L)} (Reyes)` },
    ]),
    callout(
      "official",
      "De dónde salen estas fechas",
      "De la relación de fiestas laborales que el Ministerio de Trabajo publica cada año en el BOE con los calendarios que le envían las comunidades: la de 2026 (BOE del 28 de octubre de 2025) para diciembre y la de 2027 (BOE del 13 de octubre de 2026) para enero. Las hemos vuelto a leer el 28 de noviembre de 2026: ninguna tiene correcciones, y no hemos encontrado ningún decreto autonómico posterior que cambie estos días. Ese mismo día leímos en su boletín el calendario de nueve de los diez lugares que dan fiesta el lunes 7 (el de La Rioja no se pudo consultar): están en la tabla, más abajo.",
    ),
    ...purisimaH2("es"),
    ...h2(WHERE_MONDAY_7_TITLE.es),
    ...whereMonday7Blocks(L),
    ...paras(
      `El lunes 7 es el día que cambia de una comunidad a otra; el martes 8, el 25 de diciembre, el 1 y el 6 de enero son festivos en todas, y el sábado 26 solo en ${proseList(stStephen, L)}. Busca la tuya en la tabla:`,
    ),
    holidayTable(L),
    dayByDayWindow(L),
    ...h2(
      "El 6 de diciembre cae en domingo: ¿qué comunidades lo pasan al lunes?",
      `Solo ${n7}. El Día de la Constitución es fiesta nacional, pero en 2026 cae en domingo, y la norma estatal (el artículo 45 del Real Decreto 2001/1983) deja que cada comunidad elija: dar fiesta el lunes siguiente o cambiar ese descanso por una fiesta propia en otra fecha del año.`,
      `${cap(proseList(MONDAY_7, L))} eligieron el lunes 7. ${cap(proseList(MONDAY_7_WORKING, L))} lo cambiaron por otro día de su calendario, así que allí el domingo 6 no se mueve y el lunes 7 se trabaja. Esta es la norma de cada una que da fiesta el lunes 7:`,
    ),
    monday7RuleTable(L),
    ...h2(
      "Puente de diciembre 2026: cuántos días libres salen y cuántos hay que pedir",
      `${BRIDGE_NAMES.es} Donde el lunes 7 es festivo, el puente sale solo: ${bridge.days} días, ${runWords(bridge, L)}, sin gastar vacaciones. Donde es laborable, cuesta ${withMonday.leave.length} día (el lunes 7) para tener los mismos ${withMonday.run.days}. Y quien quiera la semana entera, ${runWords(week.run, L)}, necesita ${week.leave.length} días de vacaciones donde el 7 es festivo y ${weekOthers.leave.length} donde no lo es.`,
      `Estas son todas las combinaciones de diciembre y enero para quien trabaja de lunes a viernes. Son cálculos nuestros, no un derecho: las vacaciones se piden y se pactan con la empresa, y los turnos y los convenios pueden cambiarlo todo.`,
    ),
    optionTable(L),
    ...paras(
      `**En Navarra** el puente empieza antes: el ${weekdayDate(SPAIN_DAYS.navarra, L)}, San Francisco Javier, es festivo en toda la comunidad, porque el Gobierno de Navarra lo fija como fiesta local común a todos los municipios (Resolución 390/2025, BON del 30 de junio de 2025). No sale en la lista del BOE, que solo recoge las fiestas de cada comunidad. Pidiendo el viernes 4 y el lunes 7, son ${navarra.run.days} días seguidos, ${runWords(navarra.run, L)}.`,
    ),
    ...h2(
      "Festivos de Navidad 2026: el 25 cae en viernes",
      `El viernes 25 de diciembre es festivo en ${whereWords(SPAIN_DAYS.christmas, L)}, así que el fin de semana de Navidad tiene ${christmas.run.days} días, ${runWords(christmas.run, L)}, sin pedir nada.`,
      `**¿Es festivo el 26 de diciembre?** Solo en ${proseList(stStephen, L)}, por San Esteban (en el Valle de Arán, no: allí lo cambian por el 17 de junio). En 2026 cae en sábado, de modo que solo cambia algo para quien trabaja los sábados, y no pasa al lunes 28: ninguna comunidad lo ha trasladado.`,
      "**¿Y el 24 y el 31?** Nochebuena y Nochevieja no son festivos en ninguna comunidad: no están en la relación oficial de fiestas laborales. Si los tienes libres, es por tu convenio o por tu empresa.",
      schoolChristmasLine(L),
    ),
    ...h2(
      "Año Nuevo y Reyes 2027: el 1 en viernes, el 6 en miércoles",
      `El viernes 1 de enero de 2027 es festivo en ${whereWords(SPAIN_DAYS.newYear, L)} y da otro fin de semana de ${newYear.run.days} días, ${runWords(newYear.run, L)}.`,
      `El miércoles 6 de enero, Epifanía del Señor, también es festivo en las 17 comunidades y en Ceuta y Melilla: ninguna lo ha cambiado por otra fiesta, según la relación de 2027 que publicó el BOE el 13 de octubre de 2026.`,
      `**Puente de Reyes 2027.** Al caer en miércoles, no hay puente sin pedir días. Pidiendo el lunes 4 y el martes 5 salen ${reyes.run.days} días seguidos, ${runWords(reyes.run, L)}; pidiendo el jueves 7 y el viernes 8 salen ${reyesWeekend.run.days} días, ${runWords(reyesWeekend.run, L)}. Y quien junte las dos semanas de Navidad con esos dos días tiene ${all.run.days} días seguidos, ${runWords(all.run, L)}, por ${all.leave.length} días de vacaciones.`,
    ),
    ...nextSpainBridgesBlocks(L),
    ...h2(
      "Si vives en Cataluña: el 7 se trabaja",
      `En Cataluña el lunes 7 es laborable, salvo en los ${local} municipios que lo tienen como fiesta local, y el único festivo del puente es el martes 8. A cambio, el sábado 26, Sant Esteve, sí es festivo. Lo explicamos con detalle, con colegios y tiendas, en ${b2link("decemberBridge", L, "el puente de diciembre en Cataluña")}.`,
      cataloniaDateLine(L),
      `Si pasas la Navidad en Barcelona, el metro y los trenes del 24 de diciembre al 6 de enero están en ${b2link("christmasTransport", L, "transporte en Navidad y Nochevieja")}, y la cabalgata del 5 de enero en Barcelona y otras ciudades catalanas, en ${b2link("reis", L, "la Cabalgata de Reyes 2027")}.`,
      `Y si ya estás mirando el año que viene, los festivos de 2027 de cada comunidad, con sus puentes, están en [el calendario laboral 2027 por comunidades](${spainHubPath()}).`,
    ),
    ...trafficBlocks("spain", "es"),
    ...h2("¿Abren las tiendas en el puente de diciembre?", bridgeShopsParagraph(L)),
    ...h2(
      "Las fiestas locales también cuentan",
      `A los festivos de la comunidad, cada municipio suma hasta dos fiestas locales, y algunos ponen una el lunes 7: en Cataluña, por ejemplo, lo hacen ${local} municipios aunque la comunidad no lo tenga. Las fiestas locales se publican en el boletín oficial de cada comunidad o en el de la provincia. Si tu ayuntamiento eligió el 7, en tu municipio también hay puente sin pedir días.`,
    ),
    ...h2(
      "¿Y en 2027?",
      `El año que viene el puente es para todos: en 2027 el 6 de diciembre cae en ${wd(NEXT_DECEMBER.constitution, L)} y el 8 en ${wd(NEXT_DECEMBER.immaculada, L)}, los dos festivos en toda España, y pidiendo el 7 salen ${next.days} días seguidos, del 4 al 8 de diciembre de 2027. Todos los puentes del año, comunidad por comunidad, están en [puentes 2027 en España](${spainBridgesPath()}).`,
      `Festivos de 2027 de cada comunidad: ${communityLinks2027()}.`,
      plannerLine(L),
    ),
    faq([
      {
        question: "¿Es festivo el 7 de diciembre de 2026?",
        answer: `Depende de la comunidad. Es festivo en ${proseList(MONDAY_7, L)}, que pasan al lunes el Día de la Constitución (domingo 6). En ${proseList(MONDAY_7_WORKING, L)} es laborable.`,
      },
      {
        question: "¿El 6 de diciembre de 2026 se traslada al lunes?",
        answer: `Solo en ${n7}. En el resto, el domingo 6 no se traslada: cada comunidad podía pasarlo al lunes o cambiarlo por una fiesta propia, y ${proseList(MONDAY_7_WORKING, L)} eligieron lo segundo.`,
      },
      ...communitiesFaq(L),
      ...searchedFaq(L),
      purisimaFaq(L),
      { question: "¿Es festivo el 8 de diciembre de 2026?", answer: "Sí, en toda España. El martes 8, Inmaculada Concepción, es una fiesta nacional que ninguna comunidad puede cambiar." },
      {
        question: "¿Cuántos días hay que pedir para el puente de diciembre?",
        answer: `Donde el lunes 7 es festivo, ninguno: ${runWords(bridge, L)} son ${bridge.days} días. En el resto, uno, el lunes 7. En Navarra, pidiendo el viernes 4 y el lunes 7 salen ${navarra.run.days} días, ${runWords(navarra.run, L)}.`,
      },
      {
        question: "¿Qué días son festivos en diciembre de 2026?",
        answer: `En toda España, el martes 8 y el viernes 25. El lunes 7, en ${n7}; el sábado 26, en ${proseList(stStephen, L)}, y el jueves 3, en Navarra.`,
      },
      { question: "¿Es festivo el 26 de diciembre de 2026?", answer: `Solo en ${proseList(stStephen, L)} (en Arán, no). Cae en sábado y no se traslada al lunes.` },
      { question: "¿Son festivos el 24 y el 31 de diciembre?", answer: "No, en ninguna comunidad: no están en la relación oficial de fiestas laborales." },
      { question: "¿Es festivo el 6 de enero de 2027?", answer: "Sí, en toda España, y cae en miércoles." },
      {
        question: "¿Hay puente de Reyes en 2027?",
        answer: `Solo pidiendo días. Con el lunes 4 y el martes 5 libres salen ${reyes.run.days} días seguidos, ${runWords(reyes.run, L)}; con el jueves 7 y el viernes 8 salen ${reyesWeekend.run.days} días, ${runWords(reyesWeekend.run, L)}.`,
      },
      { question: "¿Es festivo el 7 de diciembre en Cataluña?", answer: `No: en Cataluña es laborable, salvo en ${local} municipios que lo tienen como fiesta local.` },
    ]),
    ...paras(verifiedLine(L, SPAIN_BRIDGE_VERIFIED)),
    ...b2Related([...RELATED], L),
  ];
}

/**
 * 16 Nov 2026: the 2027 leave planner and the working-days calculator, linked
 * from the page with the most December holiday impressions (14.8k in 14 days).
 */
function plannerLine(L: Locale): string {
  if (L === "es") return `Para tu comunidad o tu ciudad y los días de vacaciones que tienes, el [planificador de vacaciones de 2027](${leavePath("es")}) calcula qué días pedir para encadenar más días libres, y la [calculadora de días hábiles](${calcPath("working-days", "es")}) cuenta un plazo con los festivos de tu comunidad y, en las ciudades con página, también los locales.`;
  if (L === "ca") return `Per a la teva comunitat o la teva ciutat i els dies de vacances que tens, el [planificador de vacances del 2027](${leavePath("ca")}) calcula quins dies demanar per encadenar més dies lliures, i la [calculadora de dies hàbils](${calcPath("working-days", "ca")}) compta un termini amb els festius de la teva comunitat i, a les ciutats amb pàgina, també els locals.`;
  return `For your region or city and the leave you have, the [2027 leave planner](${leavePath("en")}) works out which days to book for the longest breaks, and the [working days calculator](${calcPath("working-days", "en")}) counts a deadline with your region's holidays and, in the cities it covers, the local ones.`;
}

function bodyCa(): Block[] {
  const L = "ca" as const;
  const bridge = runIn("MD", SPAIN_DAYS.immaculada);
  const navarra = inRegion("navarra", "NC");
  const reyes = everywhere("epiphany");
  const n7 = countWords(MONDAY_7, L);
  const stStephen = regionsOn(SPAIN_DAYS.stStephen);
  const local = LOCAL_MONDAY_7.municipalities;
  const next = nextDecemberRun();

  return [
    lead(
      `**El dilluns 7 de desembre de 2026 és festiu en ${n7}:** ${proseList(communities(MONDAY_7), L)}. Allà el pont va ${runWords(bridge, L)} sense demanar cap dia. A Catalunya, no: el 7 és feiner, llevat de ${local} municipis amb festa local, i el dimarts 8 és festiu a tot Espanya.`,
    ),
    keyFacts("El pont de desembre del 2026, d'un cop d'ull", bridgeSummaryFacts(L)),
    ...purisimaH2("ca"),
    ...h2(WHERE_MONDAY_7_TITLE.ca),
    ...whereMonday7Blocks(L),
    ...paras(
      `El dilluns 7 és el dia que canvia d'una comunitat a una altra; el dimarts 8, el 25 de desembre, l'1 i el 6 de gener són festius a totes, i el dissabte 26 només a ${proseList(stStephen, L)}.`,
    ),
    holidayTable(L),
    dayByDayWindow(L),
    ...h2(
      "El 6 de desembre cau en diumenge: quines comunitats el passen al dilluns?",
      `El Dia de la Constitució, el 6 de desembre, cau en diumenge el 2026, i la norma estatal (l'article 45 del Reial decret 2001/1983) deixa que cada comunitat triï: fer festa el dilluns següent o canviar aquest descans per una festa pròpia en una altra data. ${cap(proseList(MONDAY_7, L))} van triar el dilluns 7; ${proseList(MONDAY_7_WORKING, L)}, no. Aquesta és la norma de cadascuna que fa festa el dilluns 7:`,
    ),
    monday7RuleTable(L),
    ...h2(
      "Quants dies de festa surten i quants cal demanar",
      `${BRIDGE_NAMES.ca} Per a qui treballa de dilluns a divendres. És un càlcul nostre, no un dret: les vacances s'han de demanar i pactar amb l'empresa.`,
    ),
    optionTable(L),
    ...paras(
      `A Navarra, el ${weekdayDate(SPAIN_DAYS.navarra, L)}, Sant Francesc Xavier, és festiu a tota la comunitat (festa local comuna a tots els municipis, Resolución 390/2025): demanant el divendres 4 i el dilluns 7, surten ${navarra.run.days} dies, ${runWords(navarra.run, L)}.`,
      `Per Reis, el 6 de gener de 2027 cau en dimecres i és festiu a tot Espanya: demanant el dilluns 4 i el dimarts 5 surten ${reyes.run.days} dies seguits, ${runWords(reyes.run, L)}.`,
      schoolChristmasLine(L),
    ),
    ...nextSpainBridgesBlocks(L),
    ...trafficBlocks("spain", "ca"),
    ...h2("Obren les botigues pel pont de desembre?", bridgeShopsParagraph(L)),
    ...h2(
      "I a Catalunya?",
      `Aquí el pont només surt demanant el dilluns 7: l'únic festiu és el dimarts 8, i el dissabte 26, Sant Esteve, també és festiu (a l'Aran, no). Tot el detall, amb escoles i botigues, és a ${b2link("decemberBridge", L, "el pont de desembre a Catalunya")}.`,
      cataloniaDateLine(L),
      `Si passes el Nadal a Barcelona, el metro i els trens del 24 de desembre al 6 de gener són a ${b2link("christmasTransport", L, "transport per Nadal i Cap d'Any")}, i la cavalcada del 5 de gener a Barcelona i altres ciutats catalanes, a ${b2link("reis", L, "la Cavalcada de Reis 2027")}.`,
      `El 2027 el pont és per a tothom: el 6 de desembre cau en ${wd(NEXT_DECEMBER.constitution, L)} i el 8 en ${wd(NEXT_DECEMBER.immaculada, L)}, i demanant el 7 surten ${next.days} dies seguits. Tots els ponts de l'any són a ${b2link("bridges2027", L, "ponts 2027 a Catalunya")}.`,
      plannerLine(L),
    ),
    faq([
      { question: "El 7 de desembre de 2026 és festiu?", answer: `Depèn de la comunitat: ho és a ${proseList(MONDAY_7, L)}. A Catalunya és feiner, llevat de ${local} municipis amb festa local.` },
      ...communitiesFaq(L),
      ...searchedFaq(L),
      purisimaFaq(L),
      { question: "El 8 de desembre de 2026 és festiu a tot Espanya?", answer: "Sí. El dimarts 8, la Immaculada, és una festa nacional que cap comunitat no pot canviar." },
      { question: "El 26 de desembre de 2026 és festiu?", answer: `Només a ${proseList(stStephen, L)} (a l'Aran, no). Cau en dissabte i no es passa al dilluns.` },
      { question: "El 6 de gener de 2027 és festiu?", answer: "Sí, a tot Espanya, i cau en dimecres." },
    ]),
    ...paras(verifiedLine(L, SPAIN_BRIDGE_VERIFIED)),
    ...b2Related([...RELATED], L),
  ];
}

function bodyEn(): Block[] {
  const L = "en" as const;
  const bridge = runIn("MD", SPAIN_DAYS.immaculada);
  const withMonday = inRegion("bridge", "CT");
  const navarra = inRegion("navarra", "NC");
  const christmas = everywhere("christmas");
  const newYear = everywhere("newYear");
  const reyes = everywhere("epiphany");
  const reyesWeekend = everywhere("epiphanyWeekend");
  const n7 = countWords(MONDAY_7, L);
  const stStephen = regionsOn(SPAIN_DAYS.stStephen);
  const local = LOCAL_MONDAY_7.municipalities;
  const next = nextDecemberRun();

  return [
    lead(
      `**Monday 7 December 2026 is a public holiday in ${n7}:** ${proseList(communities(MONDAY_7), L)}. There the long weekend runs ${runWords(bridge, L)} without booking a day. In ${proseList(MONDAY_7_WORKING, L)}, the 7th is a working day and the only holiday that week is Tuesday the 8th, which is a holiday everywhere in Spain.`,
    ),
    keyFacts("December 2026 bridge, Christmas and Epiphany at a glance", [
      ...bridgeSummaryFacts(L),
      { label: "Friday 25 December", value: `Holiday in ${whereWords(SPAIN_DAYS.christmas, L)} (Christmas Day)` },
      { label: "Saturday 26 December", value: `Holiday only in ${whereWords(SPAIN_DAYS.stStephen, L)} (St Stephen's Day)` },
      { label: "24 and 31 December", value: "Not public holidays anywhere in Spain" },
      { label: "Friday 1 January 2027", value: `Holiday in ${whereWords(SPAIN_DAYS.newYear, L)} (New Year's Day)` },
      { label: "Wednesday 6 January 2027", value: `Holiday in ${whereWords(SPAIN_DAYS.epiphany, L)} (Epiphany, Reyes)` },
    ]),
    callout(
      "official",
      "Where these dates come from",
      "Spain's Ministry of Labour publishes each year's public holidays, region by region, in the BOE (the official state gazette): the 2026 list on 28 October 2025 and the 2027 list on 13 October 2026. We re-read both on 28 November 2026; neither has been corrected, and we found no later regional decree changing these days. The same day we read, in its own bulletin, the calendar of nine of the ten places that give Monday the 7th off (La Rioja's could not be reached): they are in the table below.",
    ),
    ...purisimaH2("en"),
    ...h2(WHERE_MONDAY_7_TITLE.en),
    ...whereMonday7Blocks(L),
    ...paras(
      `Monday the 7th is the day that changes from one region to the next; Tuesday the 8th, Christmas Day, New Year's Day and Epiphany are holidays in all of them, and Saturday the 26th only in ${proseList(stStephen, L)}. Find yours in the table:`,
    ),
    holidayTable(L),
    dayByDayWindow(L),
    ...h2(
      "6 December falls on a Sunday: which regions move it to Monday?",
      `Constitution Day, 6 December, is a national holiday, but in 2026 it falls on a Sunday. Spanish law (article 45 of Royal Decree 2001/1983) lets each region choose: give the following Monday off, or swap that day for a holiday of its own on another date. ${cap(n7)} chose Monday the 7th; the rest swapped it, so there the Sunday is not moved and the 7th is a normal working day. This is the text in each one that gives Monday the 7th off:`,
    ),
    monday7RuleTable(L),
    ...h2(
      "How many days off, for how much leave",
      `${BRIDGE_NAMES.en} Where Monday the 7th is a holiday, the long weekend comes free: ${bridge.days} days, ${runWords(bridge, L)}. Elsewhere it takes ${withMonday.leave.length} day of leave (Monday the 7th) to get the same ${withMonday.run.days}. These are all the December and January combinations for a Monday-to-Friday job; leave still has to be agreed with your employer.`,
    ),
    optionTable(L),
    ...paras(
      `**In Navarre** the break starts earlier: ${weekdayDate(SPAIN_DAYS.navarra, L)}, St Francis Xavier, is a holiday across the region, set by the Navarrese government as a local holiday common to every town (Resolución 390/2025). Taking Friday 4 and Monday 7 off gives ${navarra.run.days} days, ${runWords(navarra.run, L)}.`,
    ),
    ...h2(
      "Christmas, New Year and Epiphany",
      `Christmas Day is a Friday and a holiday everywhere, so Christmas weekend is ${christmas.run.days} days, ${runWords(christmas.run, L)}. **26 December** (St Stephen's Day) is a holiday only in ${proseList(stStephen, L)} (not in Aran), and as it falls on a Saturday it is not moved to the Monday. Christmas Eve and New Year's Eve are not public holidays anywhere in Spain.`,
      `New Year's Day 2027 is a Friday and a holiday everywhere: ${newYear.run.days} days, ${runWords(newYear.run, L)}. **Epiphany (6 January 2027)** is a Wednesday and a holiday in every region: no region swapped it, according to the 2027 list. Taking Monday 4 and Tuesday 5 off gives ${reyes.run.days} days in a row, ${runWords(reyes.run, L)}; taking Thursday 7 and Friday 8 off gives ${reyesWeekend.run.days} days, ${runWords(reyesWeekend.run, L)}.`,
      schoolChristmasLine(L),
    ),
    ...nextSpainBridgesBlocks(L),
    ...trafficBlocks("spain", "en"),
    ...h2("Are shops open over the December long weekend?", bridgeShopsParagraph(L)),
    ...h2(
      "Living in Catalonia?",
      `Monday the 7th is a working day in Catalonia, except in ${local} towns that have it as a local holiday, and the only bridge holiday is Tuesday the 8th; 26 December (Sant Esteve) is a holiday there. Schools and shops are covered in ${b2link("decemberBridge", L, "December 2026 public holidays in Catalonia")}.`,
      cataloniaDateLine(L),
      `Spending Christmas in Barcelona? The metro and trains from 24 December to 6 January are in ${b2link("christmasTransport", L, "public transport at Christmas and New Year")}, and the 5 January parade in Barcelona and other Catalan towns in ${b2link("reis", L, "the 2027 Three Kings parade")}.`,
      `Next year the bridge is for everyone: in 2027, 6 December is a ${wd(NEXT_DECEMBER.constitution, L)} and the 8th a ${wd(NEXT_DECEMBER.immaculada, L)}, both national holidays, so taking the 7th off gives ${next.days} days in a row. Catalonia's 2027 long weekends are in ${b2link("bridges2027", L, "long weekends 2027 in Catalonia")}.`,
      plannerLine(L),
    ),
    faq([
      { question: "Is 7 December 2026 a holiday in Spain?", answer: `Only in some regions: ${proseList(MONDAY_7, L)}, which moved Sunday's Constitution Day to the Monday. In ${proseList(MONDAY_7_WORKING, L)} it is a working day.` },
      ...communitiesFaq(L),
      ...searchedFaq(L),
      purisimaFaq(L),
      { question: "Is 8 December 2026 a holiday in Spain?", answer: "Yes, everywhere. Tuesday 8 December, the Immaculate Conception, is a national holiday no region can swap." },
      { question: "Is 26 December a holiday in Spain?", answer: `Only in ${proseList(stStephen, L)} (not in Aran). In 2026 it is a Saturday and is not moved to the Monday.` },
      { question: "Are Christmas Eve and New Year's Eve holidays in Spain?", answer: "No. Neither is a public holiday in any region." },
      { question: "Is 6 January 2027 a holiday in Spain?", answer: `Yes, in every region, and it falls on a Wednesday. Taking Monday 4 and Tuesday 5 off gives ${reyes.run.days} days in a row, ${runWords(reyes.run, L)}.` },
    ]),
    ...paras(verifiedLine(L, SPAIN_BRIDGE_VERIFIED)),
    ...b2Related([...RELATED], L),
  ];
}

export function buildSpainBridgeBody(locale: Locale): Block[] {
  if (locale === "es") return bodyEs();
  if (locale === "ca") return bodyCa();
  return bodyEn();
}

export const DECEMBER_BRIDGE_SPAIN: B2Article = {
  key: "decemberBridgeSpain",
  entryKey: "guide-december-bridge-spain",
  categoryKey: "calendar",
  sources: [...SOURCES, ...trafficSources("spain")],
  // The Catalan December bridge page's photo (the shops guide's second
  // picture), same alt and caption: media rows are keyed by file.
  heroKey: SHOPS.secondaryKey,
  heroAlt: SHOPS.secondaryAlt,
  heroCaption: SHOPS.secondaryCaption,
  verifiedAt: SPAIN_BRIDGE_VERIFIED,
  publishedAt: "2026-11-06T18:00:00+01:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [locale, { ...SPAIN_BRIDGE_META[locale], blocks: buildSpainBridgeBody(locale) }]),
  ) as B2Article["editions"],
};

import type { Block } from "@/lib/content/blocks";
import { plansFor, type Plan } from "@/lib/content/holidays/bridges";
import { HOLIDAYS_BY_YEAR, addDays, daysBetween, holidayOn, shortDate, weekdayIndex } from "@/lib/content/holidays/calendar";
import type { Locale } from "@/lib/i18n/config";
import { FAIRS_BRIDGE_WEATHER } from "@/lib/programmatic/christmas-fairs/bridge";
import { fairsHubPath } from "@/lib/programmatic/christmas-fairs/paths";
import { barcelonaDec7, barcelonaDec7Answer, barcelonaDec7Question } from "@/lib/programmatic/holidays/barcelona-dec7";
import { caAl } from "@/lib/programmatic/holidays/format";
import { datePath, isDatePage } from "@/lib/programmatic/holidays/paths";

import { calendarLine } from "./christmas-season-links";
import { dayDate, range, span } from "./festive";
import { FREE_DAYS_TOWNS, monday7 } from "./school-free-days-towns";
import { SHOPS } from "./shops";
import { trafficBlocks, trafficSources } from "./traffic-dec-2026";
import {
  b2Related,
  b2link,
  callout,
  faq,
  h2,
  keyFacts,
  lead,
  list,
  paras,
  table,
  verifiedLine,
  type B2Article,
  type B2Source,
} from "./shared";

/**
 * "Pont de desembre 2026": is there a long weekend in December in Catalonia,
 * and which days are holidays?
 *
 * Every fact was read on 26 Oct 2026 from the primary text:
 *
 *  - Ordre EMT/66/2025 (DOGC 9406, 6.5.2025), art. 1.a: the twelve 2026
 *    holidays; December has the 8th (Tuesday), 25th and 26th. The 6th (a
 *    Sunday) is not in it and no Monday is added. Art. 1.b: in Aran the 26th
 *    is replaced by 17 June.
 *  - BOE-A-2025-21667 (BOE 259, 28.10.2025), the national list for 2026: the
 *    row "7 Lunes siguiente al Día de la Constitución Española" is marked for
 *    Andalucía, Aragón, Asturias, Cantabria, Castilla y León, Extremadura,
 *    Madrid, Murcia, La Rioja and Melilla, and not for Cataluña. 8 December
 *    is marked for every territory.
 *  - Ordre EMT/208/2025 (DOGC 9565, 17.12.2025): Monday 7 December 2026 is a
 *    local holiday in 43 municipalities (e.g. "Castelldefels, 14 de setembre
 *    i 7 de desembre"). The open data set b4eh-r8up lists 42 and leaves out
 *    Gallifa, which the order includes; the order names only two nuclei
 *    (Escaladei, Escart), so no nucleus count is printed. Barcelona's are
 *    25 May and 24 September.
 *  - Ordre EDF/66/2026 (school calendar): holidays are Treball's calendar plus
 *    the two local days; each school "pot establir quatre dies festius de
 *    lliure disposició"; the municipal school councils propose the days for
 *    the whole town; Christmas holidays 22 Dec 2026 - 7 Jan 2027. Barcelona's
 *    CEMB proposal (approved 10 Jun 2026) lists "Dilluns, 7 de desembre de
 *    2026 (pont del 8 de desembre)".
 *  - Ordre EMT/77/2025 (shops, 2026): 6 December is a general opening day;
 *    art. 6 makes 8 December a default municipal day. Resolució EMT/4342/2025
 *    lists Barcelona with "6, 8, 13, 20 i 27 de desembre".
 *  - Baqueira Beret, news of 24/11/2026 (factual correction on 25 Nov 2026):
 *    "La estación pospone la apertura prevista para el sábado 28 de noviembre
 *    y anunciará la nueva fecha en función de las condiciones de nieve en
 *    pistas". Until then its news of 11/11/2026 had repeated the 28 November
 *    opening.
 *  - Ajuntament d'Espinelves (45a Fira de l'Avet, 28 Nov - 8 Dec 2026) and
 *    Ajuntament de Vic agenda (Mercat Medieval from 5 Dec 2026; the listing's
 *    end, "08/12/2026 a 00:00", leaves the 8th unclear).
 *
 * The Servei Català de Trànsit had published nothing about this bridge on
 * 26 Oct 2026, so the page says nothing about traffic operations.
 *
 * No new photograph: the hero is the shops guide's second picture, with the
 * same alt text and caption (media rows are keyed by file).
 */

/**
 * 30 Oct 2026 (top-3 push): ca/es descriptions now list December's holidays
 * (8, 25, 26) with the Purísima name and the 43 towns where Monday 7 is a
 * local holiday; a ca/es FAQ in the words of "puente de la purísima 2026".
 * No new fact: every one is already verified above. Titles kept (an answer
 * like "only the 8th" would be wrong in those 43 towns).
 *
 * 30 Oct 2026 (seasonal top-3 push): the "Christmas markets" item links the
 * Christmas fairs hub, and the link to the Christmas page reads "encesa de
 * llums" / "encendido de luces", the words its searchers use.
 *
 * 31 Oct 2026: one sentence after La Marató links the new "Barcelona in
 * December" hub (group `barcelona-december-links`). No new fact.
 *
 * 6 Nov 2026 (CTR sweep, docs/SEO_EXPERIMENTS.md): the 3 Nov answer titles
 * ("festiu el dimarts 8" / "festivo el martes 8") lost clicks at the same
 * position (ES 2.3 % -> 1.4 % at 5.7), so ca/es titles now promise what the
 * snippet cannot hold, the leave table and the school answer; the
 * descriptions keep the dates. EN unchanged.
 * 6 Nov 2026: the "rest of Spain" section ends with a link to the Spain-wide
 * page, every community's table (december-bridge-spain.ts; group
 * `puente-diciembre-espana-links`). No new fact.
 *
 * 11 Nov 2026 (CTR retitles, docs/SEO_EXPERIMENTS.md): after 6 Nov the ES
 * page fell to 1.7 % at 6.1 while the new Spain-wide page took the national
 * queries; "puente de la purisima 2026" (277 impr., pos 4.5) and
 * "festivos diciembre 2026" (235, 5.2) got no click. Titles now carry the
 * Purísima / Puríssima wording and promise the day-by-day table; the
 * descriptions keep the dates and add the table, leave, schools and the
 * traffic section (all on the page). EN follows. No new fact.
 *
 * 23 Nov 2026 (docs/SEO_EXPERIMENTS.md): every variable fact re-read on
 * its official page (fact pack research_notes/december-bridge-23nov.md):
 * Ordre EMT/66/2025 art. 1 (8, 25 and 26 December; Aran 17 June), the
 * BOE list (ten "**" on the 7th, nineteen "*" on the 8th, no correction),
 * Ordre EMT/208/2025 (43 towns plus Escart and Escaladei), the shop and
 * school orders, the SCT calendar and December restrictions, Espinelves,
 * Vic, Santa Llúcia, MNAC and the council museum list. Nothing changed but
 * Baqueira's source: its news of 11 Nov 2026 repeats the 28 November
 * opening "siempre que las condiciones lo permitan". The page had gained
 * the traffic section, the Spain hand-offs, Santa Llúcia and museums since
 * 26 Oct but still showed "26 Oct" as its only date.
 */
export const BRIDGE_VERIFIED = "2026-11-23";

/** The days the page is about. Weekdays are computed, never typed. */
export const BRIDGE_DAYS = {
  saturday: "2026-12-05",
  constitution: "2026-12-06",
  monday: "2026-12-07",
  immaculada: "2026-12-08",
  marato: "2026-12-13",
  christmas: "2026-12-25",
  santEsteve: "2026-12-26",
  schoolChristmasFrom: "2026-12-22",
  schoolChristmasTo: "2027-01-07",
} as const;

/**
 * Where Monday 7 December 2026 IS a holiday, from the BOE's national list
 * (BOE-A-2025-21667). Nine autonomous communities and Melilla.
 */
export const MONDAY_7_REGIONS: Record<Locale, string[]> = {
  ca: ["Andalusia", "l'Aragó", "Astúries", "Cantàbria", "Castella i Lleó", "Extremadura", "la Comunitat de Madrid", "la Regió de Múrcia", "la Rioja", "Melilla"],
  es: ["Andalucía", "Aragón", "Asturias", "Cantabria", "Castilla y León", "Extremadura", "la Comunidad de Madrid", "la Región de Murcia", "La Rioja", "Melilla"],
  en: ["Andalusia", "Aragon", "Asturias", "Cantabria", "Castile and León", "Extremadura", "the Community of Madrid", "the Region of Murcia", "La Rioja", "Melilla"],
};

/** Monday 7 December 2026 as a local holiday (Ordre EMT/208/2025, read 27 Oct 2026). */
export const LOCAL_MONDAY_7 = {
  municipalities: 43,
  examples: ["Castelldefels", "Sant Boi de Llobregat", "Amposta", "Bellver de Cerdanya"],
} as const;

/* -------------------------------------------------------------------------- */
/* Date logic                                                                 */
/* -------------------------------------------------------------------------- */

/** Off for a Monday-to-Friday worker: weekend, Catalonia-wide holiday or booked leave. */
export function isDayOff(iso: string, leave: readonly string[] = []): boolean {
  const weekday = weekdayIndex(iso);
  return weekday === 0 || weekday === 6 || holidayOn(iso) !== null || leave.includes(iso);
}

export interface Run {
  from: string;
  to: string;
  days: number;
}

/** The unbroken run of days off that contains `anchor` (which must itself be off). */
export function runAround(anchor: string, leave: readonly string[] = []): Run {
  if (!isDayOff(anchor, leave)) throw new Error(`december bridge: ${anchor} is not a day off`);
  let from = anchor;
  while (isDayOff(addDays(from, -1), leave)) from = addDays(from, -1);
  let to = anchor;
  while (isDayOff(addDays(to, 1), leave)) to = addDays(to, 1);
  return { from, to, days: daysBetween(from, to) + 1 };
}

export interface BridgeOption {
  id: string;
  anchor: string;
  leave: string[];
  label: Record<Locale, string>;
}

export const BRIDGE_OPTIONS: BridgeOption[] = [
  {
    id: "bridge",
    anchor: BRIDGE_DAYS.immaculada,
    leave: [BRIDGE_DAYS.monday],
    label: { ca: "Dilluns 7", es: "Lunes 7", en: "Monday 7th" },
  },
  {
    id: "long",
    anchor: BRIDGE_DAYS.immaculada,
    leave: [BRIDGE_DAYS.monday, "2026-12-09", "2026-12-10", "2026-12-11"],
    label: { ca: "Dilluns 7 i del dimecres 9 al divendres 11", es: "Lunes 7 y del miércoles 9 al viernes 11", en: "Monday 7th and Wednesday 9th to Friday 11th" },
  },
  {
    id: "christmas",
    anchor: BRIDGE_DAYS.christmas,
    leave: [],
    label: { ca: "Cap (Nadal)", es: "Ninguno (Navidad)", en: "None (Christmas)" },
  },
];

const WEEKDAYS: Record<Locale, string[]> = {
  ca: ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"],
  es: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

/** "del dissabte 5 al dimarts 8 de desembre" / "Saturday 5 to Tuesday 8 December". */
export function runWords(run: Run, locale: Locale): string {
  const wd = (iso: string) => WEEKDAYS[locale][weekdayIndex(iso)] ?? "";
  const plain = span(run.from, run.to, locale);
  if (locale === "en") {
    const [a, b] = plain.split(" to ");
    return `${wd(run.from)} ${a} to ${wd(run.to)} ${b}`;
  }
  // "del 5 al 8 de desembre" -> "del dissabte 5 al dimarts 8 de desembre"
  // Catalan "de l'1" / "a l'11" become "del dimarts 1" / "al dimarts 11".
  return plain
    .replace(/^(?:del |de l')(\d+)/, (_match: string, day: string) => `del ${wd(run.from)} ${day}`)
    .replace(/ (?:al |a l')(\d+)/, (_match: string, day: string) => ` al ${wd(run.to)} ${day}`);
}

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** What each day of the bridge and of Christmas is in Catalonia. */
export function dayRows(locale: Locale): string[][] {
  const days = [BRIDGE_DAYS.saturday, BRIDGE_DAYS.constitution, BRIDGE_DAYS.monday, BRIDGE_DAYS.immaculada, BRIDGE_DAYS.christmas, BRIDGE_DAYS.santEsteve];
  const n = LOCAL_MONDAY_7.municipalities;
  return days.map((iso) => {
    const holiday = holidayOn(iso);
    const day = cap(dayDate(iso, locale, false));
    let status: string;
    if (holiday) {
      const name = cap(holiday.name[locale]);
      const aran = iso === BRIDGE_DAYS.santEsteve ? { ca: " (a l'Aran, no)", es: " (en Arán, no)", en: " (not in Aran)" }[locale] : "";
      status = { ca: `**Festiu a tot Catalunya:** ${name}${aran}`, es: `**Festivo en toda Cataluña:** ${name}${aran}`, en: `**Public holiday across Catalonia:** ${name}${aran}` }[locale];
    } else if (iso === BRIDGE_DAYS.constitution) {
      status = { ca: "Diumenge. Dia de la Constitució, però no és festiu a Catalunya el 2026", es: "Domingo. Día de la Constitución, pero no es festivo en Cataluña en 2026", en: "Sunday. Constitution Day, but not a public holiday in Catalonia in 2026" }[locale];
    } else if (iso === BRIDGE_DAYS.monday) {
      status = { ca: `Dia feiner a Catalunya (festa local en ${n} municipis)`, es: `Laborable en Cataluña (fiesta local en ${n} municipios)`, en: `Working day in Catalonia (a local holiday in ${n} towns)` }[locale];
    } else {
      status = { ca: "Cap de setmana", es: "Fin de semana", en: "Weekend" }[locale];
    }
    return [day, status];
  });
}

export function optionRows(locale: Locale): string[][] {
  return BRIDGE_OPTIONS.map((option) => {
    const run = runAround(option.anchor, option.leave);
    const days = { ca: `${run.days} dies`, es: `${run.days} días`, en: `${run.days} days` }[locale];
    return [option.label[locale], days, cap(runWords(run, locale))];
  });
}

function joinList(items: readonly string[], locale: Locale, or = false): string {
  const and = or ? { ca: " o ", es: " o ", en: " or " }[locale] : { ca: " i ", es: " y ", en: " and " }[locale];
  return items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")}${and}${items[items.length - 1]}`;
}

/**
 * December 2027, in the one sentence that sends readers on to the 2027
 * bridges page (31 Oct 2026). Computed from Ordre EMT/52/2026 by
 * `holidays/bridges.ts`. No weekday is printed next to a day number: the
 * weekday check below reads every such pair on this page as December 2026.
 */
export function nextDecemberLine(locale: Locale): string {
  const year = HOLIDAYS_BY_YEAR[2027] ?? [];
  const best = plansFor(year.map((h) => h.date))
    .filter((p) => p.date.startsWith("2027-12") && p.plan && p.plan.take.length > 0)
    .map((p) => p.plan!)
    .sort((a, b) => a.take.length - b.take.length || b.days - a.days)[0];
  if (!best) return "";
  const weekdays = year.map((h) => h.date).filter((d) => d >= best.from && d <= best.to && weekdayIndex(d) !== 0 && weekdayIndex(d) !== 6);
  const wd = (iso: string) => WEEKDAYS[locale][weekdayIndex(iso)] ?? "";
  // "el 7" / "l'11" / "el 7" / "the 7th".
  const the = (iso: string) => {
    const n = Number(iso.slice(8, 10));
    if (locale === "en") return `the ${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;
    return `${locale === "ca" && (n === 1 || n === 11) ? "l'" : "el "}${n}`;
  };
  const falls = weekdays.map((d, i) => {
    if (i > 0) return locale === "en" ? `${the(d)} on a ${wd(d)}` : `${the(d)}, en ${wd(d)}`;
    return { ca: `${shortDate(d, "ca").match(/^(1|11) /) ? "l'" : "el "}${shortDate(d, "ca")} cau en ${wd(d)}`, es: `el ${shortDate(d, "es")} cae en ${wd(d)}`, en: `${shortDate(d, "en")} falls on a ${wd(d)}` }[locale];
  });
  const take = joinList(best.take.map(the), locale);
  const link = b2link("bridges2027", locale, { ca: "ponts 2027 a Catalunya", es: "puentes 2027 en Cataluña", en: "long weekends 2027 in Catalonia" }[locale]);
  if (locale === "ca") return `El 2027 el pont torna: ${joinList(falls, "ca")}, de manera que demanant ${take} tindràs ${best.days} dies seguits; tots els ponts de l'any són a ${link}.`;
  if (locale === "es") return `En 2027 el puente vuelve: ${joinList(falls, "es")}, así que pidiendo ${take} tendrás ${best.days} días seguidos; todos los puentes del año están en ${link}.`;
  return `In 2027 the bridge is back: ${joinList(falls, "en")}, so taking ${take} off gives ${best.days} days in a row; every long weekend of the year is in ${link}.`;
}

/* -------------------------------------------------------------------------- */
/* The next long weekends (5 Dec 2026, worker 47C)                            */
/* -------------------------------------------------------------------------- */

/**
 * 5 Dec 2026 (worker 47C): once 8 December has passed, the page's demand dies
 * (GSC 29 Nov-5 Dec: the ES page's # links had ~11,000 impressions at position
 * 4.3 with 2 clicks), so the body now also answers "¿cuál es el próximo
 * puente?": the Catalonia-wide holidays of January-June 2027, the bridge each
 * makes and the leave it takes. Computed from Ordre EMT/52/2026
 * (`HOLIDAYS_BY_YEAR[2027]`, re-read on treball.gencat.cat 5 Dec 2026 13:14
 * CET: "1 de gener, divendres 6 de gener, dimecres 26 de març, divendres 29 de
 * març, dilluns 1 de maig, dissabte 24 de juny, dijous ...", i.e. each weekday
 * after its date) by `holidays/bridges.ts`, the same rule as the 2027 bridges
 * guide, which the section links for the rest of the year. No weekday is
 * printed before a day number (the page's weekday test reads those as
 * December 2026): the weekday goes in brackets after the date.
 *
 * The Catalan Easter Monday date page (/ca/festius/dia/29-marc-2027/) is the
 * control of pair P3 in config/top3-portfolio.json (frozen to 30 Dec): it is
 * not linked from here, so the pair's inbound links stay as they were.
 */
export const NEXT_BRIDGES_UNTIL = "2027-06-30";
const NEXT_BRIDGES_HELD_LINKS: readonly string[] = ["/ca/festius/dia/29-marc-2027/"];

export interface NextBridge {
  /** The Catalonia-wide holidays of the row (Good Friday and Easter Monday share one). */
  dates: string[];
  /** Null when the holiday falls on a weekend. */
  plan: Plan | null;
}

export function nextBridges(): NextBridge[] {
  const year = HOLIDAYS_BY_YEAR[2027] ?? [];
  const out: NextBridge[] = [];
  for (const p of plansFor(year.map((h) => h.date))) {
    if (p.date > NEXT_BRIDGES_UNTIL) continue;
    const last = out[out.length - 1];
    if (p.plan && last?.plan && last.plan.from === p.plan.from && last.plan.to === p.plan.to && last.plan.take.join() === p.plan.take.join()) {
      last.dates.push(p.date);
      continue;
    }
    out.push({ dates: [p.date], plan: p.plan });
  }
  return out;
}

/** "4 i 5 de gener" / "4 y 5 de enero" / "4 and 5 January": no weekday before the numbers. */
function plainDates(dates: readonly string[], locale: Locale, article = false): string {
  const sameMonth = dates.every((d) => d.slice(0, 7) === dates[0]?.slice(0, 7));
  // With `article`, every day after the first gets its own: "4 i el 5 de gener" (the sentence says the first "el").
  const the = (d: string, i: number) => (article && i > 0 && locale !== "en" ? (locale === "ca" && ["01", "11"].includes(d.slice(8, 10)) ? "l'" : "el ") : "");
  return joinList(
    dates.map((d, i) => `${the(d, i)}${sameMonth && i < dates.length - 1 ? String(Number(d.slice(8, 10))) : shortDate(d, locale)}`),
    locale,
  );
}

/** "[6 de gener](/ca/festius/dia/6-gener-2027/) (dimecres)". */
function nextDateCell(iso: string, locale: Locale): string {
  const label = shortDate(iso, locale);
  const path = isDatePage(iso) ? datePath(locale, iso) : null;
  const day = path && !NEXT_BRIDGES_HELD_LINKS.includes(path) ? `[${label}](${path})` : label;
  return `${day} (${WEEKDAYS[locale][weekdayIndex(iso)]})`;
}

export function nextBridgeRows(locale: Locale): string[][] {
  const daysWord = { ca: "dies", es: "días", en: "days" }[locale];
  return nextBridges().map((row) => {
    const names = joinList(row.dates.map((d) => holidayOn(d)?.name[locale] ?? ""), locale);
    // English: "Good Friday and Easter Monday" would read "Easter Monday 26 March" to the weekday test once the cells are joined.
    const name = row.dates.length > 1 && locale === "en" ? `Easter (${names})` : cap(names);
    const when = row.dates.map((d) => nextDateCell(d, locale)).join(locale === "en" ? " and " : { ca: " i ", es: " y " }[locale]);
    if (!row.plan) {
      const sat = WEEKDAYS[locale][weekdayIndex(row.dates[0]!)];
      return [name, when, { ca: `Sense pont: cau en ${sat}`, es: `Sin puente: cae en ${sat}`, en: `None: it falls on a ${sat}` }[locale], "—"];
    }
    const run = `${row.plan.days} ${daysWord}: ${span(row.plan.from, row.plan.to, locale)}`;
    const leave =
      row.plan.take.length === 0
        ? { ca: "Cap", es: "Ninguno", en: "None" }[locale]
        : `${row.plan.take.length} (${plainDates(row.plan.take, locale)})`;
    return [name, when, cap(run), leave];
  });
}

/** The section: a table of January-June 2027 and one paragraph on Reyes and Easter, linking the 2027 guide. */
export function nextBridgesBlocks(locale: Locale): Block[] {
  const rows = nextBridges();
  const reyes = rows.find((r) => r.dates.includes("2027-01-06"))?.plan;
  const easter = rows.find((r) => r.dates.includes("2027-03-26"))?.plan;
  const may = rows.find((r) => r.dates.includes("2027-05-01"));
  if (!reyes || !easter || !may) return [];
  const mayDay = WEEKDAYS[locale][weekdayIndex("2027-05-01")];
  const school = BRIDGE_DAYS.schoolChristmasTo;
  const guide = b2link("bridges2027", locale, { ca: "ponts 2027 a Catalunya", es: "puentes 2027 en Cataluña", en: "long weekends 2027 in Catalonia" }[locale]);
  const heading = {
    ca: "Quin és el proper pont? Els de gener a juny del 2027",
    es: "¿Cuál es el próximo puente? Los de enero a junio de 2027",
    en: "When is the next long weekend? January to June 2027",
  }[locale];
  const intro = {
    ca: "Passada la Puríssima, aquests són els festius de tot Catalunya fins al juny del 2027, segons el calendari laboral oficial (Ordre EMT/52/2026, DOGC de l'1 d'abril de 2026), i el pont que fa cadascun:",
    es: "Pasada la Purísima, estos son los festivos de toda Cataluña hasta junio de 2027, según el calendario laboral oficial (Orden EMT/52/2026, DOGC del 1 de abril de 2026), y el puente que hace cada uno:",
    en: "After la Puríssima, these are Catalonia's public holidays up to June 2027, from the official work calendar (Order EMT/52/2026, DOGC, 1 April 2026), and the long weekend each one makes:",
  }[locale];
  const caption = {
    ca: "Propers ponts a Catalunya (gener-juny del 2027)",
    es: "Próximos puentes en Cataluña (enero-junio de 2027)",
    en: "Next long weekends in Catalonia (January-June 2027)",
  }[locale];
  const headers = {
    ca: ["Festiu", "Dia", "Pont", "Vacances per demanar"],
    es: ["Festivo", "Día", "Puente", "Vacaciones que pedir"],
    en: ["Holiday", "Day", "Long weekend", "Leave to book"],
  }[locale];
  const note = {
    ca: "Càlcul de CatalunyaInfo per a una setmana de dilluns a divendres; no inclou les festes locals ni substitueix el calendari de la teva empresa.",
    es: "Cálculo de CatalunyaInfo para una semana de lunes a viernes; no incluye las fiestas locales ni sustituye el calendario de tu empresa.",
    en: "CatalunyaInfo's calculation for a Monday-to-Friday week; it leaves out local holidays and does not replace your employer's calendar.",
  }[locale];
  const after = {
    ca: `El pont que més rendeix de l'hivern és el de Reis: demanant el ${plainDates(reyes.take, "ca", true)} tens ${reyes.days} dies seguits, ${span(reyes.from, reyes.to, "ca")} (les vacances escolars de Nadal duren fins ${caAl(shortDate(school, "ca"))}). Sense demanar cap dia, la Setmana Santa en dona ${easter.days}, ${span(easter.from, easter.to, "ca")}, i l'1 de maig cau en ${mayDay}. Els dotze festius del 2027, amb tots els ponts i les festes locals de les grans ciutats, són a ${guide}.`,
    es: `El puente que más rinde del invierno es el de Reyes: pidiendo el ${plainDates(reyes.take, "es", true)} tienes ${reyes.days} días seguidos, ${span(reyes.from, reyes.to, "es")} (las vacaciones escolares de Navidad duran hasta el ${shortDate(school, "es")}). Sin pedir ningún día, la Semana Santa da ${easter.days}, ${span(easter.from, easter.to, "es")}, y el 1 de mayo cae en ${mayDay}. Los doce festivos de 2027, con todos los puentes y las fiestas locales de las grandes ciudades, están en ${guide}.`,
    en: `The winter's best bridge is Epiphany: taking ${plainDates(reyes.take, "en")} off gives ${reyes.days} days in a row, ${span(reyes.from, reyes.to, "en")} (school Christmas holidays run to ${shortDate(school, "en")}). With no leave at all, Easter gives ${easter.days}, ${span(easter.from, easter.to, "en")}, and 1 May falls on a ${mayDay}. All twelve 2027 holidays, with every long weekend and the largest towns' local holidays, are in ${guide}.`,
  }[locale];
  return [...h2(heading, intro), table(caption, headers, nextBridgeRows(locale), note), ...paras(after)];
}

/** The FAQ answer to "which is the next bridge?", from the same rows. */
export function nextBridgeFaq(locale: Locale): { question: string; answer: string } {
  const rows = nextBridges();
  const first = rows[0]?.plan;
  const reyes = rows.find((r) => r.dates.includes("2027-01-06"))?.plan;
  const easter = rows.find((r) => r.dates.includes("2027-03-26"))?.plan;
  const question = {
    ca: "Quin és el proper pont després del de desembre?",
    es: "¿Cuál es el próximo puente después del de diciembre?",
    en: "When is the next long weekend after the December one?",
  }[locale];
  if (!first || !reyes || !easter) return { question, answer: "" };
  const firstDay = WEEKDAYS[locale][weekdayIndex(first.from)];
  return {
    question,
    answer: {
      ca: `Cap d'Any: l'1 de gener de 2027 cau en ${firstDay} i dona ${first.days} dies, ${span(first.from, first.to, "ca")}, sense vacances. Per Reis, demanant el ${plainDates(reyes.take, "ca", true)}, en surten ${reyes.days}, ${span(reyes.from, reyes.to, "ca")}. El següent sense demanar res és la Setmana Santa, ${span(easter.from, easter.to, "ca")}.`,
      es: `Año Nuevo: el 1 de enero de 2027 cae en ${firstDay} y da ${first.days} días, ${span(first.from, first.to, "es")}, sin vacaciones. En Reyes, pidiendo el ${plainDates(reyes.take, "es", true)}, salen ${reyes.days}, ${span(reyes.from, reyes.to, "es")}. El siguiente sin pedir nada es la Semana Santa, ${span(easter.from, easter.to, "es")}.`,
      en: `New Year: 1 January 2027 falls on a ${firstDay} and gives ${first.days} days, ${span(first.from, first.to, "en")}, with no leave. For Epiphany, taking ${plainDates(reyes.take, "en")} off gives ${reyes.days}, ${span(reyes.from, reyes.to, "en")}. The next one with no leave is Easter, ${span(easter.from, easter.to, "en")}.`,
    }[locale],
  };
}

/* -------------------------------------------------------------------------- */
/* Paths that are not in the batch-02 registry                                */
/* -------------------------------------------------------------------------- */

/** The school calendar and local holidays guides (school/publish.ts, holidays/local-publish.ts). */
export const SIBLING_PATHS: Record<"school" | "local", Record<Locale, string>> = {
  school: { ca: "guies/calendari-escolar-catalunya", es: "guias/calendario-escolar-cataluna", en: "guides/catalonia-school-calendar" },
  local: { ca: "guies/festius-locals-catalunya", es: "guias/festivos-locales-cataluna", en: "guides/local-holidays-catalonia" },
};

function sibling(key: "school" | "local", locale: Locale, label: string): string {
  return `[${label}](/${locale}/${SIBLING_PATHS[key][locale]}/)`;
}

/**
 * 20 Nov 2026: the "is 7 December a holiday?" date page lists every town and
 * nucleus with the local holiday (Ordre EMT/208/2025 as amended), so the
 * bridge's 7 December section links it where it names the 43.
 */
function dec7Link(locale: Locale, label: string): string {
  return `[${label}](${datePath(locale, BRIDGE_DAYS.monday)})`;
}

/**
 * The link to the school free days page (5 Nov 2026, group
 * `lliure-disposicio-links`), with its count, in the 7 December paragraph.
 * Body only: the title and description stay as they are.
 */
function schoolFreeDaysLine(locale: Locale): string {
  const n = FREE_DAYS_TOWNS.length;
  const free = FREE_DAYS_TOWNS.filter((t) => monday7(t) === "free").length;
  const count = {
    ca: free === n ? `Als ${n} municipis` : `A ${free} dels ${n} municipis`,
    es: free === n ? `En los ${n} municipios` : `En ${free} de los ${n} municipios`,
    en: free === n ? `In all ${n} towns` : `In ${free} of the ${n} towns`,
  };
  return {
    ca: `${count.ca} que han publicat els seus dies de lliure disposició, el 7 tampoc no hi ha classe: la llista, amb els dies de cada un, és a ${b2link("schoolFreeDays", "ca", "dies de lliure disposició 2026-2027 per municipi")}. Si el teu no hi és, pregunta-ho a l'escola o a l'ajuntament.`,
    es: `${count.es} que han publicado sus días de libre disposición, el 7 tampoco hay clase: la lista, con los días de cada uno, está en ${b2link("schoolFreeDays", "es", "días de libre disposición 2026-2027 por municipio")}. Si el tuyo no está, pregúntalo en el colegio o en el ayuntamiento.`,
    en: `${count.en} that have published their free days, there is no school on the 7th either: the list, with each town's days, is in ${b2link("schoolFreeDays", "en", "school free days 2026-2027 by town")}. If yours is not there, ask the school or the town council.`,
  }[locale];
}

/* -------------------------------------------------------------------------- */
/* Sources                                                                    */
/* -------------------------------------------------------------------------- */

const SOURCES: B2Source[] = [
  { name: "Ordre EMT/66/2025, de 30 d'abril, calendari oficial de festes laborals a Catalunya per a l'any 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1013204&type=01&language=ca_ES", publisher: "DOGC" },
  { name: "Calendari de festes laborals 2026", url: "https://treball.gencat.cat/ca/ambits/relacions_laborals/ci/calendari_laboral/calendari-festes-2026/", publisher: "Departament d'Empresa i Treball" },
  { name: "Resolución de 17 de octubre de 2025, de la Dirección General de Trabajo, relación de fiestas laborales para el año 2026", url: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-21667", publisher: "BOE" },
  { name: "Ordre EMT/208/2025, d'11 de desembre, calendari de festes locals a Catalunya per a l'any 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1032232&type=01&language=ca_ES", publisher: "DOGC" },
  { name: "Calendari de festes locals a Catalunya (dades obertes)", url: "https://analisi.transparenciacatalunya.cat/d/b4eh-r8up", publisher: "Departament d'Empresa i Treball" },
  { name: "Ordre EDF/66/2026, de 22 d'abril, calendari escolar dels cursos 2026-2027, 2027-2028 i 2028-2029", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1042830&type=01&language=ca_ES", publisher: "DOGC" },
  { name: "Proposta de dies de lliure disposició del CEMB per al curs 2026-2027", url: "https://pro-gestornoticies-dtibcn-cat.s3.amazonaws.com/gestornoticies-pro/media/PROPOSTA_APROVADA_DE_DIES_DE_LLIURE_DISPOSICIO_DEL_CEMB_PER_AL_CURS_2026-2027.0d2f10d5.pdf", publisher: "Consell d'Educació Municipal de Barcelona" },
  { name: "Ordre EMT/77/2025, calendari d'obertura comercial en diumenges i festius per al 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1015009&type=01&language=ca_ES", publisher: "DOGC" },
  { name: "Resolució EMT/4342/2025, dies festius d'obertura comercial dels municipis per al 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1030324&type=01&language=ca_ES", publisher: "DOGC" },
  { name: "Llei 18/2017, de comerç, serveis i fires (text consolidat, article 37)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2017-11320", publisher: "BOE" },
  { name: "Baqueira Beret prepara el inicio de temporada a la espera de las próximas nevadas (24/11/2026)", url: "https://www.baqueira.es/es/noticia/baqueira-beret-prepara-el-inicio-de-temporada-la-espera-de-las-proximas-nevadas", publisher: "Baqueira Beret" },
  { name: "Fira de l'Avet 2026", url: "https://espinelves.cat/%f0%9f%8c%b2fira-de-lavet-2025-sollicituds-i-reglament-de-participacio/", publisher: "Ajuntament d'Espinelves" },
  { name: "Mercat Medieval Vic 2026", url: "https://www.vic.cat/ciutat/agenda/mercat-medieval-vic-2026", publisher: "Ajuntament de Vic" },
  { name: "Fira de Santa Llúcia a l'Avinguda de la Catedral de Barcelona", url: "https://agenda.cultura.gencat.cat/ca/activitat.html/2026110300020", publisher: "Agenda Cultural de la Generalitat" },
  { name: "Museu Nacional d'Art de Catalunya — horaris i preus", url: "https://www.museunacional.cat/ca/horaris-i-preus", publisher: "Museu Nacional d'Art de Catalunya" },
  { name: "Diumenges de museu sense passar per taquilla", url: "https://www.barcelona.cat/infobarcelona/ca/tema/cultura-i-lleure/diumenges-de-museu-sense-passar-per-taquilla_1620590.html", publisher: "Ajuntament de Barcelona" },
];

/**
 * 18 Nov 2026 (position-loss diagnosis, docs/SEO_EXPERIMENTS.md). Two facts
 * for "what to do over the bridge", both read that day:
 *
 * - Santa Llúcia. The page still said its 2026 dates were not out; the
 *   Generalitat's Agenda Cultural (activity 2026110300020, "Darrera
 *   actualització: 17/11/2026") prints "Inici: 27/11/2026 Fi: 23/12/2026
 *   Horari: de 10 a 21 h", "Avinguda de la Catedral". The same object as
 *   christmas.ts's SANTA_LLUCIA_2026 (christmas.ts imports this module, so it
 *   is not imported back; tests/december-bridge.test.ts checks they agree).
 * - Sunday 6 December is the month's first Sunday. MNAC, "Horaris i preus":
 *   "Tots els dissabtes a partir de les 15 h, cada primer diumenge de mes i
 *   jornades de portes obertes l'entrada al museu és gratuïta, però cal
 *   reservar entrada anticipada en línia"; winter hours "diumenges i festius,
 *   de 10 a 15 h". Barcelona City Council, "Diumenges de museu sense passar per
 *   taquilla": Museu Picasso "Entrada gratuïta el primer diumenge de mes (amb
 *   reserva prèvia)"; Museu d'Història de Barcelona "A tots els centres,
 *   excepte al Park Güell, entrada lliure diumenges a la tarda i gratuïta tot
 *   el dia el primer diumenge de mes". The free-museums guide lost its
 *   homepage link on 12 Nov and fell from 15.5 to 30.4; this is its link from
 *   the bridge page, the strongest related page (12k impressions, 5-18 Nov).
 */
export const BRIDGE_SANTA_LLUCIA = { from: "2026-11-27", to: "2026-12-23", open: "10:00", close: "21:00", url: "https://agenda.cultura.gencat.cat/ca/activitat.html/2026110300020" } as const;
export const BRIDGE_FIRST_SUNDAY = "2026-12-06";
const MNAC_URL = "https://www.museunacional.cat/ca/horaris-i-preus";
const CITY_MUSEUMS_URL = "https://www.barcelona.cat/infobarcelona/ca/tema/cultura-i-lleure/diumenges-de-museu-sense-passar-per-taquilla_1620590.html";

function bridgeMarkets(locale: Locale): string {
  const sl = BRIDGE_SANTA_LLUCIA;
  const when = range(sl.from, sl.to, locale);
  const h = (t: string) => String(Number(t.slice(0, 2)));
  if (locale === "ca") {
    return `**Mercats de Nadal.** La 45a Fira de l'Avet d'Espinelves (Osona) és del 28 de novembre al 8 de desembre de 2026, segons l'Ajuntament d'Espinelves, i el Mercat Medieval de Vic comença el 5 de desembre, segons l'agenda de l'Ajuntament de Vic (mireu-ne el programa abans d'anar-hi). La Fira de Santa Llúcia de Barcelona és **${when}**, de ${h(sl.open)} a ${h(sl.close)} h, a l'avinguda de la Catedral, segons l'[Agenda Cultural de la Generalitat](${sl.url}): oberta tot el pont. Tots, a ${b2link("christmas", "ca", "la guia de mercats de Nadal")}, i les fires amb data confirmada que obren aquest pont, poble per poble, a [fires de Nadal del pont de la Puríssima](${fairsHubPath("ca")}).`;
  }
  if (locale === "es") {
    return `**Mercados de Navidad.** La 45ª Fira de l'Avet de Espinelves (Osona) es del 28 de noviembre al 8 de diciembre de 2026, según el Ayuntamiento de Espinelves, y el Mercat Medieval de Vic empieza el 5 de diciembre, según la agenda del Ayuntamiento de Vic (consultad el programa antes de ir). La Fira de Santa Llúcia de Barcelona es **${when}**, de ${h(sl.open)} a ${h(sl.close)} h, en la avenida de la Catedral, según la [Agenda Cultural de la Generalitat](${sl.url}): abierta todo el puente. Todos, en ${b2link("christmas", "es", "la guía de mercados de Navidad")}, y las ferias con fecha confirmada que abren este puente, pueblo por pueblo, en [ferias de Navidad del puente de la Purísima](${fairsHubPath("es")}).`;
  }
  return `**Christmas markets.** The 45th Fira de l'Avet in Espinelves (Osona) runs from 28 November to 8 December 2026, according to Espinelves town council, and the Vic Medieval Market starts on 5 December, according to Vic town council's listings (check the programme before you go). Barcelona's Fira de Santa Llúcia runs **${when}**, ${sl.open} to ${sl.close}, on Avinguda de la Catedral, according to the [Catalan government's cultural agenda](${sl.url}): open all through the long weekend. All of them are in ${b2link("christmas", "en", "our Christmas markets guide")}, and the markets with confirmed dates open this long weekend, town by town, in [Christmas markets over the Purísima long weekend](${fairsHubPath("en")}).`;
}

function bridgeMuseums(locale: Locale): string {
  const sunday = dayDate(BRIDGE_FIRST_SUNDAY, locale, false);
  if (locale === "ca") {
    return `**Museus gratis.** El ${sunday} és el primer diumenge del mes: el MNAC hi és gratuït amb entrada reservada en línia (de 10 a 15 h, segons el [museu](${MNAC_URL})), i també el Museu Picasso, amb reserva, i els centres del Museu d'Història de Barcelona (tret del de Park Güell), segons la [llista de l'Ajuntament](${CITY_MUSEUMS_URL}). Quins són gratis cada dia i on cal reservar, a ${b2link("museums", "ca", "museus gratis a Barcelona")}.`;
  }
  if (locale === "es") {
    return `**Museos gratis.** El ${sunday} es el primer domingo del mes: el MNAC es gratis con entrada reservada en línea (de 10 a 15 h, según el [museo](${MNAC_URL})), y también el Museu Picasso, con reserva, y los centros del Museu d'Història de Barcelona (salvo el de Park Güell), según la [lista del Ayuntamiento](${CITY_MUSEUMS_URL}). Cuáles son gratis cada día y dónde hay que reservar, en ${b2link("museums", "es", "museos gratis en Barcelona")}.`;
  }
  return `**Free museums.** ${sunday.charAt(0).toUpperCase()}${sunday.slice(1)} is the first Sunday of the month: the MNAC is free with a ticket booked online (10:00 to 15:00, according to the [museum](${MNAC_URL})), and so are the Picasso Museum, with booking, and the sites of the Barcelona History Museum (MUHBA, except Park Güell), according to the [City Council's list](${CITY_MUSEUMS_URL}). Which museums are free on each day, and where to book: ${b2link("museums", "en", "free museums in Barcelona")}.`;
}

/* -------------------------------------------------------------------------- */
/* Meta                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * 29 Nov 2026, OWNER EXCEPTION to the 28-day rule (owner, 29 Nov 01:10, "vull que fagis tot"; worker 14A,
 * docs/SEO_EXPERIMENTS.md): seoTitle + seoDescription from the 28 Nov audit ("Títols i descripcions nous"),
 * EN written to match. Facts from this file: 8 Dec 2026 is a Tuesday and a Catalonia-wide holiday (Ordre
 * EMT/66/2025), Monday 7 a local holiday in LOCAL_MONDAY_7.municipalities = 43 towns. H1, lead unchanged.
 */
export const DECEMBER_BRIDGE_META: Record<Locale, { path: string; title: string; seoTitle: string; seoDescription: string; excerpt: string }> = {
  ca: {
    path: "guies/pont-desembre-catalunya",
    title: "Pont de desembre 2026 a Catalunya: quins dies són festius, escoles i botigues",
    seoTitle: "Pont de la Puríssima 2026 a Catalunya: festiu dimarts 8",
    seoDescription:
      "Dimarts 8 de desembre és festiu a tot Catalunya; dilluns 7, només en 43 municipis. Taula dia a dia, quin dia demanar, escola i trànsit.",
    excerpt:
      "Quins dies són festius al desembre del 2026 a Catalunya, per què el 6 i el 7 no ho són, com fer pont, si hi ha escola i si obren les botigues.",
  },
  es: {
    path: "guias/puente-diciembre-cataluna",
    title: "Puente de diciembre 2026 en Cataluña: qué días son festivos, colegios y tiendas",
    seoTitle: "Puente de la Purísima 2026 en Cataluña: festivo el martes 8",
    seoDescription:
      "El martes 8 de diciembre es festivo en toda Cataluña; el lunes 7, solo en 43 municipios. Tabla día a día, qué día pedir, colegios y tráfico.",
    excerpt:
      "Qué días son festivos en diciembre de 2026 en Cataluña, por qué el 6 y el 7 no lo son, cómo hacer puente, si hay colegio y si abren las tiendas.",
  },
  en: {
    path: "guides/december-long-weekend-catalonia",
    title: "December 2026 long weekend in Catalonia: which days are public holidays",
    seoTitle: "December long weekend 2026, Catalonia: holiday Tuesday 8",
    seoDescription:
      "Tuesday 8 December is a public holiday across Catalonia; Monday 7, only in 43 towns. Day-by-day table, which day to take off, schools and traffic.",
    excerpt:
      "Which days are public holidays in Catalonia in December 2026, why the 6th and 7th are not, how to make a long weekend, schools and shops.",
  },
};

/* -------------------------------------------------------------------------- */
/* Body                                                                       */
/* -------------------------------------------------------------------------- */

const RELATED = ["christmas", "shops", "workCalendar", "holidayToday", "christmasBarcelona", "pessebres", "snowNow", "ski", "marato"] as const;

function dayTable(locale: Locale): Block {
  const caption = { ca: "El pont i el Nadal del 2026 a Catalunya, dia a dia", es: "El puente y la Navidad de 2026 en Cataluña, día a día", en: "The bridge and Christmas 2026 in Catalonia, day by day" }[locale];
  const headers = { ca: ["Dia", "Què és a Catalunya"], es: ["Día", "Qué es en Cataluña"], en: ["Day", "What it is in Catalonia"] }[locale];
  const note = {
    ca: "Font: Ordre EMT/66/2025 (DOGC del 6 de maig de 2025). A cada municipi s'hi sumen les seves dues festes locals.",
    es: "Fuente: Orden EMT/66/2025 (DOGC del 6 de mayo de 2025). En cada municipio se suman sus dos fiestas locales.",
    en: "Source: Order EMT/66/2025 (DOGC, 6 May 2025). Each town adds its own two local holidays.",
  }[locale];
  return table(caption, headers, dayRows(locale), note);
}

function optionTable(locale: Locale): Block {
  const caption = { ca: "Quants dies seguits de festa surten", es: "Cuántos días seguidos de fiesta salen", en: "How many days off in a row" }[locale];
  const headers = { ca: ["Dies que demanes", "Festa seguida", "Dates"], es: ["Días que pides", "Fiesta seguida", "Fechas"], en: ["Leave you book", "Days off in a row", "Dates"] }[locale];
  const note = {
    ca: "Càlcul de CatalunyaInfo per a una setmana de dilluns a divendres, amb els festius de tot Catalunya. No inclou festes locals ni substitueix el calendari de la teva empresa.",
    es: "Cálculo de CatalunyaInfo para una semana de lunes a viernes, con los festivos de toda Cataluña. No incluye fiestas locales ni sustituye el calendario de tu empresa.",
    en: "CatalunyaInfo's calculation for a Monday-to-Friday week, using the Catalonia-wide holidays. It leaves out local holidays and does not replace your employer's calendar.",
  }[locale];
  return table(caption, headers, optionRows(locale), note);
}

/**
 * 12 Nov 2026: the Spanish edition ranks 4-7 for Spain-wide queries with no
 * place name ("puente de diciembre 2026" 1,018 impressions in 10 days at 6.8,
 * "puente de la purisima 2026" 353 at 5.1, "festivos diciembre 2026" 285 at
 * 4.5, almost no clicks), and its only link to the Spain-wide page sat in the
 * sixth section. Readers outside Catalonia get that link right under the
 * answer. Same facts as the "rest of Spain" section (BOE-A-2025-21667).
 */
export const OUTSIDE_CATALONIA_TITLE: Record<Locale, string> = {
  ca: "No vius a Catalunya?",
  es: "¿No vives en Cataluña?",
  en: "Not in Catalonia?",
};

export function outsideCataloniaCallout(locale: Locale): Block {
  const regions = joinList(MONDAY_7_REGIONS[locale], locale);
  const text = {
    ca: `A ${regions}, el dilluns 7 sí que és festiu i el pont del dissabte 5 al dimarts 8 surt sense demanar cap dia. Tens ${b2link("decemberBridgeSpain", "ca", "els festius del pont de desembre 2026 a cada comunitat")}, amb Nadal i Reis.`,
    es: `En ${regions}, el lunes 7 sí es festivo y el puente del sábado 5 al martes 8 sale sin pedir ningún día. Tienes ${b2link("decemberBridgeSpain", "es", "los festivos del puente de diciembre 2026 en cada comunidad")}, con Navidad y Reyes.`,
    en: `In ${regions}, Monday the 7th is a public holiday, so the Saturday 5 to Tuesday 8 break comes without booking a day. See ${b2link("decemberBridgeSpain", "en", "the December 2026 bridge holidays in every region of Spain")}, with Christmas and Epiphany.`,
  }[locale];
  return callout("info", OUTSIDE_CATALONIA_TITLE[locale], text);
}

/**
 * 25 Nov 2026 (docs/SEO_EXPERIMENTS.md): the searchers' own words as a short
 * section under the first screen. GSC 22-24 Nov: "puente de la purisima 2026"
 * (341 impressions, position 5.6, 0 clicks), "puente de diciembre 2026"
 * (245, 7.7, 0 clicks). Same facts as the lead and the key facts (Ordre
 * EMT/66/2025; BOE-A-2025-21667 for the territories with Monday 7); the
 * dates come from BRIDGE_DAYS through runWords. Body only.
 */
export function purisimaH2(locale: Locale, bridge: Run): Block[] {
  const run = cap(runWords(bridge, locale));
  if (locale === "ca") {
    return h2(
      "Quan és el pont de la Puríssima del 2026 (Constitució i Immaculada)?",
      `**${run}, si demanes el dilluns 7.** A Catalunya l'únic festiu és el dimarts 8, la Puríssima o Immaculada; el diumenge 6, Dia de la Constitució, no passa al dilluns (sí que hi passa a Madrid, Andalusia o Astúries, entre d'altres). Al pont de la Constitució i la Immaculada, doncs, cal demanar un dia.`,
    );
  }
  if (locale === "es") {
    return h2(
      "¿Cuándo es el puente de la Purísima de 2026 (Constitución e Inmaculada)?",
      `**${run}, si pides el lunes 7.** En Cataluña el único festivo es el martes 8, la Purísima o Inmaculada; el domingo 6, Día de la Constitución, no pasa al lunes (sí pasa en Madrid, Andalucía o Asturias, entre otras). En el puente de la Constitución y la Inmaculada, por tanto, hay que pedir un día.`,
    );
  }
  return h2(
    "When is the December 2026 puente de la Purísima (Constitution Day and Immaculate Conception)?",
    `**${run}, if you take Monday the 7th off.** In Catalonia the only holiday is Tuesday the 8th, the Immaculate Conception (la Purísima); Sunday the 6th, Constitution Day, is not moved to the Monday here (it is in Madrid, Andalusia and Asturias, among others). So this puente needs one day of leave.`,
  );
}

export function buildDecemberBridgeBody(locale: Locale): Block[] {
  const regions = joinList(MONDAY_7_REGIONS[locale], locale);
  const n = LOCAL_MONDAY_7.municipalities;
  const examples = joinList(LOCAL_MONDAY_7.examples, locale, true);
  const bridge = runAround(BRIDGE_DAYS.immaculada, [BRIDGE_DAYS.monday]);
  // 26 Nov 2026: Barcelona said in the key facts and the FAQ, from the holiday snapshot (barcelona-dec7.ts).
  const bcnWorking = !barcelonaDec7().holiday;

  if (locale === "ca") {
    return [
      lead(
        `**El pont de la Puríssima del 2026 té, a Catalunya, un únic festiu: el dimarts 8 de desembre (la Puríssima o Immaculada).** El 6 de desembre, Dia de la Constitució, cau en diumenge i no és al calendari de festes laborals de Catalunya, i el dilluns 7 és un dia feiner: per tenir ${bridge.days} dies seguits, ${runWords(bridge, "ca")}, cal demanar el dilluns 7.`,
      ),
      keyFacts("El pont de desembre del 2026, d'un cop d'ull", [
        // 4 Dec 2026 (41A): "festivos diciembre 2026 cataluña" (pos. 6.6 here, no click): the month's other two holidays in the first fact (Ordre EMT/66/2025).
        { label: "Festiu a tot Catalunya", value: "Dimarts 8 de desembre (la Puríssima o Immaculada). La resta de festius del desembre: divendres 25 (Nadal) i dissabte 26 (Sant Esteve; a l'Aran, no)" },
        { label: "Diumenge 6 de desembre", value: "No és festiu a Catalunya: el Dia de la Constitució cau en diumenge i no es passa al dilluns" },
        { label: "Dilluns 7 de desembre", value: `Feiner${bcnWorking ? ", també a Barcelona," : ""} excepte als ${n} municipis que hi tenen festa local` },
        { label: "Per fer pont", value: `Demanar el dilluns 7: ${bridge.days} dies, ${runWords(bridge, "ca")}` },
        { label: "Escoles", value: "El dia 8 no hi ha classe; el 7 depèn de cada escola" },
        { label: "Botigues", value: "Poden obrir el diumenge 6 i el dimarts 8 a Barcelona i als municipis sense dies propis; el dilluns 7, horari habitual, llevat dels municipis on és festa local" },
      ]),
      callout(
        "official",
        "D'on surten aquestes dates",
        "Del calendari oficial de festes laborals del 2026, l'Ordre EMT/66/2025 (DOGC del 6 de maig de 2025), que fixa dotze festius a tot Catalunya; del desembre, només el 8, el 25 i el 26. L'hem tornat a llegir al DOGC el 23 de novembre de 2026 i no ha estat modificada.",
      ),
      outsideCataloniaCallout("ca"),
      ...purisimaH2("ca", bridge),
      ...h2(
        "Quins dies són festius al desembre del 2026 a Catalunya?",
        "Tres: el **dimarts 8** (la Immaculada), el **divendres 25** (Nadal) i el **dissabte 26** (Sant Esteve). A l'Aran, el 26 de desembre no és festiu: el substitueix la Festa d'Aran, el 17 de juny.",
      ),
      dayTable("ca"),
      ...h2(
        "El 6 de desembre és festiu a Catalunya el 2026?",
        "No. El Dia de la Constitució cau en diumenge, i l'ordre que fixa el calendari laboral de Catalunya del 2026 no l'inclou ni el passa al dilluns. Dels dotze festius de l'any, l'únic d'aquella setmana és el dimarts 8.",
        "Quan una festa nacional cau en diumenge, cada comunitat autònoma pot fer festa el dilluns següent o, en lloc d'això, afegir al seu calendari una festa pròpia. Catalunya no ha posat el dilluns 7 al seu.",
      ),
      ...h2(
        "El 7 de desembre és festiu a Catalunya?",
        `No a tot Catalunya: és un dilluns feiner. Sí que és **festa local a ${n} municipis**, com ${examples}, segons l'Ordre EMT/208/2025 (DOGC del 17 de desembre de 2025). Alguns nuclis de població, com Escaladei i Escart, també en fan festa. Barcelona no hi és: les seves festes locals del 2026 són el 25 de maig i el 24 de setembre.`,
        `Per saber si el teu municipi en fa festa, mira ${dec7Link("ca", "la llista de municipis on el 7 de desembre és festa local")} o busca'l a ${sibling("local", "ca", "les festes locals de cada municipi")}.`,
      ),
      ...h2(
        "Com fer pont al desembre del 2026: quins dies demanar",
        "Si treballes de dilluns a divendres, aquestes són les combinacions que deixa el calendari. És un càlcul nostre, no un dret: les vacances s'han de demanar i pactar amb l'empresa, i els torns i els convenis ho poden canviar tot.",
      ),
      optionTable("ca"),
      ...paras(
        "Sense demanar cap dia, el dimarts 8 queda sol entre dos dies feiners. Per Nadal no cal demanar res per tenir tres dies: el 25 és divendres i el 26, dissabte.",
        nextDecemberLine("ca"),
      ),
      ...nextBridgesBlocks("ca"),
      ...h2(
        "I a la resta d'Espanya? On el dilluns 7 sí que és festiu",
        `Segons la relació de festes laborals del 2026 que va publicar el BOE el 28 d'octubre de 2025, el dilluns 7 de desembre és festiu a ${regions}. A Catalunya no, i tampoc a les Illes Balears, les Canàries, Castella-la Manxa, Galícia, Navarra, el País Basc, la Comunitat Valenciana ni Ceuta. El dimarts 8 és festiu a tot Espanya.`,
        `Per això, en aquelles comunitats el pont del dissabte 5 al dimarts 8 surt sense demanar cap dia, i a Catalunya no. Si viatges o tens família en una altra comunitat, compta amb el seu calendari, no amb el català: la taula de totes les comunitats, amb Nadal i Reis, és a ${b2link("decemberBridgeSpain", "ca", "els festius del pont de desembre a Espanya, comunitat per comunitat")}.`,
      ),
      ...h2(
        "Hi ha escola el 7 i el 8 de desembre?",
        "**El dimarts 8, no.** L'Ordre EDF/66/2026, que fixa el calendari escolar, diu que són festius els dies que determina el calendari laboral del Departament d'Empresa i Treball i els dos dies de festa local del municipi. On el 7 és festa local, tampoc no hi ha classe.",
        `**El dilluns 7, depèn de l'escola.** L'ordre no el fa festiu, però cada centre pot «establir quatre dies festius de lliure disposició», repartits entre els tres trimestres, i els consells escolars municipals han de fixar els que convindria que fessin tots els centres del municipi. A **Barcelona**, el Consell d'Educació Municipal proposa el dilluns 7 de desembre de 2026, «pont del 8 de desembre», en la proposta aprovada el 10 de juny de 2026. És una proposta de ciutat: cada escola decideix. ${schoolFreeDaysLine("ca")}`,
        `Les vacances de Nadal del curs 2026-2027 van del 22 de desembre de 2026 al 7 de gener de 2027, tots dos inclosos. Tot el curs, al ${sibling("school", "ca", "calendari escolar 2026-2027")}.`,
      ),
      ...h2(
        "Obren les botigues el 6 i el 8 de desembre?",
        `A Barcelona poden obrir els dos dies. El diumenge 6 és un dels vuit dies d'obertura del calendari comercial general del 2026 (Ordre EMT/77/2025), i el dimarts 8 és un dels dos que hi afegeix Barcelona (Resolució EMT/4342/2025). Als municipis que no van comunicar dies propis, el 8 de desembre també és dia d'obertura per defecte. Alguns ajuntaments n'han canviat alguna data: el detall, municipi per municipi, és a ${b2link("shops", "ca", "quan obren les botigues els diumenges i festius a Catalunya")}.`,
        "Poder obrir no vol dir que obrin: cada botiga decideix. Les que la llei de comerç exclou de l'horari general (forns i pastisseries, botigues de conveniència, farmàcies...) poden obrir igualment.",
      ),
      ...trafficBlocks("bridge", "ca"),
      ...h2(
        "Què fer el pont de desembre del 2026",
        "Algunes idees amb data oficial i les guies on les seguim:",
      ),
      list(
        bridgeMarkets("ca"),
        bridgeMuseums("ca"),
        `**Pessebres vivents.** El calendari, amb les dates de cada un quan les publiquen, és a ${b2link("pessebres", "ca", "la guia de pessebres vivents")}.`,
        `**Nadal a Barcelona.** Els llums, el pessebre de la plaça de Sant Jaume i què obre per les festes, a ${b2link("christmasBarcelona", "ca", "l'encesa de llums de Nadal a Barcelona")}.`,
        `**Neu i esquí.** Baqueira Beret ha ajornat l'obertura que tenia prevista per al dissabte 28 de novembre i anunciarà la nova data segons la neu (nota de l'estació del 24 de novembre de 2026); les estacions d'FGC marquen el 4 de desembre al calendari; cap obertura és segura fins que no hi ha neu. Mira ${b2link("snowNow", "ca", "si hi ha neu al Pirineu avui")} i ${b2link("ski", "ca", "les estacions d'esquí de Catalunya")}.`,
        `**El temps.** La previsió per al pont, poble per poble, és a la [predicció municipal del Meteocat](${FAIRS_BRIDGE_WEATHER.meteocat}), i els avisos per neu, vent o pluja, als [avisos de l'AEMET a Catalunya](${FAIRS_BRIDGE_WEATHER.aemetWarnings.ca}). Les mitjanes del desembre són a ${b2link("climate", "ca", "la guia del temps a Barcelona mes a mes")}.`,
      ),
      ...paras(
        `I el diumenge següent, 13 de desembre, és ${b2link("marato", "ca", "La Marató de 3Cat")}, dedicada enguany a les malalties neurodegeneratives i neuromusculars.`,
        `Tot el mes a la ciutat, dia a dia (concerts, botigues obertes, metro i temps), és a ${b2link("barcelonaDecember", "ca", "què fer a Barcelona al desembre")}.`,
        `Després del pont venen els altres festius: el metro i els trens del 24 de desembre al 6 de gener, a ${b2link("christmasTransport", "ca", "transport per Nadal i Cap d'Any")}; la nit del 31, a ${b2link("newYear", "ca", "Cap d'Any a Barcelona")}, i la cavalcada del 5 de gener, a ${b2link("reis", "ca", "la Cavalcada de Reis 2027")}.`,
        calendarLine("ca"),
      ),
      faq([
        { question: "Hi ha pont al desembre del 2026 a Catalunya?", answer: `Només si demanes el dilluns 7. L'únic festiu és el dimarts 8; el diumenge 6 no és festiu a Catalunya. Amb el 7 lliure, el pont va ${runWords(bridge, "ca")}.` },
        { question: "Quan és el pont de la Puríssima del 2026?", answer: `La Puríssima (la Immaculada, 8 de desembre) cau en dimarts el 2026 i és festiu a tot Catalunya. Per fer pont cal demanar el dilluns 7, que a Catalunya és feiner llevat de ${n} municipis: així el pont va ${runWords(bridge, "ca")}.` },
        { question: "El 7 de desembre de 2026 és festiu a Catalunya?", answer: `No a tot Catalunya: és dia feiner. És festa local a ${n} municipis, com ${examples}. En canvi, sí que és festiu a Madrid o a Andalusia, que han passat al dilluns el festiu del 6.` },
        { question: barcelonaDec7Question("ca"), answer: barcelonaDec7Answer("ca") },
        { question: "El 6 de desembre de 2026 és festiu? Es passa al dilluns?", answer: "Cau en diumenge. A Catalunya no és festiu i no es passa al dilluns; en nou comunitats autònomes i a Melilla, sí: hi fan festa el dilluns 7." },
        { question: "Quins dies són festius al desembre del 2026 a Catalunya?", answer: "El dimarts 8 (la Immaculada), el divendres 25 (Nadal) i el dissabte 26 (Sant Esteve). A l'Aran, el 26 no és festiu." },
        { question: "Hi ha classe el 7 de desembre?", answer: "Depèn de l'escola: no és festiu escolar a tot Catalunya, però els centres poden fer-hi un dels seus quatre dies festius de lliure disposició. A Barcelona, el Consell d'Educació Municipal proposa que les escoles no facin classe aquell dia." },
        { question: "Obren les botigues el 8 de desembre a Barcelona?", answer: "Poden obrir: el dimarts 8 és un dels dos dies que Barcelona afegeix al calendari comercial del 2026. El diumenge 6 també és dia d'obertura." },
        nextBridgeFaq("ca"),
      ]),
      ...paras(verifiedLine("ca", BRIDGE_VERIFIED)),
      ...b2Related([...RELATED], "ca"),
    ];
  }

  if (locale === "es") {
    return [
      lead(
        `**El puente de la Purísima de 2026 tiene, en Cataluña, un único festivo: el martes 8 de diciembre (la Purísima o Inmaculada).** El 6 de diciembre, Día de la Constitución, cae en domingo y no está en el calendario de fiestas laborales de Cataluña, y el lunes 7 es laborable: para tener ${bridge.days} días seguidos, ${runWords(bridge, "es")}, hay que pedir el lunes 7.`,
      ),
      keyFacts("El puente de diciembre de 2026, de un vistazo", [
        // 4 Dec 2026 (41A): "festivos diciembre 2026 cataluña" (pos. 6.6 here, no click): the month's other two holidays in the first fact (Orden EMT/66/2025).
        { label: "Festivo en toda Cataluña", value: "Martes 8 de diciembre (la Purísima o Inmaculada). El resto de festivos de diciembre: viernes 25 (Navidad) y sábado 26 (San Esteban; en Arán, no)" },
        { label: "Domingo 6 de diciembre", value: "No es festivo en Cataluña: el Día de la Constitución cae en domingo y no se pasa al lunes" },
        { label: "Lunes 7 de diciembre", value: `Laborable${bcnWorking ? ", también en Barcelona," : ""} salvo en los ${n} municipios que tienen fiesta local` },
        { label: "Para hacer puente", value: `Pedir el lunes 7: ${bridge.days} días, ${runWords(bridge, "es")}` },
        { label: "Colegios", value: "El día 8 no hay clase; el 7 depende de cada centro" },
        { label: "Tiendas", value: "Pueden abrir el domingo 6 y el martes 8 en Barcelona y en los municipios sin días propios; el lunes 7, horario habitual, salvo donde es fiesta local" },
      ]),
      callout(
        "official",
        "De dónde salen estas fechas",
        "Del calendario oficial de fiestas laborales de 2026, la Orden EMT/66/2025 (DOGC del 6 de mayo de 2025), que fija doce festivos en toda Cataluña; de diciembre, solo el 8, el 25 y el 26. La hemos vuelto a leer en el DOGC el 23 de noviembre de 2026 y no ha sido modificada.",
      ),
      outsideCataloniaCallout("es"),
      ...purisimaH2("es", bridge),
      ...h2(
        "¿Qué días son festivos en diciembre de 2026 en Cataluña?",
        "Tres: el **martes 8** (la Inmaculada), el **viernes 25** (Navidad) y el **sábado 26** (San Esteban). En Arán, el 26 de diciembre no es festivo: lo sustituye la Fiesta de Arán, el 17 de junio.",
      ),
      dayTable("es"),
      ...h2(
        "¿El 6 de diciembre es festivo en Cataluña en 2026?",
        "No. El Día de la Constitución cae en domingo, y la orden que fija el calendario laboral de Cataluña de 2026 no lo incluye ni lo pasa al lunes. De los doce festivos del año, el único de esa semana es el martes 8.",
        "Cuando una fiesta nacional cae en domingo, cada comunidad autónoma puede dar fiesta el lunes siguiente o, en su lugar, añadir a su calendario una fiesta propia. Cataluña no ha puesto el lunes 7 en el suyo.",
      ),
      ...h2(
        "¿El 7 de diciembre es festivo en Cataluña?",
        `No en toda Cataluña: es un lunes laborable. Sí es **fiesta local en ${n} municipios**, como ${examples}, según la Orden EMT/208/2025 (DOGC del 17 de diciembre de 2025). Algunos núcleos de población, como Escaladei y Escart, también tienen fiesta. Barcelona no está entre ellos: sus fiestas locales de 2026 son el 25 de mayo y el 24 de septiembre.`,
        `Para saber si tu municipio tiene fiesta, mira ${dec7Link("es", "la lista de municipios donde el 7 de diciembre es fiesta local")} o búscalo en ${sibling("local", "es", "los festivos locales de cada municipio")}.`,
      ),
      ...h2(
        "Cómo hacer puente en diciembre de 2026: qué días pedir",
        "Si trabajas de lunes a viernes, estas son las combinaciones que deja el calendario. Es un cálculo nuestro, no un derecho: las vacaciones se piden y se pactan con la empresa, y los turnos y los convenios pueden cambiarlo todo.",
      ),
      optionTable("es"),
      ...paras(
        "Sin pedir ningún día, el martes 8 queda suelto entre dos laborables. En Navidad no hace falta pedir nada para tener tres días: el 25 es viernes y el 26, sábado.",
        nextDecemberLine("es"),
      ),
      ...nextBridgesBlocks("es"),
      ...h2(
        "¿Y en el resto de España? Dónde el lunes 7 sí es festivo",
        `Según la relación de fiestas laborales de 2026 que publicó el BOE el 28 de octubre de 2025, el lunes 7 de diciembre es festivo en ${regions}. En Cataluña no, y tampoco en Baleares, Canarias, Castilla-La Mancha, Galicia, Navarra, el País Vasco, la Comunidad Valenciana ni Ceuta. El martes 8 es festivo en toda España.`,
        `Por eso, en esas comunidades el puente del sábado 5 al martes 8 sale sin pedir ningún día, y en Cataluña no. Si viajas o tienes familia en otra comunidad, cuenta con su calendario, no con el catalán: la tabla de todas las comunidades, con Navidad y Reyes, está en ${b2link("decemberBridgeSpain", "es", "los festivos del puente de diciembre en España, comunidad por comunidad")}.`,
      ),
      ...h2(
        "¿Hay colegio el 7 y el 8 de diciembre?",
        "**El martes 8, no.** La Orden EDF/66/2026, que fija el calendario escolar, establece que son festivos los días que determina el calendario laboral del Departament d'Empresa i Treball y los dos días de fiesta local del municipio. Donde el 7 es fiesta local, tampoco hay clase.",
        `**El lunes 7, depende del centro.** La orden no lo hace festivo, pero cada centro puede fijar «quatre dies festius de lliure disposició» (cuatro días festivos de libre disposición), repartidos entre los tres trimestres, y los consejos escolares municipales deben fijar los que convendría que hicieran todos los centros del municipio. En **Barcelona**, el Consell d'Educació Municipal propone el lunes 7 de diciembre de 2026, «pont del 8 de desembre», en la propuesta aprobada el 10 de junio de 2026. Es una propuesta de ciudad: cada colegio decide. ${schoolFreeDaysLine("es")}`,
        `Las vacaciones de Navidad del curso 2026-2027 van del 22 de diciembre de 2026 al 7 de enero de 2027, ambos incluidos. Todo el curso, en ${sibling("school", "es", "el calendario escolar 2026-2027")}.`,
      ),
      ...h2(
        "¿Abren las tiendas el 6 y el 8 de diciembre?",
        `En Barcelona pueden abrir los dos días. El domingo 6 es uno de los ocho días de apertura del calendario comercial general de 2026 (Orden EMT/77/2025), y el martes 8 es uno de los dos que añade Barcelona (Resolución EMT/4342/2025). En los municipios que no comunicaron días propios, el 8 de diciembre también es día de apertura por defecto. Algunos ayuntamientos han cambiado alguna fecha: el detalle, municipio por municipio, está en ${b2link("shops", "es", "cuándo abren las tiendas los domingos y festivos en Cataluña")}.`,
        "Poder abrir no quiere decir que abran: cada tienda decide. Las que la ley de comercio excluye del horario general (panaderías y pastelerías, tiendas de conveniencia, farmacias...) pueden abrir igualmente.",
      ),
      ...trafficBlocks("bridge", "es"),
      ...h2(
        "Qué hacer en el puente de diciembre de 2026",
        "Algunas ideas con fecha oficial y las guías donde las seguimos:",
      ),
      list(
        bridgeMarkets("es"),
        bridgeMuseums("es"),
        `**Belenes vivientes.** El calendario, con las fechas de cada uno cuando se publican, está en ${b2link("pessebres", "es", "la guía de belenes vivientes")}.`,
        `**Navidad en Barcelona.** Las luces, el belén de la plaza de Sant Jaume y qué abre en las fiestas, en ${b2link("christmasBarcelona", "es", "el encendido de luces de Navidad en Barcelona")}.`,
        `**Nieve y esquí.** Baqueira Beret ha aplazado la apertura que tenía prevista para el sábado 28 de noviembre y anunciará la nueva fecha según la nieve (nota de la estación del 24 de noviembre de 2026); las estaciones de FGC marcan el 4 de diciembre en su calendario; ninguna apertura es segura hasta que hay nieve. Mira ${b2link("snowNow", "es", "si hay nieve en el Pirineo hoy")} y ${b2link("ski", "es", "las estaciones de esquí de Cataluña")}.`,
        `**El tiempo.** La previsión para el puente, pueblo por pueblo, está en la [predicción municipal del Meteocat](${FAIRS_BRIDGE_WEATHER.meteocat}), y los avisos por nieve, viento o lluvia, en los [avisos de la AEMET en Cataluña](${FAIRS_BRIDGE_WEATHER.aemetWarnings.es}). Las medias de diciembre están en ${b2link("climate", "es", "la guía del tiempo en Barcelona mes a mes")}.`,
      ),
      ...paras(
        `Y el domingo siguiente, 13 de diciembre, es ${b2link("marato", "es", "La Marató de 3Cat")}, dedicada este año a las enfermedades neurodegenerativas y neuromusculares.`,
        `Todo el mes en la ciudad, día a día (conciertos, tiendas abiertas, metro y tiempo), está en ${b2link("barcelonaDecember", "es", "qué hacer en Barcelona en diciembre")}.`,
        `Después del puente vienen los otros festivos: el metro y los trenes del 24 de diciembre al 6 de enero, en ${b2link("christmasTransport", "es", "transporte en Navidad y Nochevieja")}; la noche del 31, en ${b2link("newYear", "es", "Nochevieja en Barcelona")}, y la cabalgata del 5 de enero, en ${b2link("reis", "es", "la Cabalgata de Reyes 2027")}.`,
        calendarLine("es"),
      ),
      faq([
        { question: "¿Hay puente en diciembre de 2026 en Cataluña?", answer: `Solo si pides el lunes 7. El único festivo es el martes 8; el domingo 6 no es festivo en Cataluña. Con el 7 libre, el puente va ${runWords(bridge, "es")}.` },
        { question: "¿Cuándo es el puente de la Purísima de 2026?", answer: `La Purísima (la Inmaculada, 8 de diciembre) cae en martes en 2026 y es festivo en toda Cataluña. Para hacer puente hay que pedir el lunes 7, que en Cataluña es laborable salvo en ${n} municipios: así el puente va ${runWords(bridge, "es")}.` },
        { question: "¿El 7 de diciembre de 2026 es festivo en Cataluña?", answer: `No en toda Cataluña: es laborable. Es fiesta local en ${n} municipios, como ${examples}. En cambio, sí es festivo en Madrid o en Andalucía, que han pasado al lunes el festivo del 6.` },
        { question: barcelonaDec7Question("es"), answer: barcelonaDec7Answer("es") },
        { question: "¿El 6 de diciembre de 2026 es festivo? ¿Se pasa al lunes?", answer: "Cae en domingo. En Cataluña no es festivo y no se pasa al lunes; en nueve comunidades autónomas y en Melilla, sí: tienen fiesta el lunes 7." },
        { question: "¿Qué días son festivos en diciembre de 2026 en Cataluña?", answer: "El martes 8 (la Inmaculada), el viernes 25 (Navidad) y el sábado 26 (San Esteban). En Arán, el 26 no es festivo." },
        { question: "¿Hay clase el 7 de diciembre?", answer: "Depende del centro: no es festivo escolar en toda Cataluña, pero los centros pueden hacer ese día uno de sus cuatro días festivos de libre disposición. En Barcelona, el Consell d'Educació Municipal propone que los colegios no tengan clase ese día." },
        { question: "¿Abren las tiendas el 8 de diciembre en Barcelona?", answer: "Pueden abrir: el martes 8 es uno de los dos días que Barcelona añade al calendario comercial de 2026. El domingo 6 también es día de apertura." },
        nextBridgeFaq("es"),
      ]),
      ...paras(verifiedLine("es", BRIDGE_VERIFIED)),
      ...b2Related([...RELATED], "es"),
    ];
  }

  return [
    lead(
      `**The only public holiday of the December 2026 bridge (la Puríssima) in Catalonia is Tuesday 8 December, the Immaculate Conception.** 6 December, Constitution Day, falls on a Sunday and is not in Catalonia's holiday calendar, and Monday the 7th is a working day: to get ${bridge.days} days in a row, ${runWords(bridge, "en")}, you have to take Monday the 7th off.`,
    ),
    keyFacts("The December 2026 bridge at a glance", [
      // 4 Dec 2026 (41A): the month's other two holidays in the first fact (Order EMT/66/2025).
      { label: "Public holiday across Catalonia", value: "Tuesday 8 December (Immaculate Conception, la Puríssima). December's other holidays: Friday 25 (Christmas Day) and Saturday 26 (Sant Esteve; not in Aran)" },
      { label: "Sunday 6 December", value: "Not a holiday in Catalonia: Constitution Day falls on a Sunday and is not moved to the Monday" },
      { label: "Monday 7 December", value: `A working day${bcnWorking ? ", Barcelona included," : ""} except in the ${n} towns that have a local holiday` },
      { label: "For a long weekend", value: `Take Monday the 7th off: ${bridge.days} days, ${runWords(bridge, "en")}` },
      { label: "Schools", value: "No school on the 8th; the 7th depends on each school" },
      { label: "Shops", value: "May open on Sunday 6 and Tuesday 8 December in Barcelona and in towns without their own days; usual hours on Monday the 7th, except where it is a local holiday" },
    ]),
    callout(
      "official",
      "Where these dates come from",
      "The official 2026 holiday calendar, Order EMT/66/2025 (DOGC, Catalonia's official gazette, 6 May 2025), which sets twelve holidays across Catalonia; in December, only the 8th, 25th and 26th. We re-read it in the DOGC on 23 November 2026; it has not been amended.",
    ),
    outsideCataloniaCallout("en"),
    ...purisimaH2("en", bridge),
    ...h2(
      "Which days are public holidays in Catalonia in December 2026?",
      "Three: **Tuesday 8** (Immaculate Conception), **Friday 25** (Christmas Day) and **Saturday 26** (Sant Esteve, St Stephen's Day). In Aran, 26 December is not a holiday: the Festa d'Aran on 17 June replaces it.",
    ),
    dayTable("en"),
    ...h2(
      "Is 6 December 2026 a public holiday in Catalonia?",
      "No. Constitution Day falls on a Sunday, and the order that sets Catalonia's 2026 holiday calendar neither includes it nor moves it to the Monday. Of the year's twelve holidays, the only one that week is Tuesday the 8th.",
      "When a national holiday falls on a Sunday, each autonomous community can give the following Monday off or add a holiday of its own to its calendar instead. Catalonia has not put Monday the 7th in its calendar.",
    ),
    ...h2(
      "Is 7 December a holiday in Catalonia?",
      `Not across Catalonia: it is an ordinary working Monday. It **is a local holiday in ${n} towns**, such as ${examples}, according to Order EMT/208/2025 (DOGC, 17 December 2025). A few villages within other municipalities, such as Escaladei and Escart, have the day off too. Barcelona is not one of them: its 2026 local holidays are 25 May and 24 September.`,
      `To check your own town, see ${dec7Link("en", "the towns where 7 December is a local holiday")} or look it up in ${sibling("local", "en", "local holidays for every town in Catalonia")}.`,
    ),
    ...h2(
      "How to make a long weekend of it: which days to take off",
      "If you work Monday to Friday, these are the combinations the calendar allows. They are our calculation, not an entitlement: leave has to be requested and agreed with your employer, and shifts or collective agreements can change everything.",
    ),
    optionTable("en"),
    ...paras(
      "Without booking anything, Tuesday the 8th is a single day off between two working days. At Christmas you get three days without booking any: the 25th is a Friday and the 26th a Saturday.",
      nextDecemberLine("en"),
    ),
    ...nextBridgesBlocks("en"),
    ...h2(
      "What about the rest of Spain? Where Monday the 7th is a holiday",
      `According to the national list of 2026 public holidays published in the BOE (Spain's official state gazette) on 28 October 2025, Monday 7 December is a holiday in ${regions}. Not in Catalonia, nor in the Balearic Islands, the Canary Islands, Castilla-La Mancha, Galicia, Navarre, the Basque Country, the Valencian Community or Ceuta. Tuesday the 8th is a holiday everywhere in Spain.`,
      `That is why in those regions the Saturday 5 to Tuesday 8 break comes without booking a day, and in Catalonia it does not. If you are travelling to or have family in another region, go by its calendar, not Catalonia's: every region's table, with Christmas and Epiphany, is in ${b2link("decemberBridgeSpain", "en", "the December bridge holidays in Spain, region by region")}.`,
    ),
    ...h2(
      "Is there school on 7 and 8 December?",
      "**Not on Tuesday the 8th.** Order EDF/66/2026, which sets the school calendar, says the school holidays are the days in the Department of Business and Labour's holiday calendar plus the town's two local holidays. Where the 7th is a local holiday, there is no school either.",
      `**On Monday the 7th, it depends on the school.** The order does not make it a holiday, but each school may set "quatre dies festius de lliure disposició" (four free-choice days off), spread over the three terms, and each town's school council proposes the days all its schools should ideally share. In **Barcelona**, the municipal education council (Consell d'Educació Municipal) proposes Monday 7 December 2026, "pont del 8 de desembre", in the proposal it approved on 10 June 2026. It is a city-wide recommendation and each school decides. ${schoolFreeDaysLine("en")}`,
      `Christmas holidays in the 2026-2027 school year run from 22 December 2026 to 7 January 2027 inclusive. The whole year is in ${sibling("school", "en", "the 2026-2027 school calendar")}.`,
    ),
    ...h2(
      "Are shops open on 6 and 8 December?",
      `In Barcelona they may open on both days. Sunday the 6th is one of the eight opening days in the general 2026 shopping calendar (Order EMT/77/2025), and Tuesday the 8th is one of the two Barcelona adds (Resolution EMT/4342/2025). In towns that did not send in their own days, 8 December is also an opening day by default. Some councils swapped a date: town-by-town details are in ${b2link("shops", "en", "when shops open on Sundays and holidays in Catalonia")}.`,
      "Being allowed to open does not mean every shop will: each decides. Shops the retail law exempts from the general hours (bakeries and cake shops, convenience stores, pharmacies...) can open anyway.",
    ),
    ...trafficBlocks("bridge", "en"),
    ...h2(
      "Things to do over the December 2026 bridge",
      "A few ideas with official dates, and the guides where we follow them:",
    ),
    list(
      bridgeMarkets("en"),
      bridgeMuseums("en"),
      `**Living nativity scenes.** The calendar, with each one's dates once published, is in ${b2link("pessebres", "en", "our living nativity scenes guide")}.`,
      `**Christmas in Barcelona.** The lights, the Plaça de Sant Jaume nativity scene and what is open over the holidays: ${b2link("christmasBarcelona", "en", "the Barcelona Christmas lights switch-on")}.`,
      `**Snow and skiing.** Baqueira Beret has postponed the opening it had planned for Saturday 28 November and will announce a new date depending on the snow (the resort's note of 24 November 2026); the FGC resorts show 4 December on their calendars; no opening is certain until the snow is there. Check ${b2link("snowNow", "en", "whether there is snow in the Pyrenees today")} and ${b2link("ski", "en", "Catalonia's ski resorts")}.`,
      `**Weather.** The forecast for the long weekend, town by town, is on [Meteocat's forecast by municipality](${FAIRS_BRIDGE_WEATHER.meteocat}), and snow, wind or rain warnings on [AEMET's warnings for Catalonia](${FAIRS_BRIDGE_WEATHER.aemetWarnings.en}). December averages are in ${b2link("climate", "en", "our Barcelona weather by month guide")}.`,
    ),
    ...paras(
      `And the following Sunday, 13 December, is ${b2link("marato", "en", "La Marató de 3Cat")}, the TV3 telethon, this year for neurodegenerative and neuromuscular diseases.`,
      `The whole month in the city, day by day (concerts, shop opening days, the metro and the weather), is in ${b2link("barcelonaDecember", "en", "Barcelona in December")}.`,
      `After the long weekend come the other holidays: the metro and trains from 24 December to 6 January are in ${b2link("christmasTransport", "en", "public transport at Christmas and New Year")}, the night of the 31st in ${b2link("newYear", "en", "New Year's Eve in Barcelona")}, and the 5 January parade in ${b2link("reis", "en", "the 2027 Three Kings parade")}.`,
      calendarLine("en"),
    ),
    faq([
      { question: "Is there a long weekend in December 2026 in Catalonia?", answer: `Only if you take Monday the 7th off. The only holiday is Tuesday the 8th; Sunday the 6th is not a holiday in Catalonia. With the 7th off, the break runs ${runWords(bridge, "en")}.` },
      { question: "When is the Puríssima long weekend in 2026?", answer: `La Puríssima (the Immaculate Conception, 8 December) falls on a Tuesday in 2026 and is a holiday across Catalonia. For a long weekend you have to take Monday the 7th off, a working day in Catalonia except in ${n} towns: the break then runs ${runWords(bridge, "en")}.` },
      { question: "Is 7 December 2026 a holiday in Catalonia?", answer: `Not across Catalonia: it is a working day. It is a local holiday in ${n} towns, such as ${examples}. It is, however, a holiday in Madrid or Andalusia, which moved the 6th to the Monday.` },
      { question: barcelonaDec7Question("en"), answer: barcelonaDec7Answer("en") },
      { question: "Is 6 December 2026 a public holiday? Is it moved to the Monday?", answer: "It falls on a Sunday. In Catalonia it is not a holiday and is not moved to the Monday; in nine autonomous communities and Melilla it is, with Monday the 7th off." },
      { question: "Which days are public holidays in Catalonia in December 2026?", answer: "Tuesday 8 (Immaculate Conception), Friday 25 (Christmas Day) and Saturday 26 (Sant Esteve). In Aran, the 26th is not a holiday." },
      { question: "Is there school on 7 December?", answer: "It depends on the school: it is not a school holiday across Catalonia, but schools may use one of their four free-choice days on it. In Barcelona, the municipal education council recommends that schools take that day off." },
      { question: "Are shops open on 8 December in Barcelona?", answer: "They may open: Tuesday the 8th is one of the two days Barcelona adds to its 2026 shopping calendar. Sunday the 6th is an opening day too." },
      nextBridgeFaq("en"),
    ]),
    ...paras(verifiedLine("en", BRIDGE_VERIFIED)),
    ...b2Related([...RELATED], "en"),
  ];
}

export const DECEMBER_BRIDGE: B2Article = {
  key: "decemberBridge",
  entryKey: "guide-december-bridge-catalonia",
  categoryKey: "calendar",
  sources: [...SOURCES, ...trafficSources("bridge")],
  // Reused from the manifest (no new photographs this round). Same alt and
  // caption as SHOPS's second image: media rows are keyed by file.
  heroKey: SHOPS.secondaryKey,
  heroAlt: SHOPS.secondaryAlt,
  heroCaption: SHOPS.secondaryCaption,
  verifiedAt: BRIDGE_VERIFIED,
  publishedAt: "2026-10-26T12:00:00+01:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [locale, { ...DECEMBER_BRIDGE_META[locale], blocks: buildDecemberBridgeBody(locale) }]),
  ) as B2Article["editions"],
};

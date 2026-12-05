import type { Locale } from "@/lib/i18n/config";
import { EXEMPT } from "@/lib/programmatic/holidays/christmas-opens";
import { joinList } from "@/lib/programmatic/holidays/names";
import { datePath } from "@/lib/programmatic/holidays/paths";
import { townPath } from "@/lib/programmatic/christmas-fairs/paths";
import { caAl, caDel, caEl } from "@/lib/programmatic/holidays/format";

import { SANTA_LLUCIA_2026 } from "./christmas";
import { ANNOUNCED_2026_27, shortCell, type DayKey } from "./christmas-transport";
import { BOQUERIA_HOLIDAY_OPENINGS_2026_27, BOQUERIA_HOURS, boqueriaHolidaysRow, type AnswerRow } from "./family-markets";
import { ANNOUNCED_2026, DAYS, PROGRAMME_2026_27, dateYear, dayDate, dayList, firaReisAnswer, span, type Announcements } from "./festive";
import { ANNOUNCED_2027 } from "./reis";
import { CHRISTMAS_SOURCES, LAW_CLOSING } from "./shops-christmas";

/**
 * 4 Dec 2026 (worker 45A): the answers a visitor searches for in December, as
 * rows for the "at a glance" boxes of the Barcelona Christmas, December, New
 * Year's Eve, January-February and La Boqueria guides (ca/es/en).
 *
 * Why: the English guides had ~33,000 impressions in 7 days at 0.75 % CTR
 * (GSC, late Nov-early Dec 2026), and the boxes on the first screen still gave
 * TMB's standing timetable with "TMB confirms in December", 2025 times for the
 * New Year's Eve show and no line on what opens on 25 December. Google's top 3
 * (read 4 Dec 2026) gave last season's dates (barcelonaurbana.com: metro on
 * 25 Dec "5am to midnight", Boqueria Sundays "6, 21 and 28 December and
 * 4 January", NYE "not announced yet"; headout.com: 2025 pages, no times).
 *
 * Every fact comes from the module that owns it; nothing is retyped here:
 *  - metro: christmas-transport.ts ANNOUNCED_2026_27.metro (TMB note, 4 Dec 2026);
 *    a day TMB's note does not cover falls back to shortCell (standing timetable,
 *    labelled so);
 *  - shops: shops-christmas.ts LAW_CLOSING + CHRISTMAS_SOURCES.retailLaw; the
 *    exempt shops sentence from christmas-opens.ts (EXEMPT);
 *  - La Boqueria: family-markets.ts (IMMB, read 4 Dec 2026);
 *  - New Year's Eve show and the parade: festive.ts ANNOUNCED_2026 (barcelona.cat,
 *    4 Dec 2026) and reis.ts ANNOUNCED_2027 (the Kings' arrival);
 *  - Plaça de Nadal and Fira de Reis: festive.ts PROGRAMME_2026_27 (4 Dec 2026);
 *  - Santa Llúcia: christmas.ts SANTA_LLUCIA_2026 (Agenda Cultural).
 * A row whose data is missing (null) is left out rather than guessed.
 */

export type AnswerKey =
  | "metroChristmas"
  | "metroNewYear"
  | "metroReis"
  | "openChristmas"
  | "openNewYear"
  | "openReis"
  | "newYearShow"
  | "parade"
  | "placaNadal"
  | "fairs"
  | "firaReis"
  | "boqueriaHolidays";

export type { AnswerRow };

/** "5:00 to 2:00": TMB's 2026-27 note for the day, else the standing timetable as christmas-transport labels it. */
export function metroShort(day: DayKey, locale: Locale): string {
  return ANNOUNCED_2026_27.metro?.short?.[day]?.[locale] ?? shortCell("metro", day, locale);
}

/** "[TMB, 4 December 2026](…)" when TMB's 2026-27 note is in, else "". */
function tmbSource(locale: Locale): string {
  const slot = ANNOUNCED_2026_27.metro;
  if (!slot) return "";
  const on = dateYear(slot.published ?? slot.read, locale);
  return { ca: ` ([nota de TMB ${caDel(on)}](${slot.url}))`, es: ` ([nota de TMB del ${on}](${slot.url}))`, en: ` ([TMB note, ${on}](${slot.url}))` }[locale];
}

/** "25 de desembre", "25 de diciembre", "25 December". */
const dm = (iso: string, locale: Locale) => dayDate(iso, locale, false).replace(/^\S+ /, "");

function metroRow(locale: Locale, focus: DayKey, others: readonly DayKey[]): AnswerRow {
  const label = {
    christmas: { ca: "Funciona el metro el dia de Nadal?", es: "¿Funciona el metro el día de Navidad?", en: "Is the metro open on Christmas Day?" },
    newYearsEve: { ca: "Funciona el metro la nit de Cap d'Any?", es: "¿Funciona el metro en Nochevieja?", en: "Is the metro open on New Year's Eve?" },
    reisEve: { ca: "Funciona el metro per Reis?", es: "¿Funciona el metro en Reyes?", en: "Is the metro open at Three Kings?" },
  }[focus as "christmas" | "newYearsEve" | "reisEve"][locale];
  const first = `${{ ca: "Sí", es: "Sí", en: "Yes" }[locale]}. ${capFirst(dayDate(DAYS[focus], locale, false))}: ${metroShort(focus, locale)}`;
  const rest = others.map((d) => `${dm(DAYS[d], locale)}: ${metroShort(d, locale)}`).join("; ");
  return { label, value: `${first}.${rest ? ` ${rest}.` : ""}${tmbSource(locale)}` };
}

/** Catalan "el divendres 25 de desembre" (no elision needed before a weekday name). */
const caEl2 = (s: string) => `el ${s}`;

function openRow(locale: Locale, days: readonly string[], metroDays: readonly DayKey[]): AnswerRow {
  const list = dayList(days, locale);
  const label = { ca: `Què obre ${days.length > 1 ? `els dies ${list}` : caEl(list)}?`, es: `¿Qué abre ${days.length > 1 ? "los días" : "el"} ${list}?`, en: `What's open on ${list}?` }[locale];
  const allLaw = days.every((d) => (LAW_CLOSING as readonly string[]).includes(d));
  const law = CHRISTMAS_SOURCES.retailLaw.url;
  const shops = allLaw
    ? {
        ca: `Les botigues d'horari general tanquen per llei ([Llei 18/2017, art. 36.2.d](${law})). ${EXEMPT.ca}`,
        es: `Las tiendas de horario general cierran por ley ([Ley 18/2017, art. 36.2.d](${law})). ${EXEMPT.es}`,
        en: `Shops on the general timetable must close by law ([Llei 18/2017, art. 36.2.d](${law})). ${EXEMPT.en}`,
      }[locale]
    : "";
  const boqOpen = days.filter((d) => (BOQUERIA_HOLIDAY_OPENINGS_2026_27 as readonly string[]).includes(d));
  const season = dayList(BOQUERIA_HOLIDAY_OPENINGS_2026_27, locale);
  const { from, to } = BOQUERIA_HOURS;
  const boq = boqOpen.length
    ? { ca: `La Boqueria obre de ${from} a ${to}.`, es: `La Boqueria abre de ${from} a ${to}.`, en: `La Boqueria opens ${from} to ${to}.` }[locale]
    : {
        ca: `La Boqueria tanca (aquest Nadal obre els dies ${season}, de ${from} a ${to}).`,
        es: `La Boqueria cierra (esta Navidad abre los días ${season}, de ${from} a ${to}).`,
        en: `La Boqueria is closed (this Christmas it opens on ${season}, ${from} to ${to}).`,
      }[locale];
  const metro = metroDays.map((d) => `${dm(DAYS[d], locale)} ${metroShort(d, locale)}`).join(", ");
  const metroText = { ca: `Metro: ${metro}.`, es: `Metro: ${metro}.`, en: `Metro: ${metro}.` }[locale];
  const links = days.map((d) => `[${dm(d, locale)}](${datePath(locale, d)})`);
  const more = { ca: `Dia a dia: ${joinList(links, "ca")}.`, es: `Día a día: ${joinList(links, "es")}.`, en: `Day by day: ${joinList(links, "en")}.` }[locale];
  return { label, value: [shops, boq, metroText, more].filter(Boolean).join(" ") };
}

function newYearShowRow(locale: Locale, facts: Announcements): AnswerRow | null {
  const a = facts.newYearShow;
  if (!a || !a.place) return null;
  const label = { ca: "On es veu Cap d'Any?", es: "¿Dónde ver las campanadas?", en: "Where to watch New Year's Eve?" }[locale];
  const times = a.endTime ? { ca: `de ${a.time} a ${a.endTime}`, es: `de ${a.time} a ${a.endTime}`, en: `${a.time} to ${a.endTime}` }[locale] : { ca: `a les ${a.time}`, es: `a las ${a.time}`, en: `at ${a.time}` }[locale];
  const free = a.free ? { ca: ", gratuït i sense límit d'aforament", es: ", gratis y sin límite de aforo", en: ", free, with no capacity limit" }[locale] : "";
  const day = dayDate(a.date, locale, false);
  const value = {
    ca: `${capFirst(a.place.ca)}, ${caEl2(day)}, ${times}: espectacle de pirotècnia i drons${free} ([Ajuntament](${a.url})). Metro: ${metroShort("newYearsEve", "ca")}.`,
    es: `${capFirst(a.place.es)}, el ${day}, ${times}: espectáculo de pirotecnia y drones${free} ([Ayuntamiento](${a.url})). Metro: ${metroShort("newYearsEve", "es")}.`,
    en: `${a.place.en}, ${day}, ${times}: fireworks and drones${free} ([City Council](${a.url})). Metro: ${metroShort("newYearsEve", "en")}.`,
  }[locale];
  return { label, value };
}

function paradeRow(locale: Locale, facts: Announcements): AnswerRow | null {
  const a = facts.cavalcada;
  if (!a || !a.time) return null;
  const arrival = ANNOUNCED_2027.barcelona?.arrival;
  const arr = arrival?.time
    ? { ca: `; els Reis arriben per mar a les ${arrival.time} (${arrival.place})`, es: `; los Reyes llegan por mar a las ${arrival.time} (${arrival.place})`, en: `; the Kings arrive by sea at ${arrival.time} (${arrival.place})` }[locale]
    : "";
  const place = a.place ? ` ${a.place[locale]}` : "";
  const day = dayDate(a.date, locale, false);
  return {
    label: { ca: "Quan és la Cavalcada de Reis?", es: "¿Cuándo es la Cabalgata de Reyes?", en: "When is the Three Kings parade?" }[locale],
    value: {
      ca: `${capFirst(day)}, a les ${a.time},${place}${arr}.`,
      es: `${capFirst(day)}, a las ${a.time},${place}${arr}.`,
      en: `${day}, ${a.time},${place}${arr}.`,
    }[locale],
  };
}

function placaNadalRow(locale: Locale): AnswerRow {
  const p = PROGRAMME_2026_27.placaNadal;
  return {
    label: "La Plaça de Nadal",
    value: {
      ca: `A la ${p.place.ca}, ${span(p.from, p.to, "ca")}, ${p.hours.ca}: espectacles familiars, circ, dansa i concerts ([programa](${p.url})).`,
      es: `En la ${p.place.es}, ${span(p.from, p.to, "es")}, ${p.hours.es}: espectáculos familiares, circo, danza y conciertos ([programa](${p.url})).`,
      en: `In ${p.place.en}, ${span(p.from, p.to, "en")}, ${p.hours.en}: family shows, circus, dance and concerts ([programme](${p.url})).`,
    }[locale],
  };
}

function firaReisPhrase(locale: Locale): string {
  const f = PROGRAMME_2026_27.firaReis;
  return {
    ca: `la Fira de Reis, a la ${f.place.ca}, ${span(f.from, f.to, "ca")}, ${f.hours.ca}`,
    es: `la Fira de Reis, en la ${f.place.es}, ${span(f.from, f.to, "es")}, ${f.hours.es}`,
    en: `the Fira de Reis on the ${f.place.en}, ${span(f.from, f.to, "en")}, ${f.hours.en}`,
  }[locale];
}

function fairsRow(locale: Locale): AnswerRow {
  const s = SANTA_LLUCIA_2026;
  const hours = s.hours ? { ca: `, de ${s.hours.open} a ${s.hours.close}`, es: `, de ${s.hours.open} a ${s.hours.close}`, en: `, ${s.hours.open} to ${s.hours.close}` }[locale] : "";
  const page = townPath(locale, "barcelona");
  return {
    label: { ca: "Fires de Nadal", es: "Mercados de Navidad", en: "Christmas markets" }[locale],
    value: {
      ca: `Santa Llúcia, davant de la Catedral, fins ${caAl(dm(s.to, "ca"))}${hours}; ${firaReisPhrase("ca")} ([web de Nadal](${PROGRAMME_2026_27.firaReis.url})). Totes, amb horaris: [fires de Nadal a Barcelona](${page}).`,
      es: `Santa Llúcia, frente a la Catedral, hasta el ${dm(s.to, "es")}${hours}; ${firaReisPhrase("es")} ([web de Navidad](${PROGRAMME_2026_27.firaReis.url})). Todos, con horarios: [mercados de Navidad en Barcelona](${page}).`,
      en: `Santa Llúcia, in front of the Cathedral, until ${dm(s.to, "en")}${hours}; ${firaReisPhrase("en")} ([Christmas site](${PROGRAMME_2026_27.firaReis.url})). All of them, with hours: [Christmas markets in Barcelona](${page}).`,
    }[locale],
  };
}

/**
 * 5 Dec 2026 (worker 47C): the row now carries the council's daily hours, stall count and free entry
 * (festive.ts firaReisAnswer, activity page re-read 5 Dec 2026) and links every market with its hours.
 */
function firaReisRow(locale: Locale): AnswerRow {
  const row = firaReisAnswer(locale);
  const page = townPath(locale, "barcelona");
  const more = { ca: `Totes les fires: [fires de Nadal a Barcelona](${page}).`, es: `Todos los mercados: [mercados de Navidad en Barcelona](${page}).`, en: `Every market: [Christmas markets in Barcelona](${page}).` }[locale];
  return { label: row.label, value: `${row.value} ${more}` };
}

const capFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The rows for `keys`, in that order; a row whose data is not published is left out. */
export function christmasAnswerRows(locale: Locale, keys: readonly AnswerKey[], facts: Announcements = ANNOUNCED_2026): AnswerRow[] {
  const out: AnswerRow[] = [];
  for (const key of keys) {
    const row: AnswerRow | null =
      key === "metroChristmas"
        ? metroRow(locale, "christmas", ["christmasEve", "santEsteve", "newYearsEve"])
        : key === "metroNewYear"
          ? metroRow(locale, "newYearsEve", ["newYear"])
          : key === "metroReis"
            ? metroRow(locale, "reisEve", ["newYear", "reis"])
            : key === "openChristmas"
              ? openRow(locale, [DAYS.christmas, DAYS.santEsteve], ["christmas", "santEsteve"])
              : key === "openNewYear"
                ? openRow(locale, [DAYS.newYear], ["newYear"])
                : key === "openReis"
                  ? openRow(locale, [DAYS.newYear, DAYS.reis], ["newYear", "reis"])
                  : key === "newYearShow"
                    ? newYearShowRow(locale, facts)
                    : key === "parade"
                      ? paradeRow(locale, facts)
                      : key === "placaNadal"
                        ? placaNadalRow(locale)
                        : key === "fairs"
                          ? fairsRow(locale)
                          : key === "firaReis"
                            ? firaReisRow(locale)
                            : boqueriaHolidaysRow(locale);
    if (row) out.push(row);
  }
  return out;
}

/** One row's answer as plain text (no Markdown links), for FAQ answers. */
export function christmasAnswerText(locale: Locale, key: AnswerKey, facts: Announcements = ANNOUNCED_2026): string {
  const row = christmasAnswerRows(locale, [key], facts)[0];
  return row ? row.value.replace(/\s*\(\[[^\]]+\]\([^)]+\)\)/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+\./g, ".") : "";
}

/**
 * The note under the Christmas metro tables (christmas-barcelona.ts metroTable):
 * TMB's 2026-27 note once it is in, instead of "TMB confirms in December".
 */
export function tmbChristmasNoteSentence(locale: Locale, withReis = true): string | null {
  const slot = ANNOUNCED_2026_27.metro;
  if (!slot) return null;
  const on = dateYear(slot.published ?? slot.read, locale);
  const reis = withReis ? { ca: " (el 6 de gener no hi surt)", es: " (el 6 de enero no aparece)", en: " (6 January is not in it)" }[locale] : "";
  return {
    ca: `Ho confirma la [nota de Nadal de TMB ${caDel(on)}](${slot.url})${reis}.`,
    es: `Lo confirma la [nota de Navidad de TMB del ${on}](${slot.url})${reis}.`,
    en: `Confirmed by [TMB's Christmas note of ${on}](${slot.url})${reis}.`,
  }[locale];
}

/** The day the programme items above (Plaça de Nadal, Fira de Reis, NYE end time) were read on barcelona.cat. */
export const CHRISTMAS_ANSWERS_CHECKED = PROGRAMME_2026_27.read;

/**
 * Re-read days (tests/christmas-answers-45a.test.ts fails when one has passed
 * and CHRISTMAS_ANSWERS_CHECKED is older): 17 Dec, the barcelona.cat programme
 * pages and TMB (the NYE entry points usually come out on 29-30 Dec); 30 Dec,
 * the NYE note and access points, and the Plaça de Nadal ends that day: put it in
 * the past tense or drop the row; 7 Jan, the season is over: drop the rows that
 * are past (Fira de Reis, parade, metro) from the boxes.
 */
export const CHRISTMAS_ANSWERS_REREAD_BY = ["2026-12-17", "2026-12-30", "2027-01-07"] as const;

export function christmasAnswersRereadDue(today: string, checked: string = CHRISTMAS_ANSWERS_CHECKED): string | null {
  return CHRISTMAS_ANSWERS_REREAD_BY.filter((d) => d <= today && checked < d).at(-1) ?? null;
}

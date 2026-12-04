/**
 * Words of the ITV station pages, in Catalan, Spanish and English. No fact of
 * its own: every hour, address and phone comes from the snapshot and the
 * schedules, every price from lib/programmatic/itv/prices.ts.
 */

import { caAl, caDel, dayMonth, weekdayDayMonth } from "@/lib/programmatic/holidays/format";
import { caDe, caStart, esName } from "@/lib/programmatic/holidays/names";
import { atTime, dayCell, intervalsText, nowNoteLive, nowText, onDay, phoneText, todayLabel, weekdayNames } from "@/lib/programmatic/recycling-centres/copy";

import type { Day, StationDay } from "./data";
import type { NextOpening } from "./live";
import { OPERATORS } from "./operators";
import { EVES, type DayAnswer } from "./schedule";
import type { ItvLocale, Station } from "./types";

export { dayCell, intervalsText, nowNoteLive, nowText, onDay, phoneText, todayLabel, weekdayNames };

export const TITLE_MAX = 60;

const L = <T,>(locale: ItvLocale, v: Record<ItvLocale, T>): T => v[locale];

/** "el Pont de Suert" (ca running text); "El Pont de Suert" (es, en). */
export function townName(s: Pick<Station, "town">, locale: ItvLocale): string {
  return locale === "ca" ? s.town : esName(s.town);
}

/** The register's station name when it says more than the town ("Osona", "CIM Vallès", "Còrsega"); null when it is the town's. */
export function partName(s: Pick<Station, "name" | "town" | "slug" | "townSlug">): string | null {
  const own = s.name.replace(/^BCN /, "").trim();
  const fold = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if (fold(s.town).startsWith(fold(own)) || fold(own).startsWith(fold(s.town))) return null;
  return own;
}

/** Barcelona's six stations carry their name in the label; elsewhere the town is enough. */
function multi(s: Pick<Station, "slug" | "townSlug" | "town">): boolean {
  return s.slug !== s.townSlug && s.slug.startsWith(`${s.townSlug}-`);
}

/** "ITV de Sant Cugat del Vallès", "ITV de Barcelona (Còrsega)", "Sant Cugat del Vallès ITV station". */
export function stationLabel(s: Station, locale: ItvLocale): string {
  const n = townName(s, locale);
  const p = multi(s) ? ` (${partName(s) ?? s.name})` : "";
  return L(locale, { ca: `ITV ${caDe(n)}${p}`, es: `ITV de ${n}${p}`, en: `${n}${p} ITV station` });
}

/** The subject inside a sentence: "l'ITV de Vic" / "la ITV de Vic" / "the Vic ITV station". */
function subject(s: Station, locale: ItvLocale): string {
  const label = stationLabel(s, locale);
  return L(locale, { ca: `l'${label}`, es: `la ${label}`, en: `the ${label}` });
}

export function operatorBrand(s: Station): string {
  return OPERATORS[s.operator].brand;
}

/* ------------------------------------------------------- titles and meta */

/** The label without brackets, for the title: "ITV Barcelona Còrsega", "Barcelona Còrsega ITV station". */
function titleLabel(s: Station, locale: ItvLocale): string {
  if (!multi(s)) return stationLabel(s, locale);
  const n = `${townName(s, locale)} ${partName(s) ?? s.name}`;
  return L(locale, { ca: `ITV ${n}`, es: `ITV ${n}`, en: `${n} ITV station` });
}

/** The fullest title that fits in TITLE_MAX (no brackets). */
export function stationTitle(s: Station, locale: ItvLocale): string {
  const label = titleLabel(s, locale);
  const c = L(locale, {
    ca: [`${label}: horari d'avui i dissabte, preu i cita prèvia`, `${label}: horari d'avui, dissabte, preu i cita`, `${label}: horari d'avui, preu i cita`, `${label}: horari i cita`, label],
    es: [`${label}: horario de hoy y sábado, precio y cita previa`, `${label}: horario de hoy, sábado, precio y cita`, `${label}: horario de hoy, precio y cita`, `${label}: horario y cita`, label],
    en: [`${label}: hours today and Saturday, price, booking`, `${label}: hours today, price and booking`, `${label}: hours and booking`, label],
  });
  return c.find((x) => x.length <= TITLE_MAX) ?? c.at(-1)!;
}

export function stationH1(s: Station, locale: ItvLocale): string {
  const label = stationLabel(s, locale);
  return L(locale, {
    ca: `${label}: horari d'avui, dissabte, preu i cita`,
    es: `${label}: horario de hoy, sábado, precio y cita`,
    en: `${label}: opening hours today and on Saturday, price and booking`,
  });
}

export function stationDescription(s: Station, locale: ItvLocale): string {
  const label = stationLabel(s, locale);
  const op = operatorBrand(s);
  return L(locale, {
    ca: `Horari de l'${label}, de ${op}, avui i dissabte, dies especials, telèfon, preu màxim, cita prèvia i ITV properes. Dades de la Generalitat.`,
    es: `Horario de la ${label}, de ${op}, hoy y el sábado, días especiales, teléfono, precio máximo, cita previa e ITV cercanas. Datos de la Generalitat.`,
    en: `Opening hours of the ${label}, run by ${op}, today and on Saturday, special days, phone, maximum price, booking and nearby stations. Generalitat data.`,
  });
}

export function hubTitle(locale: ItvLocale): string {
  return L(locale, {
    ca: "ITV de Catalunya: horari de les 50 estacions i si obren avui",
    es: "ITV en Cataluña: horario de las 50 estaciones y si abren hoy",
    en: "ITV stations in Catalonia: opening hours, open today?",
  });
}

export function hubH1(locale: ItvLocale): string {
  return L(locale, {
    ca: "Estacions d'ITV de Catalunya: horaris, si obren avui i dissabte",
    es: "Estaciones de ITV de Cataluña: horarios, si abren hoy y el sábado",
    en: "ITV stations in Catalonia: opening hours, whether they are open today and on Saturday",
  });
}

export function hubDescription(locale: ItvLocale): string {
  return L(locale, {
    ca: "Les 50 estacions d'ITV de Catalunya: quines obren avui i dissabte, horari, telèfon, operador, preu màxim i on demanar cita. Dades oficials de la Generalitat.",
    es: "Las 50 estaciones de ITV de Cataluña: cuáles abren hoy y el sábado, horario, teléfono, operador, precio máximo y dónde pedir cita. Datos oficiales de la Generalitat.",
    en: "Catalonia's 50 ITV (vehicle inspection) stations: which are open today and on Saturday, hours, phone, operator, maximum price and where to book. Official Generalitat data.",
  });
}

/* ------------------------------------------------------------ answers */

const and = (locale: ItvLocale) => L(locale, { ca: " i ", es: " y ", en: " and " });

/** "de 7 a 21 h" or "tancada" for a list of intervals. */
function hoursOrClosed(intervals: readonly (readonly [string, string])[], locale: ItvLocale): string {
  return intervals.length ? intervalsText(intervals, locale) : L(locale, { ca: "tancada", es: "cerrada", en: "closed" });
}

/** What the day is called when it is a holiday or an eve. */
function eveName(iso: string, locale: ItvLocale): string {
  const md = iso.slice(5);
  if (md === "12-24") return L(locale, { ca: "la vigília de Nadal", es: "Nochebuena", en: "Christmas Eve" });
  if (md === "12-31") return L(locale, { ca: "la vigília de Cap d'Any", es: "Nochevieja", en: "New Year's Eve" });
  return L(locale, { ca: "la vigília de Reis", es: "la víspera de Reyes", en: "the eve of Epiphany" });
}

/** One station's answer for a day, as the end of a sentence (no subject, no date). */
export function answerText(a: DayAnswer, day: Day, date: string, locale: ItvLocale): string {
  switch (a.kind) {
    case "hours":
      if (a.byOperator && !a.intervals.length)
        return L(locale, { ca: "és tancada (dia de tancament que publica l'operador al seu web)", es: "está cerrada (día de cierre que publica el operador en su web)", en: "is closed (a closing day the operator publishes on its website)" });
      if (!a.intervals.length) return L(locale, { ca: "és tancada", es: "está cerrada", en: "is closed" });
      if (a.byOperator)
        return L(locale, {
          ca: `obre ${intervalsText(a.intervals, locale)} (horari especial que publica l'operador al seu web)`,
          es: `abre ${intervalsText(a.intervals, locale)} (horario especial que publica el operador en su web)`,
          en: `opens ${intervalsText(a.intervals, locale)} (special hours the operator publishes on its website)`,
        });
      return L(locale, {
        ca: `obre ${intervalsText(a.intervals, locale)}${a.special ? " (horari especial d'aquest dia)" : ""}`,
        es: `abre ${intervalsText(a.intervals, locale)}${a.special ? " (horario especial de este día)" : ""}`,
        en: `opens ${intervalsText(a.intervals, locale)}${a.special ? " (special hours for this day)" : ""}`,
      });
    case "holiday-unknown":
      return L(locale, {
        ca: `és festiu (${day.name}) i la Generalitat no publica si l'estació obre els festius: confirma-ho amb l'operador abans d'anar-hi`,
        es: `es festivo (${day.name}) y la Generalitat no publica si la estación abre los festivos: confírmalo con el operador antes de ir`,
        en: `is a public holiday (${day.name}) and the Generalitat does not publish whether the station opens on holidays: check with the operator before going`,
      });
    case "eve-unknown":
      return L(locale, {
        ca: `és ${eveName(date, locale)} i l'horari publicat no en diu res (l'horari general seria ${hoursOrClosed(a.weekdayIntervals, locale)}): confirma-ho amb l'operador`,
        es: `es ${eveName(date, locale)} y el horario publicado no dice nada de este día (el general sería ${hoursOrClosed(a.weekdayIntervals, locale)}): confírmalo con el operador`,
        en: `is ${eveName(date, locale)} and the published hours say nothing about it (the general hours would be ${hoursOrClosed(a.weekdayIntervals, locale)}): check with the operator`,
      });
    case "unknown":
      return L(locale, {
        ca: `té un horari que les dades publicades no deixen clar (o la Generalitat i l'operador no coincideixen; l'horari general és ${hoursOrClosed(a.weekdayIntervals, locale)}): confirma-ho amb l'operador`,
        es: `tiene un horario que los datos publicados no dejan claro (o la Generalitat y el operador no coinciden; el general es ${hoursOrClosed(a.weekdayIntervals, locale)}): confírmalo con el operador`,
        en: `has hours the published data leave unclear (or the Generalitat and the operator disagree; the general hours are ${hoursOrClosed(a.weekdayIntervals, locale)}): check with the operator`,
      });
    case "other-year":
      return L(locale, {
        ca: `obriria ${hoursOrClosed(a.weekdayIntervals, locale)} segons l'horari general del ${Number(date.slice(0, 4)) - 1}; el del ${date.slice(0, 4)} encara no és al registre de la Generalitat: confirma-ho amb l'operador`,
        es: `abriría ${hoursOrClosed(a.weekdayIntervals, locale)} según el horario general de ${Number(date.slice(0, 4)) - 1}; el de ${date.slice(0, 4)} aún no está en el registro de la Generalitat: confírmalo con el operador`,
        en: `would open ${hoursOrClosed(a.weekdayIntervals, locale)} on the ${Number(date.slice(0, 4)) - 1} general hours; the ${date.slice(0, 4)} hours are not yet in the Generalitat's register: check with the operator`,
      });
  }
}

/** The first-screen sentence: "Avui, dimecres 2 de desembre, l'ITV de Vic obre de 7 a 21 h." */
export function stationLead(sd: StationDay, locale: ItvLocale): string {
  const s = sd.station;
  const text = answerText(sd.answer, sd.day, sd.date, locale);
  const label = todayLabel(sd.date, locale);
  if (sd.answer.kind === "holiday-unknown" || sd.answer.kind === "eve-unknown") {
    const town = townName(s, locale);
    return L(locale, {
      ca: `${label}, ${text.replace(/^és festiu/, `és festiu ${town.startsWith("el ") ? `al ${town.slice(3)}` : `a ${town}`}`)}.`,
      es: `${label}, ${text.replace(/^es festivo/, `es festivo en ${town}`)}.`,
      en: `${label}, it ${text.replace(/^is a public holiday/, `is a public holiday in ${town}`)}.`,
    });
  }
  return `${label}, ${subject(s, locale)} ${text}.`;
}

/** "Dissabte 5 de desembre: de 8 a 14 h." */
export function saturdayLine(sd: StationDay, today: string, locale: ItvLocale): string {
  const isToday = sd.date === today;
  const when = isToday ? L(locale, { ca: "Avui és dissabte", es: "Hoy es sábado", en: "Today is Saturday" }) : caStart(weekdayDayMonth(sd.date, locale));
  const a = sd.answer;
  const body = a.kind === "hours" ? (a.intervals.length ? `${intervalsText(a.intervals, locale)}${a.special ? L(locale, { ca: " (horari especial)", es: " (horario especial)", en: " (special hours)" }) : ""}` : L(locale, { ca: "tancada", es: "cerrada", en: "closed" })) : caStart(answerText(a, sd.day, sd.date, locale));
  return `${when}: ${body}.`;
}

/** Short cell for the hub's tables. */
export function cell(a: DayAnswer, locale: ItvLocale): string {
  switch (a.kind) {
    case "hours":
      return `${dayCell(a.intervals, locale)}${a.special ? "*" : ""}`;
    case "holiday-unknown":
      return L(locale, { ca: "Festiu: confirma-ho", es: "Festivo: confírmalo", en: "Holiday: check first" });
    case "eve-unknown":
    case "unknown":
      return L(locale, { ca: "Sense dada clara", es: "Sin dato claro", en: "Unclear" });
    case "other-year":
      return `${dayCell(a.weekdayIntervals, locale)} (?)`;
  }
}

/** "Confirma-ho a la web de l'operador abans d'anar-hi", next to the answer where the operator's page could not be read. */
export function confirmLine(s: Station, locale: ItvLocale): string {
  const op = operatorBrand(s);
  return L(locale, {
    ca: `Confirma-ho a la web de ${op} abans d'anar-hi.`,
    es: `Confírmalo en la web de ${op} antes de ir.`,
    en: `Check on the ${op} website before going.`,
  });
}

/** Where the December closures and short days come from, for stations with operator exceptions. */
export function operatorSourceLine(s: Station, read: string, locale: ItvLocale): string {
  const op = operatorBrand(s);
  return L(locale, {
    ca: `Els dies de tancament i d'horari especial de desembre marcats «operador» són els que publica ${op} a la pàgina de l'estació (llegida ${onDay(read, "ca")}); on la Generalitat i ${op} no coincideixen, no en donem resposta.`,
    es: `Los días de cierre y de horario especial de diciembre marcados «operador» son los que publica ${op} en la página de la estación (leída ${onDay(read, "es")}); donde la Generalitat y ${op} no coinciden, no damos respuesta.`,
    en: `December closing days and special hours marked "operator" are those ${op} publishes on the station's page (read on ${onDay(read, "en")}); where the Generalitat and ${op} disagree, we give no answer.`,
  });
}

/** Under the answer for the stations whose register text lists no special day and whose operator page adds none. */
export function generalOnlyNote(s: Station, locale: ItvLocale): string {
  const op = operatorBrand(s);
  return L(locale, {
    ca: `L'horari que publica la Generalitat per a aquesta estació no té dies especials (ponts, Nadal, agost): abans d'anar-hi un dia així, mira el calendari al web de ${op}.`,
    es: `El horario que publica la Generalitat para esta estación no tiene días especiales (puentes, Navidad, agosto): antes de ir un día así, mira el calendario en la web de ${op}.`,
    en: `The hours the Generalitat publishes for this station list no special days (bridge days, Christmas, August): before going on such a day, check the calendar on the ${op} website.`,
  });
}

/** On a day past the published local holidays: a local holiday cannot be ruled out. */
export function localUnknownNote(day: Day, iso: string, locale: ItvLocale): string | null {
  if (day.localKnown || day.kind !== "ordinary") return null;
  const y = iso.slice(0, 4);
  return L(locale, {
    ca: `Les festes locals d'aquest municipi per al ${y} no són al DOGC que tenim: si avui és festa local, l'horari pot canviar.`,
    es: `Las fiestas locales de este municipio para ${y} no están en el DOGC que tenemos: si hoy es fiesta local, el horario puede cambiar.`,
    en: `This town's ${y} local holidays are not in the DOGC data we hold: if today is a local holiday, the hours may differ.`,
  });
}

export function nowNote(locale: ItvLocale): string {
  return L(locale, {
    ca: "L'hora és la de Catalunya quan s'ha generat aquesta pàgina, que es refresca cada mitja hora.",
    es: "La hora es la de Cataluña cuando se ha generado esta página, que se actualiza cada media hora.",
    en: "The time is Catalonia's when this page was generated; it refreshes every half hour.",
  });
}

/** "4,2 km" / "4.2 km". */
export function kmText(n: number, locale: ItvLocale): string {
  const v = n < 10 ? n.toFixed(1) : String(Math.round(n));
  return `${locale === "en" ? v : v.replace(".", ",")} km`;
}

/** "22 i 23 de desembre" style list of special days, or a range ("del 4 d'agost al 12 de setembre"). */
export function specialDayText(date: string, locale: ItvLocale): string {
  return caStart(weekdayDayMonth(date, locale));
}

export function rangeText(from: string, to: string, locale: ItvLocale): string {
  return L(locale, {
    ca: `${caStart(caDel(dayMonth(from, "ca")))} ${caAl(dayMonth(to, "ca"))}, de dilluns a divendres`,
    es: `Del ${dayMonth(from, "es")} al ${dayMonth(to, "es")}, de lunes a viernes`,
    en: `${dayMonth(from, "en")} to ${dayMonth(to, "en")}, Monday to Friday`,
  });
}

/* ------------------------------------------------------- next opening */

/** "el dimarts 8 de desembre (la Immaculada)" / "el martes 8 de diciembre (…)" / "on Tuesday 8 December (…)". */
function onNamedDay(sd: StationDay, locale: ItvLocale): string {
  const d = weekdayDayMonth(sd.date, locale);
  const why = sd.answer.kind === "holiday-unknown" && sd.day.name ? sd.day.name : sd.answer.kind === "eve-unknown" ? eveName(sd.date, locale) : null;
  const tail = why ? ` (${why})` : "";
  return L(locale, { ca: `el ${d}${tail}`, es: `el ${d}${tail}`, en: `on ${d}${tail}` });
}

function list(items: string[], locale: ItvLocale): string {
  return items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")}${and(locale)}${items[items.length - 1]}`;
}

/**
 * Under the lead when the station is closed for the rest of today (or today has no firm answer): when it opens
 * next. "Pròxima obertura: dilluns 7 de desembre, a les 7 h." Days in between with no answer are named, never
 * skipped silently; a day of next year is said to be on this year's general hours.
 */
export function nextOpeningText(n: NextOpening | null, today: string, locale: ItvLocale): string {
  if (!n)
    return L(locale, {
      ca: "Les dades publicades no diuen quan torna a obrir en els pròxims 14 dies: confirma-ho amb l'operador.",
      es: "Los datos publicados no dicen cuándo vuelve a abrir en los próximos 14 días: confírmalo con el operador.",
      en: "The published data do not say when it opens again in the next 14 days: check with the operator.",
    });
  const tomorrow = Date.parse(`${n.date}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`) === 86_400_000;
  const day =
    n.date === today
      ? L(locale, { ca: "avui", es: "hoy", en: "today" })
      : tomorrow
        ? L(locale, { ca: `demà, ${weekdayDayMonth(n.date, "ca")},`, es: `mañana, ${weekdayDayMonth(n.date, "es")},`, en: `tomorrow, ${weekdayDayMonth(n.date, "en")},` })
        : weekdayDayMonth(n.date, locale);
  const head = n.doubtful.length && n.firm
    ? L(locale, { ca: "Pròxima obertura segura", es: "Próxima apertura segura", en: "Next certain opening" })
    : L(locale, { ca: "Pròxima obertura", es: "Próxima apertura", en: "Next opening" });
  const when = `${head}: ${day} ${atTime(n.at, locale)}`;
  const main = n.firm
    ? `${when}.`
    : L(locale, {
        ca: `${when}, segons l'horari general del ${Number(n.date.slice(0, 4)) - 1} (el del ${n.date.slice(0, 4)} encara no és al registre de la Generalitat): confirma-ho amb l'operador.`,
        es: `${when}, según el horario general de ${Number(n.date.slice(0, 4)) - 1} (el de ${n.date.slice(0, 4)} aún no está en el registro de la Generalitat): confírmalo con el operador.`,
        en: `${when}, on the ${Number(n.date.slice(0, 4)) - 1} general hours (the ${n.date.slice(0, 4)} hours are not yet in the Generalitat's register): check with the operator.`,
      });
  if (!n.doubtful.length) return main;
  const days = list(n.doubtful.map((d) => onNamedDay(d, locale)), locale);
  return `${main} ${L(locale, {
    ca: `Abans, no consta si obre ${days}: consulta l'horari oficial de l'operador.`,
    es: `Antes, no consta si abre ${days}: consulta el horario oficial del operador.`,
    en: `Before that, it is not stated whether it opens ${days}: check the operator's official hours.`,
  })}`;
}

/* ------------------------------------------------------- coming days */

export function comingTitle(locale: ItvLocale): string {
  return L(locale, { ca: "Pròxims festius i dies especials", es: "Próximos festivos y días especiales", en: "Coming holidays and special days" });
}

/** "Dimarts 8 de desembre (la Immaculada)". */
export function comingDayLabel(sd: StationDay, locale: ItvLocale): string {
  const d = caStart(weekdayDayMonth(sd.date, locale));
  const md = sd.date.slice(5);
  const name = sd.day.name ?? ((EVES as readonly string[]).includes(md) ? eveName(sd.date, locale) : null);
  return name ? `${d} (${name})` : d;
}

/** The station's answer on a coming day, short: "tancada (operador)", "oberta de 7 a 14 h", "no consta si obre: consulta l'horari oficial". */
export function comingAnswer(sd: StationDay, locale: ItvLocale): string {
  const a = sd.answer;
  const op = L(locale, { ca: " (ho diu l'operador)", es: " (lo dice el operador)", en: " (per the operator)" });
  switch (a.kind) {
    case "hours":
      return `${a.intervals.length ? L(locale, { ca: `oberta ${intervalsText(a.intervals, locale)}`, es: `abierta ${intervalsText(a.intervals, locale)}`, en: `open ${intervalsText(a.intervals, locale)}` }) : L(locale, { ca: "tancada", es: "cerrada", en: "closed" })}${a.byOperator ? op : ""}`;
    case "other-year":
      return L(locale, {
        ca: `horari del ${sd.date.slice(0, 4)} encara no publicat: consulta l'horari oficial`,
        es: `horario de ${sd.date.slice(0, 4)} aún no publicado: consulta el horario oficial`,
        en: `${sd.date.slice(0, 4)} hours not yet published: check the official hours`,
      });
    default:
      return L(locale, { ca: "no consta si obre: consulta l'horari oficial", es: "no consta si abre: consulta el horario oficial", en: "not stated: check the official hours" });
  }
}

/** The link under the coming days when one has no answer. */
export function officialHoursLabel(s: Station, locale: ItvLocale): string {
  const op = operatorBrand(s);
  return L(locale, { ca: `Horari oficial de festius a la web de ${op}`, es: `Horario oficial de festivos en la web de ${op}`, en: `Official holiday hours on the ${op} website` });
}

/* ------------------------------------------------------------ headings */

export function words(locale: ItvLocale) {
  return L(locale, {
    ca: {
      week: "Horari de la setmana",
      special: "Dies especials que queden aquest any",
      specialNone: "El text de la Generalitat no dona cap altre dia especial per a la resta de l'any.",
      eves: "La vigília de Nadal (24 de desembre), la de Cap d'Any (31 de desembre) i la de Reis (5 de gener): si no surten a la llista, l'horari publicat no en diu res. Els festius tampoc: confirma-ho amb l'operador.",
      registerText: "Text de l'horari al registre de la Generalitat",
      price: "Preu màxim de l'ITV a Catalunya",
      priceCols: ["Vehicle", "Màxim (sense IVA ni taxes)"],
      book: "Com demanar cita",
      due: "Quan et toca passar l'ITV",
      near: "ITV més properes",
      nearCols: ["Estació", "Operador", "Distància", "Avui", "Dissabte"],
      faq: "Preguntes freqüents",
      method: "Com es fa",
      sources: "Fonts",
      operator: "Operador",
      address: "Adreça",
      phone: "Telèfon",
      phoneNone: "El registre de la Generalitat no en dona cap",
      map: "mapa",
      booking: "Cita",
      saturday: "Dissabte",
      day: "Dia",
      hours: "Horari",
      hub: "Totes les estacions d'ITV de Catalunya",
      code: "Codi d'estació",
      months: (m: string) => m,
      allYear: "Tot l'any",
      rest: "La resta de l'any",
    },
    es: {
      week: "Horario de la semana",
      special: "Días especiales que quedan este año",
      specialNone: "El texto de la Generalitat no da ningún otro día especial para el resto del año.",
      eves: "Nochebuena (24 de diciembre), Nochevieja (31 de diciembre) y la víspera de Reyes (5 de enero): si no salen en la lista, el horario publicado no dice nada. Los festivos tampoco: confírmalo con el operador.",
      registerText: "Texto del horario en el registro de la Generalitat (en catalán)",
      price: "Precio máximo de la ITV en Cataluña",
      priceCols: ["Vehículo", "Máximo (sin IVA ni tasas)"],
      book: "Cómo pedir cita",
      due: "Cuándo te toca pasar la ITV",
      near: "ITV más cercanas",
      nearCols: ["Estación", "Operador", "Distancia", "Hoy", "Sábado"],
      faq: "Preguntas frecuentes",
      method: "Cómo se hace",
      sources: "Fuentes",
      operator: "Operador",
      address: "Dirección",
      phone: "Teléfono",
      phoneNone: "El registro de la Generalitat no da ninguno",
      map: "mapa",
      booking: "Cita",
      saturday: "Sábado",
      day: "Día",
      hours: "Horario",
      hub: "Todas las estaciones de ITV de Cataluña",
      code: "Código de estación",
      months: (m: string) => m,
      allYear: "Todo el año",
      rest: "El resto del año",
    },
    en: {
      week: "Weekly opening hours",
      special: "Special days left this year",
      specialNone: "The Generalitat's text gives no other special day for the rest of the year.",
      eves: "Christmas Eve (24 December), New Year's Eve (31 December) and the eve of Epiphany (5 January): unless listed, the published hours say nothing about them. Nor about public holidays: check with the operator.",
      registerText: "The hours as the Generalitat's register words them (Catalan)",
      price: "Maximum ITV price in Catalonia",
      priceCols: ["Vehicle", "Maximum (before VAT and fees)"],
      book: "How to book",
      due: "When your ITV is due",
      near: "Nearest ITV stations",
      nearCols: ["Station", "Operator", "Distance", "Today", "Saturday"],
      faq: "Questions",
      method: "How this page is made",
      sources: "Sources",
      operator: "Operator",
      address: "Address",
      phone: "Phone",
      phoneNone: "The Generalitat's register gives none",
      map: "map",
      booking: "Booking",
      saturday: "Saturday",
      day: "Day",
      hours: "Hours",
      hub: "All ITV stations in Catalonia",
      code: "Station code",
      months: (m: string) => m,
      allYear: "All year",
      rest: "Rest of the year",
    },
  });
}

/** "Juny i juliol" for a week part's months. */
export function monthsLabel(months: readonly number[] | null, many: boolean, locale: ItvLocale, MONTHS: readonly string[]): string {
  const w = words(locale);
  if (months === null) return many ? w.rest : w.allYear;
  const names = months.map((m) => MONTHS[m - 1]!);
  return caStart(names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")}${and(locale)}${names.at(-1)}`);
}

export function methodLines(locale: ItvLocale, readOn: string, updatedOn: string): string[] {
  return L(locale, {
    ca: [
      `Les estacions, els operadors, les adreces, els telèfons i els horaris són els del registre d'estacions d'ITV de la Generalitat (dades obertes, Departament d'Empresa i Treball), llegit ${onDay(readOn, "ca")}; la Generalitat el va actualitzar ${onDay(updatedOn, "ca")}. On l'operador publica a la pàgina de l'estació un telèfon propi de l'estació, posem aquest (Applus+, Itevelesa i tres de TÜV Rheinland).`,
      "L'horari és text lliure: l'hem passat a taula estació per estació, i el text original és a sota de cada taula. Els dies que no hi surten es consideren tancats; si el text no deixa clar un dia, no en donem resposta.",
      "Si avui és festiu es mira al calendari oficial de festius (DOGC). El registre no diu res dels festius: un festiu mai el donem per obert si el text no anomena aquell dia. Els dies de tancament i d'horari especial de desembre que l'operador publica a la pàgina de l'estació hi passen per davant.",
      "Els preus són els màxims de l'Ordre IUE/361/2010 de la Generalitat: cada operador pot cobrar menys. La cita es demana a l'operador; aquesta pàgina no en reserva cap.",
    ],
    es: [
      `Las estaciones, los operadores, las direcciones, los teléfonos y los horarios son los del registro de estaciones de ITV de la Generalitat (datos abiertos, Departament d'Empresa i Treball), leído ${onDay(readOn, "es")}; la Generalitat lo actualizó ${onDay(updatedOn, "es")}. Donde el operador publica en la página de la estación un teléfono propio de la estación, ponemos ese (Applus+, Itevelesa y tres de TÜV Rheinland).`,
      "El horario es texto libre: lo hemos pasado a tabla estación por estación, y el texto original está debajo de cada tabla. Los días que no salen se consideran cerrados; si el texto no deja claro un día, no damos respuesta.",
      "Si hoy es festivo se mira en el calendario oficial de festivos (DOGC). El registro no dice nada de los festivos: nunca damos un festivo por abierto si el texto no nombra ese día. Los días de cierre y de horario especial de diciembre que el operador publica en la página de la estación tienen prioridad.",
      "Los precios son los máximos de la Ordre IUE/361/2010 de la Generalitat: cada operador puede cobrar menos. La cita se pide al operador; esta página no reserva nada.",
    ],
    en: [
      `Stations, operators, addresses, phones and hours come from the Generalitat's register of ITV stations (open data, Departament d'Empresa i Treball), read on ${onDay(readOn, "en")}; the Generalitat updated it on ${onDay(updatedOn, "en")}. Where the operator gives the station's own phone on the station's page, we print that one (Applus+, Itevelesa and three TÜV Rheinland stations).`,
      "The hours are free text: we turned them into a table station by station, with the original text under each table. Days the text does not mention are taken as closed; where the text leaves a day unclear, we give no answer.",
      "Whether today is a public holiday comes from the official holiday calendar (DOGC). The register says nothing about holidays: we never call a station open on a holiday unless the text names that day. December closing days and special hours the operator publishes on the station's page take precedence.",
      "Prices are the Generalitat's maximums (Ordre IUE/361/2010): each operator may charge less. You book with the operator; this page books nothing.",
    ],
  });
}

export function readOnLine(locale: ItvLocale, readOn: string): string {
  return L(locale, { ca: `Dades llegides ${onDay(readOn, "ca")}.`, es: `Datos leídos ${onDay(readOn, "es")}.`, en: `Data read on ${onDay(readOn, "en")}.` });
}

/* ------------------------------------------------------------------ hub */

export function hubLead(locale: ItvLocale, iso: string, openToday: number, openSaturday: number, saturday: string): string {
  const sat = weekdayDayMonth(saturday, locale);
  return L(locale, {
    ca: `${todayLabel(iso, "ca")}, obren ${openToday} de les 50 estacions d'ITV de Catalunya. ${caStart(sat)} n'obren ${openSaturday}. Clica l'estació per veure'n l'horari de la setmana, els dies especials, el telèfon i on demanar cita.`,
    es: `${todayLabel(iso, "es")}, abren ${openToday} de las 50 estaciones de ITV de Cataluña. El ${sat} abren ${openSaturday}. Pulsa la estación para ver su horario de la semana, los días especiales, el teléfono y dónde pedir cita.`,
    en: `${todayLabel(iso, "en")}, ${openToday} of Catalonia's 50 ITV stations are open. On ${sat}, ${openSaturday} are. Pick a station for its weekly hours, special days, phone and where to book.`,
  });
}

export const hubCols = (locale: ItvLocale) =>
  L(locale, {
    ca: { station: "Estació", operator: "Operador", today: "Avui", saturday: "Dissabte", phone: "Telèfon" },
    es: { station: "Estación", operator: "Operador", today: "Hoy", saturday: "Sábado", phone: "Teléfono" },
    en: { station: "Station", operator: "Operator", today: "Today", saturday: "Saturday", phone: "Phone" },
  });

export function hubStar(locale: ItvLocale): string {
  return L(locale, {
    ca: "* Horari especial d'aquest dia segons el text de la Generalitat.",
    es: "* Horario especial de este día según el texto de la Generalitat.",
    en: "* Special hours for that day, per the Generalitat's text.",
  });
}

/** Province headings ("Barcelona" -> "Província de Barcelona"). */
export function provinceHeading(p: string, locale: ItvLocale): string {
  return L(locale, { ca: `Província ${caDe(p)}`, es: `Provincia de ${p}`, en: `${p} province` });
}

export { and as andWord };

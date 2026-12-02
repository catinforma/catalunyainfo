/**
 * Words of the recycling-centre pages, in Catalan, Spanish and English. No
 * fact of its own: every hour, address and phone comes from the snapshot.
 */

import { caA, caDe, caStart, esName } from "@/lib/programmatic/holidays/names";
import { MONTHS, WEEKDAYS, dayMonthYear, weekdayDayMonth, caDayArticle } from "@/lib/programmatic/holidays/format";

import type { Day, CentreToday } from "./data";
import type { HoursPeriod, Interval, NowState, ParsedHours } from "./hours";
import type { Centre, PilotTown, RcLocale } from "./types";

export const TITLE_MAX = 60;

const L = <T,>(locale: RcLocale, v: Record<RcLocale, T>): T => v[locale];

/** "Mataró", "l'Hospitalet de Llobregat" (ca running text); "L'Hospitalet de Llobregat" (es, en). */
export function townName(t: Pick<PilotTown, "name">, locale: RcLocale): string {
  return locale === "ca" ? t.name : esName(t.name);
}

export function displayTown(t: Pick<PilotTown, "name">, locale: RcLocale): string {
  return caStart(townName(t, locale));
}

/** "el 1 de desembre de 2026" -> "l'1 de desembre de 2026"; "el 1 de diciembre de 2026"; "1 December 2026". */
export function onDay(iso: string, locale: RcLocale): string {
  const d = dayMonthYear(iso, locale);
  return L(locale, { ca: `${caDayArticle(iso)}${d}`, es: `el ${d}`, en: d });
}

/* ---------------------------------------------------------------- hours */

/** "9", "8:30", "14" (ca, es) or "9:00", "8:30" (en). */
function clock(t: string, locale: RcLocale): string {
  const [h, m] = t.split(":") as [string, string];
  const hour = String(Number(h));
  if (locale === "en") return `${hour}:${m}`;
  return m === "00" ? hour : `${hour}:${m}`;
}

/** "de 9 a 14 h i de 16 a 20 h" / "de 9 a 14 h y de 16 a 20 h" / "9:00 to 14:00 and 16:00 to 20:00". */
export function intervalsText(intervals: readonly Interval[], locale: RcLocale): string {
  const one = ([a, b]: Interval) => L(locale, { ca: `de ${clock(a, locale)} a ${clock(b, locale)} h`, es: `de ${clock(a, locale)} a ${clock(b, locale)} h`, en: `${clock(a, locale)} to ${clock(b, locale)}` });
  const and = L(locale, { ca: " i ", es: " y ", en: " and " });
  return intervals.map(one).join(and);
}

/** "a les 20 h" / "a las 20 h" / "at 20:00". */
export function atTime(t: string, locale: RcLocale): string {
  return L(locale, { ca: `a les ${clock(t, locale)} h`, es: `a las ${clock(t, locale)} h`, en: `at ${clock(t, locale)}` });
}

const CLOSED: Record<RcLocale, string> = { ca: "Tancat", es: "Cerrado", en: "Closed" };

/** Monday-first weekday names. */
export function weekdayNames(locale: RcLocale): string[] {
  const w = WEEKDAYS[locale];
  return [...w.slice(1), w[0]!].map((d) => (locale === "en" ? d : caStart(d)));
}

export function dayCell(intervals: readonly Interval[], locale: RcLocale): string {
  return intervals.length ? caStart(intervalsText(intervals, locale)) : CLOSED[locale];
}

/** "De novembre a març", "Agost", "Juliol i agost", or "La resta de l'any" for the default period. */
export function periodLabel(p: HoursPeriod, all: readonly HoursPeriod[], locale: RcLocale): string {
  if (p.months === null) {
    if (all.length === 1) return L(locale, { ca: "Tot l'any", es: "Todo el año", en: "All year" });
    return L(locale, { ca: "La resta de l'any", es: "El resto del año", en: "Rest of the year" });
  }
  const name = (m: number) => MONTHS[locale][m - 1]!;
  const ms = p.months;
  if (ms.length === 1) return caStart(name(ms[0]!));
  if (ms.length === 2) return caStart(`${name(ms[0]!)} ${L(locale, { ca: "i", es: "y", en: "and" })} ${name(ms[1]!)}`);
  const first = name(ms[0]!);
  const last = name(ms.at(-1)!);
  return L(locale, {
    ca: `${/^[aeiou]/.test(first) ? "D'" : "De "}${first} a ${last}`,
    es: `De ${first} a ${last}`,
    en: `${caStart(first)} to ${last}`,
  });
}

/** What the text says about holidays, in a sentence. */
export function holidayRuleText(h: ParsedHours, locale: RcLocale): string {
  const parts: string[] = [];
  if (h.holidays?.kind === "closed" && h.holidays.midweekOnly)
    parts.push(L(locale, { ca: "Els festius entre setmana tanca.", es: "Los festivos entre semana cierra.", en: "Closed on weekday public holidays." }));
  else if (h.holidays?.kind === "closed") parts.push(L(locale, { ca: "Els festius tanca.", es: "Los festivos cierra.", en: "Closed on public holidays." }));
  else if (h.holidays?.kind === "hours")
    parts.push(L(locale, { ca: `Els festius obre ${intervalsText(h.holidays.intervals, locale)}.`, es: `Los festivos abre ${intervalsText(h.holidays.intervals, locale)}.`, en: `On public holidays: ${intervalsText(h.holidays.intervals, locale)}.` }));
  else
    parts.push(
      L(locale, {
        ca: "El registre no diu si obre els festius: abans d'anar-hi un festiu, truca-hi o mira el web de l'ajuntament.",
        es: "El registro no dice si abre los festivos: antes de ir un festivo, llama o mira la web del ayuntamiento.",
        en: "The register does not say whether it opens on public holidays: call or check the council's website before going on one.",
      }),
    );
  if (h.closedOn?.length || h.closedOnLocalHolidays)
    parts.push(
      L(locale, {
        ca: "Tanca per Nadal, Sant Esteve, Cap d'Any i els dos festius locals (la Llum i la Festa Major).",
        es: "Cierra en Navidad, San Esteban, Año Nuevo y las dos fiestas locales (la Llum y la Festa Major).",
        en: "Closed on Christmas Day, St Stephen's Day, New Year's Day and the two local holidays (la Llum and the Festa Major).",
      }),
    );
  return parts.join(" ");
}

/* ----------------------------------------------------------------- names */

/** "Deixalleria de Mataró (I)" from "DEIXALLERIA DE MATARÓ (I)": the register's name in sentence case, the town's name restored. */
export function centreName(c: Centre, t: Pick<PilotTown, "name">): string {
  let out = c.name.replace(/\s+/g, " ").trim().toLowerCase();
  out = out.charAt(0).toUpperCase() + out.slice(1);
  const i = out.toLowerCase().indexOf(t.name.toLowerCase());
  if (i > 0) out = out.slice(0, i) + t.name + out.slice(i + t.name.length);
  // What is in brackets is a place or a label: "(punt blau ii)" -> "(Punt Blau II)".
  out = out.replace(/\(([^)]*)\)/g, (_, inner: string) => `(${inner.replace(/(^|[\s'-])([a-zà-ú])/g, (_m, a: string, b: string) => a + b.toUpperCase()).replace(/\b(Ii|Iii|Iv|Vi)\b/g, (m) => m.toUpperCase())})`);
  // Bodies and the comarca keep their capitals: "Ajuntament", "Consell Comarcal del Gironès".
  out = out
    .replace(/\bajuntament\b/g, "Ajuntament")
    .replace(/\bconsell comarcal\b/g, "Consell Comarcal")
    .replace(/\bmancomunitat\b/g, "Mancomunitat")
    .replace(/\bconsorci\b/g, "Consorci");
  if (c.comarca) {
    const j = out.toLowerCase().lastIndexOf(c.comarca.toLowerCase());
    if (j > 0) out = out.slice(0, j) + c.comarca + out.slice(j + c.comarca.length);
  }
  return out.replace(/ (ii|iii|iv)$/, (m) => m.toUpperCase());
}

/** "C/ Joan Torró i Cabratosa 7-9-11" style: the register's upper case softened, particles lower. */
export function streetText(c: Centre): string {
  const words = c.street.replace(/\s+/g, " ").trim().toLowerCase().split(" ");
  const small = new Set(["de", "del", "dels", "la", "les", "el", "els", "i", "a", "d'en", "s/n", "km"]);
  return words
    .map((w, i) => {
      if (i > 0 && small.has(w)) return w === "s/n" ? "s/n" : w;
      if (/^d'/.test(w) && i > 0) return `d'${w.slice(2).charAt(0).toUpperCase()}${w.slice(3)}`;
      if (/^l'/.test(w) && i > 0) return `l'${w.slice(2).charAt(0).toUpperCase()}${w.slice(3)}`;
      if (/^[a-z]+\/$|^c\/$/.test(w)) return w.toUpperCase();
      if (/^(av|ctra|pg|pl|ptge|rbla|cr|c)\.?$/.test(w)) return w.charAt(0).toUpperCase() + w.slice(1);
      if (/^[a-z]-?\d/.test(w)) return w.toUpperCase();
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

/** "972 24 47 37" from "972244737"; anything else as published. */
export function phoneText(p: string): string {
  return /^\d{9}$/.test(p) ? `${p.slice(0, 3)} ${p.slice(3, 5)} ${p.slice(5, 7)} ${p.slice(7)}` : p;
}

const KIND: Record<RcLocale, Record<Centre["kind"], string>> = {
  ca: { deixalleria: "Deixalleria", minideixalleria: "Minideixalleria", mobil: "Deixalleria mòbil" },
  es: { deixalleria: "Deixalleria (punto limpio)", minideixalleria: "Minideixalleria (punto limpio de barrio)", mobil: "Deixalleria móvil" },
  en: { deixalleria: "Recycling centre", minideixalleria: "Neighbourhood mini recycling point", mobil: "Mobile recycling unit" },
};

export const kindLabel = (c: Centre, locale: RcLocale) => KIND[locale][c.kind];

/* ------------------------------------------------------- titles and meta */

function plural(t: PilotTown): boolean {
  return t.centres.length > 1;
}

/** The fullest title that fits in TITLE_MAX. */
export function townTitle(t: PilotTown, locale: RcLocale): string {
  const n = townName(t, locale);
  const many = plural(t);
  const candidates = L(locale, {
    ca: many
      ? [`Deixalleries ${caDe(n)}: horari i què s'hi pot portar`, `Deixalleries ${caDe(n)}: horari i què s'hi porta`, `Deixalleries ${caDe(n)}: horari`]
      : [`Deixalleria ${caDe(n)}: horari i què s'hi pot portar`, `Deixalleria ${caDe(n)}: horari i què s'hi porta`, `Deixalleria ${caDe(n)}: horari`],
    es: many
      ? [`Deixalleries de ${n}: horario y qué se puede llevar`, `Deixalleries de ${n}: horario y qué llevar`, `Deixalleries de ${n}: horario`]
      : [`Deixalleria de ${n}: horario y qué se puede llevar`, `Deixalleria de ${n}: horario y qué llevar`, `Deixalleria de ${n}: horario`],
    en: many
      ? [`${n} recycling centres: opening hours and what they take`, `${n} recycling centres: hours and what they take`, `${n} recycling centres: opening hours`]
      : [`${n} recycling centre: opening hours and what it takes`, `${n} recycling centre: hours and what it takes`, `${n} recycling centre: opening hours`],
  });
  return candidates.find((c) => c.length <= TITLE_MAX) ?? candidates.at(-1)!;
}

export function townH1(t: PilotTown, locale: RcLocale): string {
  const n = townName(t, locale);
  const many = plural(t);
  return L(locale, {
    ca: many ? `Deixalleries ${caDe(n)}: horari, si obren avui i què s'hi pot portar` : `Deixalleria ${caDe(n)}: horari, si obre avui i què s'hi pot portar`,
    es: many ? `Deixalleries (puntos limpios) de ${n}: horario, si abren hoy y qué se puede llevar` : `Deixalleria (punto limpio) de ${n}: horario, si abre hoy y qué se puede llevar`,
    en: many ? `${n} recycling centres: opening hours, whether they are open today and what they take` : `${n} recycling centre: opening hours, whether it is open today and what it takes`,
  });
}

/** The meta description: fixed words (no "today"), the first readable centre's weekday hours. */
export function townDescription(t: PilotTown, locale: RcLocale): string {
  const n = townName(t, locale);
  const count = t.centres.length;
  return L(locale, {
    ca: `Horari oficial ${count > 1 ? `de les ${count} deixalleries` : "de la deixalleria"} ${caDe(n)}, adreça, telèfon, si obre avui i els festius, i quins residus s'hi poden portar. Dades de la Generalitat.`,
    es: `Horario oficial ${count > 1 ? `de las ${count} deixalleries (puntos limpios)` : "de la deixalleria (punto limpio)"} de ${n}, dirección, teléfono, si abre hoy y los festivos, y qué residuos se pueden llevar. Datos de la Generalitat.`,
    en: `Official opening hours of ${count > 1 ? `the ${count} recycling centres` : "the recycling centre"} in ${n}, address, phone, whether it is open today and on holidays, and what waste it takes. Generalitat data.`,
  });
}

export function hubTitle(locale: RcLocale): string {
  return L(locale, { ca: "Deixalleries de Catalunya: horari i si obren avui", es: "Deixalleries de Cataluña: horario y si abren hoy", en: "Recycling centres in Catalonia: opening hours today" });
}

export function hubH1(locale: RcLocale): string {
  return L(locale, {
    ca: "Deixalleries de Catalunya: horari i si obren avui",
    es: "Deixalleries (puntos limpios) de Cataluña: horario y si abren hoy",
    en: "Recycling centres (deixalleries) in Catalonia: opening hours and whether they are open today",
  });
}

export function hubDescription(locale: RcLocale): string {
  return L(locale, {
    ca: "Horari oficial de les deixalleries de les 50 ciutats més grans de Catalunya, si obren avui, adreça, telèfon i què s'hi pot portar. Dades de la Generalitat.",
    es: "Horario oficial de las deixalleries (puntos limpios) de las 50 ciudades más grandes de Cataluña, si abren hoy, dirección, teléfono y qué se puede llevar.",
    en: "Official opening hours of the recycling centres of Catalonia's 50 largest towns, whether they are open today, address, phone and what they take. Generalitat data.",
  });
}

/* ------------------------------------------------------------ today */

/** "Avui, dimarts 1 de desembre" / "Hoy, martes 1 de diciembre" / "Today, Tuesday 1 December". */
export function todayLabel(iso: string, locale: RcLocale): string {
  return L(locale, { ca: `Avui, ${weekdayDayMonth(iso, locale)}`, es: `Hoy, ${weekdayDayMonth(iso, locale)}`, en: `Today, ${weekdayDayMonth(iso, locale)}` });
}

/** The now-sentence for one centre ("A les 10:30 és oberta fins a les 14 h."). */
export function nowText(now: NowState, time: string, locale: RcLocale): string {
  const at = L(locale, { ca: `A les ${clock(time, locale)} h`, es: `A las ${clock(time, locale)} h`, en: `At ${clock(time, "en")}` });
  switch (now.state) {
    case "open":
      return L(locale, { ca: `${at} és oberta: tanca ${atTime(now.until, locale)}.`, es: `${at} está abierta: cierra ${atTime(now.until, locale)}.`, en: `${at} it is open: it closes ${atTime(now.until, locale)}.` });
    case "before":
      return L(locale, { ca: `${at} encara és tancada: obre ${atTime(now.opens, locale)}.`, es: `${at} aún está cerrada: abre ${atTime(now.opens, locale)}.`, en: `${at} it is not open yet: it opens ${atTime(now.opens, locale)}.` });
    case "between":
      return L(locale, { ca: `${at} és tancada: torna a obrir ${atTime(now.reopens, locale)}.`, es: `${at} está cerrada: vuelve a abrir ${atTime(now.reopens, locale)}.`, en: `${at} it is closed: it reopens ${atTime(now.reopens, locale)}.` });
    case "after":
      return L(locale, { ca: `${at} ja ha tancat per avui.`, es: `${at} ya ha cerrado por hoy.`, en: `${at} it has closed for the day.` });
    default:
      return "";
  }
}

/** One centre's answer for the day, as a sentence (without the date). */
export function centreDayText(ct: CentreToday, day: Day, t: PilotTown, locale: RcLocale): string {
  const a = ct.answer;
  const phone = ct.centre.phone ? phoneText(ct.centre.phone) : null;
  if (a.kind === "holiday-unknown")
    return L(locale, {
      ca: `és festiu (${day.name}) i el registre no diu si obre els festius${phone ? `: truca al ${phone} abans d'anar-hi` : ": consulta-ho a l'ajuntament abans d'anar-hi"}.`,
      es: `es festivo (${day.name}) y el registro no dice si abre los festivos${phone ? `: llama al ${phone} antes de ir` : ": consúltalo en el ayuntamiento antes de ir"}.`,
      en: `is a public holiday (${day.name}) and the register does not say whether it opens on holidays${phone ? `: call ${phone} before going` : ": check with the council before going"}.`,
    });
  if (a.kind === "exception") return L(locale, { ca: "és tancada (l'horari oficial diu que tanca aquest dia).", es: "está cerrada (el horario oficial dice que cierra este día).", en: "it is closed (the official hours say it closes on this day)." });
  if (a.kind === "holiday-rule") {
    if (!a.intervals.length)
      return L(locale, { ca: `és tancada: és festiu (${day.name}) i, segons el registre, els festius tanca.`, es: `está cerrada: es festivo (${day.name}) y, según el registro, los festivos cierra.`, en: `it is closed: it is a public holiday (${day.name}) and the register says it closes on holidays.` });
    return L(locale, {
      ca: `obre ${intervalsText(a.intervals, locale)}: és festiu (${day.name}) i aquest és l'horari de festius del registre.`,
      es: `abre ${intervalsText(a.intervals, locale)}: es festivo (${day.name}) y este es el horario de festivos del registro.`,
      en: `it opens ${intervalsText(a.intervals, locale)}: it is a public holiday (${day.name}) and these are the register's holiday hours.`,
    });
  }
  if (!a.intervals.length) return L(locale, { ca: "és tancada.", es: "está cerrada.", en: "it is closed." });
  return L(locale, { ca: `obre ${intervalsText(a.intervals, locale)}.`, es: `abre ${intervalsText(a.intervals, locale)}.`, en: `it opens ${intervalsText(a.intervals, locale)}.` });
}

/** The first-screen answer: date, then the centre (one) or a count (several). */
/**
 * Under the first-screen answer, only on a day past the published local holidays (`Day.localKnown` false: e.g.
 * January 2027 before the DOGC order of 2027 local holidays is loaded): the answer used the weekday hours, and a
 * local holiday cannot be ruled out. Null otherwise.
 */
export function localUnknownNote(day: Day, iso: string, locale: RcLocale): string | null {
  if (day.localKnown || day.kind !== "ordinary") return null;
  const y = iso.slice(0, 4);
  return L(locale, {
    ca: `Les festes locals de ${y} encara no s'han publicat al DOGC: si avui és festa local, l'horari pot canviar. Truca abans d'anar-hi.`,
    es: `Las fiestas locales de ${y} aún no se han publicado en el DOGC: si hoy es fiesta local, el horario puede cambiar. Llama antes de ir.`,
    en: `The ${y} local holidays are not yet published in the DOGC: if today is a local holiday, the hours may differ. Call before going.`,
  });
}

export function townLead(t: PilotTown, today: readonly CentreToday[], day: Day, iso: string, locale: RcLocale): string {
  const n = townName(t, locale);
  const label = todayLabel(iso, locale);
  if (today.length === 1) {
    const subject = L(locale, { ca: `la deixalleria ${caDe(n)}`, es: `la deixalleria (punto limpio) de ${n}`, en: `the ${n} recycling centre` });
    const text = centreDayText(today[0]!, day, t, locale);
    if (today[0]!.answer.kind === "holiday-unknown") return L(locale, { ca: `${label}, ${text.replace(/^és festiu/, `és festiu ${caA(n)}`)}`, es: `${label}, ${text.replace(/^es festivo/, `es festivo en ${n}`)}`, en: `${label}, ${text.replace(/^is a public holiday/, `it is a public holiday in ${n}`)}` });
    return locale === "en" ? `${label}, ${subject} ${text.replace(/^it /, "")}` : `${label}, ${subject} ${text}`;
  }
  const known = today.filter((x) => x.answer.kind !== "holiday-unknown");
  const open = known.filter((x) => x.answer.kind !== "holiday-unknown" && x.answer.intervals.length > 0).length;
  const unknown = today.length - known.length;
  if (!known.length)
    return L(locale, {
      ca: `${label}, és festiu ${caA(n)} (${day.name}) i el registre no diu si les deixalleries obren els festius: truca-hi abans d'anar-hi (telèfons a sota).`,
      es: `${label}, es festivo en ${n} (${day.name}) y el registro no dice si las deixalleries abren los festivos: llama antes de ir (teléfonos abajo).`,
      en: `${label}, it is a public holiday in ${n} (${day.name}) and the register does not say whether the recycling centres open on holidays: call before going (phones below).`,
    });
  const k = known.length;
  const lead = L(locale, {
    ca: open === k ? `${k === 2 ? "les dues" : `les ${k}`} deixalleries ${caDe(n)} obren` : open === 0 ? `cap de les ${k} deixalleries ${caDe(n)} no obre` : `obren ${open} de les ${k} deixalleries ${caDe(n)}`,
    es: open === k ? `${k === 2 ? "las dos" : `las ${k}`} deixalleries de ${n} abren` : open === 0 ? `no abre ninguna de las ${k} deixalleries de ${n}` : `abren ${open} de las ${k} deixalleries de ${n}`,
    en: open === k ? `${k === 2 ? "both" : `all ${k}`} recycling centres in ${n} are open` : open === 0 ? `none of the ${k} recycling centres in ${n} is open` : `${open} of the ${k} recycling centres in ${n} are open`,
  });
  const rest = unknown
    ? L(locale, {
        ca: ` De ${unknown === 1 ? "l'altra" : `les altres ${unknown}`}, el registre no diu si obre${unknown === 1 ? "" : "n"} els festius (és festiu: ${day.name}).`,
        es: ` De ${unknown === 1 ? "la otra" : `las otras ${unknown}`}, el registro no dice si abre${unknown === 1 ? "" : "n"} los festivos (es festivo: ${day.name}).`,
        en: ` For the other ${unknown === 1 ? "one" : unknown}, the register does not say whether ${unknown === 1 ? "it opens" : "they open"} on holidays (today is ${day.name}).`,
      })
    : "";
  return `${label}, ${lead}.${rest} ${L(locale, { ca: "L'horari de cadascuna és a sota.", es: "El horario de cada una está abajo.", en: "Each one's hours are below." })}`;
}

/** "Hora de Catalunya en generar la pàgina; es refresca cada mitja hora." */
export function nowNote(locale: RcLocale): string {
  return L(locale, {
    ca: "L'hora és la de Catalunya quan s'ha generat aquesta pàgina, que es refresca cada mitja hora.",
    es: "La hora es la de Cataluña cuando se ha generado esta página, que se actualiza cada media hora.",
    en: "The time is Catalonia's when this page was generated; it refreshes every half hour.",
  });
}

/* ------------------------------------------------------------ headings */

export function words(t: PilotTown, locale: RcLocale) {
  const n = townName(t, locale);
  return L(locale, {
    ca: {
      today: "Obre avui?",
      week: "Horari de la setmana",
      registerText: "Text de l'horari al registre",
      accepts: "Què s'hi pot portar",
      acceptsNote: "Llista del registre de la Generalitat. És la mateixa per a totes les deixalleries de Catalunya: si portes res d'especial (amiant, molta quantitat, residus d'empresa), pregunta-ho abans a l'ajuntament.",
      special: "Residus especials",
      general: "Residus no especials i inerts",
      mobile: "Deixalleria mòbil",
      mobileNone: `El registre no té cap deixalleria mòbil ${caA(n)}.`,
      mobileComarca: "Altres deixalleries mòbils de la comarca",
      mobileNote: "El registre no dona les parades ni els dies de les deixalleries mòbils: consulta-ho a l'ajuntament o al consell comarcal.",
      mobileOwnText: "Les parades i hores són les que dona el registre, copiades tal com són: confirma-les a l'ajuntament abans d'anar-hi.",
      holidays: "Obre els festius?",
      holidayLink: `Festius ${caDe(n)}`,
      others: "Altres punts sense horari llegible",
      othersNote: "L'horari d'aquests punts és al registre, però no s'hi pot llegir amb certesa quins dies i hores obren: el copiem tal com és.",
      near: "Deixalleries a prop",
      hub: "Totes les deixalleries de les 50 ciutats",
      method: "Com es fa",
      sources: "Fonts",
      address: "Adreça",
      phone: "Telèfon",
      map: "Mapa",
      web: "Web",
      todayCol: "Avui",
      centre: "Punt",
      day: "Dia",
      hours: "Horari",
      noText: "El registre no en dona l'horari.",
    },
    es: {
      today: "¿Abre hoy?",
      week: "Horario de la semana",
      registerText: "Texto del horario en el registro",
      accepts: "Qué se puede llevar",
      acceptsNote: "Lista del registro de la Generalitat. Es la misma para todas las deixalleries de Cataluña: si llevas algo especial (amianto, mucha cantidad, residuos de empresa), pregúntalo antes en el ayuntamiento.",
      special: "Residuos especiales",
      general: "Residuos no especiales e inertes",
      mobile: "Deixalleria móvil",
      mobileNone: `El registro no tiene ninguna deixalleria móvil en ${n}.`,
      mobileComarca: "Otras deixalleries móviles de la comarca",
      mobileNote: "El registro no da las paradas ni los días de las deixalleries móviles: consúltalo en el ayuntamiento o en el consejo comarcal.",
      mobileOwnText: "Las paradas y horas son las que da el registro, copiadas tal cual (en catalán): confírmalas en el ayuntamiento antes de ir.",
      holidays: "¿Abre los festivos?",
      holidayLink: `Festivos de ${n}`,
      others: "Otros puntos sin horario legible",
      othersNote: "El horario de estos puntos está en el registro, pero no se puede leer con certeza qué días y horas abren: lo copiamos tal cual (en catalán).",
      near: "Deixalleries cercanas",
      hub: "Todas las deixalleries de las 50 ciudades",
      method: "Cómo se hace",
      sources: "Fuentes",
      address: "Dirección",
      phone: "Teléfono",
      map: "Mapa",
      web: "Web",
      todayCol: "Hoy",
      centre: "Punto",
      day: "Día",
      hours: "Horario",
      noText: "El registro no da su horario.",
    },
    en: {
      today: "Is it open today?",
      week: "Weekly opening hours",
      registerText: "The hours as the register words them (Catalan)",
      accepts: "What you can take",
      acceptsNote: "The Generalitat register's list. It is the same for every recycling centre in Catalonia: for anything unusual (asbestos, large amounts, business waste), ask the council first.",
      special: "Hazardous waste",
      general: "Non-hazardous and inert waste",
      mobile: "Mobile recycling unit",
      mobileNone: `The register lists no mobile unit in ${n}.`,
      mobileComarca: "Other mobile units in the comarca",
      mobileNote: "The register gives no stops or days for the mobile units: ask the council or the comarca council.",
      mobileOwnText: "The stops and times are the register's, copied as published (Catalan): confirm them with the council before going.",
      holidays: "Does it open on public holidays?",
      holidayLink: `Public holidays in ${n}`,
      others: "Other points whose hours cannot be read with certainty",
      othersNote: "The register has hours for these points, but which days and times they open cannot be read with certainty: we copy them as published (Catalan).",
      near: "Recycling centres nearby",
      hub: "All the recycling centres of the 50 towns",
      method: "How this page is made",
      sources: "Sources",
      address: "Address",
      phone: "Phone",
      map: "Map",
      web: "Website",
      todayCol: "Today",
      centre: "Centre",
      day: "Day",
      hours: "Hours",
      noText: "The register gives no hours.",
    },
  });
}

export function methodLines(locale: RcLocale, readOn: string, updatedOn: string): string[] {
  return L(locale, {
    ca: [
      `Les adreces, els telèfons, els horaris i les llistes de residus són els del registre d'equipaments de la Generalitat (dades obertes, categoria «Deixalleries»), llegit ${onDay(readOn, "ca")}; la Generalitat el va actualitzar ${onDay(updatedOn, "ca")} i l'actualitza cada setmana.`,
      "L'horari de cada deixalleria es llegeix del text del registre. Si el text no deixa clar quins dies i hores obre (temporades sense mesos, errors de tecleig, «excepte»…), no en donem la resposta d'avui: el copiem tal com és.",
      "Si avui és festiu es mira al calendari oficial de festius (DOGC). Només diem que obre o tanca un festiu si el registre ho diu.",
      "Els dies que no surten a l'horari es consideren tancats. En cas de dubte, val el que digui l'ajuntament.",
    ],
    es: [
      `Las direcciones, los teléfonos, los horarios y las listas de residuos son los del registro de equipamientos de la Generalitat (datos abiertos, categoría «Deixalleries»), leído ${onDay(readOn, "es")}; la Generalitat lo actualizó ${onDay(updatedOn, "es")} y lo actualiza cada semana.`,
      "El horario de cada deixalleria se lee del texto del registro. Si el texto no deja claro qué días y horas abre (temporadas sin meses, erratas, «excepte»…), no damos la respuesta de hoy: lo copiamos tal cual.",
      "Si hoy es festivo se mira en el calendario oficial de festivos (DOGC). Solo decimos que abre o cierra un festivo si el registro lo dice.",
      "Los días que no salen en el horario se consideran cerrados. En caso de duda, vale lo que diga el ayuntamiento.",
    ],
    en: [
      `Addresses, phones, hours and waste lists are those of the Generalitat's register of facilities (open data, category "Deixalleries"), read on ${onDay(readOn, "en")}; the Generalitat updated it on ${onDay(updatedOn, "en")} and updates it every week.`,
      "Each centre's hours are read from the register's text. When the text does not make clear which days and times it opens (seasons without months, typos, \"excepte\"…), we give no answer for today and copy the text as published.",
      "Whether today is a public holiday comes from the official holiday calendar (DOGC). We only say a centre opens or closes on a holiday when the register says so.",
      "Days the hours do not mention are taken as closed. If in doubt, the council's word prevails.",
    ],
  });
}

export function readOnLine(locale: RcLocale, readOn: string): string {
  return L(locale, { ca: `Dades llegides ${onDay(readOn, "ca")}.`, es: `Datos leídos ${onDay(readOn, "es")}.`, en: `Data read on ${onDay(readOn, "en")}.` });
}

/* ------------------------------------------------------------------ hub */

export function hubLead(locale: RcLocale, iso: string): string {
  return L(locale, {
    ca: `${todayLabel(iso, "ca")}: a la taula hi ha si obre avui la primera deixalleria de cada ciutat amb horari publicat. Clica la ciutat per veure'n totes, l'horari de la setmana, l'adreça, el telèfon i què s'hi pot portar.`,
    es: `${todayLabel(iso, "es")}: en la tabla está si abre hoy la primera deixalleria (punto limpio) de cada ciudad con horario publicado. Pulsa la ciudad para ver todas, el horario de la semana, la dirección, el teléfono y qué se puede llevar.`,
    en: `${todayLabel(iso, "en")}: the table shows whether the first recycling centre with published hours in each town is open today. Pick a town for all its centres, weekly hours, address, phone and what they take.`,
  });
}

export const hubCols = (locale: RcLocale) =>
  L(locale, {
    ca: { town: "Municipi", comarca: "Comarca", centres: "Punts", today: "Avui" },
    es: { town: "Municipio", comarca: "Comarca", centres: "Puntos", today: "Hoy" },
    en: { town: "Town", comarca: "Comarca", centres: "Points", today: "Today" },
  });

/** The hub's "today" cell for a town's first readable centre. */
export function hubTodayCell(ct: CentreToday | undefined, locale: RcLocale): string {
  if (!ct) return "—";
  const a = ct.answer;
  if (a.kind === "holiday-unknown") return L(locale, { ca: "Festiu: truca-hi", es: "Festivo: llama", en: "Holiday: call first" });
  return dayCell(a.intervals, locale);
}

export { CLOSED };

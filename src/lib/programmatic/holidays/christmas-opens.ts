import { BOQUERIA_HOLIDAY_OPENINGS_2026_27, BOQUERIA_HOURS, BOQUERIA_IMMB_URL } from "@/lib/content/batch02/family-markets";
import { ANNOUNCED_2026_27, TRANSPORT_URLS, operatorByKey, type DayKey, type OperatorKey } from "@/lib/content/batch02/christmas-transport";
import { DAYS } from "@/lib/content/batch02/festive";
import { b2href } from "@/lib/content/batch02/shared";
import { CHRISTMAS_SOURCES } from "@/lib/content/batch02/shops-christmas";
import { closedOn } from "@/lib/content/batch02/shops-towns-nov-dec";
import { schoolLine } from "@/lib/content/holidays/today-extras";
import { metroDaySentence } from "@/lib/content/metro/tonight";

import { SNAPSHOT } from "./data";
import { caDel, caEl, dayMonthYear, type DateLocale, weekdayDayMonth } from "./format";
import { GUIDES } from "./links";
import { esName, joinList } from "./names";

/**
 * 4 Dec 2026 (worker 43A): "què obre i què tanca" on the Christmas, New Year and
 * Reis date pages (24, 25, 26 and 31 December 2026; 1, 5 and 6 January 2027),
 * as lot 41A did for 8 December (dec8-spain.ts).
 *
 * Why: "what opens / is it a holiday" for a given day is the site's best
 * performer this week (the 6 and 8 December shops news piece was the most-read
 * page on 4 Dec; the 7 December date page +3,081 impressions). GSC 7 Nov-4 Dec:
 * /es/festivos/dia/31-diciembre-2026/ 714 impressions at 6.0, 7 clicks;
 * 24-diciembre 709 at 6.4, 6 clicks; 26-diciembre 461 at 7.9, 1 click;
 * 6-enero-2027 309 at 6.7; 25-diciembre 244 at 7.4. The pages answered "is it a
 * holiday" and sent the reader elsewhere for everything else.
 *
 * Google's top 3 (read 4 Dec 2026, not geolocated): for "qué abre el 26 de
 * diciembre barcelona", barcelonaurbana.com (sights and metro, says the metro
 * runs to 2:00 on the 26th: wrong for 2026, a Saturday, all night per TMB), a
 * tourist guide (403) and barcelona.com's agenda: none gives shops with the law,
 * markets, Rodalies or a source; for "tiendas abiertas 31 diciembre barcelona",
 * timeout.es (the 2025 Sunday list), enterat.com (shopping centres' own lists, no
 * DOGC, never says the 31st is a working day) and the same tourist guide. This
 * block answers the shop question as searched, right under the answer, with the
 * official text linked; then the day's markets, metro, buses, trains and
 * schools, each from the module that owns it.
 *
 * Data, none retyped:
 *  - Shops: Llei 18/2017 art. 36.2.d (closing days, CHRISTMAS_SOURCES.retailLaw,
 *    re-read 2 Dec 2026); the towns with a local holiday that day and the ones
 *    that chose it as an opening day (SNAPSHOT.localByDate / shopsByDate, Ordre
 *    EMT/208/2025 + EMT/3/2026, Resolució EMT/4342/2025); Sunday 27 December
 *    (Ordre EMT/77/2025) and the one town that swapped it (closedOn); Sunday
 *    3 January 2027 (Ordre EMT/89/2026). DOGC summaries 9803-9809 (26 Nov-4 Dec
 *    2026, summary API, read 4 Dec): no "obertura comercial" title, so no 2027
 *    municipal list yet.
 *  - La Boqueria: family-markets.ts (IMMB page re-read 4 Dec 2026).
 *  - Metro, TMB buses, NitBus, TRAM, FGC, Rodalies: christmas-transport.ts
 *    (ANNOUNCED_2026_27: TMB's note and the ATM's joint note of 4 Dec 2026, FGC's
 *    of 19 Nov; Rodalies has published nothing: last season's line, with its
 *    year and "per confirmar"). Metro on 6 January (not in TMB's note): TMB's
 *    standing rules (metro/tonight.ts).
 *  - Schools: Ordre EDF/66/2026 (school/calendar.ts via schoolLine).
 *
 * Date guard: CHRISTMAS_OPENS_REREAD_BY (tests/que-obre-festes-43a.test.ts).
 */

export const CHRISTMAS_OPENS_DAYS = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-05", "2027-01-06"] as const;

/** The day every source above was read for this block. */
export const CHRISTMAS_OPENS_CHECKED = "2026-12-04";

/**
 * From each of these days CHRISTMAS_OPENS_CHECKED must be on or after it (a test
 * fails otherwise): 15 Dec, Rodalies (its notice came out on 16 Dec 2025), the
 * DOGC for the 2027 municipal shop list and the 2027 local holidays, the IMMB
 * page; 23 Dec, the eve of Christmas Eve; 30 Dec, before New Year and Reis.
 */
export const CHRISTMAS_OPENS_REREAD_BY = ["2026-12-15", "2026-12-23", "2026-12-30"] as const;

export function christmasOpensRereadDue(today: string, checked: string = CHRISTMAS_OPENS_CHECKED): string | null {
  return CHRISTMAS_OPENS_REREAD_BY.filter((d) => d <= today && checked < d).at(-1) ?? null;
}

export interface OpensLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface OpensItem {
  what: string;
  text: string;
  link: OpensLink | null;
}

export interface ChristmasOpensBlock {
  /** The shop question as searched, and its answer with the official text linked. */
  question: string;
  answer: { before: string; source: OpensLink; after: string };
  heading: string;
  items: OpensItem[];
  /** The hubs that answer the rest, and the check date. */
  more: OpensLink[];
  moreLabel: string;
  checked: string;
}

const DAY_KEY: Record<string, DayKey> = Object.fromEntries(Object.entries(DAYS).map(([k, v]) => [v, k as DayKey]));

const LAW_CLOSING = new Set(["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"]);

type T3 = Record<DateLocale, string>;
const pick = (v: T3, locale: DateLocale) => v[locale];

/** "Copons, la Vajol i Sant Jaume de Frontanyà": the municipalities (not nuclei) with a local holiday that day where shops may not open. */
function localClosed(iso: string, locale: DateLocale): { closed: string[]; open: string[] } {
  const places = (SNAPSHOT.localByDate[iso] ?? []).filter((p) => !p.parent);
  const opening = new Set((SNAPSHOT.shopsByDate[iso] ?? []).map((p) => p.name));
  const shown = (n: string) => (locale === "es" ? esName(n) : n);
  return {
    closed: places.filter((p) => !opening.has(p.name)).map((p) => shown(p.name)),
    open: places.filter((p) => opening.has(p.name)).map((p) => shown(p.name)),
  };
}

const LAW: Record<DateLocale, OpensLink> = {
  ca: { label: "Llei 18/2017, art. 36.2.d", href: CHRISTMAS_SOURCES.retailLaw.url, external: true },
  es: { label: "Ley 18/2017, art. 36.2.d", href: CHRISTMAS_SOURCES.retailLaw.url, external: true },
  en: { label: "Llei 18/2017, art. 36.2.d", href: CHRISTMAS_SOURCES.retailLaw.url, external: true },
};
const RESOLUTION: Record<DateLocale, OpensLink> = {
  ca: { label: "Resolució EMT/4342/2025", href: CHRISTMAS_SOURCES.resolution2026.url, external: true },
  es: { label: "Resolución EMT/4342/2025", href: CHRISTMAS_SOURCES.resolution2026.url, external: true },
  en: { label: "Resolution EMT/4342/2025", href: CHRISTMAS_SOURCES.resolution2026.url, external: true },
};
const HOLIDAYS_2027: Record<DateLocale, OpensLink> = {
  ca: { label: "Ordre EMT/52/2026", href: CHRISTMAS_SOURCES.holidays2027.url, external: true },
  es: { label: "Orden EMT/52/2026", href: CHRISTMAS_SOURCES.holidays2027.url, external: true },
  en: { label: "Order EMT/52/2026", href: CHRISTMAS_SOURCES.holidays2027.url, external: true },
};

const EXEMPT: T3 = {
  ca: "Poden obrir igualment els establiments que la llei deixa fora de l'horari general, com fleques, pastisseries, botigues de conveniència, floristeries o farmàcies (article 37).",
  es: "Pueden abrir igualmente los establecimientos que la ley deja fuera del horario general, como panaderías, pastelerías, tiendas de conveniencia, floristerías o farmacias (artículo 37).",
  en: "Businesses the law leaves outside the general timetable may open anyway, such as bakeries, pastry shops, convenience stores, florists and pharmacies (article 37).",
};

/** The shop question as searched ("tiendas abiertas 31 diciembre barcelona", "¿abren las tiendas el 26 de diciembre?"). */
function shopsAnswer(iso: string, locale: DateLocale): Pick<ChristmasOpensBlock, "question" | "answer"> {
  const dm = { ca: weekdayDayMonth(iso, "ca"), es: weekdayDayMonth(iso, "es"), en: weekdayDayMonth(iso, "en") };
  const day = Number(iso.slice(8, 10));
  const monthCa = iso.slice(5, 7) === "12" ? "desembre" : "gener";
  const monthEs = iso.slice(5, 7) === "12" ? "diciembre" : "enero";
  const monthEn = iso.slice(5, 7) === "12" ? "December" : "January";
  const question = {
    ca: `Obren les botigues ${caEl(`${day} de ${monthCa}`)}?`,
    es: `¿Abren las tiendas el ${day} de ${monthEs}?`,
    en: `Are shops open on ${day} ${monthEn}?`,
  }[locale];

  if (LAW_CLOSING.has(iso)) {
    const aran = iso === "2026-12-26";
    // The next day the general-timetable shops may open: Sunday 27 Dec (Ordre EMT/77/2025; one town swapped it),
    // Saturday 2 Jan (a working day) then Sunday 3 Jan (Ordre EMT/89/2026), Thursday 7 Jan (a working day).
    const swapped27 = closedOn("2026-12-27").map((n) => (locale === "es" ? esName(n) : n));
    const next: T3 =
      iso === "2026-12-25"
        ? {
            ca: `L'endemà, Sant Esteve, també és dia de tancament obligatori. Tornen a poder obrir el diumenge 27, que és al calendari general d'obertures del 2026 (Ordre EMT/77/2025), a tot Catalunya tret de ${joinList(swapped27, "ca")}.`,
            es: `Al día siguiente, San Esteban, también es día de cierre obligatorio. Vuelven a poder abrir el domingo 27, que está en el calendario general de aperturas de 2026 (Orden EMT/77/2025), en toda Cataluña salvo en ${joinList(swapped27, "es")}.`,
            en: `The next day, Sant Esteve, is a compulsory closing day too. They may open again on Sunday 27th, which is in the general 2026 opening calendar (Order EMT/77/2025), everywhere in Catalonia except ${joinList(swapped27, "en")}.`,
          }
        : iso === "2026-12-26"
          ? {
              ca: `Tornen a poder obrir l'endemà, el diumenge 27, que és al calendari general d'obertures del 2026 (Ordre EMT/77/2025), a tot Catalunya tret de ${joinList(swapped27, "ca")}.`,
              es: `Vuelven a poder abrir al día siguiente, el domingo 27, que está en el calendario general de aperturas de 2026 (Orden EMT/77/2025), en toda Cataluña salvo en ${joinList(swapped27, "es")}.`,
              en: `They may open again the next day, Sunday 27th, which is in the general 2026 opening calendar (Order EMT/77/2025), everywhere in Catalonia except ${joinList(swapped27, "en")}.`,
            }
          : iso === "2027-01-01"
            ? {
                ca: "L'endemà, dissabte 2, és feiner i obren amb el seu horari. El diumenge 3 de gener és dia d'obertura del calendari general del 2027 (Ordre EMT/89/2026), tret dels municipis que l'hagin canviat: la llista de canvis del 2027 encara no ha sortit al DOGC.",
                es: "Al día siguiente, sábado 2, es laborable y abren con su horario. El domingo 3 de enero es día de apertura del calendario general de 2027 (Orden EMT/89/2026), salvo en los municipios que lo hayan cambiado: la lista de cambios de 2027 todavía no ha salido en el DOGC.",
                en: "The next day, Saturday 2nd, is a working day and they keep their usual hours. Sunday 3 January is an opening day in the general 2027 calendar (Order EMT/89/2026), except in towns that swapped it: the 2027 list of swaps is not in the DOGC yet.",
              }
            : {
                ca: "L'endemà, dijous 7, és feiner i obren amb el seu horari.",
                es: "Al día siguiente, jueves 7, es laborable y abren con su horario.",
                en: "The next day, Thursday 7th, is a working day and they keep their usual hours.",
              };
    return {
      question,
      answer: {
        before: pick(
          {
            ca: `No, les d'horari general no: el ${dm.ca} és un dels dies de tancament obligatori de la llei de comerç a tot Catalunya, també a Barcelona${aran ? " i a l'Aran, on no és festiu" : ""} (`,
            es: `No, las de horario general no: el ${dm.es} es uno de los días de cierre obligatorio de la ley catalana de comercio en toda Cataluña, también en Barcelona${aran ? " y en Arán, donde no es festivo" : ""} (`,
            en: `No, not those on the general timetable: ${dm.en} is one of the retail law's compulsory closing days across Catalonia, Barcelona included${aran ? ", and in Aran, where it is not a holiday" : ""} (`,
          },
          locale,
        ),
        source: LAW[locale],
        after: `). ${pick(EXEMPT, locale)} ${pick(next, locale)}`,
      },
    };
  }

  if (iso === "2027-01-05") {
    return {
      question,
      answer: {
        before: pick(
          {
            ca: "Sí: el dimarts 5 de gener és feiner a Catalunya (",
            es: "Sí: el martes 5 de enero es laborable en Cataluña (",
            en: "Yes: Tuesday 5 January is a working day in Catalonia (",
          },
          locale,
        ),
        source: HOLIDAYS_2027[locale],
        after: pick(
          {
            ca: ") i les botigues obren amb el seu horari habitual, també a Barcelona. Els festius locals del 2027 encara no s'han publicat al DOGC: on el 5 sigui festa local, les d'horari general només hi podran obrir si l'ajuntament l'ha triat com a dia d'obertura. L'endemà, Reis, és dia de tancament obligatori.",
            es: ") y las tiendas abren con su horario habitual, también en Barcelona. Los festivos locales de 2027 todavía no se han publicado en el DOGC: donde el 5 sea fiesta local, las de horario general solo podrán abrir si el ayuntamiento lo ha elegido como día de apertura. Al día siguiente, Reyes, es día de cierre obligatorio.",
            en: ") and shops keep their usual hours, Barcelona included. The 2027 local holidays are not in the DOGC yet: where the 5th turns out to be a local holiday, general-timetable shops may open only if the council chose it as an opening day. The next day, Reis, is a compulsory closing day.",
          },
          locale,
        ),
      },
    };
  }

  // 24 and 31 December: working days; the local-holiday towns from the 2026 order and the resolution.
  const { closed, open } = localClosed(iso, locale);
  const eve = iso === "2026-12-24";
  const nextDay: T3 = eve
    ? { ca: "L'endemà, Nadal, i el 26, Sant Esteve, són dies de tancament obligatori.", es: "Al día siguiente, Navidad, y el 26, San Esteban, son días de cierre obligatorio.", en: "The next day, Christmas Day, and the 26th, Sant Esteve, are compulsory closing days." }
    : { ca: "L'endemà, Cap d'Any, és dia de tancament obligatori.", es: "Al día siguiente, Año Nuevo, es día de cierre obligatorio.", en: "The next day, New Year's Day, is a compulsory closing day." };
  const openTowns = open.length
    ? pick(
        {
          ca: ` En canvi, ${joinList(open, "ca")} ${open.length > 1 ? "l'han triat" : "l'ha triat"} com a dia d'obertura i hi poden obrir.`,
          es: ` En cambio, ${joinList(open, "es")} lo ${open.length > 1 ? "han elegido" : "ha elegido"} como día de apertura y pueden abrir.`,
          en: ` ${joinList(open, "en")}, on the other hand, chose it as an opening day, so shops there may open.`,
        },
        locale,
      )
    : "";
  return {
    question,
    answer: {
      before: pick(
        {
          ca: `Sí: el ${dm.ca} és feiner a Catalunya i les botigues obren amb el seu horari habitual, també a Barcelona. Només on és festa local, a ${joinList(closed, "ca")}, les d'horari general no hi poden obrir: no l'han triat com a dia d'obertura (`,
          es: `Sí: el ${dm.es} es laborable en Cataluña y las tiendas abren con su horario habitual, también en Barcelona. Solo donde es fiesta local, en ${joinList(closed, "es")}, las de horario general no pueden abrir: no lo han elegido como día de apertura (`,
          en: `Yes: ${dm.en} is a working day in Catalonia and shops keep their usual hours, Barcelona included. Only where it is a local holiday, in ${joinList(closed, "en")}, may general-timetable shops not open: those towns did not choose it as an opening day (`,
        },
        locale,
      ),
      source: RESOLUTION[locale],
      after: `).${openTowns} ${pick(nextDay, locale)}`,
    },
  };
}

/** La Boqueria: its Monday-Saturday hours on a working day; on a holiday, the four Sundays and holidays it opens this season. */
function boqueriaItem(iso: string, locale: DateLocale): OpensItem {
  const working = !LAW_CLOSING.has(iso);
  const listed = BOQUERIA_HOLIDAY_OPENINGS_2026_27.includes(iso as never);
  const days = { ca: "8, 20 i 27 de desembre i 3 de gener", es: "8, 20 y 27 de diciembre y 3 de enero", en: "8, 20 and 27 December and 3 January" }[locale];
  const { from, to } = BOQUERIA_HOURS;
  const text = working
    ? {
        ca: `La Boqueria obre, com cada dia de dilluns a dissabte, de ${from} a ${to}; cada parada fixa el seu horari dins d'aquesta franja.`,
        es: `La Boqueria abre, como cada día de lunes a sábado, de ${from} a ${to}; cada puesto fija su horario dentro de esa franja.`,
        en: `La Boqueria opens, as on every Monday to Saturday, from ${from} to ${to}; each stall sets its own hours within that.`,
      }[locale]
    : listed
      ? { ca: `La Boqueria obre de ${from} a ${to}.`, es: `La Boqueria abre de ${from} a ${to}.`, en: `La Boqueria opens from ${from} to ${to}.` }[locale]
      : {
          ca: `No és cap dels quatre diumenges i festius que obre la Boqueria aquest Nadal (${days}, de ${from} a ${to}, segons l'Institut Municipal de Mercats).`,
          es: `No es ninguno de los cuatro domingos y festivos que abre la Boqueria esta Navidad (${days}, de ${from} a ${to}, según el Instituto Municipal de Mercados).`,
          en: `It is not one of the four Sundays and holidays La Boqueria opens this Christmas (${days}, ${from} to ${to}, according to the city's markets institute).`,
        }[locale];
  return {
    what: { ca: "Mercats de Barcelona", es: "Mercados de Barcelona", en: "Barcelona markets" }[locale],
    text,
    link: { label: { ca: "horari de la Boqueria i els mercats", es: "horario de la Boqueria y los mercados", en: "La Boqueria and market hours" }[locale], href: b2href("markets", locale) },
  };
}

const SOURCE_WORD: T3 = { ca: "avís", es: "aviso", en: "notice" };
const PENDING: T3 = { ca: "per confirmar", es: "por confirmar", en: "to be confirmed" };

/** One operator on one day: this season's notice when out, else last season's line with its year and "to be confirmed". */
function operatorItem(key: OperatorKey, day: DayKey, locale: DateLocale): OpensItem | null {
  const op = operatorByKey(key);
  const slot = ANNOUNCED_2026_27[key];
  const now = slot?.days[day];
  const name = op.name[locale];
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  if (slot && now) {
    const on = dayMonthYear(slot.published ?? slot.read, locale);
    const by = key === "nitbus" || key === "tram" ? "atm" : key === "fgc" ? "fgc" : "tmb";
    const of = { atm: { ca: "de l'ATM", es: "de la ATM", en: "ATM" }, fgc: { ca: "d'FGC", es: "de FGC", en: "FGC" }, tmb: { ca: "de TMB", es: "de TMB", en: "TMB" } }[by];
    return {
      what: name,
      text: `${cap(now[locale])}.`,
      link: { label: { ca: `${SOURCE_WORD.ca} ${of.ca} ${caDel(on)}`, es: `${SOURCE_WORD.es} ${of.es} del ${on}`, en: `${of.en} ${SOURCE_WORD.en}, ${on}` }[locale], href: slot.url, external: true },
    };
  }
  const last = op.days[day];
  if (!last) return null;
  // An operator that has published this season but says nothing about the day, or one that has not published yet.
  const notOut: T3 = slot
    ? {
        ca: `L'avís d'aquest any no parla d'aquest dia; el ${last.year},`,
        es: `El aviso de este año no habla de este día; en ${last.year},`,
        en: `This year's notice does not cover this day; in ${last.year},`,
      }
    : {
        ca: `${name.split(" (")[0]} encara no ha publicat el servei d'aquest any; el ${last.year},`,
        es: `${name.split(" (")[0]} todavía no ha publicado el servicio de este año; en ${last.year},`,
        en: `${name.split(" (")[0]} has not published this year's service yet; in ${last.year},`,
      };
  return {
    what: name,
    text: `${pick(notOut, locale)} ${last.text[locale]} (${PENDING[locale]}).`,
    link: { label: { ca: "avís de la temporada passada", es: "aviso de la temporada pasada", en: "last season's notice" }[locale], href: last.url, external: true },
  };
}

export function christmasOpensBlock(iso: string, locale: DateLocale): ChristmasOpensBlock | null {
  if (!(CHRISTMAS_OPENS_DAYS as readonly string[]).includes(iso)) return null;
  const day = DAY_KEY[iso];
  if (!day) return null;
  const { question, answer } = shopsAnswer(iso, locale);
  const wdm = weekdayDayMonth(iso, locale);
  const heading = {
    ca: `Què obre i què tanca el ${wdm} a Catalunya`,
    es: `Qué abre y qué cierra el ${wdm} en Cataluña`,
    en: `What opens and closes on ${wdm} in Catalonia`,
  }[locale];

  const items: OpensItem[] = [
    {
      what: { ca: "Botigues", es: "Tiendas", en: "Shops" }[locale],
      text: LAW_CLOSING.has(iso)
        ? { ca: "Tancades les d'horari general (vegeu la resposta de dalt).", es: "Cerradas las de horario general (ver la respuesta de arriba).", en: "General-timetable shops closed (see the answer above)." }[locale]
        : { ca: "Obertes amb el seu horari habitual, tret d'on és festa local.", es: "Abiertas con su horario habitual, salvo donde es fiesta local.", en: "Open at their usual hours, except where it is a local holiday." }[locale],
      link: { label: { ca: "botigues obertes en festius, municipi per municipi", es: "tiendas abiertas en festivos, municipio por municipio", en: "shops open on Sundays and holidays, town by town" }[locale], href: GUIDES.shops[locale] },
    },
    boqueriaItem(iso, locale),
  ];

  // Metro: TMB's 2026-27 notice, or (6 January, not in it) TMB's standing rules, which the notice matched day by day.
  const metro = operatorItem("metro", day, locale);
  if (ANNOUNCED_2026_27.metro?.days[day]) items.push({ ...metro!, what: { ca: "Metro de Barcelona", es: "Metro de Barcelona", en: "Barcelona metro" }[locale] });
  else
    items.push({
      what: { ca: "Metro de Barcelona", es: "Metro de Barcelona", en: "Barcelona metro" }[locale],
      text: `${metroDaySentence(iso, locale).replace(/\.$/, "")} ${{ ca: "(horari general de TMB; la nota de Nadal de TMB no en parla).", es: "(horario general de TMB; la nota de Navidad de TMB no habla de este día).", en: "(TMB's standing timetable; TMB's Christmas note does not cover this day)." }[locale]}`,
      link: { label: { ca: "horaris de TMB", es: "horarios de TMB", en: "TMB hours" }[locale], href: TRANSPORT_URLS.tmbHours, external: true },
    });
  for (const key of ["tmbBus", "nitbus", "tram", "fgc", "rodalies"] as const) {
    const item = operatorItem(key, day, locale);
    if (item) items.push(item);
  }
  const school = schoolLine(iso, locale);
  if (school) items.push({ what: school.label, text: school.text, link: { label: school.linkLabel, href: school.href } });

  const hub: Record<string, keyof typeof GUIDES> = {
    "2026-12-24": "christmasBarcelona",
    "2026-12-25": "christmasBarcelona",
    "2026-12-26": "christmasBarcelona",
    "2026-12-31": "newYear",
    "2027-01-01": "newYear",
    "2027-01-05": "reis",
    "2027-01-06": "reis",
  };
  const label = (k: keyof typeof GUIDES): string =>
    ({
      christmasTransport: { ca: "transport per Nadal i Cap d'Any, dia a dia", es: "transporte en Navidad y Nochevieja, día a día", en: "public transport at Christmas and New Year, day by day" },
      christmasBarcelona: { ca: "Nadal a Barcelona", es: "Navidad en Barcelona", en: "Christmas in Barcelona" },
      newYear: { ca: "Cap d'Any a Barcelona", es: "Nochevieja en Barcelona", en: "New Year's Eve in Barcelona" },
      reis: { ca: "la Cavalcada de Reis", es: "la Cabalgata de Reyes", en: "the Three Kings parade" },
    })[k as string]?.[locale] ?? "";
  const more = (["christmasTransport", hub[iso]!] as (keyof typeof GUIDES)[]).map((k) => ({ label: label(k), href: GUIDES[k][locale] }));
  const checked = dayMonthYear(CHRISTMAS_OPENS_CHECKED, locale);
  return {
    question,
    answer,
    heading,
    items,
    more,
    moreLabel: {
      ca: `Fonts comprovades ${caEl(checked)}. Tot el transport i el que es fa aquests dies: `,
      es: `Fuentes comprobadas el ${checked}. Todo el transporte y lo que se hace estos días: `,
      en: `Sources checked on ${checked}. All transport and what is on these days: `,
    }[locale],
    checked: CHRISTMAS_OPENS_CHECKED,
  };
}

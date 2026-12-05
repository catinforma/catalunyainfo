import { WEEKDAY_NAMES, holidayOn, shortDate, weekdayIndex } from "@/lib/content/holidays/calendar";
import { metroDay } from "@/lib/content/metro/tonight";
import type { Locale } from "@/lib/i18n/config";

/**
 * Every official fact on the "Christmas in Barcelona" and "New Year's Eve in
 * Barcelona" pages, in one place.
 *
 * Checked on 25 October 2026 against the City Council's press room and
 * Christmas website, TMB, the Generalitat's holiday calendars, the DOGC/BOE
 * shop rules and each sight's own opening-hours page
 * (research_notes/festive-2026.md). On that day the City Council had published
 * its 2026 lighting plan (9 July) but no 2026-27 date: not the lights
 * switch-on, the nativity scene, the Plaça de Sant Jaume projection, the New
 * Year's Eve show or the Three Kings parade. barcelona.cat/nadal says the site
 * "es tornarà a actualitzar al voltant del mes de novembre del 2026".
 *
 * HOW TO UPDATE: when one of those dates is published, fill the matching field
 * of ANNOUNCED_2026 (ISO date, optional end date, time and place, and the
 * official URL), set FESTIVE_VERIFIED to the check date, run the tests and
 * republish the "christmas-bcn", "nye" and "barcelona-december" groups (the
 * December hub moves the date into its day-by-day table). The leads switch from "not
 * announced yet" to the date on their own. Last year's dates stay labelled
 * with their year and are never shown as this year's.
 *
 * For the lights switch-on also fill `who`, `until` (the last night the lights
 * are on) and `hours` when the announcement gives them, move
 * LIGHTS_SWITCH_ON_CHECKED, and republish "llums-nadal" too: the lights page
 * (christmas-lights.ts) switches its title, description, lead, key facts and
 * FAQ to the date by itself.
 */

export const FESTIVE_VERIFIED = "2026-10-25";

/**
 * The day the City Council's press room (ajuntament.barcelona.cat/premsa,
 * latest items and the "nadal-2026" tag), barcelona.cat/nadal and
 * firadesantallucia.cat were last read for 2026-27 dates. Printed next to
 * every "not announced yet". Re-read on 30 Oct 2026: no switch-on, nativity
 * scene, Sant Jaume projection, New Year's Eve or parade date; the Christmas
 * site still says it will be updated "al voltant del mes de novembre del
 * 2026"; the Santa Llúcia fair's site still shows its 2025 calendar. The other
 * facts (TMB, sights, shops) keep FESTIVE_VERIFIED.
 *
 * Read again in the afternoon of 30 Oct 2026 (seasonal top-3 push): press
 * room home (latest items 29-30 Oct, none about Christmas), the "nadal-2026"
 * tag (latest 9 Jul 2026) and barcelona.cat/nadal: still nothing. In 2023,
 * 2024 and 2025 the date was out by 23, 14 and 16 October.
 *
 * Read again on 3 Nov 2026 (CTR sweep): press room search for "llums nadal"
 * and the "nadal-2026" tag (latest Christmas items 8-9 Jul 2026; the 3 Nov
 * items are about other things), barcelona.cat/nadal (still "es tornarà a
 * actualitzar al voltant del mes de novembre del 2026") and
 * firadesantallucia.cat (still the 2025 fair, "© ... 2025"): no 2026-27
 * date for any of them. The printed date stays 30 Oct: a November 2026 date
 * in these pages would read as a switch-on date, and festive-pages.test.ts
 * refuses any (the 30 Oct check is still true).
 *
 * Read again on the morning of 4 Nov 2026 (new lights page): press room home
 * (latest items 3-4 Nov, none about Christmas), press-room searches for
 * "llums nadal" and "encesa" (newest 2026 results: 8 and 9 Jul 2026, the
 * lighting plan), the "nadal-2026" tag, and barcelona.cat/nadal/ca (still
 * "Nadal 2025", "Aquest web es tornarà a actualitzar al voltant del mes de
 * novembre del 2026"): no switch-on date. The lights page prints that check
 * as LIGHTS_SWITCH_ON_CHECKED; this date stays for the reason above.
 */
export const ANNOUNCEMENTS_CHECKED = "2026-10-30";

/**
 * The day the City Council's press room and barcelona.cat/nadal were last read
 * for the lights switch-on alone. Printed by the lights page
 * (christmas-lights.ts), whose town table carries November 2026 dates anyway,
 * next to its "not announced yet". The Christmas hub and the New Year's Eve
 * page keep ANNOUNCEMENTS_CHECKED. Move it on every re-read.
 */
// 20 Nov 2026: the press room's mobility note of that day (MOBILITY_2026) confirms 26 Nov, 18:00; still no name for who switches them on.
// 25 Nov 2026: both notes (9 and 20 Nov) read again on ajuntament.barcelona.cat, unchanged ("L'acte començarà a les 18 hores"; mobility note of 20 Nov: "Entre el dilluns 23 i el dijous 26 el tronc central del passeig de Gràcia estarà tallat").
// 27 Nov 2026 (~02:58 CET): the City Council's note of the day, 26 Nov 2026, "Barcelona encén el Nadal 2026 amb un gran ritual col·lectiu al
// Passeig de Gràcia" (ajuntament.barcelona.cat/premsa/2026/11/26/...-2/): «Aquesta tarda, al passeig de Gràcia amb carrer Roselló, l'alcalde de
// Barcelona, Jaume Collboni, ha participat en l'acte d'encesa oficial dels llums de Nadal 2026». The switch-on took place as announced; the
// past-tense text (LIGHTS_PAST_FROM) needs no change. `who` is still not filled (not asked for; the note names the mayor).
// MOBILITY_2026 stays: no comment marks it for deletion; it is already unpublished from LIGHTS_PAST_FROM and the before-the-day tests read it.
export const LIGHTS_SWITCH_ON_CHECKED = "2026-11-27";

/** The pages to watch for the 2026-27 dates. */
export const WATCH = {
  pressTag: "https://ajuntament.barcelona.cat/premsa/tag/nadal-2026/",
  christmasSite: "https://www.barcelona.cat/nadal/ca",
  tmbNews: "https://noticies.tmb.cat/sala-de-premsa",
  tmbHours: "https://www.tmb.cat/en/barcelona-transport/operating-hours-metro-bus",
} as const;

export interface Announcement {
  /** First day, ISO. */
  date: string;
  /** Last day, ISO, for something that runs over several days. */
  until?: string;
  /** Start time as the source gives it, "18:30". */
  time?: string;
  /** End time, when the source gives it (New Year's Eve show 2026: "de 23.50 h a 00.10 h"). */
  endTime?: string;
  /** True when the source says the event is free ("Activitat gratuïta"). */
  free?: boolean;
  /**
   * Lights switch-on only: the moment the lights come on, when the
   * announcement gives it apart from the start of the ceremony (2026: the act
   * starts at 18:00 and the lights come on at 18:30).
   */
  lightsOn?: string;
  /** Where, as the source states it, in each language. */
  place?: Record<Locale, string>;
  /**
   * The place with its preposition, for the middle of a sentence ("al passeig
   * de Gràcia, ...", "en el paseo de Gràcia, ...", "on Passeig de Gràcia, ..."),
   * when "a"/"en"/"at" + `place` would read wrong (Catalan "a el" → "al").
   */
  placeAt?: Record<Locale, string>;
  /**
   * Lights switch-on only: the kilometres of lit streets the announcement
   * gives, approximately ("prop de 140 km"): always printed with "about".
   */
  km?: number;
  /** Who switches the lights on (or presides), as the source names them, in each language. */
  who?: Record<Locale, string>;
  /**
   * Lights switch-on only: the nightly lighting hours, as the announcement
   * gives them, in each language ("de 17:30 a 1:00 de diumenge a dijous...").
   * `until` is then the last night the lights are on.
   */
  hours?: Record<Locale, string>;
  /** The official page that announced it. */
  url: string;
}

export interface Announcements {
  /** The lights switch-on (encesa de llums). */
  lightsSwitchOn: Announcement | null;
  /** The traditional nativity scene in City Hall. */
  pessebre: Announcement | null;
  /** The light projection on the façades of Plaça de Sant Jaume. */
  santJaume: Announcement | null;
  /** The New Year's Eve show; `date` is 31 December, `time` the start. */
  newYearShow: Announcement | null;
  /**
   * The Three Kings parade; `time` the start of the parade. Fill it together
   * with ANNOUNCED_2027.barcelona in reis.ts (same date, time and URL): a test
   * holds the two together.
   */
  cavalcada: Announcement | null;
}

/** 2026-27 dates the City Council has published. `null` = not yet, at FESTIVE_VERIFIED. */
export const ANNOUNCED_2026: Announcements = {
  /**
   * City Council press note of 9 Nov 2026 (read 12 Nov 2026), "Barcelona Llums
   * de Nadal arrenca amb l'encesa de l'enllumenat nadalenc el 26 de novembre":
   * "Barcelona encendrà els llums de Nadal amb un acte festiu el proper 26 de
   * novembre al passeig de Gràcia"; "l'escenari ocuparà la franja de passeig de
   * Gràcia entre els carrers Rosselló i Diagonal"; "L'acte començarà a les 18
   * hores i acabarà amb l'encesa dels llums, a les 18.30 hores"; "estarà encès
   * a Barcelona des del 26 de novembre fins al 6 de gener [...] de diumenge a
   * dijous, ambdós inclosos, des de les 17:30 hores fins a les 01:00 hores; els
   * divendres i dissabtes de les 17:30 hores fins a les 02:00 hores, i els dies
   * extraordinaris com el 24, 25 i 31 de desembre i 5 de gener, també de 17:30
   * a 02:00 hores"; "La il·luminació nadalenca arriba a prop de 140 km de
   * carrer". It does not say who switches them on: `who` stays empty.
   */
  lightsSwitchOn: {
    date: "2026-11-26",
    until: "2027-01-06",
    time: "18:00",
    lightsOn: "18:30",
    place: {
      ca: "passeig de Gràcia, entre el carrer de Rosselló i la Diagonal",
      es: "paseo de Gràcia, entre la calle Rosselló y la Diagonal",
      en: "Passeig de Gràcia, between Carrer de Rosselló and Diagonal",
    },
    placeAt: {
      ca: "al passeig de Gràcia, entre el carrer de Rosselló i la Diagonal",
      es: "en el paseo de Gràcia, entre la calle Rosselló y la Diagonal",
      en: "on Passeig de Gràcia, between Carrer de Rosselló and Diagonal",
    },
    hours: {
      ca: "de les 17:30 a la 1:00 de diumenge a dijous, i de les 17:30 a les 2:00 els divendres, els dissabtes i els dies 24, 25 i 31 de desembre i 5 de gener",
      es: "de 17:30 a 1:00 de domingo a jueves, y de 17:30 a 2:00 los viernes, los sábados y los días 24, 25 y 31 de diciembre y 5 de enero",
      en: "17:30 to 1:00 from Sunday to Thursday, and 17:30 to 2:00 on Fridays, Saturdays and on 24, 25 and 31 December and 5 January",
    },
    km: 140,
    url: "https://ajuntament.barcelona.cat/premsa/2026/11/09/barcelona-llums-de-nadal-arrenca-amb-lencesa-de-lenllumenat-nadalenc-el-26-de-novembre/",
  },
  pessebre: null,
  /**
   * The City Council's Christmas site, activity page "Nadal a Sant Jaume", read
   * 4 Dec 2026 with curl (www.barcelona.cat/nadal/ca/activitats/llistat/nadal-a-sant-jaume-1325111455):
   * "Des de 26/11/2026 al 05/01/2027"; "L'art digital transforma les façanes de
   * l'Ajuntament i de la Generalitat a la plaça de Sant Jaume"; hours "de 18.30 h
   * a 22.00 h" (Monday to Thursday, 25 and 31 Dec, 5 Jan) and "de 18.30 h a
   * 23.00 h" (Fridays, Saturdays, holidays and their eves); "No hi ha projecció
   * els dies 30 de novembre i 1, 3 i 10 de desembre". The home page
   * (barcelona.cat/nadal/ca) gives the same: "Quan: del 26 de novembre al 5 de
   * gener, de 18.30 a 22.00 hores". Hours not stored: no consumer prints them.
   */
  santJaume: {
    date: "2026-11-26",
    until: "2027-01-05",
    url: "https://www.barcelona.cat/nadal/ca/activitats/llistat/nadal-a-sant-jaume-1325111455",
  },
  /**
   * The City Council's Christmas site, "Espectacle de cap d'any", read 4 Dec 2026
   * with curl (www.barcelona.cat/nadal/ca/campanades-de-cap-dany): meta
   * description "Barcelona acomiada el 2026 i dona la benvinguda al 2027 amb un
   * espectacle pirotècnic a l'avinguda de la Reina Maria Cristina"; "Lloc: Maria
   * Cristina"; "Data: Dimecres, 31 de desembre de 2026"; "Horari: de 23.50 h a
   * 00.10 h."; "Activitat gratuïta i sense límit d'aforament"; "una espectacular
   * coreografia de drons i la pirotècnia". `time` is the start (the type has no
   * end time). The page's "Dimecres" is wrong: 31 Dec 2026 is a Thursday (1 Jan
   * 2027 is a Friday, Ordre EMT/52/2026); our pages print the weekday from the
   * calendar, so they say Thursday.
   */
  newYearShow: {
    date: "2026-12-31",
    time: "23:50",
    endTime: "00:10",
    free: true,
    place: {
      ca: "avinguda de la Reina Maria Cristina",
      es: "avenida de la Reina Maria Cristina",
      en: "Avinguda de la Reina Maria Cristina",
    },
    url: "https://www.barcelona.cat/nadal/ca/campanades-de-cap-dany",
  },
  /**
   * The City Council's parade page, read 4 Dec 2026 at 10:57 CET (quotes in
   * reis.ts ANNOUNCED_2027.barcelona, which must agree): "Quan: 5 de gener de
   * 2027"; "Cavalcada de Reis A partir de les 18.00 h"; "recorregut des de
   * l'avinguda del Marquès de l'Argentera (amb passeig de la Circumval·lació)
   * fins a la Font Màgica de Montjuïc"; "18.00 h. Sortida des del parc de la
   * Ciutadella".
   */
  cavalcada: {
    date: "2027-01-05",
    time: "18:00",
    place: {
      ca: "del parc de la Ciutadella a la Font Màgica de Montjuïc",
      es: "del parque de la Ciutadella a la Font Màgica de Montjuïc",
      en: "from Parc de la Ciutadella to the Magic Fountain of Montjuïc",
    },
    url: "https://www.barcelona.cat/nadal/ca/els-reis-dorient/la-cavalcada-de-reis",
  },
};

/**
 * 4 Dec 2026 (worker 45A): two more items of the City Council's 2026-27
 * Christmas programme, for the tourist answers (christmas-answers.ts). Read
 * that day with curl (18:25 CET):
 *  - La Plaça de Nadal, www.barcelona.cat/nadal/ca/nadal-la-placa-de-catalunya:
 *    "Del 19 al 30 de desembre D'11 a 14 h i de 17 a 20.45 h"; day list
 *    "Dissabte 19 de desembre ... Dimecres 30 de desembre" (2026 weekdays);
 *    og:description "La plaça de Catalunya és l'escenari del Festival de Nadal".
 *  - Fira de Reis, www.barcelona.cat/nadal/ca/els-reis-dorient: "la tradicional
 *    Fira de Reis omplirà la Gran Via per facilitar la feina a Ses Majestats.
 *    On : Gran Via (entre Rocafort i Muntaner) Quan : del 16 de desembre al 6
 *    de gener" (the 2026-27 site: the same page links the 2027 parade).
 * Price of the Plaça de Nadal not stated on the page: not printed.
 *
 * 4 Dec 2026, 20:38 CET (worker 46A), Fira de Reis re-read with curl: the Reis page unchanged ("On : Gran Via
 * (entre Rocafort i Muntaner) Quan : del 16 de desembre al 6 de gener"); the council's own activity page for it,
 * www.barcelona.cat/nadal/ca/activitats/llistat/fira-de-sant-tomas-i-reis-a-la-gran-via-99400017123: "Fira de
 * Sant Tomàs i Reis a la Gran Via Gran Via (entre Rocafort i Muntaner) Des de 16/12/2026 al 06/01/2027";
 * "més de 170 parades de joguines tradicionals, regals, artesania i llaminadures"; "s'instal·la del 16 de
 * desembre a la matinada del 6 de gener a les voreres laterals de la Gran Via de les Corts Catalanes, entre els
 * carrers de Muntaner i de Rocafort"; "Adreça: G.V. Corts Catalanes, 580 Districte: Eixample"; "Horaris ...
 * Cada dia d'11.00 h a 21.00 h Entrada Gratuïta"; "Organitzat per Associació de Tallers Artesans de la Gran Vía
 * i Associació de Firaires de la Fira de Sant Tomàs Gremi Artesà de Xurrers de Catalunya"; web
 * "https://firareisgranviabcn.com/". The organisers' site (same evening) agrees: "Del 16 de desembre 2026 al 6
 * de gener de 2027 de 11 a 21 hores". The fairs pages (christmas-fairs/organisers.ts) read these fields.
 */
export const PROGRAMME_2026_27 = {
  read: "2026-12-04",
  placaNadal: {
    from: "2026-12-19",
    to: "2026-12-30",
    hours: { ca: "d'11:00 a 14:00 i de 17:00 a 20:45", es: "de 11:00 a 14:00 y de 17:00 a 20:45", en: "11:00 to 14:00 and 17:00 to 20:45" },
    place: { ca: "plaça de Catalunya", es: "plaza de Catalunya", en: "Plaça de Catalunya" },
    url: "https://www.barcelona.cat/nadal/ca/nadal-la-placa-de-catalunya",
  },
  firaReis: {
    from: "2026-12-16",
    to: "2027-01-06",
    place: { ca: "Gran Via, entre Rocafort i Muntaner", es: "Gran Via, entre Rocafort y Muntaner", en: "Gran Via, between Rocafort and Muntaner" },
    url: "https://www.barcelona.cat/nadal/ca/els-reis-dorient",
    /** The council's activity page ("Cada dia d'11.00 h a 21.00 h", "Entrada Gratuïta", "més de 170 parades"). */
    activityUrl: "https://www.barcelona.cat/nadal/ca/activitats/llistat/fira-de-sant-tomas-i-reis-a-la-gran-via-99400017123",
    officialName: "Fira de Sant Tomàs i Reis a la Gran Via",
    opens: "11:00",
    closes: "21:00",
    hours: { ca: "cada dia, d'11 a 21 h", es: "todos los días, de 11 a 21 h", en: "daily, 11:00 to 21:00" },
    free: true,
    stallsOver: 170,
    organisersUrl: "https://firareisgranviabcn.com/",
  },
} as const;

/**
 * 5 Dec 2026 (worker 47C): the Fira de Reis in one answer for the tourist guides' "at a glance" boxes
 * (Christmas, December, New Year's Eve, January-February, La Boqueria): place, dates, the council's daily
 * hours, stall count and free entry, all from PROGRAMME_2026_27.firaReis (nothing retyped). The council's
 * activity page was re-read with curl on 5 Dec 2026 at 13:13 CET: "Des de 16/12/2026 al 06/01/2027", "Cada
 * dia d'11.00 h a 21.00 h Entrada Gratuïta", "més de 170 parades de joguines tradicionals, regals, artesania
 * i llaminadures", "s'instal·la del 16 de desembre a la matinada del 6 de gener" (unchanged since 4 Dec). It
 * still lists no metro or bus line, so none is printed. Lives here, beside the data, so christmas-answers.ts
 * and family-markets.ts can both use it without an import cycle.
 */
export const FIRA_REIS_REREAD = "2026-12-05";

export function firaReisAnswer(locale: Locale): { label: string; value: string } {
  const f = PROGRAMME_2026_27.firaReis;
  const when = span(f.from, f.to, locale);
  return {
    label: "Fira de Reis",
    value: {
      ca: `${f.place.ca.charAt(0).toUpperCase()}${f.place.ca.slice(1)}, ${when}, ${f.hours.ca}: més de ${f.stallsOver} parades de joguines, regals, artesania i llaminadures, entrada gratuïta ([Ajuntament](${f.activityUrl})). L'Ajuntament diu que hi és fins a la matinada del 6 de gener.`,
      es: `${f.place.es.charAt(0).toUpperCase()}${f.place.es.slice(1)}, ${when}, ${f.hours.es}: más de ${f.stallsOver} puestos de juguetes, regalos, artesanía y golosinas, entrada gratuita ([Ayuntamiento](${f.activityUrl})). El Ayuntamiento dice que está hasta la madrugada del 6 de enero.`,
      en: `${f.place.en}, ${when}, ${f.hours.en}: over ${f.stallsOver} stalls of toys, gifts, crafts and sweets, free entry ([City Council](${f.activityUrl})). The City Council says it stays until the early hours of 6 January.`,
    }[locale],
  };
}

/** The window a 2026-27 announcement must fall in. */
export const SEASON = { from: "2026-11-01", to: "2027-01-31" } as const;

const OFFICIAL_HOSTS = /^https:\/\/(?:[a-z0-9-]+\.)*(?:barcelona\.cat|tmb\.cat|gencat\.cat)\//;

/**
 * Why an announcement cannot be printed, or nothing when it can. A filled
 * field with a typo in the date, a press cutting instead of the council's own
 * page, or last year's date pasted by mistake is refused by the tests.
 */
export function announcementProblems(item: Announcement): string[] {
  const problems: string[] = [];
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  const valid = (value: string) => iso.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`)) && new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value;
  if (!valid(item.date)) problems.push(`date ${item.date} is not an ISO date`);
  else if (item.date < SEASON.from || item.date > SEASON.to) problems.push(`date ${item.date} is outside the 2026-27 season`);
  if (item.until !== undefined) {
    if (!valid(item.until)) problems.push(`until ${item.until} is not an ISO date`);
    else if (item.until < item.date) problems.push(`until ${item.until} is before ${item.date}`);
  }
  if (item.time !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.time)) problems.push(`time ${item.time} is not HH:MM`);
  if (item.endTime !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.endTime)) problems.push(`endTime ${item.endTime} is not HH:MM`);
  if (item.lightsOn !== undefined) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(item.lightsOn)) problems.push(`lightsOn ${item.lightsOn} is not HH:MM`);
    else if (item.time !== undefined && item.lightsOn < item.time) problems.push(`lightsOn ${item.lightsOn} is before the start, ${item.time}`);
  }
  if (item.km !== undefined && !(Number.isInteger(item.km) && item.km > 0 && item.km < 1000)) problems.push(`km ${item.km} is not a plausible length`);
  if (!OFFICIAL_HOSTS.test(item.url)) problems.push(`${item.url} is not an official City Council, TMB or Generalitat page`);
  if (/[?&]utm_/.test(item.url)) problems.push(`${item.url} carries tracking`);
  return problems;
}

/** "al passeig de Gràcia, ..." / "en el paseo de Gràcia, ..." / "on Passeig de Gràcia, ...", or "" with no place. */
export function placePhrase(item: Announcement, locale: Locale): string {
  if (item.placeAt) return item.placeAt[locale];
  if (!item.place) return "";
  return { ca: `a ${item.place.ca}`, es: `en ${item.place.es}`, en: `at ${item.place.en}` }[locale];
}

/** The days the pages are about. */
export const DAYS = {
  christmasEve: "2026-12-24",
  christmas: "2026-12-25",
  santEsteve: "2026-12-26",
  newYearsEve: "2026-12-31",
  newYear: "2027-01-01",
  reisEve: "2027-01-05",
  reis: "2027-01-06",
} as const;

/** Previous seasons, always printed with their year. */
export const PAST = {
  lights2023: {
    announced: "2023-10-23",
    switchOn: "2023-11-23",
    url: "https://ajuntament.barcelona.cat/premsa/2023/10/23/la-comissio-de-govern-aprova-els-horaris-de-lenllumenat-de-nadal/",
  },
  lights2024: {
    announced: "2024-10-14",
    switchOn: "2024-11-28",
    url: "https://ajuntament.barcelona.cat/premsa/2024/10/14/barcelona-prepara-un-nadal-amb-mes-llums-figures-illuminades-a-tots-els-districtes-i-rutes-denllumenats/",
  },
  lights2025: {
    announced: "2025-10-16",
    switchOn: "2025-11-22",
    until: "2026-01-06",
    km: 126,
    /**
     * Nightly lighting hours from the switch-on to `until`, as the note of
     * 16 Oct 2025 gives them (re-read 4 Nov 2026): "de 17.30 hores fins a la 1
     * de la matinada de diumenge a dijous; els divendres i dissabtes de les
     * 17.30 hores fins a les 2.00 hores, i els dies extraordinaris de 17.30
     * hores a 2.00 hores, que són els dies 24, 25 i 31 de desembre i 5 de
     * gener". The same hours as 2024, the note says.
     */
    hours: {
      on: "17:30",
      offSundayToThursday: "1:00",
      offFridaySaturday: "2:00",
      lateDays: ["2025-12-24", "2025-12-25", "2025-12-31", "2026-01-05"],
    },
    url: "https://ajuntament.barcelona.cat/premsa/2025/10/16/barcelona-encendra-els-llums-de-nadal-el-dissabte-22-de-novembre-i-busca-idees-ja-per-lenllumenat-de-2026/",
  },
  /** The 2025 Christmas programme: Sant Jaume, the nativity, the festival, New Year's Eve, the parade. */
  programme2025: {
    published: "2025-11-12",
    url: "https://ajuntament.barcelona.cat/premsa/2025/11/12/barcelona-vibra-amb-la-magia-del-nadal-llums-espectacles-i-emocions-compartides/",
  },
  santJaume2025: { from: "2025-11-22", to: "2026-01-05" },
  pessebre2025: {
    from: "2025-12-13",
    to: "2026-01-05",
    url: "https://www.barcelona.cat/culturapopular/ca/noticia/infobarcelonacabarcelona-presenta-el-pessebre-tradicional-de-sant-jaume-inspirat-en-els-paisatges-de-muntanya-catalans_1583530",
  },
  pessebre2024: {
    url: "https://www.barcelona.cat/culturapopular/ca/noticia/infobarcelonacael-pessebre-tradicional-de-barcelona-2024-es-trasllada-a-lajuntament_1455895",
  },
  pedralbes2025Until: "2026-02-02",
  festival2025: { from: "2025-12-20", to: "2025-12-30", shows: 357 },
  concert2025: "2025-12-29",
  newYear2025: {
    url: "https://www.barcelona.cat/nadal/ca/campanades-de-cap-dany",
  },
  newYearOps2025: {
    published: "2025-12-29",
    url: "https://ajuntament.barcelona.cat/premsa/2025/12/29/dispositiu-per-a-la-nit-de-cap-dany-6/",
  },
  newYearOps2024: {
    published: "2024-12-29",
    url: "https://ajuntament.barcelona.cat/premsa/2024/12/29/dispositiu-de-cap-dany-3/",
  },
  tmbChristmas2025: {
    published: "2025-12-23",
    url: "https://ajuntament.barcelona.cat/premsa/2025/12/23/horaris-especials-del-metro-i-els-autobusos-de-tmb-la-vigilia-de-nadal-2/",
  },
  cavalcada2026: {
    route: "2026-01-02",
    url: "https://ajuntament.barcelona.cat/premsa/2026/01/02/els-reis-dorient-tornen-a-barcelona-amb-una-cavalcada-plena-de-novetats/",
  },
} as const;

/** The 2026 lighting plan the City Council presented on 9 July 2026: no dates in it. */
export const LIGHTS_PLAN_2026 = {
  presented: "2026-07-09",
  km: 130,
  url: "https://ajuntament.barcelona.cat/premsa/2026/07/09/barcelona-consolida-el-festival-de-llums-de-nadal/",
} as const;

/**
 * The day the last three switch-ons were read on the City Council's own notes
 * (research_notes/seasonal-top3-30oct.md): the call to the press of the week
 * itself for the time and place, and the note published that evening for who
 * switched the lights on.
 */
export const SWITCH_ON_HISTORY_CHECKED = "2026-10-30";

export interface PastSwitchOn {
  /** ISO day of the switch-on. */
  date: string;
  /** Start time in the City Council's note of that week. */
  time: string;
  /** The time the first announcement gave, when the note of the week changed it. */
  firstAnnounced?: string;
  /** The stretch of Passeig de Gràcia, when the note names it. */
  stretch: boolean;
  /** Who switched the lights on or presided, as the City Council's notes say. */
  who: Record<Locale, string>;
  /** The note of the week (time and place) and the note of the evening (who). */
  callUrl: string;
  reportUrl: string;
}

/**
 * The last three switch-ons, newest first. All on Passeig de Gràcia at 18:00.
 * In 2023 and 2025 the October announcement said 18:30 and the note of the
 * week 18:00; the page prints 18:00 and says so. The 2024 pair are described,
 * not named: one of them was 16.
 */
export const SWITCH_ON_HISTORY: readonly PastSwitchOn[] = [
  {
    date: PAST.lights2025.switchOn,
    time: "18:00",
    firstAnnounced: "18:30",
    stretch: true,
    who: {
      ca: "L'alcalde, Jaume Collboni, i l'alcalde de Betlem, Maher Canawatique, van prémer el polsador",
      es: "El alcalde, Jaume Collboni, y el alcalde de Belén, Maher Canawatique, pulsaron el botón",
      en: "The mayor, Jaume Collboni, and the mayor of Bethlehem, Maher Canawatique, pressed the button",
    },
    callUrl: "https://ajuntament.barcelona.cat/premsa/2025/11/19/acreditacio-per-a-cobrir-lencesa-de-llums-de-barcelona-del-nadal-2025/",
    reportUrl: "https://ajuntament.barcelona.cat/premsa/2025/11/22/barcelona-encen-el-nadal-amb-la-illuminacio-simultania-de-tots-els-barris-despres-de-lespectacle-inaugural-del-passeig-de-gracia/",
  },
  {
    date: PAST.lights2024.switchOn,
    time: "18:00",
    stretch: true,
    who: {
      ca: "Dos joves de 18 i 16 anys de la campanya «Veus contra el racisme», amb un dispositiu mòbil i amb l'alcalde present",
      es: "Dos jóvenes de 18 y 16 años de la campaña «Veus contra el racisme», con un dispositivo móvil y con el alcalde presente",
      en: "Two young people aged 18 and 16 from the 'Veus contra el racisme' (Voices against racism) campaign, from a mobile device, with the mayor present",
    },
    callUrl: "https://ajuntament.barcelona.cat/premsa/2024/11/27/jaume-collboni-presideix-lacte-dencesa-dels-llums-de-nadal/",
    reportUrl: "https://ajuntament.barcelona.cat/premsa/2024/11/28/barcelona-encen-els-llums-de-nadal-2024/",
  },
  {
    date: PAST.lights2023.switchOn,
    time: "18:00",
    firstAnnounced: "18:30",
    stretch: false,
    who: {
      ca: "L'alcalde, Jaume Collboni, va presidir l'acte",
      es: "El alcalde, Jaume Collboni, presidió el acto",
      en: "The mayor, Jaume Collboni, presided",
    },
    callUrl: "https://ajuntament.barcelona.cat/premsa/2023/11/21/lalcalde-jaume-collboni-presideix-lacte-dencesa-de-llums-de-nadal-2023/",
    reportUrl: "https://ajuntament.barcelona.cat/premsa/2023/11/23/barcelona-encen-els-llums-de-nadal-2023/",
  },
];

/**
 * The 2026 mobility note, City Council press room, 20 Nov 2026 (read with curl
 * that day): "el 26 de novembre a les 18.00 hores al passeig de Gràcia entre el
 * carrer de Provença i l'avinguda Diagonal"; from Monday 23 the central
 * carriageway is cut between Diagonal and Provença (towards the sea) and
 * Aragó and Diagonal (towards the mountain), and Rosselló; on the 26th "a
 * partir de les 14.00 hores i fins a l'evacuació del públic, el tall s'estendrà
 * a tot el passeig de Gràcia, entre l'avinguda Diagonal i la Gran Via … en tots
 * dos sentits", every cross street too except Diagonal, Aragó, Diputació and
 * Gran Via; "els accessos del metro a la zona afectada quedaran tancats el dia
 * 26 a partir de les 17.00 hores", with Catalunya (L1, L3), Fontana (L3) or
 * Verdaguer (L4, L5) suggested; TMB buses 22 and 24 (both ways), 7 and V15
 * (towards the mountain), Nitbus and Bus Turístic diverted from the 23rd
 * until 8.00 on Friday 27. Who switches the lights on is still not named.
 */
export const MOBILITY_2026 = {
  published: "2026-11-20",
  url: "https://ajuntament.barcelona.cat/premsa/2026/11/20/afectacions-a-la-mobilitat-per-lacte-dencesa-de-llums-de-nadal-del-proper-dijous-26-de-novembre/",
  text: {
    ca: "**Com arribar-hi el dijous 26.** Segons l'[avís de mobilitat de l'Ajuntament del 20 de novembre de 2026](URL), a partir de les 14 h i fins que el públic hagi marxat es talla tot el passeig de Gràcia, entre la Diagonal i la Gran Via, en tots dos sentits, i també els carrers transversals, excepte la Diagonal, Aragó, Diputació i la Gran Via. Els accessos del metro de la zona tanquen a partir de les 17 h: l'Ajuntament recomana baixar a estacions més allunyades, com Catalunya (L1, L3), Fontana (L3) o Verdaguer (L4, L5). Des del dilluns 23 i fins al divendres 27 a les 8 h, els autobusos 22 i 24 (tots dos sentits) i 7 i V15 (sentit muntanya), el Nitbus i el Bus Turístic es desvien.",
    es: "**Cómo llegar el jueves 26.** Según el [aviso de movilidad del Ayuntamiento del 20 de noviembre de 2026](URL), a partir de las 14 h y hasta que el público se haya ido se corta todo el paseo de Gràcia, entre la Diagonal y la Gran Via, en los dos sentidos, y también las calles transversales, excepto la Diagonal, Aragó, Diputació y la Gran Via. Los accesos del metro de la zona cierran a partir de las 17 h: el Ayuntamiento recomienda bajar en estaciones más alejadas, como Catalunya (L1, L3), Fontana (L3) o Verdaguer (L4, L5). Desde el lunes 23 y hasta el viernes 27 a las 8 h, los autobuses 22 y 24 (los dos sentidos) y 7 y V15 (sentido montaña), el Nitbus y el Bus Turístic se desvían.",
    en: "**Getting there on Thursday 26.** According to the [City Council's mobility notice of 20 November 2026](URL), from 14:00 until the crowd has left the whole of Passeig de Gràcia is closed between Diagonal and Gran Via in both directions, and so are the cross streets except Diagonal, Aragó, Diputació and Gran Via. Metro entrances in the area close from 17:00: the council suggests getting off at stations further away, such as Catalunya (L1, L3), Fontana (L3) or Verdaguer (L4, L5). From Monday 23 until 8:00 on Friday 27, buses 22 and 24 (both directions), 7 and V15 (uphill), the Nitbus and the Bus Turístic are diverted.",
  },
} as const;

/** The 2025 traffic notice: Passeig de Gràcia closed from 17:30 between Gran Via and Aragó. */
export const MOBILITY_2025 = {
  published: "2025-11-21",
  url: "https://www.barcelona.cat/mobilitat/ca/actualitat-i-recursos/noticies/afectacions-de-la-mobilitat-per-lencesa-de-llums-de-nadal-2025-1574224",
} as const;

/* -------------------------------------------------------------------------- */
/* Date wording                                                               */
/* -------------------------------------------------------------------------- */

/** "dissabte 22 de novembre de 2025" / "sábado 22 de noviembre de 2025" / "Saturday 22 November 2025". */
export function dayDate(iso: string, locale: Locale, withYear = true): string {
  const weekday = WEEKDAY_NAMES[locale][weekdayIndex(iso)] ?? "";
  const year = withYear ? (locale === "en" ? ` ${iso.slice(0, 4)}` : ` de ${iso.slice(0, 4)}`) : "";
  return `${weekday} ${shortDate(iso, locale)}${year}`;
}

/** "22 de novembre de 2025" / "22 November 2025". */
export function dateYear(iso: string, locale: Locale): string {
  return `${shortDate(iso, locale)}${locale === "en" ? " " : " de "}${iso.slice(0, 4)}`;
}

/** Catalan "el 22 de novembre de 2025", eliding before 1 and 11: "l'1 de desembre de 2026", "l'11 de gener de 2027". */
export function elDateYear(iso: string): string {
  const day = Number(iso.slice(8, 10));
  return `${day === 1 || day === 11 ? "l'" : "el "}${dateYear(iso, "ca")}`;
}

/**
 * "del 13 de desembre al 5 de gener" / "del 13 de diciembre al 5 de enero" /
 * "13 December to 5 January". Catalan elides before 1 and 11 ("de l'1",
 * "a l'11"), which are said with a vowel.
 */
export function span(from: string, to: string, locale: Locale): string {
  const b = shortDate(to, locale);
  // Same month: "del 20 al 30 de desembre", "20 to 30 December".
  const a = from.slice(0, 7) === to.slice(0, 7) ? String(Number(from.slice(8, 10))) : shortDate(from, locale);
  if (locale === "en") return `${a} to ${b}`;
  if (locale === "es") return `del ${a} al ${b}`;
  const vowel = (iso: string) => ["01", "11"].includes(iso.slice(8, 10));
  return `${vowel(from) ? "de l'" : "del "}${a} ${vowel(to) ? "a l'" : "al "}${b}`;
}

/**
 * "del 28 de novembre al 23 de desembre de 2026", or with both years when the
 * range crosses New Year: "del 13 de desembre de 2025 a l'1 de febrer de 2026".
 * English has no leading "from", so the sentence supplies it. (Lives here, not
 * in christmas-traditions.ts, so the markets guide can use it without an
 * import cycle; christmas-traditions.ts re-exports it.)
 */
export function range(from: string, to: string, locale: Locale): string {
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  if (sameYear) return locale === "en" ? `${span(from, to, "en")} ${from.slice(0, 4)}` : `${span(from, to, locale)} de ${from.slice(0, 4)}`;
  if (locale === "en") return `${dateYear(from, "en")} to ${dateYear(to, "en")}`;
  if (locale === "es") return `del ${dateYear(from, "es")} al ${dateYear(to, "es")}`;
  const vowel = (iso: string) => ["01", "11"].includes(iso.slice(8, 10));
  return `${vowel(from) ? "de l'" : "del "}${dateYear(from, "ca")} ${vowel(to) ? "a l'" : "al "}${dateYear(to, "ca")}`;
}

/** "a, b i c" / "a, b y c" / "a, b and c". */
function joinList(items: readonly string[], locale: Locale): string {
  const and = { ca: " i ", es: " y ", en: " and " }[locale];
  return items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")}${and}${items[items.length - 1]}`;
}

/**
 * "24, 25 i 31 de desembre i 5 de gener" / "24, 25 y 31 de diciembre y 5 de
 * enero" / "24, 25 and 31 December and 5 January": the month said once,
 * after its last day.
 */
export function dayList(days: readonly string[], locale: Locale): string {
  const months: string[][] = [];
  for (const day of days) {
    const last = months[months.length - 1];
    if (last && last[0]!.slice(0, 7) === day.slice(0, 7)) last.push(day);
    else months.push([day]);
  }
  return joinList(
    months.map((group) => {
      const month = shortDate(group[group.length - 1]!, locale).replace(/^\d+ /, "");
      return `${joinList(group.map((day) => String(Number(day.slice(8, 10)))), locale)} ${month}`;
    }),
    locale,
  );
}

/**
 * The 2025 nightly lighting hours (PAST.lights2025.hours) in words: "de les
 * 17:30 a la 1:00 de diumenge a dijous, i de les 17:30 a les 2:00 els
 * divendres, els dissabtes i els dies 24, 25 i 31 de desembre i 5 de gener".
 */
export function lightingHours2025(locale: Locale): string {
  const h = PAST.lights2025.hours;
  const late = dayList(h.lateDays, locale);
  return {
    ca: `de les ${h.on} a la ${h.offSundayToThursday} de diumenge a dijous, i de les ${h.on} a les ${h.offFridaySaturday} els divendres, els dissabtes i els dies ${late}`,
    es: `de ${h.on} a ${h.offSundayToThursday} de domingo a jueves, y de ${h.on} a ${h.offFridaySaturday} los viernes, los sábados y los días ${late}`,
    en: `${h.on} to ${h.offSundayToThursday} from Sunday to Thursday, and ${h.on} to ${h.offFridaySaturday} on Fridays, Saturdays and on ${late}`,
  }[locale];
}

/* -------------------------------------------------------------------------- */
/* Metro over the holidays                                                    */
/* -------------------------------------------------------------------------- */

/** The days the metro table lists, in order. */
export const METRO_DAYS = [
  DAYS.christmasEve,
  DAYS.christmas,
  DAYS.santEsteve,
  DAYS.newYearsEve,
  DAYS.newYear,
  DAYS.reisEve,
  DAYS.reis,
] as const;

const METRO_COPY: Record<Locale, { opens: string; continues: string; close: Record<"midnight" | "two" | "allNight" | "eleven", string>; holiday: string; workday: string }> = {
  ca: {
    opens: "obre a les 5:00",
    continues: "funciona sense parar des de la nit anterior",
    close: { midnight: "tanca a mitjanit", two: "tanca a les 2:00", allNight: "no tanca en tota la nit", eleven: "tanca a les 23:00" },
    holiday: "Festiu",
    workday: "Feiner",
  },
  es: {
    opens: "abre a las 5:00",
    continues: "funciona sin parar desde la noche anterior",
    close: { midnight: "cierra a medianoche", two: "cierra a las 2:00", allNight: "no cierra en toda la noche", eleven: "cierra a las 23:00" },
    holiday: "Festivo",
    workday: "Laborable",
  },
  en: {
    opens: "opens at 5:00",
    continues: "runs on from the night before",
    close: { midnight: "closes at midnight", two: "closes at 2:00", allNight: "runs all night", eleven: "closes at 23:00" },
    holiday: "Public holiday",
    workday: "Working day",
  },
};

/**
 * One row per holiday day: the date, whether it is a public holiday and the
 * metro hours TMB's standing rules give for it (the same rules the metro-hours
 * guide and its live block use). TMB confirms its Christmas hours in a December
 * notice; the table says so in its note.
 */
export function metroRows(locale: Locale, days: readonly string[] = METRO_DAYS): string[][] {
  const t = METRO_COPY[locale];
  return days.map((iso) => {
    const day = metroDay(iso);
    const holiday = holidayOn(iso);
    const hours = `${day.opensAtFive ? t.opens : t.continues}; ${t.close[day.close]}`;
    const label = holiday ? `${t.holiday} (${holiday.name[locale]})` : t.workday;
    const date = dayDate(iso, locale);
    return [date.charAt(0).toUpperCase() + date.slice(1), label, hours.charAt(0).toUpperCase() + hours.slice(1)];
  });
}

/* -------------------------------------------------------------------------- */
/* Sights on the holidays                                                     */
/* -------------------------------------------------------------------------- */

/** What each sight's own hours page says about the holidays (checked FESTIVE_VERIFIED). */
export const SIGHT_SOURCES = {
  sagradaFamilia: "https://sagradafamilia.org/en/schedules-how-to-get",
  pedrera: "https://www.lapedrera.com/en/practical-information/",
  batllo: "https://www.casabatllo.es/en/visit/opening-hours/",
  mnac: "https://www.museunacional.cat/ca/horaris-i-preus",
  picasso: "https://museupicassobcn.cat/en/plan-your-visit/buy-tickets-and-opening-hours",
} as const;

export function sightRows(locale: Locale): string[][] {
  const rows: Record<Locale, string[][]> = {
    ca: [
      ["Sagrada Família", "El 25 i el 26 de desembre i l'1 i el 6 de gener, de 9:00 a 14:00"],
      ["La Pedrera", "Tancada el 25 de desembre de 2026; del 26 de desembre al 3 de gener, de 9:00 a 20:30 (l'1 de gener, d'11:00 a 20:30); tancada de l'11 al 17 de gener de 2027"],
      ["Casa Batlló", "Diu que obre cada dia de l'any"],
      ["MNAC (Museu Nacional d'Art de Catalunya)", "Tancat el 25 de desembre i l'1 de gener; a l'hivern, diumenges i festius de 10:00 a 15:00"],
      ["Museu Picasso", "Tancat el 25 de desembre, l'1 de gener i els dilluns; el 24 i el 31 de desembre, de 10:00 a 14:00"],
    ],
    es: [
      ["Sagrada Familia", "El 25 y el 26 de diciembre y el 1 y el 6 de enero, de 9:00 a 14:00"],
      ["La Pedrera", "Cerrada el 25 de diciembre de 2026; del 26 de diciembre al 3 de enero, de 9:00 a 20:30 (el 1 de enero, de 11:00 a 20:30); cerrada del 11 al 17 de enero de 2027"],
      ["Casa Batlló", "Dice que abre todos los días del año"],
      ["MNAC (Museu Nacional d'Art de Catalunya)", "Cerrado el 25 de diciembre y el 1 de enero; en invierno, domingos y festivos de 10:00 a 15:00"],
      ["Museu Picasso", "Cerrado el 25 de diciembre, el 1 de enero y los lunes; el 24 y el 31 de diciembre, de 10:00 a 14:00"],
    ],
    en: [
      ["Sagrada Família", "25 and 26 December, 1 and 6 January: 9:00 to 14:00"],
      ["La Pedrera", "Closed on 25 December 2026; 26 December to 3 January, 9:00 to 20:30 (1 January from 11:00); closed 11 to 17 January 2027"],
      ["Casa Batlló", "Says it opens every day of the year"],
      ["MNAC (National Art Museum of Catalonia)", "Closed on 25 December and 1 January; in winter, Sundays and holidays 10:00 to 15:00"],
      ["Museu Picasso", "Closed on 25 December, 1 January and Mondays; 24 and 31 December, 10:00 to 14:00"],
    ],
  };
  return rows[locale];
}

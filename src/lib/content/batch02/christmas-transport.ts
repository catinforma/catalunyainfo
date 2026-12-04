import type { Block } from "@/lib/content/blocks";
import { addDays, holidayOn, weekdayIndex } from "@/lib/content/holidays/calendar";
import { metroDay } from "@/lib/content/metro/tonight";
import type { Locale } from "@/lib/i18n/config";

import { DAYS, PAST, dateYear, dayDate, metroRows } from "./festive";
import { TRANSPORT_2026, allTowns } from "./reis";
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
  type B2Key,
  type B2Source,
} from "./shared";
import { caDel, caEl } from "@/lib/programmatic/holidays/format";

/**
 * Transport in Barcelona over Christmas, New Year and Reis 2026-27: metro,
 * TMB buses, NitBus, Rodalies, FGC and tram on 24, 25, 26 and 31 December
 * and 1, 5 and 6 January. Year-free URLs (guies/transport-nadal-cap-d-any-
 * barcelona, guias/transporte-navidad-nochevieja-barcelona, guides/barcelona-
 * public-transport-christmas-new-year), the season in the titles.
 *
 * Why (5 Nov 2026): the metro-hours guide takes 1.2k Spanish impressions a
 * fortnight at position 10.5 with no clicks and 1.75k English ones at 0.2 %,
 * and the New Year's Eve guide 359 (es) and 199 (ca); the holiday questions
 * ("metro 24 diciembre", "metro nochevieja", "rodalies nochevieja", "fgc cap
 * d'any") peak from 20 December to 6 January and no page of ours answers them
 * day by day for every operator. The two guides link here from their body
 * (titles and descriptions untouched: the EN metro-hours description is in
 * the 3 Nov window).
 *
 * What is printed, and how it is labelled:
 *  - Metro and tram: each operator's standing timetable (TMB's hours page,
 *    re-read 5 Nov 2026: "24 de desembre De 5.00 a 23.00 hores", "31 de
 *    desembre Servei continu tota la nit de Cap d'Any"; tram.cat FAQ, last
 *    updated 30 Sep 2024: "24 de desembre: de 5.00 a 22.30 h", "Vigílies de
 *    l'1 de gener ... servei continu tota la nit"), applied to the 2026-27
 *    days by code, so a weekday shift (26 December 2026 is a Saturday) is
 *    computed, not copied. Each operator confirms in December.
 *  - Everything else: last season's official notices (Christmas 2025 and
 *    New Year / Reis 2026), always printed with their year and "per
 *    confirmar" until the operator publishes 2026-27's. Sources:
 *    TMB / Barcelona City Council 23 Dec 2025 (24-26 Dec, Bus Turístic,
 *    6 Jan); TMB 30 Dec 2025 (New Year's Eve, metro 43 hours); TMB 5 Jan 2026
 *    (the parade night, reis.ts TRANSPORT_2026); ATM 5 Dec 2025 (joint note:
 *    NitBus, TRAM, FGC on 24-26 and 31 Dec); FGC through the Generalitat's
 *    press room 18 Dec 2025 (24-26 Dec, the all-night lines and intervals);
 *    Rodalies 16 Dec 2025 (24-25 Dec, holiday timetables on 26 Dec, 1 and
 *    6 Jan); Barcelona's Christmas site (5 Jan: eve-of-holiday hours).
 *    Fact pack: research_notes/x10/reis-transport-nadal-2026.md.
 *
 * Left out on purpose: AMB's daytime metropolitan buses (amb.cat refuses
 * automated requests and the ATM note gives no hours), the NitBus line count
 * and hours as this year's (23 lines, 22:30-6:00 in 2025; 23:00-5:00 in
 * 2023), FGC on Sant Esteve as a rule (2:00 in 2025, midnight in 2024),
 * Rodalies on New Year's Eve (no official word in 2025), the ATM note's
 * Rodalies line for 24 Dec 2025 (it contradicts Rodalies' own page), the
 * City Council's Christmas-site metro line for 25 Dec (it carries 2024's
 * weekday and contradicts TMB), and every press report.
 *
 * 21 Nov 2026 (December events cluster): FGC published its 2026-27 hours on
 * 19 Nov (Govern press room): 24 Dec until 23:00, Christmas Day until 2:00,
 * all night on New Year's Eve on S1, S2, L6, L7, L12 and L8, and extra
 * trains on the weekends before Christmas (FGC_PRE_CHRISTMAS_2026). Filled
 * as ANNOUNCED_2026_27.fgc; the lead's pre-registered "some operators have
 * published" switch follows (its bold first sentence is unchanged). TMB,
 * ATM, Rodalies and TRAM re-read: nothing yet. Added: a day-by-day table of
 * every operator (glanceRows; operatorRowsFor/oneDayTable give the New
 * Year's Eve guide its night table), FGC's weekend trains, FAQ in the
 * searched words (Rodalies on New Year's Eve, metro on 26 Dec, on 1 Jan and
 * on 5-6 Jan), and links to what is open on 25-26 Dec and to shops on 1 and
 * 6 Jan. Re-read checkpoints: TRANSPORT_NADAL_REREAD_BY (7, 17, 23, 30 Dec).
 *
 * HOW TO UPDATE (from each TRANSPORT_NADAL_REREAD_BY day, when a test starts failing):
 *  - Read each operator's `watch` page. When its 2026-27 notice is out, fill
 *    ANNOUNCED_2026_27[key] with the notice's URL, the read date and, for
 *    each day it covers, what it says (ca/es/en). That line replaces last
 *    season's on the page; the others stay labelled with their year.
 *  - Move TRANSPORT_NADAL_AS_OF to the day every operator was re-read.
 *  - Run the tests, deploy, publish `?only=transport-nadal`.
 *
 * No new photograph: the hero is the metro-hours guide's (line 1 platform at
 * Catalunya), with its exact alt text and caption, because media rows are
 * keyed by file; a test holds the copy equal to HOURS.
 */

/**
 * The day every operator below was last read. Every "checked" line reads this, never the clock.
 * 21 Nov 2026: FGC has published its 2026-27 hours (Govern press room, 19 Nov); TMB, ATM, Rodalies and TRAM nothing yet.
 * 27 Nov 2026 (curl, browser UA, ~07:00): still nothing for 24 Dec-6 Jan from TMB (press room: only "TMB reforça el
 * metro per a l'encesa de llums de Nadal 2026", 25 Nov, for 26 and 28 Nov; hours page unchanged: "24 de desembre De
 * 5.00 a 23.00 hores", "31 de desembre Servei continu tota la nit de Cap d'Any", "Divendres i vigílies de festius
 * intersetmanals De 5.00 a 2.00 hores"), ATM (newest Christmas note is 2025's; /w/ndp-horaris-nadal2026 answers 404),
 * Rodalies (news to 18 Nov: strikes and works ending by 14 Dec, no Christmas item), barcelona.cat/nadal (still "Nadal
 * 2025") or the Govern press room besides FGC's note, re-read and unchanged ("el dia 24 de desembre, vigília de Nadal,
 * el servei de trens finalitzarà a les 23.00 h i el dia de Nadal els trens circularan fins a les 2.00 h"). tram.cat's
 * FAQ is a script-rendered app whose CMS refuses plain requests: not re-read; TRAM's 2026-27 note, if any, comes in the
 * ATM joint note (none yet). Every cited 2025 notice answers 200 (fgc.cat's two FAQ pages answer 403 to curl, as before).
 */
/*
 * 4 Dec 2026 (worker 43A, curl + text extraction, ~15:00 CET): TMB and the ATM have published 2026-27.
 *  - TMB press room, 04.12.2026 11:18, "El transport públic de TMB, a punt per al Nadal 2026": "dijous, 24 de
 *    desembre, la vigília de Nadal, el servei de metro finalitzarà, com és habitual en aquesta data, a les 23 hores.
 *    Divendres, dia de Nadal, el metro circularà de 5 del matí a 2 de la matinada i dissabte, Sant Esteve, de forma
 *    ininterrompuda durant tota la nit"; "la nit de Cap d'Any, la que va del dijous, 31 de desembre, al divendres, 1 de
 *    gener, Any Nou, el metro donarà servei de manera ininterrompuda fins a les 2 de la matinada de divendres a dissabte
 *    2 de gener. Dimarts, 5 de gener, Nit de Reis i vigília de festiu, el metro donarà servei fins a les 2 de la
 *    matinada"; "el dijous, 24 de desembre, vigília de Nadal, els autobusos de TMB faran l'última sortida des de les
 *    parades d'origen a les 22 hores". Nothing on 6 January: that day keeps last season's line.
 *  - ATM, "Horaris i reforços especials de la xarxa de transport durant els festius de desembre i els dies de Nadal"
 *    (atm.cat/w/ndp-nadal-2026, "Contingut actualitzat el 04 de des. 2026"): NitBus "servei habitual en totes les
 *    línies durant tota la nit amb una freqüència de pas d'entre 15 i 20 minuts, des de les 23h a les 5h" on Christmas
 *    Eve and "entre 15 i 20 minuts en totes les línies durant tota la nit" on New Year's Eve; TRAM "darreres sortides a
 *    les 22 hores" on the 24th, "freqüències ... d'un diumenge a Trambaix i ... d'un dissabte a Trambesòs, amb servei
 *    fins a les 2 h" on the 25th and 26th, "servei ininterromput" on the night of the 31st, "fins a les 2 h" on 1 January,
 *    on 5 January "freqüències ... d'un divendres i el servei acabarà a les 2 h", on Reis "acabarà a les 24 h, amb les
 *    freqüències de pas d'un diumenge". The same note repeats FGC's 19 Nov hours (23:00 on the 24th, 2:00 on the 25th,
 *    all night on S1, S2, L6, L7, L12 and L8). Nothing on Rodalies.
 *  - Rodalies news list (rodalies.gencat.cat/ca/sobre-rodalies/actualitat/): newest item "R2 Nord i R11: Modificació de
 *    servei entre Barcelona Sant Andreu i Mollet-St. Fost" (24 Nov); no Christmas item.
 */
export const TRANSPORT_NADAL_AS_OF = "2026-12-04";

/**
 * The re-read checkpoints: from each of these days TRANSPORT_NADAL_AS_OF must
 * be on or after it (a test fails otherwise). They follow last season's
 * publication days, one day later: the ATM's joint note on 5 Dec 2025 (so
 * 7 Dec), Rodalies on 16 Dec (17 Dec), TMB's Christmas Eve hours on 23 Dec
 * (23 Dec, the day they come out) and its New Year's Eve note on 30 Dec.
 */
export const TRANSPORT_NADAL_REREAD_BY = ["2026-12-07", "2026-12-17", "2026-12-23", "2026-12-30"] as const;

/** The first day this page checked the operators: no 2026-27 notice can be read before it. */
const FIRST_CHECKED = "2026-11-05";

export type DayKey = keyof typeof DAYS;

/** The days the page covers, in order (festive.ts DAYS: 24, 25, 26, 31 Dec 2026, 1, 5, 6 Jan 2027). */
export const TRANSPORT_DAYS: readonly DayKey[] = ["christmasEve", "christmas", "santEsteve", "newYearsEve", "newYear", "reisEve", "reis"];

export type OperatorKey = "metro" | "tmbBus" | "nitbus" | "rodalies" | "fgc" | "tram";

/** What last season's official notice said about one day. */
export interface DayFact {
  /** The year of the day it describes: 2025 for 24-31 December 2025, 2026 for January 2026. */
  year: 2025 | 2026;
  /** Short form for the key facts, without the year. */
  short: Record<Locale, string>;
  /** The full line, without the year. */
  text: Record<Locale, string>;
  url: string;
}

export interface Notice {
  name: string;
  url: string;
  /** The day the notice was published, ISO. */
  published: string;
  publisher: string;
}

export interface Operator {
  key: OperatorKey;
  name: Record<Locale, string>;
  /** The operator's own hosts (or its public owner's): every URL of the row must be on one of them. */
  hosts: RegExp;
  /** Where the 2026-27 notice is expected. */
  watch: string;
  /** Last season's notices, with their publication day. */
  notices: readonly Notice[];
  days: Partial<Record<DayKey, DayFact>>;
}

/** An operator's 2026-27 notice, once out: replaces last season's lines for the days it covers. */
export interface Announced {
  url: string;
  /** The day it was read, ISO. */
  read: string;
  /** The day the operator published it, ISO, when the page shows it. */
  published?: string;
  /** The full line for each day it covers, without the season. */
  days: Partial<Record<DayKey, Record<Locale, string>>>;
  /** Short forms for the key facts and the day-by-day table ("fins a les 23:00"). */
  short?: Partial<Record<DayKey, Record<Locale, string>>>;
}

/** TMB's 2026-27 notice (TMB press room, 4 Dec 2026 11:18). */
export const TMB_2026_27_URL = "https://noticies.tmb.cat/sala-de-premsa/transport-public-de-tmb-punt-nadal-2026";

/** The ATM's joint 2026-27 note (NitBus, TRAM, FGC and metro; atm.cat, updated 4 Dec 2026). */
export const ATM_2026_27_URL = "https://www.atm.cat/w/ndp-nadal-2026";

/** FGC's 2026-27 notice (Govern press room, 19 Nov 2026 10:00). */
const FGC_2026_27_URL = "https://govern.cat/salapremsa/notes-premsa/894036/ferrocarrils-reforca-servei-caps-setmana-festius-previs-festes-nadal";

/**
 * The operators' 2026-27 notices, as each publishes. `null` = nothing on
 * TRANSPORT_NADAL_AS_OF. Fill only from the operator's own page;
 * announcedProblems() refuses another host.
 */
export const ANNOUNCED_2026_27: Record<OperatorKey, Announced | null> = {
  metro: {
    url: TMB_2026_27_URL,
    read: "2026-12-04",
    published: "2026-12-04",
    days: {
      christmasEve: { ca: "el servei acaba a les 23:00", es: "el servicio termina a las 23:00", en: "service ends at 23:00" },
      christmas: { ca: "circula de 5:00 a 2:00 de la matinada", es: "circula de 5:00 a 2:00 de la madrugada", en: "runs from 5:00 to 2:00 am" },
      santEsteve: { ca: "circula sense interrupció tota la nit, com tots els dissabtes", es: "circula sin interrupción toda la noche, como todos los sábados", en: "runs all night without a break, as on every Saturday" },
      newYearsEve: {
        ca: "circula sense interrupció tota la nit de Cap d'Any i fins a les 2:00 de la matinada de l'1 al 2 de gener",
        es: "circula sin interrupción toda la noche de Fin de Año y hasta las 2:00 de la madrugada del 1 al 2 de enero",
        en: "runs without a break all through New Year's Eve and on until 2:00 am on the night of 1 to 2 January",
      },
      newYear: {
        ca: "circula sense parar des de la nit de Cap d'Any fins a les 2:00 de la matinada del dissabte 2",
        es: "circula sin parar desde la noche de Fin de Año hasta las 2:00 de la madrugada del sábado 2",
        en: "runs non-stop from New Year's Eve until 2:00 am on Saturday 2nd",
      },
      reisEve: { ca: "circula fins a les 2:00 de la matinada, per ser vigília de festiu", es: "circula hasta las 2:00 de la madrugada, por ser víspera de festivo", en: "runs until 2:00 am, as the eve of a holiday" },
    },
    short: {
      christmasEve: { ca: "fins a les 23:00", es: "hasta las 23:00", en: "until 23:00" },
      christmas: { ca: "de 5:00 a 2:00", es: "de 5:00 a 2:00", en: "5:00 to 2:00" },
      santEsteve: { ca: "tota la nit", es: "toda la noche", en: "all night" },
      newYearsEve: { ca: "tota la nit, fins a les 2:00 del 2 de gener", es: "toda la noche, hasta las 2:00 del 2 de enero", en: "all night, until 2:00 on 2 January" },
      newYear: { ca: "sense parar fins a les 2:00", es: "sin parar hasta las 2:00", en: "non-stop until 2:00" },
      reisEve: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
    },
  },
  tmbBus: {
    url: TMB_2026_27_URL,
    read: "2026-12-04",
    published: "2026-12-04",
    days: {
      christmasEve: {
        ca: "els autobusos fan l'última sortida des de les parades d'origen a les 22:00",
        es: "los autobuses hacen la última salida desde las paradas de origen a las 22:00",
        en: "the last buses leave their starting stops at 22:00",
      },
    },
    short: { christmasEve: { ca: "últimes sortides a les 22:00", es: "últimas salidas a las 22:00", en: "last departures at 22:00" } },
  },
  nitbus: {
    url: ATM_2026_27_URL,
    read: "2026-12-04",
    published: "2026-12-04",
    days: {
      christmasEve: {
        ca: "servei habitual a totes les línies tota la nit, cada 15-20 minuts, de 23:00 a 5:00",
        es: "servicio habitual en todas las líneas toda la noche, cada 15-20 minutos, de 23:00 a 5:00",
        en: "usual service on every line all night, every 15-20 minutes, 23:00 to 5:00",
      },
      newYearsEve: {
        ca: "servei habitual a totes les línies tota la nit, cada 15-20 minuts",
        es: "servicio habitual en todas las líneas toda la noche, cada 15-20 minutos",
        en: "usual service on every line all night, every 15-20 minutes",
      },
    },
    short: {
      christmasEve: { ca: "servei habitual, cada 15-20 minuts", es: "servicio habitual, cada 15-20 minutos", en: "usual service, every 15-20 minutes" },
      newYearsEve: { ca: "servei habitual, cada 15-20 minuts", es: "servicio habitual, cada 15-20 minutos", en: "usual service, every 15-20 minutes" },
    },
  },
  rodalies: null,
  // "el dia 24 de desembre, vigília de Nadal, el servei de trens finalitzarà a les 23.00 h i el dia de Nadal els trens
  // circularan fins a les 2.00 h. Per Cap d'Any els trens circularan durant tota la nit a les línies S1 (Terrassa),
  // S2 (Sabadell), L6 (Sarrià), L7 (Av. Tibidabo), L12 (Reina Elisenda) i L8 (Molí Nou)." (19 Nov 2026). Sant Esteve,
  // 1 and 6 January are not in the note: those days keep last season's line.
  fgc: {
    url: FGC_2026_27_URL,
    read: "2026-11-21",
    published: "2026-11-19",
    days: {
      christmasEve: { ca: "el servei de trens acaba a les 23:00", es: "el servicio de trenes termina a las 23:00", en: "train service ends at 23:00" },
      christmas: { ca: "els trens circulen fins a les 2:00", es: "los trenes circulan hasta las 2:00", en: "trains run until 2:00" },
      newYearsEve: {
        ca: "els trens circulen tota la nit a les línies S1 (Terrassa), S2 (Sabadell), L6 (Sarrià), L7 (Av. Tibidabo), L12 (Reina Elisenda) i L8 (Molí Nou)",
        es: "los trenes circulan toda la noche en las líneas S1 (Terrassa), S2 (Sabadell), L6 (Sarrià), L7 (Av. Tibidabo), L12 (Reina Elisenda) y L8 (Molí Nou)",
        en: "trains run all night on lines S1 (Terrassa), S2 (Sabadell), L6 (Sarrià), L7 (Av. Tibidabo), L12 (Reina Elisenda) and L8 (Molí Nou)",
      },
    },
    short: {
      christmasEve: { ca: "fins a les 23:00", es: "hasta las 23:00", en: "until 23:00" },
      christmas: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
      newYearsEve: { ca: "tota la nit a S1, S2, L6, L7, L12 i L8", es: "toda la noche en S1, S2, L6, L7, L12 y L8", en: "all night on S1, S2, L6, L7, L12 and L8" },
    },
  },
  tram: {
    url: ATM_2026_27_URL,
    read: "2026-12-04",
    published: "2026-12-04",
    days: {
      christmasEve: { ca: "fa les darreres sortides a les 22:00", es: "hace las últimas salidas a las 22:00", en: "the last trams leave at 22:00" },
      christmas: {
        ca: "circula fins a les 2:00, amb freqüències de diumenge al Trambaix i de dissabte al Trambesòs",
        es: "circula hasta las 2:00, con frecuencias de domingo en el Trambaix y de sábado en el Trambesòs",
        en: "runs until 2:00, at Sunday frequencies on Trambaix and Saturday ones on Trambesòs",
      },
      santEsteve: {
        ca: "circula fins a les 2:00, amb freqüències de diumenge al Trambaix i de dissabte al Trambesòs",
        es: "circula hasta las 2:00, con frecuencias de domingo en el Trambaix y de sábado en el Trambesòs",
        en: "runs until 2:00, at Sunday frequencies on Trambaix and Saturday ones on Trambesòs",
      },
      newYearsEve: { ca: "circula sense interrupció tota la nit", es: "circula sin interrupción toda la noche", en: "runs all night without a break" },
      newYear: {
        ca: "circula fins a les 2:00, amb freqüències de diumenge al Trambaix i de dissabte al Trambesòs",
        es: "circula hasta las 2:00, con frecuencias de domingo en el Trambaix y de sábado en el Trambesòs",
        en: "runs until 2:00, at Sunday frequencies on Trambaix and Saturday ones on Trambesòs",
      },
      reisEve: { ca: "circula fins a les 2:00, amb freqüències de divendres", es: "circula hasta las 2:00, con frecuencias de viernes", en: "runs until 2:00, at Friday frequencies" },
      reis: { ca: "circula fins a mitjanit, amb freqüències de diumenge", es: "circula hasta medianoche, con frecuencias de domingo", en: "runs until midnight, at Sunday frequencies" },
    },
    short: {
      christmasEve: { ca: "darreres sortides a les 22:00", es: "últimas salidas a las 22:00", en: "last departures at 22:00" },
      christmas: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
      santEsteve: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
      newYearsEve: { ca: "tota la nit", es: "toda la noche", en: "all night" },
      newYear: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
      reisEve: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
      reis: { ca: "fins a mitjanit", es: "hasta medianoche", en: "until midnight" },
    },
  },
};

/**
 * FGC's extra trains on the weekends and holiday before Christmas 2026 (same
 * note, 19 Nov 2026): "els caps de setmana del 21 i 22 de novembre, 28 i 29 de
 * novembre, 5, 6, 12, 13, 19 i 20 de desembre i el festiu del 8 de desembre";
 * Barcelona-Vallès "onze circulacions noves en la franja horària de 16.00 h a
 * 21.00 h: cinc a l'S1 (Terrassa), cinc a l'S2 (Sabadell) i una a l'L6
 * (Sarrià)"; Llobregat-Anoia "entre les 14.00 h i les 19.00 h amb trens de
 * composició doble, és a dir, formats per sis cotxes".
 */
export const FGC_PRE_CHRISTMAS_2026 = {
  days: ["2026-11-21", "2026-11-22", "2026-11-28", "2026-11-29", "2026-12-05", "2026-12-06", "2026-12-08", "2026-12-12", "2026-12-13", "2026-12-19", "2026-12-20"],
  vallesExtra: { trains: 11, s1: 5, s2: 5, l6: 1, from: "16:00", to: "21:00" },
  anoiaDouble: { from: "14:00", to: "19:00", cars: 6 },
  url: FGC_2026_27_URL,
} as const;

/* -------------------------------------------------------------------------- */
/* Sources                                                                    */
/* -------------------------------------------------------------------------- */

export const TRANSPORT_URLS = {
  tmbHours: "https://www.tmb.cat/ca/transport-barcelona/horari-metro-bus",
  tmbNews: "https://noticies.tmb.cat/sala-de-premsa",
  tmbChristmas2025: PAST.tmbChristmas2025.url,
  tmbInfographic2025: "https://pro.static.noticies.tmb.cat/s3fs-public/2025-12/nadal2_231225.pdf",
  tmbNewYear2025: "https://noticies.tmb.cat/sala-de-premsa/cap-dany-metro-funcionara-43-hores-sense-interrupcio-3",
  tmbReis2026: TRANSPORT_2026.url,
  atm2025: "https://www.atm.cat/w/ndp-horaris-nadal2025",
  atmPress: "https://www.atm.cat/comunicacio/sala-de-premsa/notes-de-premsa",
  fgc2025: "https://govern.cat/salapremsa/notes-premsa/775716/ferrocarrils-adapta-el-servei-a-les-festes-de-nadal-i-de-cap-d-any",
  fgcPress: "https://govern.cat/salapremsa/notes-premsa",
  fgcHolidaysBV: "https://www.fgc.cat/fgc-faq/quins-dies-son-festius-a-la-linia-barcelona-valles/",
  fgcHolidaysLA: "https://www.fgc.cat/fgc-faq/quins-dies-son-festius-a-la-linia-llobregat-anoia/",
  rodalies2025: "https://rodalies.gencat.cat/ca/detalls/article/12_12_Nadal",
  rodaliesNews: "https://rodalies.gencat.cat/ca/sobre-rodalies/actualitat/",
  tramFaq: "https://www.tram.cat/ca/faq",
  bcnChristmasTransport: "https://www.barcelona.cat/nadal/ca/informacio-practica/dispositiu-especial-de-transport-public",
} as const;

const U = TRANSPORT_URLS;

/* -------------------------------------------------------------------------- */
/* The operators: last season's notices                                       */
/* -------------------------------------------------------------------------- */

export const OPERATORS: readonly Operator[] = [
  {
    key: "metro",
    name: { ca: "Metro", es: "Metro", en: "Metro" },
    hosts: /(^|\.)(tmb\.cat|barcelona\.cat)$/,
    watch: U.tmbNews,
    notices: [
      { name: "Horaris especials del metro i els autobusos de TMB la vigília de Nadal (23/12/2025)", url: U.tmbChristmas2025, published: PAST.tmbChristmas2025.published, publisher: "Ajuntament de Barcelona / TMB" },
      { name: "Per Cap d'Any, el metro funcionarà 43 hores sense interrupció (30/12/2025)", url: U.tmbNewYear2025, published: "2025-12-30", publisher: "TMB" },
      { name: "Transport públic per a la Cavalcada de Reis de Barcelona 2026 (5/1/2026)", url: U.tmbReis2026, published: TRANSPORT_2026.published, publisher: "TMB" },
    ],
    days: {
      // "Dijous, dia de Nadal, i divendres, Sant Esteve, el metro circularà de 5 del matí a 2 de la matinada." (23 Dec 2025)
      christmas: {
        year: 2025,
        short: { ca: "de 5:00 a 2:00", es: "de 5:00 a 2:00", en: "5:00 to 2:00" },
        text: { ca: "el dia de Nadal va funcionar de 5:00 a 2:00", es: "el día de Navidad funcionó de 5:00 a 2:00", en: "on Christmas Day it ran from 5:00 to 2:00" },
        url: U.tmbChristmas2025,
      },
      santEsteve: {
        year: 2025,
        short: { ca: "de 5:00 a 2:00", es: "de 5:00 a 2:00", en: "5:00 to 2:00" },
        text: { ca: "per Sant Esteve, que va caure en divendres, va funcionar de 5:00 a 2:00", es: "por San Esteban, que cayó en viernes, funcionó de 5:00 a 2:00", en: "on Sant Esteve, a Friday that year, it ran from 5:00 to 2:00" },
        url: U.tmbChristmas2025,
      },
      // "vuit línies i 165 estacions de la xarxa de metro funcionaran des de les 5 del matí de demà dimecres, 31 de desembre, fins que finalitzi el servei de demà passat dijous, 1 de gener, a la mitjanit." (30 Dec 2025)
      newYearsEve: {
        year: 2025,
        short: { ca: "43 hores seguides", es: "43 horas seguidas", en: "43 hours non-stop" },
        text: {
          ca: "va funcionar 43 hores seguides, amb vuit línies i 165 estacions, des de les 5:00 del 31 de desembre fins a la mitjanit de l'1 de gener",
          es: "funcionó 43 horas seguidas, con ocho líneas y 165 estaciones, desde las 5:00 del 31 de diciembre hasta la medianoche del 1 de enero",
          en: "it ran for 43 hours non-stop, with eight lines and 165 stations, from 5:00 on 31 December to midnight on 1 January",
        },
        url: U.tmbNewYear2025,
      },
      // "La xarxa de metro funcionarà avui, dilluns 5 de gener, fins a les 2 de la matinada" (5 Jan 2026).
      reisEve: {
        year: 2026,
        short: { ca: "fins a les 2:00, reforçat des de les 17:00", es: "hasta las 2:00, reforzado desde las 17:00", en: "until 2:00, extra trains from 17:00" },
        text: {
          ca: `el dia de la cavalcada va funcionar fins a les ${TRANSPORT_2026.metroUntil}, per ser vigília de festiu, amb més trens a partir de les ${TRANSPORT_2026.reinforcedFrom}`,
          es: `el día de la cabalgata funcionó hasta las ${TRANSPORT_2026.metroUntil}, por ser víspera de festivo, con más trenes a partir de las ${TRANSPORT_2026.reinforcedFrom}`,
          en: `on the day of the parade it ran until ${TRANSPORT_2026.metroUntil}, as the eve of a holiday, with extra trains from ${TRANSPORT_2026.reinforcedFrom}`,
        },
        url: U.tmbReis2026,
      },
      // "Dimarts 6 de gener, dia de Reis, els últims combois de metro sortiran a la mitjanit." (23 Dec 2025)
      reis: {
        year: 2026,
        short: { ca: "últims trens a mitjanit", es: "últimos trenes a medianoche", en: "last trains at midnight" },
        text: { ca: "el dia de Reis, els últims trens van sortir a mitjanit", es: "el día de Reyes, los últimos trenes salieron a medianoche", en: "on Three Kings' Day the last trains left at midnight" },
        url: U.tmbChristmas2025,
      },
    },
  },
  {
    key: "tmbBus",
    name: { ca: "Bus de TMB", es: "Bus de TMB", en: "TMB buses" },
    hosts: /(^|\.)(tmb\.cat|barcelona\.cat)$/,
    watch: U.tmbNews,
    notices: [
      { name: "Horaris especials del metro i els autobusos de TMB la vigília de Nadal (23/12/2025)", url: U.tmbChristmas2025, published: PAST.tmbChristmas2025.published, publisher: "Ajuntament de Barcelona / TMB" },
      { name: "Infografia: horaris de TMB per Nadal 2025-26", url: U.tmbInfographic2025, published: PAST.tmbChristmas2025.published, publisher: "TMB" },
    ],
    days: {
      // "els autobusos de Transports Metropolitans de Barcelona (TMB) faran l'última sortida des de les parades d'origen a les 22 hores" (23 Dec 2025).
      christmasEve: {
        year: 2025,
        short: { ca: "últimes sortides a les 22:00", es: "últimas salidas a las 22:00", en: "last departures at 22:00" },
        text: { ca: "els autobusos van fer l'última sortida des de les parades d'origen a les 22:00", es: "los autobuses hicieron la última salida desde las paradas de origen a las 22:00", en: "the last buses left their starting stops at 22:00" },
        url: U.tmbChristmas2025,
      },
      // Infographic: "Servei habitual"; note: "Les línies del Barcelona Bus Turístic no prestaran servei les festivitats de Nadal i Any Nou."
      christmas: {
        year: 2025,
        short: { ca: "servei habitual", es: "servicio habitual", en: "usual service" },
        text: { ca: "TMB va anunciar servei habitual; el Barcelona Bus Turístic no va circular", es: "TMB anunció servicio habitual; el Barcelona Bus Turístic no circuló", en: "TMB announced its usual service; the Barcelona Bus Turístic did not run" },
        url: U.tmbInfographic2025,
      },
      santEsteve: {
        year: 2025,
        short: { ca: "servei habitual", es: "servicio habitual", en: "usual service" },
        text: { ca: "TMB va anunciar servei habitual", es: "TMB anunció servicio habitual", en: "TMB announced its usual service" },
        url: U.tmbInfographic2025,
      },
      // "hi hauran desviaments de bus a partir de les 19 hores a les línies 13, 23, 150, X3 i a la ruta vermella del Barcelona Bus Turístic, afectacions que s'ampliaran a partir de les 20 hores a les línies D20, H12, H16, 46, 65. 91, 109 i X2." (30 Dec 2025)
      newYearsEve: {
        year: 2025,
        short: { ca: "desviaments a la plaça d'Espanya des de les 19:00", es: "desvíos en la plaza de España desde las 19:00", en: "diversions around Plaça d'Espanya from 19:00" },
        text: {
          ca: "servei habitual, però amb desviaments per la festa de Montjuïc: des de les 19:00, les línies 13, 23, 150 i X3 i la ruta vermella del Bus Turístic, i des de les 20:00, també la D20, H12, H16, 46, 65, 91, 109 i X2",
          es: "servicio habitual, pero con desvíos por la fiesta de Montjuïc: desde las 19:00, las líneas 13, 23, 150 y X3 y la ruta roja del Bus Turístic, y desde las 20:00, también la D20, H12, H16, 46, 65, 91, 109 y X2",
          en: "usual service, but with diversions for the Montjuïc show: from 19:00, lines 13, 23, 150 and X3 and the Bus Turístic red route, and from 20:00 also D20, H12, H16, 46, 65, 91, 109 and X2",
        },
        url: U.tmbNewYear2025,
      },
      newYear: {
        year: 2026,
        short: { ca: "servei habitual; sense Bus Turístic", es: "servicio habitual; sin Bus Turístic", en: "usual service; no Bus Turístic" },
        text: { ca: "TMB va anunciar servei habitual; el Barcelona Bus Turístic no va circular", es: "TMB anunció servicio habitual; el Barcelona Bus Turístic no circuló", en: "TMB announced its usual service; the Barcelona Bus Turístic did not run" },
        url: U.tmbInfographic2025,
      },
      // "afectacions en el recorregut de la gran majoria de línies d'autobús, que seran limitades o desviades entre les 16 i les 21.30 hores, aproximadament." (5 Jan 2026)
      reisEve: {
        year: 2026,
        short: { ca: "línies limitades o desviades de 16:00 a 21:30", es: "líneas limitadas o desviadas de 16:00 a 21:30", en: "lines cut short or diverted 16:00-21:30" },
        text: {
          ca: `per la cavalcada, la gran majoria de línies van anar limitades o desviades entre les ${TRANSPORT_2026.busFrom} i les ${TRANSPORT_2026.busTo}, aproximadament`,
          es: `por la cabalgata, la gran mayoría de líneas fueron limitadas o desviadas entre las ${TRANSPORT_2026.busFrom} y las ${TRANSPORT_2026.busTo}, aproximadamente`,
          en: `because of the parade, most lines were cut short or diverted between about ${TRANSPORT_2026.busFrom} and ${TRANSPORT_2026.busTo}`,
        },
        url: U.tmbReis2026,
      },
      reis: {
        year: 2026,
        short: { ca: "servei habitual", es: "servicio habitual", en: "usual service" },
        text: { ca: "TMB va anunciar servei habitual", es: "TMB anunció servicio habitual", en: "TMB announced its usual service" },
        url: U.tmbInfographic2025,
      },
    },
  },
  {
    key: "nitbus",
    name: { ca: "NitBus", es: "NitBus", en: "NitBus (night buses)" },
    hosts: /(^|\.)(atm\.cat|amb\.cat|ambmobilitat\.cat)$/,
    watch: U.atmPress,
    notices: [{ name: "Horaris del transport públic per Nadal 2025 (5/12/2025)", url: U.atm2025, published: "2025-12-05", publisher: "ATM Àrea de Barcelona" }],
    days: {
      // "El Nitbus de l'AMB ... oferirà el seu servei habitual, amb una freqüència de pas de 20 minuts en totes les línies durant tota la nit. Actualment té 23 línies, que circulen de 22.30 h a 6 h." (ATM, 5 Dec 2025)
      christmasEve: {
        year: 2025,
        short: { ca: "servei habitual, cada 20 minuts", es: "servicio habitual, cada 20 minutos", en: "usual service, every 20 minutes" },
        text: { ca: "va fer el servei habitual, cada 20 minuts a totes les línies durant tota la nit (23 línies, de 22:30 a 6:00)", es: "hizo el servicio habitual, cada 20 minutos en todas las líneas durante toda la noche (23 líneas, de 22:30 a 6:00)", en: "ran its usual service, every 20 minutes on every line all night (23 lines, 22:30 to 6:00)" },
        url: U.atm2025,
      },
      // "El Nitbus de l'AMB també oferirà el seu servei habitual, amb una freqüència de pas de 20 minuts en totes les línies durant tota la nit." (ATM, 5 Dec 2025)
      newYearsEve: {
        year: 2025,
        short: { ca: "servei habitual, cada 20 minuts", es: "servicio habitual, cada 20 minutos", en: "usual service, every 20 minutes" },
        text: { ca: "va fer el servei habitual, cada 20 minuts a totes les línies durant tota la nit", es: "hizo el servicio habitual, cada 20 minutos en todas las líneas durante toda la noche", en: "ran its usual service, every 20 minutes on every line all night" },
        url: U.atm2025,
      },
    },
  },
  {
    key: "rodalies",
    name: { ca: "Rodalies", es: "Rodalies", en: "Rodalies (commuter trains)" },
    hosts: /(^|\.)(rodalies\.gencat\.cat|renfe\.com)$/,
    watch: U.rodaliesNews,
    notices: [{ name: "Horaris de Rodalies per Nadal (16/12/2025)", url: U.rodalies2025, published: "2025-12-16", publisher: "Rodalies de Catalunya" }],
    days: {
      // "El 24 de desembre el servei ferroviari es redueix a totes les línies, finalitzant aproximadament a les 23 h, mentre que el dia de Nadal el servei s'inicia al voltant de les 7 h del matí." (16 Dec 2025)
      christmasEve: {
        year: 2025,
        short: { ca: "servei reduït fins a les 23:00 aprox.", es: "servicio reducido hasta las 23:00 aprox.", en: "reduced service until about 23:00" },
        text: { ca: "el servei es va reduir a totes les línies i va acabar cap a les 23:00; les línies R1, R2, R3, R4, R8, R11 i R15 van tenir horaris especials", es: "el servicio se redujo en todas las líneas y terminó hacia las 23:00; las líneas R1, R2, R3, R4, R8, R11 y R15 tuvieron horarios especiales", en: "service was reduced on every line and ended at about 23:00; lines R1, R2, R3, R4, R8, R11 and R15 ran special timetables" },
        url: U.rodalies2025,
      },
      christmas: {
        year: 2025,
        short: { ca: "primers trens cap a les 7:00", es: "primeros trenes hacia las 7:00", en: "first trains at about 7:00" },
        text: { ca: "el servei va començar cap a les 7:00 del matí", es: "el servicio empezó hacia las 7:00 de la mañana", en: "service started at about 7:00 in the morning" },
        url: U.rodalies2025,
      },
      // "El día 26 de desembre 1 i 6 de gener els horaris seran de dia festiu." (16 Dec 2025)
      santEsteve: {
        year: 2025,
        short: { ca: "horari de festiu", es: "horario de festivo", en: "holiday timetable" },
        text: { ca: "va circular amb horari de dia festiu", es: "circuló con horario de día festivo", en: "it ran its holiday timetable" },
        url: U.rodalies2025,
      },
      newYear: {
        year: 2026,
        short: { ca: "horari de festiu", es: "horario de festivo", en: "holiday timetable" },
        text: { ca: "va circular amb horari de dia festiu", es: "circuló con horario de día festivo", en: "it ran its holiday timetable" },
        url: U.rodalies2025,
      },
      reis: {
        year: 2026,
        short: { ca: "horari de festiu", es: "horario de festivo", en: "holiday timetable" },
        text: { ca: "va circular amb horari de dia festiu", es: "circuló con horario de día festivo", en: "it ran its holiday timetable" },
        url: U.rodalies2025,
      },
    },
  },
  {
    key: "fgc",
    name: { ca: "FGC", es: "FGC", en: "FGC trains" },
    hosts: /(^|\.)(fgc\.cat|govern\.cat|gencat\.cat|atm\.cat|barcelona\.cat)$/,
    watch: U.fgcPress,
    notices: [{ name: "Ferrocarrils adapta el servei a les festes de Nadal i de Cap d'Any (18/12/2025)", url: U.fgc2025, published: "2025-12-18", publisher: "Govern de la Generalitat / FGC" }],
    days: {
      // "el dimecres 24 de desembre, vigília de Nadal, el servei de trens finalitzarà a les 23 h a totes les línies." (18 Dec 2025)
      christmasEve: {
        year: 2025,
        short: { ca: "fins a les 23:00", es: "hasta las 23:00", en: "until 23:00" },
        text: { ca: "el servei va acabar a les 23:00 a totes les línies", es: "el servicio terminó a las 23:00 en todas las líneas", en: "service ended at 23:00 on every line" },
        url: U.fgc2025,
      },
      // "Els dies de Nadal i Sant Esteve els trens circularan fins a les 2 h." (18 Dec 2025)
      christmas: {
        year: 2025,
        short: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
        text: { ca: "els trens van circular fins a les 2:00", es: "los trenes circularon hasta las 2:00", en: "trains ran until 2:00" },
        url: U.fgc2025,
      },
      santEsteve: {
        year: 2025,
        short: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
        text: { ca: "els trens van circular fins a les 2:00 (el 2024, per Sant Esteve, fins a mitjanit)", es: "los trenes circularon hasta las 2:00 (en 2024, por San Esteban, hasta medianoche)", en: "trains ran until 2:00 (on Sant Esteve 2024, until midnight)" },
        url: U.fgc2025,
      },
      // "Com és habitual, FGC oferirà servei ininterromput la nit de Cap d'Any." L6, L12, L7 every 20 min; S1, S2 every 45; Funicular de Vallvidrera every 10; L8 every 20. (18 Dec 2025)
      newYearsEve: {
        year: 2025,
        short: { ca: "tota la nit a S1, S2, L6, L7, L12 i L8", es: "toda la noche en S1, S2, L6, L7, L12 y L8", en: "all night on S1, S2, L6, L7, L12 and L8" },
        text: {
          ca: "va circular tota la nit, com és habitual, per la zona urbana de Barcelona i fins a Sabadell i Terrassa: L6, L7 i L12 cada 20 minuts, S1 i S2 cada 45 minuts, L8 cada 20 minuts i el Funicular de Vallvidrera cada 10 minuts",
          es: "circuló toda la noche, como es habitual, por la zona urbana de Barcelona y hasta Sabadell y Terrassa: L6, L7 y L12 cada 20 minutos, S1 y S2 cada 45 minutos, L8 cada 20 minutos y el Funicular de Vallvidrera cada 10 minutos",
          en: "it ran all night, as usual, in Barcelona and out to Sabadell and Terrassa: L6, L7 and L12 every 20 minutes, S1 and S2 every 45 minutes, L8 every 20 minutes and the Vallvidrera funicular every 10 minutes",
        },
        url: U.fgc2025,
      },
      // Barcelona's Christmas site (updated 21 Nov 2025): "La nit de Reis Tots els transports (bus, metro, TRAM i FGC) seguiran els seus horaris habituals de vigília de festiu."
      reisEve: {
        year: 2026,
        short: { ca: "horari de vigília de festiu", es: "horario de víspera de festivo", en: "eve-of-holiday timetable" },
        text: { ca: "va seguir l'horari habitual de vigília de festiu, segons l'Ajuntament de Barcelona", es: "siguió el horario habitual de víspera de festivo, según el Ayuntamiento de Barcelona", en: "it kept its usual eve-of-holiday timetable, according to Barcelona City Council" },
        url: U.bcnChristmasTransport,
      },
    },
  },
  {
    key: "tram",
    name: { ca: "TRAM", es: "TRAM (tranvía)", en: "TRAM (tram)" },
    hosts: /(^|\.)(tram\.cat|atm\.cat|barcelona\.cat)$/,
    watch: U.tramFaq,
    notices: [{ name: "Horaris del transport públic per Nadal 2025 (5/12/2025)", url: U.atm2025, published: "2025-12-05", publisher: "ATM Àrea de Barcelona" }],
    days: {
      // "Tramvia i els busos de TMB, per la seva banda, faran les darreres sortides a les 22 hores." (ATM, 5 Dec 2025)
      christmasEve: {
        year: 2025,
        short: { ca: "darreres sortides a les 22:00", es: "últimas salidas a las 22:00", en: "last departures at 22:00" },
        text: { ca: "va fer les darreres sortides a les 22:00", es: "hizo las últimas salidas a las 22:00", en: "the last trams left at 22:00" },
        url: U.atm2025,
      },
      // "Els dies de Nadal i Sant Esteve, tant les línies del metro de Barcelona com els trens d'FGC i de TRAM circularan fins a les 2h de la matinada." (ATM, 5 Dec 2025)
      christmas: {
        year: 2025,
        short: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
        text: { ca: "va circular fins a les 2:00", es: "circuló hasta las 2:00", en: "it ran until 2:00" },
        url: U.atm2025,
      },
      santEsteve: {
        year: 2025,
        short: { ca: "fins a les 2:00", es: "hasta las 2:00", en: "until 2:00" },
        text: { ca: "va circular fins a les 2:00", es: "circuló hasta las 2:00", en: "it ran until 2:00" },
        url: U.atm2025,
      },
      // "La nit del 31 de desembre a l'1 de gener, tant el metro de Barcelona com les línies d'FGC i de TRAM Barcelona oferiran servei ininterromput." (ATM, 5 Dec 2025)
      newYearsEve: {
        year: 2025,
        short: { ca: "tota la nit", es: "toda la noche", en: "all night" },
        text: { ca: "va circular tota la nit", es: "circuló toda la noche", en: "it ran all night" },
        url: U.atm2025,
      },
      reisEve: {
        year: 2026,
        short: { ca: "horari de vigília de festiu", es: "horario de víspera de festivo", en: "eve-of-holiday timetable" },
        text: { ca: "va seguir l'horari habitual de vigília de festiu, segons l'Ajuntament de Barcelona", es: "siguió el horario habitual de víspera de festivo, según el Ayuntamiento de Barcelona", en: "it kept its usual eve-of-holiday timetable, according to Barcelona City Council" },
        url: U.bcnChristmasTransport,
      },
    },
  },
];

export function operatorByKey(key: OperatorKey): Operator {
  const op = OPERATORS.find((o) => o.key === key);
  if (!op) throw new Error(`christmas-transport: no operator ${key}`);
  return op;
}

/* -------------------------------------------------------------------------- */
/* Standing timetables, applied to the 2026-27 days                           */
/* -------------------------------------------------------------------------- */

const ALL_NIGHT_TRAM = new Set(["06-23", "09-23", "12-31"]);

/**
 * The tram's standing timetable (tram.cat FAQ, last updated 30 Sep 2024):
 * Monday-Thursday, Sundays and holidays 5:00-24:00; Fridays, Saturdays and
 * the eves of holidays 5:00-2:00; the eves of 1 January, 24 June and
 * 24 September all night; 24 December 5:00-22:30.
 */
export function tramDay(iso: string): { opensAtFive: boolean; close: "midnight" | "two" | "allNight" | "tenThirty" } {
  const closeOn = (day: string): "midnight" | "two" | "allNight" | "tenThirty" => {
    const md = day.slice(5, 10);
    if (ALL_NIGHT_TRAM.has(md)) return "allNight";
    if (md === "12-24") return "tenThirty";
    const weekday = weekdayIndex(day);
    if (weekday === 5 || weekday === 6 || holidayOn(addDays(day, 1))) return "two";
    return "midnight";
  };
  return { opensAtFive: closeOn(addDays(iso, -1)) !== "allNight", close: closeOn(iso) };
}

const METRO_CLOSE: Record<Locale, Record<"midnight" | "two" | "allNight" | "eleven" | "tenThirty", string>> = {
  ca: { midnight: "tanca a mitjanit", two: "tanca a les 2:00", allNight: "no tanca en tota la nit", eleven: "tanca a les 23:00", tenThirty: "tanca a les 22:30" },
  es: { midnight: "cierra a medianoche", two: "cierra a las 2:00", allNight: "no cierra en toda la noche", eleven: "cierra a las 23:00", tenThirty: "cierra a las 22:30" },
  en: { midnight: "closes at midnight", two: "closes at 2:00", allNight: "runs all night", eleven: "closes at 23:00", tenThirty: "closes at 22:30" },
};

const OPENS: Record<Locale, { five: string; on: string }> = {
  ca: { five: "obre a les 5:00", on: "funciona sense parar des de la nit anterior" },
  es: { five: "abre a las 5:00", on: "funciona sin parar desde la noche anterior" },
  en: { five: "opens at 5:00", on: "runs on from the night before" },
};

/** "obre a les 5:00 i tanca a les 23:00" for the metro on a 2026-27 day, from TMB's standing rules. */
export function metroLine(iso: string, locale: Locale): string {
  const day = metroDay(iso);
  const and = { ca: "i", es: "y", en: "and" }[locale];
  return `${day.opensAtFive ? OPENS[locale].five : OPENS[locale].on} ${and} ${METRO_CLOSE[locale][day.close]}`;
}

/** The same for the tram, from its standing rules. */
export function tramLine(iso: string, locale: Locale): string {
  const day = tramDay(iso);
  const and = { ca: "i", es: "y", en: "and" }[locale];
  return `${day.opensAtFive ? OPENS[locale].five : OPENS[locale].on} ${and} ${METRO_CLOSE[locale][day.close]}`;
}

/** Short metro hours for the key facts: "5:00-23:00", "tota la nit", "fins a les 2:00". */
function metroShort(iso: string, locale: Locale): string {
  const day = metroDay(iso);
  const close = { ca: { midnight: "fins a mitjanit", two: "fins a les 2:00", allNight: "tota la nit", eleven: "fins a les 23:00" }, es: { midnight: "hasta medianoche", two: "hasta las 2:00", allNight: "toda la noche", eleven: "hasta las 23:00" }, en: { midnight: "until midnight", two: "until 2:00", allNight: "all night", eleven: "until 23:00" } }[locale][day.close];
  return close;
}

/* -------------------------------------------------------------------------- */
/* Validation and freshness                                                   */
/* -------------------------------------------------------------------------- */

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const validIso = (value: string) => ISO.test(value) && new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value;

function urlProblems(href: string, hosts: RegExp, who: string): string[] {
  try {
    const url = new URL(href);
    const out: string[] = [];
    if (url.protocol !== "https:") out.push(`${href} is not https`);
    if (!hosts.test(url.host)) out.push(`${who}: ${url.host} is not the operator's own site`);
    if (/[?&]utm_/.test(href)) out.push(`${href} carries tracking`);
    if (/aerobusbcn\.com/.test(url.host)) out.push(`${href}: never link aerobusbcn.com`);
    return out;
  } catch {
    return [`${who}: ${href} is not a URL`];
  }
}

/** Why an operator's row cannot be printed, or nothing when it can. */
export function operatorProblems(op: Operator): string[] {
  const problems: string[] = [...urlProblems(op.watch, op.hosts, `${op.key} watch`)];
  for (const notice of op.notices) {
    problems.push(...urlProblems(notice.url, op.hosts, `${op.key} notice`));
    if (!validIso(notice.published)) problems.push(`${op.key}: notice date ${notice.published}`);
    else if (notice.published < "2025-11-01" || notice.published > "2026-01-31") problems.push(`${op.key}: notice of ${notice.published} is not last season's`);
  }
  for (const [day, fact] of Object.entries(op.days) as [DayKey, DayFact][]) {
    problems.push(...urlProblems(fact.url, op.hosts, `${op.key} ${day}`));
    const expected = DAYS[day] < "2027-01-01" ? 2025 : 2026;
    if (fact.year !== expected) problems.push(`${op.key} ${day}: year ${fact.year}, expected ${expected}`);
    for (const locale of ["ca", "es", "en"] as Locale[]) {
      if (!fact.text[locale].trim() || !fact.short[locale].trim()) problems.push(`${op.key} ${day}: empty ${locale} text`);
      if (/\b2026-27\b|\b2027\b/.test(fact.text[locale])) problems.push(`${op.key} ${day}: last season's line names this season`);
    }
  }
  return problems;
}

/** Why a filled 2026-27 slot cannot be printed. */
export function announcedProblems(slot: Announced, op: Operator): string[] {
  const problems = urlProblems(slot.url, op.hosts, `${op.key} 2026-27`);
  if (!validIso(slot.read)) problems.push(`${op.key} 2026-27: read ${slot.read} is not an ISO date`);
  else if (slot.read < FIRST_CHECKED) problems.push(`${op.key} 2026-27: read ${slot.read} is before this page first checked`);
  else if (slot.read > TRANSPORT_NADAL_AS_OF) problems.push(`${op.key} 2026-27: read ${slot.read} is after TRANSPORT_NADAL_AS_OF`);
  if (!Object.keys(slot.days).length) problems.push(`${op.key} 2026-27: no day filled`);
  return problems;
}

/** The last re-read checkpoint `today` has reached, or null before the first. */
export function rereadDueOn(today: string): string | null {
  const passed = TRANSPORT_NADAL_REREAD_BY.filter((day) => today >= day);
  return passed.length ? passed[passed.length - 1]! : null;
}

/** True once `today` has reached a checkpoint while the page was last read before it. */
export function needsReread(today: string, asOf: string = TRANSPORT_NADAL_AS_OF): boolean {
  const due = rereadDueOn(today);
  return due !== null && asOf < due;
}

/* -------------------------------------------------------------------------- */
/* Wording                                                                    */
/* -------------------------------------------------------------------------- */

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const AS_OF: Record<Locale, string> = {
  ca: `comprovat ${caEl(dateYear(TRANSPORT_NADAL_AS_OF, "ca"))}`,
  es: `comprobado el ${dateYear(TRANSPORT_NADAL_AS_OF, "es")}`,
  en: `checked on ${dateYear(TRANSPORT_NADAL_AS_OF, "en")}`,
};

const PENDING: Record<Locale, string> = { ca: "per confirmar", es: "por confirmar", en: "to be confirmed" };

const SOURCE: Record<Locale, string> = { ca: "font", es: "fuente", en: "source" };

/** "**Rodalies** (2025, per confirmar): el servei ... ([font](url))." or the 2026-27 line once out. */
function operatorLine(op: Operator, day: DayKey, locale: Locale, announced: Record<OperatorKey, Announced | null>): string | null {
  const slot = announced[op.key];
  const now = slot?.days[day];
  if (slot && now) {
    return `**${op.name[locale]}** (2026-27): ${now[locale]} ([${SOURCE[locale]}](${slot.url})).`;
  }
  const fact = op.days[day];
  if (!fact) return null;
  return `**${op.name[locale]}** (${fact.year}, ${PENDING[locale]}): ${fact.text[locale]} ([${SOURCE[locale]}](${fact.url})).`;
}

const STANDING: Record<Locale, { metro: string; tram: string }> = {
  ca: { metro: "Metro, horari general de TMB per al 2026-27", tram: "TRAM, horari general per al 2026-27" },
  es: { metro: "Metro, horario general de TMB para 2026-27", tram: "TRAM, horario general para 2026-27" },
  en: { metro: "Metro, TMB's standing timetable for 2026-27", tram: "TRAM, standing timetable for 2026-27" },
};

/** The list of what runs on one day: metro and tram from the standing rules, the rest from last season (or this season's notice). */
export function dayItems(day: DayKey, locale: Locale, announced: Record<OperatorKey, Announced | null> = ANNOUNCED_2026_27): string[] {
  const iso = DAYS[day];
  const items: string[] = [];
  const metroSlot = announced.metro?.days[day];
  items.push(
    metroSlot
      ? `**${operatorByKey("metro").name[locale]}** (2026-27): ${metroSlot[locale]} ([${SOURCE[locale]}](${announced.metro!.url})).`
      : `**${STANDING[locale].metro}:** ${metroLine(iso, locale)}.`,
  );
  const metroLast = operatorByKey("metro").days[day];
  if (metroLast && !metroSlot) {
    items.push(`**${operatorByKey("metro").name[locale]}** (${metroLast.year}): ${metroLast.text[locale]} ([${SOURCE[locale]}](${metroLast.url})).`);
  }
  for (const key of ["tmbBus", "nitbus", "rodalies", "fgc"] as const) {
    const line = operatorLine(operatorByKey(key), day, locale, announced);
    if (line) items.push(line);
  }
  const tramSlot = announced.tram?.days[day];
  if (tramSlot) items.push(`**${operatorByKey("tram").name[locale]}** (2026-27): ${tramSlot[locale]} ([${SOURCE[locale]}](${announced.tram!.url})).`);
  else {
    items.push(`**${STANDING[locale].tram}:** ${tramLine(iso, locale)}.`);
    const tramLast = operatorLine(operatorByKey("tram"), day, locale, { ...announced, tram: null });
    if (tramLast) items.push(tramLast);
  }
  return items;
}

/* -------------------------------------------------------------------------- */
/* Compact tables: one day, or every day, at a glance                         */
/* -------------------------------------------------------------------------- */

const NO_NOTICE: Record<Locale, string> = { ca: "sense avís especial", es: "sin aviso especial", en: "no special notice" };
const STANDING_SHORT: Record<Locale, string> = { ca: "horari general", es: "horario general", en: "standing timetable" };

/** The tram's closing in a few words, from its standing rules. */
function tramShort(iso: string, locale: Locale): string {
  return {
    ca: { midnight: "fins a mitjanit", two: "fins a les 2:00", allNight: "tota la nit", tenThirty: "fins a les 22:30" },
    es: { midnight: "hasta medianoche", two: "hasta las 2:00", allNight: "toda la noche", tenThirty: "hasta las 22:30" },
    en: { midnight: "until midnight", two: "until 2:00", allNight: "all night", tenThirty: "until 22:30" },
  }[locale][tramDay(iso).close];
}

/**
 * One operator on one day, in a few words: the 2026-27 notice when out
 * ("fins a les 23:00 (2026-27)"), else last season's with its year, else "no
 * special notice". Metro and tram: the standing timetable, labelled so.
 */
export function shortCell(key: OperatorKey, day: DayKey, locale: Locale, announced: Record<OperatorKey, Announced | null> = ANNOUNCED_2026_27): string {
  const slot = announced[key];
  const now = slot?.short?.[day] ?? slot?.days[day];
  if (now) return `${now[locale]} (2026-27)`;
  if (key === "metro") return `${metroShort(DAYS[day], locale)} (${STANDING_SHORT[locale]})`;
  if (key === "tram") return `${tramShort(DAYS[day], locale)} (${STANDING_SHORT[locale]})`;
  const last = operatorByKey(key).days[day];
  return last ? `${last.short[locale]} (${last.year})` : NO_NOTICE[locale];
}

const TABLE_KEYS: readonly OperatorKey[] = ["metro", "tmbBus", "nitbus", "rodalies", "fgc", "tram"];

const TABLE_NOTE: Record<Locale, string> = {
  ca: "«Horari general»: l'horari de l'operador aplicat als dies d'aquest any. «2026-27»: el que ja ha publicat l'operador. Un any (2025, 2026): el que va fer el Nadal passat, per confirmar. «Sense avís especial»: l'any passat no en va publicar cap per a aquell dia.",
  es: "«Horario general»: el horario del operador aplicado a los días de este año. «2026-27»: lo que ya ha publicado el operador. Un año (2025, 2026): lo que hizo la Navidad pasada, por confirmar. «Sin aviso especial»: el año pasado no publicó ninguno para ese día.",
  en: "'Standing timetable': the operator's timetable applied to this year's days. '2026-27': what the operator has already published. A year (2025, 2026): what it did last Christmas, to be confirmed. 'No special notice': it published none for that day last year.",
};

/** Every operator on one day: [operator, hours]. The New Year's Eve guide prints the 31 December one. */
export function operatorRowsFor(day: DayKey, locale: Locale, announced: Record<OperatorKey, Announced | null> = ANNOUNCED_2026_27): string[][] {
  return TABLE_KEYS.map((key) => [operatorByKey(key).name[locale], shortCell(key, day, locale, announced)]);
}

/** The one-day table ("Transport la nit de Cap d'Any"), with the same note as the page's table. */
export function oneDayTable(day: DayKey, caption: string, locale: Locale, announced: Record<OperatorKey, Announced | null> = ANNOUNCED_2026_27): Block {
  const headers = { ca: ["Transport", "Horari"], es: ["Transporte", "Horario"], en: ["Service", "Hours"] }[locale];
  return table(caption, headers, operatorRowsFor(day, locale, announced), `${TABLE_NOTE[locale]} ${{ ca: "Comprovat el", es: "Comprobado el", en: "Checked on" }[locale]} ${dateYear(TRANSPORT_NADAL_AS_OF, locale)}.`);
}

/** Every day × every operator, for the page's "at a glance" table. */
export function glanceRows(locale: Locale, announced: Record<OperatorKey, Announced | null> = ANNOUNCED_2026_27): string[][] {
  return TRANSPORT_DAYS.map((day) => [cap(`${DAY_NAME[day][locale]}, ${dayDate(DAYS[day], locale, false)}`), ...TABLE_KEYS.map((key) => shortCell(key, day, locale, announced))]);
}

/* -------------------------------------------------------------------------- */
/* Meta                                                                       */
/* -------------------------------------------------------------------------- */

type Meta ={ path: string; title: string; seoTitle: string; seoDescription: string; excerpt: string };

export const TRANSPORT_NADAL_META: Record<Locale, Meta> = {
  ca: {
    path: "guies/transport-nadal-cap-d-any-barcelona",
    title: "Transport per Nadal i Cap d'Any 2026-27: metro, bus, Rodalies, FGC i tram",
    seoTitle: "Horaris metro, bus i Rodalies per Nadal i Cap d'Any 2026",
    seoDescription: "Nit de Nadal: metro fins a les 23:00; Rodalies i FGC, fins a les 23:00 (2025). Cap d'Any: metro, FGC i tram tota la nit. Dia a dia, del 24/12 al 6/1.",
    excerpt: "Metro, bus, NitBus, Rodalies, FGC i tram el 24, 25, 26 i 31 de desembre i l'1 i el 6 de gener: horari del 2026-27 o, si encara no s'ha publicat, el del Nadal passat.",
  },
  es: {
    path: "guias/transporte-navidad-nochevieja-barcelona",
    title: "Transporte en Navidad y Nochevieja 2026-27: metro, bus, Rodalies, FGC y tranvía",
    seoTitle: "Horarios metro, bus y Rodalies en Navidad y Nochevieja 2026",
    seoDescription: "Nochebuena: metro hasta las 23:00; Rodalies y FGC, hasta las 23:00 (2025). Nochevieja: metro, FGC y tranvía toda la noche. Día a día, del 24/12 al 6/1.",
    excerpt: "Metro, bus, NitBus, Rodalies, FGC y tranvía el 24, 25, 26 y 31 de diciembre y el 1 y el 6 de enero: horario de 2026-27 o, si aún no se ha publicado, el de la Navidad pasada.",
  },
  en: {
    path: "guides/barcelona-public-transport-christmas-new-year",
    title: "Barcelona public transport at Christmas and New Year 2026-27: metro, bus, trains, tram",
    seoTitle: "Barcelona metro and train hours: Christmas & New Year 2026",
    seoDescription: "Christmas Eve: metro until 23:00, Rodalies and FGC until about 23:00 (2025). New Year's Eve: metro, FGC and tram all night. Day by day, 24 Dec to 6 Jan.",
    excerpt: "Metro, buses, NitBus, Rodalies, FGC and tram on 24, 25, 26 and 31 December and 1 and 6 January: the 2026-27 hours or, until they are out, last Christmas's.",
  },
};

/* -------------------------------------------------------------------------- */
/* Body                                                                       */
/* -------------------------------------------------------------------------- */

const DAY_NAME: Record<DayKey, Record<Locale, string>> = {
  christmasEve: { ca: "Nit de Nadal", es: "Nochebuena", en: "Christmas Eve" },
  christmas: { ca: "Nadal", es: "Navidad", en: "Christmas Day" },
  santEsteve: { ca: "Sant Esteve", es: "San Esteban", en: "Sant Esteve (Boxing Day)" },
  newYearsEve: { ca: "Cap d'Any", es: "Nochevieja", en: "New Year's Eve" },
  newYear: { ca: "Any Nou", es: "Año Nuevo", en: "New Year's Day" },
  reisEve: { ca: "Nit de Reis i cavalcada", es: "Noche de Reyes y cabalgata", en: "Three Kings' Eve and parade" },
  reis: { ca: "Reis", es: "Reyes", en: "Three Kings' Day" },
};

function dayHeading(day: DayKey, locale: Locale): string {
  return `${DAY_NAME[day][locale]}: ${dayDate(DAYS[day], locale, false)}`;
}

/** What else to say under a day, after the list (links to the pages about that day). */
function dayExtra(day: DayKey, locale: Locale): string[] {
  const L = <T,>(v: Record<Locale, T>) => v[locale];
  if (day === "newYearsEve") {
    return [
      L({
        ca: `El metro no tanca la nit del 31 de desembre: ho diu l'horari general de TMB, i ho va fer el 2024 i el 2025. Les estacions properes a la festa de la ciutat, els accessos i el que se sap del 2026, a ${b2link("newYear", "ca", "Cap d'Any a Barcelona")}.`,
        es: `El metro no cierra la noche del 31 de diciembre: lo dice el horario general de TMB, y así fue en 2024 y 2025. Las estaciones cercanas a la fiesta de la ciudad, los accesos y lo que se sabe de 2026, en ${b2link("newYear", "es", "Nochevieja en Barcelona")}.`,
        en: `The metro does not close on the night of 31 December: TMB's standing timetable says so, and it ran all night in 2024 and 2025. The stations nearest the city's celebration, the entry points and what is known about 2026 are in ${b2link("newYear", "en", "New Year's Eve in Barcelona")}.`,
      }),
    ];
  }
  if (day === "santEsteve") {
    return [
      L({
        ca: `Què obre a Barcelona el 25 i el 26 de desembre (monuments, museus i botigues), a ${b2link("christmasBarcelona", "ca", "Nadal a Barcelona")}.`,
        es: `Qué abre en Barcelona el 25 y el 26 de diciembre (monumentos, museos y tiendas), en ${b2link("christmasBarcelona", "es", "Navidad en Barcelona")}.`,
        en: `What is open in Barcelona on 25 and 26 December (sights, museums and shops) is in ${b2link("christmasBarcelona", "en", "Christmas in Barcelona")}.`,
      }),
    ];
  }
  if (day === "newYear") {
    return [
      L({
        ca: `Quines botigues poden obrir l'1 i el 6 de gener, i els diumenges i festius de tot l'any, a ${b2link("shops", "ca", "botigues obertes en festius a Catalunya")}.`,
        es: `Qué tiendas pueden abrir el 1 y el 6 de enero, y los domingos y festivos de todo el año, en ${b2link("shops", "es", "tiendas abiertas en festivos en Cataluña")}.`,
        en: `Which shops may open on 1 and 6 January, and on Sundays and holidays all year, is in ${b2link("shops", "en", "shops open on Sundays and holidays in Catalonia")}.`,
      }),
    ];
  }
  if (day === "reisEve") {
    return [
      L({
        ca: `L'hora i el recorregut de la cavalcada de Barcelona i de ${allTowns().length} ciutats més, a ${b2link("reis", "ca", "la Cavalcada de Reis 2027")}.`,
        es: `La hora y el recorrido de la cabalgata de Barcelona y de ${allTowns().length} ciudades más, en ${b2link("reis", "es", "la Cabalgata de Reyes 2027")}.`,
        en: `The time and route of the Barcelona parade and ${allTowns().length} other towns' are in ${b2link("reis", "en", "the 2027 Three Kings parade guide")}.`,
      }),
    ];
  }
  return [];
}

function noticeRows(locale: Locale): string[][] {
  const where: Record<OperatorKey, Record<Locale, string>> = {
    metro: { ca: "Sala de premsa de TMB", es: "Sala de prensa de TMB", en: "TMB press room" },
    tmbBus: { ca: "Sala de premsa de TMB", es: "Sala de prensa de TMB", en: "TMB press room" },
    nitbus: { ca: "Notes de premsa de l'ATM", es: "Notas de prensa de la ATM", en: "ATM press releases" },
    rodalies: { ca: "Actualitat de Rodalies", es: "Actualidad de Rodalies", en: "Rodalies news" },
    fgc: { ca: "Sala de premsa del Govern (Ferrocarrils)", es: "Sala de prensa del Govern (Ferrocarrils)", en: "Generalitat press room (Ferrocarrils)" },
    tram: { ca: "Preguntes freqüents de TRAM i nota de l'ATM", es: "Preguntas frecuentes de TRAM y nota de la ATM", en: "TRAM FAQ and the ATM note" },
  };
  return OPERATORS.filter((op) => op.key !== "metro").map((op) => {
    const last = op.notices.map((n) => dateYear(n.published, locale)).filter((v, i, a) => a.indexOf(v) === i).join("; ");
    const slot = ANNOUNCED_2026_27[op.key];
    const status = slot
      ? slot.published
        ? { ca: `Publicat el ${dateYear(slot.published, "ca")}`, es: `Publicado el ${dateYear(slot.published, "es")}`, en: `Published on ${dateYear(slot.published, "en")}` }[locale]
        : { ca: "Publicat", es: "Publicado", en: "Published" }[locale]
      : cap(PENDING[locale]);
    return [op.name[locale], last, where[op.key][locale], status];
  });
}

const RELATED: B2Key[] = ["hours", "newYear", "reis", "christmasBarcelona", "transport", "barcelonaDecember", "strikes"];

const MONTH_NAME: Record<Locale, Record<string, string>> = {
  ca: { "11": "de novembre", "12": "de desembre" },
  es: { "11": "de noviembre", "12": "de diciembre" },
  en: { "11": "November", "12": "December" },
};

/** "21, 22, 28 i 29 de novembre i 5, 6, 8, ... de desembre" from ISO days in November and December. */
export function daysByMonth(days: readonly string[], locale: Locale): string {
  const and = { ca: "i", es: "y", en: "and" }[locale];
  const list = (items: string[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`);
  const months = [...new Set(days.map((d) => d.slice(5, 7)))];
  return list(
    months.map((mm) => {
      const name = MONTH_NAME[locale][mm];
      if (!name) throw new Error(`christmas-transport: no month name for ${mm}`);
      return `${list(days.filter((d) => d.slice(5, 7) === mm).map((d) => String(Number(d.slice(8, 10)))))} ${name}`;
    }),
  );
}

/** FGC's extra trains on the weekends before Christmas (19 Nov 2026 note). */
function fgcPreChristmas(locale: Locale): Block[] {
  const f = FGC_PRE_CHRISTMAS_2026;
  const days = daysByMonth(f.days, locale);
  const v = f.vallesExtra;
  const a = f.anoiaDouble;
  const note = { ca: "nota del Govern del 19 de novembre de 2026", es: "nota del Govern del 19 de noviembre de 2026", en: "Generalitat note of 19 November 2026" }[locale];
  return h2(
    { ca: "Abans de Nadal: més trens d'FGC els caps de setmana", es: "Antes de Navidad: más trenes de FGC los fines de semana", en: "Before Christmas: extra FGC trains at weekends" }[locale],
    {
      ca: `FGC reforça el servei els caps de setmana i el festiu abans de Nadal: el ${days}. A la línia Barcelona-Vallès hi afegeix ${v.trains} trens entre les ${v.from} i les ${v.to} (${v.s1} a l'S1 de Terrassa, ${v.s2} a l'S2 de Sabadell i ${v.l6} a l'L6 de Sarrià), i a la Llobregat-Anoia hi posa trens dobles, de ${a.cars} cotxes, entre les ${a.from} i les ${a.to} ([${note}](${f.url})). Segons FGC, el detall es pot consultar al seu web, a l'app i a les estacions.`,
      es: `FGC refuerza el servicio los fines de semana y el festivo antes de Navidad: el ${days}. En la línea Barcelona-Vallès añade ${v.trains} trenes entre las ${v.from} y las ${v.to} (${v.s1} en la S1 de Terrassa, ${v.s2} en la S2 de Sabadell y ${v.l6} en la L6 de Sarrià), y en la Llobregat-Anoia pone trenes dobles, de ${a.cars} coches, entre las ${a.from} y las ${a.to} ([${note}](${f.url})). Según FGC, el detalle se puede consultar en su web, en la app y en las estaciones.`,
      en: `FGC is running extra trains on the weekends and the holiday before Christmas: ${days}. On the Barcelona-Vallès line it adds ${v.trains} trains between ${v.from} and ${v.to} (${v.s1} on the S1 to Terrassa, ${v.s2} on the S2 to Sabadell and ${v.l6} on the L6 to Sarrià), and on the Llobregat-Anoia line it runs double, ${a.cars}-car trains between ${a.from} and ${a.to} ([${note}](${f.url})). FGC says the details are on its website, its app and at stations.`,
    }[locale],
  );
}

export function buildTransportBody(locale: Locale, announced: Record<OperatorKey, Announced | null> = ANNOUNCED_2026_27): Block[] {
  const L = <T,>(v: Record<Locale, T>) => v[locale];
  const anyOut = (Object.values(announced) as (Announced | null)[]).some(Boolean);
  const outOps = OPERATORS.filter((op) => announced[op.key]).map((op) => op.name);
  const outCount = outOps.length;
  /** "FGC", "FGC i Rodalies", "TMB, FGC i Rodalies": the operators with a 2026-27 notice, for the lead. */
  const outNames = Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((loc) => {
      const names = outOps.map((n) => n[loc].split(" (")[0]!);
      const and = { ca: "i", es: "y", en: "and" }[loc];
      return [loc, names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} ${and} ${names[names.length - 1]}`];
    }),
  ) as Record<Locale, string>;
  const eve = dayDate(DAYS.christmasEve, locale, false);
  const nye = dayDate(DAYS.newYearsEve, locale, false);
  const fgc = operatorByKey("fgc");
  const rod = operatorByKey("rodalies");
  const fgcSlot = announced.fgc;
  const fgcNye = fgcSlot?.days.newYearsEve;
  const rodSlot = announced.rodalies;
  const rodNye = rodSlot?.days.newYearsEve;
  /** "FGC, el 19 de novembre de 2026": the operators that have published this season, with the day. */
  const outSoFar = OPERATORS.filter((op) => announced[op.key])
    .map((op) => {
      const slot = announced[op.key]!;
      const day = slot.published ? { ca: `, el ${dateYear(slot.published, "ca")}`, es: `, el ${dateYear(slot.published, "es")}`, en: ` on ${dateYear(slot.published, "en")}` }[locale] : "";
      return `${op.name[locale].split(" (")[0]}${day}`;
    })
    .join("; ");

  const leadText = L({
    ca: `**Per Nadal i Cap d'Any 2026-27, el metro de Barcelona tanca a les 23:00 la Nit de Nadal (${eve}) i no tanca en tota la nit de Cap d'Any (${nye}), segons l'horari general de TMB.** ${anyOut ? `${outNames.ca} ja ${outCount > 1 ? "han" : "ha"} publicat els horaris d'aquest any (marcats amb 2026-27); per als altres, el del Nadal passat, amb l'any i ${PENDING.ca}.` : `Cap operador no ha publicat encara els horaris especials d'aquest any (${AS_OF.ca}): per al bus, el NitBus, Rodalies, FGC i el tram, aquí tens el que van fer el Nadal passat, amb l'any al costat i ${PENDING.ca}; els del 2026-27 els afegim el dia que surtin.`} El 2025, Rodalies i FGC van acabar el servei cap a les 23:00 la Nit de Nadal, i FGC i el tram van circular tota la nit de Cap d'Any.`,
    es: `**En Navidad y Nochevieja 2026-27, el metro de Barcelona cierra a las 23:00 en Nochebuena (${eve}) y no cierra en toda la noche de Fin de Año (${nye}), según el horario general de TMB.** ${anyOut ? `${outNames.es} ya ${outCount > 1 ? "han" : "ha"} publicado los horarios de este año (marcados con 2026-27); para los demás, el de la Navidad pasada, con el año y ${PENDING.es}.` : `Ningún operador ha publicado aún los horarios especiales de este año (${AS_OF.es}): para el bus, el NitBus, Rodalies, FGC y el tranvía, aquí tienes lo que hicieron la Navidad pasada, con el año al lado y ${PENDING.es}; los de 2026-27 los añadimos el día que salgan.`} En 2025, Rodalies y FGC terminaron el servicio hacia las 23:00 en Nochebuena, y FGC y el tranvía circularon toda la noche de Fin de Año.`,
    en: `**Over Christmas and New Year 2026-27, the Barcelona metro closes at 23:00 on Christmas Eve (${eve}) and runs all night on New Year's Eve (${nye}), according to TMB's standing timetable.** ${anyOut ? `${outNames.en} ${outCount > 1 ? "have" : "has"} published this year's hours (marked 2026-27); for the others, last Christmas's, with the year and ${PENDING.en}.` : `No operator has published this year's special hours yet (${AS_OF.en}): for buses, the NitBus, Rodalies, FGC and the tram, here is what they did last Christmas, with the year next to it and ${PENDING.en}; the 2026-27 hours go in the day they come out.`} In 2025 Rodalies and FGC stopped at about 23:00 on Christmas Eve, and FGC and the tram ran all night on New Year's Eve.`,
  });

  const keyItems = (["christmasEve", "christmas", "santEsteve", "newYearsEve", "newYear", "reis"] as DayKey[]).map((day) => {
    const metro = metroShort(DAYS[day], locale);
    const extra = (["rodalies", "fgc"] as const)
      .map((key) => {
        const name = operatorByKey(key).name[locale].split(" (")[0];
        const now = announced[key]?.short?.[day];
        if (now) return `${name} ${now[locale]} (2026-27)`;
        const f = operatorByKey(key).days[day];
        return f ? `${name} ${f.short[locale]} (${f.year})` : "";
      })
      .filter(Boolean);
    return {
      label: cap(`${DAY_NAME[day][locale]}, ${dayDate(DAYS[day], locale, false)}`),
      value: [`${L({ ca: "Metro", es: "Metro", en: "Metro" })} ${metro}`, ...extra].join("; "),
    };
  });

  const metroNote = L({
    ca: `Horari general de TMB (comprovat ${caEl(dateYear(TRANSPORT_NADAL_AS_OF, "ca"))}), aplicat als dies d'aquest any: mitjanit; les 2:00 els divendres i les vigílies de festiu; tota la nit els dissabtes i el 31 de desembre; les 23:00 el 24 de desembre. TMB confirma l'horari de Nadal al desembre (el 2025, el dia 23).`,
    es: `Horario general de TMB (comprobado el ${dateYear(TRANSPORT_NADAL_AS_OF, "es")}), aplicado a los días de este año: medianoche; las 2:00 los viernes y las vísperas de festivo; toda la noche los sábados y el 31 de diciembre; las 23:00 el 24 de diciembre. TMB confirma el horario de Navidad en diciembre (en 2025, el día 23).`,
    en: `TMB's standing timetable (checked ${dateYear(TRANSPORT_NADAL_AS_OF, "en")}) applied to this year's days: midnight; 2:00 on Fridays and nights before holidays; all night on Saturdays and 31 December; 23:00 on 24 December. TMB confirms its Christmas hours in December (on the 23rd in 2025).`,
  });

  const daySections: Block[] = [];
  const groups: { days: DayKey[]; heading: string }[] = [
    { days: ["christmasEve"], heading: dayHeading("christmasEve", locale) },
    { days: ["christmas", "santEsteve"], heading: L({ ca: `Nadal i Sant Esteve: ${dayDate(DAYS.christmas, "ca", false)} i ${dayDate(DAYS.santEsteve, "ca", false)}`, es: `Navidad y San Esteban: ${dayDate(DAYS.christmas, "es", false)} y ${dayDate(DAYS.santEsteve, "es", false)}`, en: `Christmas Day and Sant Esteve: ${dayDate(DAYS.christmas, "en", false)} and ${dayDate(DAYS.santEsteve, "en", false)}` }) },
    { days: ["newYearsEve"], heading: dayHeading("newYearsEve", locale) },
    { days: ["newYear"], heading: dayHeading("newYear", locale) },
    { days: ["reisEve", "reis"], heading: L({ ca: `Reis: ${dayDate(DAYS.reisEve, "ca", false)} i ${dayDate(DAYS.reis, "ca", false)}`, es: `Reyes: ${dayDate(DAYS.reisEve, "es", false)} y ${dayDate(DAYS.reis, "es", false)}`, en: `Three Kings: ${dayDate(DAYS.reisEve, "en", false)} and ${dayDate(DAYS.reis, "en", false)}` }) },
  ];
  for (const group of groups) {
    daySections.push({ type: "heading", level: 2, text: group.heading } as Block);
    for (const day of group.days) {
      const holiday = holidayOn(DAYS[day]);
      const kind = holiday
        ? L({ ca: `festiu a tot Catalunya (${holiday.name.ca})`, es: `festivo en toda Cataluña (${holiday.name.es})`, en: `public holiday across Catalonia (${holiday.name.en})` })
        : L({ ca: "dia feiner", es: "día laborable", en: "working day" });
      if (group.days.length > 1) daySections.push({ type: "heading", level: 3, text: cap(`${DAY_NAME[day][locale]}, ${dayDate(DAYS[day], locale, false)}`) } as Block);
      daySections.push(...paras(`${cap(kind)}.`));
      daySections.push(list(...dayItems(day, locale, announced)));
      daySections.push(...paras(...dayExtra(day, locale)));
    }
  }

  const noticeTable = table(
    L({ ca: "Quan van publicar els horaris de Nadal el 2025 i on sortiran els del 2026-27", es: "Cuándo publicaron los horarios de Navidad en 2025 y dónde saldrán los de 2026-27", en: "When the operators published their Christmas hours in 2025, and where 2026-27's will appear" }),
    L({ ca: ["Operador", "Avís del 2025", "On es publica", "2026-27"], es: ["Operador", "Aviso de 2025", "Dónde se publica", "2026-27"], en: ["Operator", "2025 notice", "Where it appears", "2026-27"] }),
    noticeRows(locale),
    L({ ca: `Comprovat ${caEl(dateYear(TRANSPORT_NADAL_AS_OF, "ca"))}.`, es: `Comprobado el ${dateYear(TRANSPORT_NADAL_AS_OF, "es")}.`, en: `Checked on ${dateYear(TRANSPORT_NADAL_AS_OF, "en")}.` }),
  );

  return [
    lead(leadText),
    keyFacts(L({ ca: "Metro i trens per Nadal i Cap d'Any, d'un cop d'ull", es: "Metro y trenes en Navidad y Nochevieja, de un vistazo", en: "Metro and trains over Christmas and New Year at a glance" }), keyItems),
    callout(
      "official",
      L({ ca: "Com tractem els horaris", es: "Cómo tratamos los horarios", en: "How we handle the hours" }),
      L({
        ca: "El metro i el tram tenen un horari general publicat que preveu el 24 i el 31 de desembre: l'apliquem als dies d'aquest any. Per a la resta, només donem un horari del 2026-27 quan l'ha publicat l'operador; fins aleshores, el del Nadal passat, sempre amb l'any i com a per confirmar. Cada operador pot canviar-lo amb poc avís: el mateix dia, mira'n els avisos.",
        es: "El metro y el tranvía tienen un horario general publicado que prevé el 24 y el 31 de diciembre: lo aplicamos a los días de este año. Para el resto, solo damos un horario de 2026-27 cuando lo ha publicado el operador; hasta entonces, el de la Navidad pasada, siempre con el año y como por confirmar. Cada operador puede cambiarlo con poco aviso: el mismo día, mira sus avisos.",
        en: "The metro and the tram publish a standing timetable that covers 24 and 31 December: we apply it to this year's days. For everything else we only give a 2026-27 time once the operator has published it; until then, last Christmas's, always with its year and marked to be confirmed. Any operator can change its hours at short notice: on the day, check its notices.",
      }),
    ),
    ...h2(
      L({ ca: "Horari del metro de Barcelona per Nadal, Cap d'Any i Reis 2026-27", es: "Horario del metro de Barcelona en Navidad, Nochevieja y Reyes 2026-27", en: "Barcelona metro hours over Christmas, New Year and Reis 2026-27" }),
      L({
        ca: `Aquest any el calendari canvia respecte del 2025: la Nit de Nadal i la de Cap d'Any cauen en dijous, Sant Esteve en dissabte (el metro no tanca la nit del dissabte) i l'1 de gener en divendres (tanca a les 2:00). La resta de dies, l'horari de cada nit és a ${b2link("hours", "ca", "l'horari del metro de Barcelona")}.`,
        es: `Este año el calendario cambia respecto a 2025: Nochebuena y Nochevieja caen en jueves, San Esteban en sábado (el metro no cierra la noche del sábado) y el 1 de enero en viernes (cierra a las 2:00). El resto de días, el horario de cada noche está en ${b2link("hours", "es", "el horario del metro de Barcelona")}.`,
        en: `The calendar differs from 2025: Christmas Eve and New Year's Eve fall on Thursdays, Sant Esteve on a Saturday (the metro runs all Saturday night) and 1 January on a Friday (it closes at 2:00). For the rest of the year, each night's hours are in ${b2link("hours", "en", "Barcelona metro hours")}.`,
      }),
    ),
    table(
      L({ ca: "El metro de Barcelona per Nadal, Cap d'Any i Reis (2026-27)", es: "El metro de Barcelona en Navidad, Nochevieja y Reyes (2026-27)", en: "Barcelona metro over Christmas, New Year and Reis (2026-27)" }),
      L({ ca: ["Dia", "Tipus de dia", "Metro"], es: ["Día", "Tipo de día", "Metro"], en: ["Day", "Type of day", "Metro"] }),
      metroRows(locale, TRANSPORT_DAYS.map((d) => DAYS[d])),
      metroNote,
    ),
    ...h2(
      L({ ca: "Què funciona cada dia: metro, bus, NitBus, Rodalies, FGC i tram", es: "Qué funciona cada día: metro, bus, NitBus, Rodalies, FGC y tranvía", en: "What runs each day: metro, buses, NitBus, Rodalies, FGC and tram" }),
      L({
        ca: "Cada servei, dia a dia, en una taula. Al costat de cada horari hi ha d'on surt: l'horari general de l'operador, el que ja ha publicat per a aquest Nadal (2026-27) o el que va fer el Nadal passat (amb l'any). Sota la taula, el detall de cada dia amb les fonts.",
        es: "Cada servicio, día a día, en una tabla. Junto a cada horario está de dónde sale: el horario general del operador, lo que ya ha publicado para esta Navidad (2026-27) o lo que hizo la Navidad pasada (con el año). Debajo de la tabla, el detalle de cada día con las fuentes.",
        en: "Every service, day by day, in one table. Each entry says where it comes from: the operator's standing timetable, what it has already published for this Christmas (2026-27) or what it did last Christmas (with the year). Below the table, each day in detail with its sources.",
      }),
    ),
    table(
      L({ ca: "Transport a Barcelona per Nadal, Cap d'Any i Reis 2026-27, dia a dia", es: "Transporte en Barcelona en Navidad, Nochevieja y Reyes 2026-27, día a día", en: "Barcelona transport over Christmas, New Year and Reis 2026-27, day by day" }),
      [L({ ca: "Dia", es: "Día", en: "Day" }), ...TABLE_KEYS.map((key) => operatorByKey(key).name[locale].split(" (")[0]!)],
      glanceRows(locale, announced),
      `${TABLE_NOTE[locale]} ${L({ ca: "Comprovat el", es: "Comprobado el", en: "Checked on" })} ${dateYear(TRANSPORT_NADAL_AS_OF, locale)}.`,
    ),
    ...fgcPreChristmas(locale),
    ...daySections,
    ...trafficBlocks("christmas", locale),
    ...h2(
      L({ ca: "Quan es publiquen els horaris del 2026-27?", es: "¿Cuándo se publican los horarios de 2026-27?", en: "When do the 2026-27 hours come out?" }),
      L({
        ca: `Cada operador publica el seu avís entre finals de novembre i la vigília de Nadal. El 2025, l'ATM (la nota conjunta del NitBus, el tram i FGC) va sortir el ${dateYear("2025-12-05", "ca")}, Rodalies el ${dateYear(rod.notices[0]!.published, "ca")}, FGC el ${dateYear(fgc.notices[0]!.published, "ca")} i TMB el ${dateYear(PAST.tmbChristmas2025.published, "ca")} (i el ${dateYear("2025-12-30", "ca")} per a Cap d'Any).${outSoFar ? ` Aquest any ja ho ha fet: ${outSoFar}; la resta, encara no (${AS_OF.ca}).` : ""} Revisem cada font i actualitzem aquesta pàgina el dia que surt.`,
        es: `Cada operador publica su aviso entre finales de noviembre y la víspera de Navidad. En 2025, la ATM (la nota conjunta del NitBus, el tranvía y FGC) salió el ${dateYear("2025-12-05", "es")}, Rodalies el ${dateYear(rod.notices[0]!.published, "es")}, FGC el ${dateYear(fgc.notices[0]!.published, "es")} y TMB el ${dateYear(PAST.tmbChristmas2025.published, "es")} (y el ${dateYear("2025-12-30", "es")} para Nochevieja).${outSoFar ? ` Este año ya lo ha hecho: ${outSoFar}; el resto, aún no (${AS_OF.es}).` : ""} Revisamos cada fuente y actualizamos esta página el día que sale.`,
        en: `Each operator publishes its notice between late November and Christmas Eve. In 2025 the ATM (the joint note covering the NitBus, the tram and FGC) came out on ${dateYear("2025-12-05", "en")}, Rodalies on ${dateYear(rod.notices[0]!.published, "en")}, FGC on ${dateYear(fgc.notices[0]!.published, "en")} and TMB on ${dateYear(PAST.tmbChristmas2025.published, "en")} (and on ${dateYear("2025-12-30", "en")} for New Year's Eve).${outSoFar ? ` This year so far: ${outSoFar}; the others, not yet (${AS_OF.en}).` : ""} We check each source and update this page the day it comes out.`,
      }),
    ),
    noticeTable,
    ...paras(
      L({
        ca: "**Què no hi trobaràs.** Els horaris dels autobusos metropolitans de dia de l'AMB aquests dies (la nota de l'ATM del 2025 no els donava) i el que farà Rodalies la nit de Cap d'Any: el 2025 no va anunciar cap servei especial. Si hi ha vaga i serveis mínims, mira " + b2link("strikes", "ca", "què funciona els dies de vaga") + ".",
        es: "**Qué no encontrarás.** Los horarios de los autobuses metropolitanos de día del AMB estos días (la nota de la ATM de 2025 no los daba) y lo que hará Rodalies la noche de Fin de Año: en 2025 no anunció ningún servicio especial. Si hay huelga con servicios mínimos, mira " + b2link("strikes", "es", "qué funciona los días de huelga") + ".",
        en: "**What is not here.** AMB's daytime metropolitan bus hours on these days (the 2025 ATM note did not give them) and what Rodalies will run on New Year's Eve: in 2025 it announced no special service. If a strike brings minimum services, see " + b2link("strikes", "en", "what runs on strike days") + ".",
      }),
    ),
    faq([
      {
        question: L({ ca: "Fins a quina hora funciona el metro la Nit de Nadal?", es: "¿Hasta qué hora funciona el metro en Nochebuena?", en: "What time does the Barcelona metro close on Christmas Eve?" }),
        answer: L({
          ca: `Fins a les 23:00: és l'horari general de TMB per al 24 de desembre, que aquest any cau en ${eve.split(" ")[0]}. El 2025 els autobusos de TMB van fer l'última sortida a les 22:00.`,
          es: `Hasta las 23:00: es el horario general de TMB para el 24 de diciembre, que este año cae en ${eve.split(" ")[0]}. En 2025 los autobuses de TMB hicieron la última salida a las 22:00.`,
          en: `Until 23:00: that is TMB's standing timetable for 24 December, a ${eve.split(" ")[0]} this year. In 2025 TMB's last buses left at 22:00.`,
        }),
      },
      {
        question: L({ ca: "El metro de Barcelona funciona tota la nit de Cap d'Any?", es: "¿El metro de Barcelona funciona toda la noche en Nochevieja?", en: "Does the Barcelona metro run all night on New Year's Eve?" }),
        answer: L({
          ca: "Sí. L'horari general de TMB preveu servei continu la nit del 31 de desembre. El 2025 va funcionar 43 hores seguides, des de les 5:00 del 31 fins a la mitjanit de l'1 de gener; el 2026-27, l'1 de gener cau en divendres, i els divendres l'horari general arriba fins a les 2:00.",
          es: "Sí. El horario general de TMB prevé servicio continuo la noche del 31 de diciembre. En 2025 funcionó 43 horas seguidas, desde las 5:00 del 31 hasta la medianoche del 1 de enero; en 2026-27, el 1 de enero cae en viernes, y los viernes el horario general llega hasta las 2:00.",
          en: "Yes. TMB's standing timetable has continuous service on the night of 31 December. In 2025 it ran for 43 hours non-stop, from 5:00 on the 31st to midnight on 1 January; this time 1 January is a Friday, and on Fridays the standing timetable runs to 2:00.",
        }),
      },
      {
        question: L({ ca: "Quins trens d'FGC funcionen tota la nit de Cap d'Any?", es: "¿Qué trenes de FGC funcionan toda la noche de Fin de Año?", en: "Which FGC trains run all night on New Year's Eve?" }),
        answer: fgcNye
          ? L({
              ca: `El 2026-27, FGC ja ho ha anunciat: ${fgcNye.ca} ([nota ${caDel(dateYear(fgcSlot!.published ?? fgcSlot!.read, "ca"))}](${fgcSlot!.url})); les freqüències encara no les ha donat. El 2025 ${fgc.days.newYearsEve!.text.ca}.`,
              es: `En 2026-27, FGC ya lo ha anunciado: ${fgcNye.es} ([nota del ${dateYear(fgcSlot!.published ?? fgcSlot!.read, "es")}](${fgcSlot!.url})); las frecuencias aún no las ha dado. En 2025 ${fgc.days.newYearsEve!.text.es}.`,
              en: `For 2026-27 FGC has already announced it: ${fgcNye.en} ([note of ${dateYear(fgcSlot!.published ?? fgcSlot!.read, "en")}](${fgcSlot!.url})); it has not given the frequencies yet. In 2025 ${fgc.days.newYearsEve!.text.en}.`,
            })
          : L({
              ca: `El 2025, les línies S1 (Terrassa), S2 (Sabadell), L6, L7, L12 i L8 i el Funicular de Vallvidrera; FGC diu que ho fa "com és habitual". Les freqüències són a la secció de Cap d'Any. El 2026-27, ${PENDING.ca}.`,
              es: `En 2025, las líneas S1 (Terrassa), S2 (Sabadell), L6, L7, L12 y L8 y el Funicular de Vallvidrera; FGC dice que lo hace "como es habitual". Las frecuencias están en la sección de Nochevieja. En 2026-27, ${PENDING.es}.`,
              en: `In 2025, lines S1 (Terrassa), S2 (Sabadell), L6, L7, L12 and L8 and the Vallvidrera funicular; FGC calls it its usual New Year's Eve service. The frequencies are in the New Year's Eve section. For 2026-27, ${PENDING.en}.`,
            }),
      },
      {
        question: L({ ca: "Hi ha trens de Rodalies la nit de Cap d'Any?", es: "¿Hay trenes de Rodalies la noche de Fin de Año?", en: "Do Rodalies trains run all night on New Year's Eve?" }),
        answer: rodNye
          ? L({ ca: `El 2026-27: ${rodNye.ca} ([font](${rodSlot!.url})).`, es: `En 2026-27: ${rodNye.es} ([fuente](${rodSlot!.url})).`, en: `For 2026-27: ${rodNye.en} ([source](${rodSlot!.url})).` })
          : L({
              ca: `Rodalies no ha anunciat cap servei especial per a aquesta nit (${AS_OF.ca}), i el 2025 tampoc: el seu avís de Nadal només parlava del 24 i el 25 de desembre i dels horaris de festiu del 26 i de l'1 i el 6 de gener. Aquella nit, el que sí circula tota la nit és el metro (horari general de TMB)${fgcNye ? " i FGC a les línies S1, S2, L6, L7, L12 i L8 (FGC, 2026-27)" : ""}.`,
              es: `Rodalies no ha anunciado ningún servicio especial para esa noche (${AS_OF.es}), y en 2025 tampoco: su aviso de Navidad solo hablaba del 24 y el 25 de diciembre y de los horarios de festivo del 26 y del 1 y el 6 de enero. Esa noche, lo que sí circula toda la noche es el metro (horario general de TMB)${fgcNye ? " y FGC en las líneas S1, S2, L6, L7, L12 y L8 (FGC, 2026-27)" : ""}.`,
              en: `Rodalies has announced no special service for that night (${AS_OF.en}), and it announced none in 2025 either: its Christmas notice covered only 24 and 25 December and the holiday timetables on 26 December and 1 and 6 January. What does run all night is the metro (TMB's standing timetable)${fgcNye ? " and FGC on lines S1, S2, L6, L7, L12 and L8 (FGC, 2026-27)" : ""}.`,
            }),
      },
      {
        question: L({ ca: "Hi ha metro tota la nit per Sant Esteve, el 26 de desembre?", es: "¿Hay metro toda la noche en San Esteban, el 26 de diciembre?", en: "Does the metro run all night on 26 December (Sant Esteve)?" }),
        answer: L({
          ca: `Segons l'horari general de TMB, el ${dayDate(DAYS.santEsteve, "ca", false)} el metro ${metroLine(DAYS.santEsteve, "ca")}${weekdayIndex(DAYS.santEsteve) === 6 ? ", com cada dissabte" : ""}. El 2025, que Sant Esteve va caure en divendres, va funcionar de 5:00 a 2:00. TMB confirma l'horari de Nadal al desembre.`,
          es: `Según el horario general de TMB, el ${dayDate(DAYS.santEsteve, "es", false)} el metro ${metroLine(DAYS.santEsteve, "es")}${weekdayIndex(DAYS.santEsteve) === 6 ? ", como cada sábado" : ""}. En 2025, cuando San Esteban cayó en viernes, funcionó de 5:00 a 2:00. TMB confirma el horario de Navidad en diciembre.`,
          en: `Under TMB's standing timetable, on ${dayDate(DAYS.santEsteve, "en", false)} the metro ${metroLine(DAYS.santEsteve, "en")}${weekdayIndex(DAYS.santEsteve) === 6 ? ", as on every Saturday" : ""}. In 2025, when Sant Esteve fell on a Friday, it ran from 5:00 to 2:00. TMB confirms its Christmas hours in December.`,
        }),
      },
      {
        question: L({ ca: "Fins a quina hora hi ha metro l'1 de gener?", es: "¿Hasta qué hora hay metro el 1 de enero?", en: "Until what time does the metro run on 1 January?" }),
        answer: L({
          ca: `Segons l'horari general de TMB, el ${dayDate(DAYS.newYear, "ca", false)} el metro ${metroLine(DAYS.newYear, "ca")}. El 2026, que l'1 de gener va caure en dijous, va tancar a mitjanit, després de 43 hores seguides.`,
          es: `Según el horario general de TMB, el ${dayDate(DAYS.newYear, "es", false)} el metro ${metroLine(DAYS.newYear, "es")}. En 2026, cuando el 1 de enero cayó en jueves, cerró a medianoche, tras 43 horas seguidas.`,
          en: `Under TMB's standing timetable, on ${dayDate(DAYS.newYear, "en", false)} the metro ${metroLine(DAYS.newYear, "en")}. In 2026, when 1 January was a Thursday, it closed at midnight after 43 hours non-stop.`,
        }),
      },
      {
        question: L({ ca: "Quin horari fa el metro el 5 i el 6 de gener?", es: "¿Qué horario tiene el metro el 5 y el 6 de enero?", en: "What are the metro hours on 5 and 6 January?" }),
        answer: L({
          ca: `Segons l'horari general de TMB, el ${dayDate(DAYS.reisEve, "ca", false)}, dia de la cavalcada i vigília de festiu, el metro ${metroLine(DAYS.reisEve, "ca")}, i el ${dayDate(DAYS.reis, "ca", false)}, Reis, ${metroLine(DAYS.reis, "ca")}. El 2026, el dia de la cavalcada TMB hi va posar més trens a partir de les ${TRANSPORT_2026.reinforcedFrom}.`,
          es: `Según el horario general de TMB, el ${dayDate(DAYS.reisEve, "es", false)}, día de la cabalgata y víspera de festivo, el metro ${metroLine(DAYS.reisEve, "es")}, y el ${dayDate(DAYS.reis, "es", false)}, Reyes, ${metroLine(DAYS.reis, "es")}. En 2026, el día de la cabalgata TMB puso más trenes a partir de las ${TRANSPORT_2026.reinforcedFrom}.`,
          en: `Under TMB's standing timetable, on ${dayDate(DAYS.reisEve, "en", false)}, the day of the parade and the eve of a holiday, the metro ${metroLine(DAYS.reisEve, "en")}, and on ${dayDate(DAYS.reis, "en", false)}, Three Kings' Day, it ${metroLine(DAYS.reis, "en")}. In 2026 TMB added trains from ${TRANSPORT_2026.reinforcedFrom} on the day of the parade.`,
        }),
      },
      {
        question: L({ ca: "Hi ha Rodalies la Nit de Nadal i el dia de Nadal?", es: "¿Hay Rodalies en Nochebuena y el día de Navidad?", en: "Do Rodalies trains run on Christmas Eve and Christmas Day?" }),
        answer: L({
          ca: `El 24 de desembre de 2025 el servei es va reduir a totes les línies i va acabar cap a les 23:00, i el dia de Nadal va començar cap a les 7:00. El 26 de desembre i l'1 i el 6 de gener va circular amb horari de festiu. El 2026-27, ${PENDING.ca}.`,
          es: `El 24 de diciembre de 2025 el servicio se redujo en todas las líneas y terminó hacia las 23:00, y el día de Navidad empezó hacia las 7:00. El 26 de diciembre y el 1 y el 6 de enero circuló con horario de festivo. En 2026-27, ${PENDING.es}.`,
          en: `On 24 December 2025 service was reduced on every line and ended at about 23:00, and on Christmas Day it started at about 7:00. On 26 December and 1 and 6 January it ran its holiday timetable. For 2026-27, ${PENDING.en}.`,
        }),
      },
      {
        question: L({ ca: "Funciona el NitBus la Nit de Nadal i la de Cap d'Any?", es: "¿Funciona el NitBus en Nochebuena y Nochevieja?", en: "Does the NitBus run on Christmas Eve and New Year's Eve?" }),
        answer: L({
          ca: "El 2025, sí: les dues nits va fer el servei habitual, cada 20 minuts a totes les línies durant tota la nit, segons l'ATM. El 2026-27, per confirmar.",
          es: "En 2025, sí: las dos noches hizo el servicio habitual, cada 20 minutos en todas las líneas durante toda la noche, según la ATM. En 2026-27, por confirmar.",
          en: "In 2025 it did: on both nights it ran its usual service, every 20 minutes on every line all night, according to the ATM. For 2026-27, to be confirmed.",
        }),
      },
      {
        question: L({ ca: "Funciona el metro el dia de Nadal?", es: "¿Funciona el metro el día de Navidad?", en: "Is the Barcelona metro open on Christmas Day?" }),
        answer: L({
          ca: `Sí. ${cap(dayDate(DAYS.christmas, "ca", false))}, segons l'horari general de TMB, ${metroLine(DAYS.christmas, "ca")}. El 2025 va funcionar de 5:00 a 2:00.`,
          es: `Sí. El ${dayDate(DAYS.christmas, "es", false)}, según el horario general de TMB, ${metroLine(DAYS.christmas, "es")}. En 2025 funcionó de 5:00 a 2:00.`,
          en: `Yes. On ${dayDate(DAYS.christmas, "en", false)}, under TMB's standing timetable, it ${metroLine(DAYS.christmas, "en")}. In 2025 it ran from 5:00 to 2:00.`,
        }),
      },
      {
        question: L({ ca: "Quan publiquen TMB, Rodalies i FGC els horaris de Nadal 2026?", es: "¿Cuándo publican TMB, Rodalies y FGC los horarios de Navidad 2026?", en: "When do TMB, Rodalies and FGC publish their Christmas 2026 hours?" }),
        answer: L({
          ca: `El 2025, l'ATM el ${dateYear("2025-12-05", "ca")}, Rodalies el ${dateYear(rod.notices[0]!.published, "ca")}, FGC el ${dateYear(fgc.notices[0]!.published, "ca")} i TMB el ${dateYear(PAST.tmbChristmas2025.published, "ca")}.${outSoFar ? ` Aquest any ja ho ha fet: ${outSoFar}.` : ""} Ho afegim aquí el dia que surten.`,
          es: `En 2025, la ATM el ${dateYear("2025-12-05", "es")}, Rodalies el ${dateYear(rod.notices[0]!.published, "es")}, FGC el ${dateYear(fgc.notices[0]!.published, "es")} y TMB el ${dateYear(PAST.tmbChristmas2025.published, "es")}.${outSoFar ? ` Este año ya lo ha hecho: ${outSoFar}.` : ""} Lo añadimos aquí el día que salen.`,
          en: `In 2025: the ATM on ${dateYear("2025-12-05", "en")}, Rodalies on ${dateYear(rod.notices[0]!.published, "en")}, FGC on ${dateYear(fgc.notices[0]!.published, "en")} and TMB on ${dateYear(PAST.tmbChristmas2025.published, "en")}.${outSoFar ? ` Published this year so far: ${outSoFar}.` : ""} We add them here the day they come out.`,
        }),
      },
    ]),
    ...paras(verifiedLine(locale, TRANSPORT_NADAL_AS_OF)),
    ...b2Related(RELATED, locale),
  ].filter((block) => !(block.type === "paragraph" && !(block as { text: string }).text));

}

/* -------------------------------------------------------------------------- */
/* The article                                                                */
/* -------------------------------------------------------------------------- */

function transportSources(announced: Record<OperatorKey, Announced | null> = ANNOUNCED_2026_27): B2Source[] {
  const out: B2Source[] = [];
  const seen = new Set<string>();
  const push = (s: B2Source) => {
    if (seen.has(s.url)) return;
    seen.add(s.url);
    out.push(s);
  };
  for (const op of OPERATORS) {
    const slot = announced[op.key];
    if (slot) push({ name: `${op.name.ca}: horaris de Nadal 2026-27`, url: slot.url, publisher: op.notices[0]?.publisher ?? op.name.ca });
  }
  push({ name: "Horaris de metro, bus i funicular de Montjuïc", url: U.tmbHours, publisher: "TMB" });
  push({ name: "Preguntes freqüents (horaris del TRAM)", url: U.tramFaq, publisher: "TRAM" });
  for (const op of OPERATORS) for (const n of op.notices) push({ name: n.name, url: n.url, publisher: n.publisher });
  push({ name: "Dispositiu especial de transport públic (Nadal 2025)", url: U.bcnChristmasTransport, publisher: "Ajuntament de Barcelona" });
  push({ name: "Quins dies són festius a la línia Barcelona-Vallès?", url: U.fgcHolidaysBV, publisher: "FGC" });
  push({ name: "Quins dies són festius a la línia Llobregat-Anoia?", url: U.fgcHolidaysLA, publisher: "FGC" });
  return out;
}

/** The metro-hours guide's hero, typed here (hours.ts does not import this module); a test holds it equal to HOURS. */
const HOURS_HERO = {
  key: "horaris-metro-catalunya-l1",
  alt: {
    ca: "Andana de la línia 1 a l'estació de Catalunya, amb un tren arribant",
    es: "Andén de la línea 1 en la estación de Catalunya, con un tren llegando",
    en: "Line 1 platform at Catalunya station, with a train pulling in",
  },
  caption: {
    ca: "El metro tanca a mitjanit entre setmana i no tanca la nit del dissabte.",
    es: "El metro cierra a medianoche entre semana y no cierra la noche del sábado.",
    en: "The metro closes at midnight on weeknights and runs all night on Saturdays.",
  },
} as const;

export const CHRISTMAS_TRANSPORT: B2Article = {
  key: "christmasTransport",
  entryKey: "guide-barcelona-transport-christmas-new-year",
  categoryKey: "public-services",
  sources: [...transportSources(), ...trafficSources("christmas")],
  heroKey: HOURS_HERO.key,
  heroAlt: { ...HOURS_HERO.alt },
  heroCaption: { ...HOURS_HERO.caption },
  verifiedAt: TRANSPORT_NADAL_AS_OF,
  publishedAt: "2026-11-05T13:00:00+01:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [locale, { ...TRANSPORT_NADAL_META[locale], blocks: buildTransportBody(locale) }]),
  ) as B2Article["editions"],
};

/**
 * One body sentence for the New Year's Eve and metro-hours guides, linking
 * here (their titles and descriptions are not touched).
 */
export function christmasTransportMention(locale: Locale): string {
  return {
    ca: `Bus, NitBus, Rodalies, FGC i tram, dia a dia del 24 de desembre al 6 de gener: ${b2link("christmasTransport", "ca", "transport per Nadal i Cap d'Any 2026-27")}.`,
    es: `Bus, NitBus, Rodalies, FGC y tranvía, día a día del 24 de diciembre al 6 de enero: ${b2link("christmasTransport", "es", "transporte en Navidad y Nochevieja 2026-27")}.`,
    en: `Buses, NitBus, Rodalies, FGC and the tram, day by day from 24 December to 6 January: ${b2link("christmasTransport", "en", "public transport at Christmas and New Year 2026-27")}.`,
  }[locale];
}

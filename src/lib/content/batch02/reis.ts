import type { Block } from "@/lib/content/blocks";
import { addDays, holidayOn, weekdayIndex } from "@/lib/content/holidays/calendar";
import { CATALONIA_HOLIDAYS, SOURCES as HOLIDAY_SOURCES_2027 } from "@/lib/content/holidays/payload";
import { metroDay } from "@/lib/content/metro/tonight";
import { PATHS as TOOL_PATHS } from "@/lib/content/home-tools";
import { SCHOOL_SOURCE, SCHOOL_YEARS } from "@/lib/content/school/calendar";
import type { Locale } from "@/lib/i18n/config";

import { calendarLine } from "./christmas-season-links";
import { DAYS, PAST, PROGRAMME_2026_27, dateYear, dayDate, elDateYear } from "./festive";
import { townPath as fairsTownPath } from "@/lib/programmatic/christmas-fairs/paths";
import { shortDate } from "@/lib/content/holidays/calendar";
import { REIS_TOWNS, REIS_TOWNS_AS_OF, REIS_TOWNS_LEFT_OUT, type ReisTown } from "./reis-towns";
import {
  B2_TITLES,
  b2Related,
  b2link,
  callout,
  faq,
  h2,
  h3,
  keyFacts,
  lead,
  paras,
  table,
  verifiedLine,
  type B2Article,
  type B2Key,
  type B2Source,
} from "./shared";
import { OPENING_2027, SHOPS } from "./shops";
import { caAl, caDel, caEl } from "@/lib/programmatic/holidays/format";

/**
 * Cavalcada de Reis 2027: the Three Kings parade in Barcelona and in the
 * larger towns of Catalonia, on year-free URLs (the same pages serve every
 * January) with the year in the titles.
 *
 * Why a page of its own: until now the parade was one sentence in three
 * pages (Christmas in Barcelona and New Year's Eve through
 * `cavalcadaSentence`, Barcelona in December as a "still to be announced"
 * item, Christmas traditions in its "Cap d'Any i Reis" section). None of them
 * could carry a route, a timetable or other towns, and "cabalgata reyes
 * barcelona 2027 recorrido horario" or "cavalcada reis girona 2027" want
 * exactly that. Those pages now link here (group `reis-2027-links`).
 *
 * Every fact was read on 31 Oct 2026 on the council's own pages
 * (research_notes/reis-2027.md): Barcelona's press notes of 12 Nov 2025 and
 * 2 Jan 2026, its 2026 press dossier, its Christmas and Cultura Popular pages
 * and TMB's note of 5 Jan 2026; the councils of Girona, Lleida (La Paeria),
 * Tarragona, Reus, Sabadell, Mataró, Badalona and Igualada; and the DOGC
 * (Acord GOV/166/2016, Igualada's festival of national heritage interest).
 * Terrassa is left out: terrassa.cat answered every request with a bot
 * challenge, so nothing of it could be read. On that day no council had
 * published a 2027 time or route; Mataró (30 Oct 2026) and Badalona (13 Oct
 * 2026) had confirmed the date, 5 January 2027.
 *
 * Dates are not typed twice: 6 January comes from Ordre EMT/52/2026
 * (holidays/payload.ts), the parade day is the day before it, the school
 * holidays from Ordre EDF/66/2026 (school/calendar.ts), the shop days from
 * Ordre EMT/89/2026 (shops.ts OPENING_2027), Barcelona's 2025 programme and
 * 2026 route dates from festive.ts PAST.
 *
 * HOW TO UPDATE:
 *  - Barcelona publishes (in 2025: programme with arrival and start time on
 *    12 Nov, full route and passing times on 2 Jan): fill
 *    ANNOUNCED_2027.barcelona with what the council's page says (date, time,
 *    and whatever of arrival, start, end, route and stops it gives), its URL
 *    and the read date; fill festive.ts ANNOUNCED_2026.cavalcada with the
 *    same date, time and URL (a test holds the two together); move
 *    REIS_AS_OF to the check date; run the tests; deploy; publish
 *    `?only=reis-2027` (and `?only=christmas-bcn`, `?only=nye` and
 *    `?only=barcelona-december`, which read festive.ts's cavalcada). Title,
 *    description, lead, key facts, route table and FAQ switch by themselves;
 *    the timetable moves to 2027 once `stops` is filled. Fill again when the
 *    route comes out (in place: same object, more fields, new URL and read).
 *  - A town publishes: fill ANNOUNCED_2027.towns[key] the same way (its
 *    council's host only), move REIS_AS_OF, test, deploy, `?only=reis-2027`.
 *  - From 7 January 2027 the test "the Barcelona 2027 slot is filled after
 *    the parade" fails while ANNOUNCED_2027.barcelona is still null.
 *
 * 3 Nov 2026 (Christmas cluster refresh): Barcelona re-read (press room
 * "reis" tag and "cavalcada" search, latest 11 Jan 2026; the parade page
 * still "Cavalcada de Reis 2026"): slot stays null. Igualada: the council's
 * Festa de Reis page is yearless ("Dia 5 de gener A partir de les 6 de la
 * tarda"); the Generalitat's cultural agenda posted the 2027 Festa de Reis
 * that day (activity 2026110300017: cavalcada 5 Jan at 18 h, Pg. Verdaguer to
 * Pl. Castells), but this slot takes the council's own host only, so it stays
 * null until igualada.cat publishes. The other towns were not re-read, so
 * REIS_AS_OF stays. The traditions paragraph now links the Christmas markets
 * guide and the living nativities.
 *
 * 5 Nov 2026 (towns 8 -> 21): thirteen more councils' 2026 parades from
 * their own sites, in reis-towns.ts (Terrassa, Sant Cugat, Rubí, Granollers,
 * Mollet, L'Hospitalet, Cornellà, Sant Boi, El Prat, Castelldefels, Manresa,
 * Vic, Figueres); Santa Coloma, Viladecans and Vilanova i la Geltrú are named
 * as left out, with the reason. The towns table and sections list all of them
 * in alphabetical order; 2027 is "per confirmar" with a link to where each
 * council will publish. Why one page and not a hub: reis-towns.ts header.
 * Barcelona, Badalona, Girona, Lleida, Tarragona, Reus, Sabadell, Mataró and
 * Igualada re-read the same day: no 2027 time or route anywhere; Barcelona
 * has opened sign-ups for people taking part in the 2027 parade
 * (BARCELONA_NEWS_2027), so REIS_AS_OF moves to 5 Nov. Title and description
 * untouched (the ES edition ranks at ~5 for the generic 2027 queries). A test
 * fails from 22 Dec 2026, and again from 2 Jan 2027, until the councils are
 * re-read (reis-towns.ts REIS_REREAD_BY). The 5-6 January transport line now
 * links the Christmas transport page.
 *
 * 21 Nov 2026 (December events cluster): every council re-read. Three have
 * published 2027: Sabadell (its new web.sabadell.cat agenda, north to south,
 * 18:00-21:00), Reus (Christmas campaign note of 18 Nov: arrival 16:30,
 * parade 18:30) and Granollers (programme "2026 - 2027", reis-towns.ts). The
 * old Sabadell page answers 404: `gone` keeps its 2026 facts with the read
 * date, unlinked. Barcelona: still nothing (press room tags "nadal-2026" and
 * "reis", searches "cap d'any" and "cavalcada", barcelona.cat/nadal still
 * "Nadal 2025"); sign-ups close 23 Nov (SIGNUPS_CLOSED switches the wording
 * at the next re-read). New query-worded FAQ: "Quan és la Cavalcada de Reis
 * 2027?", when Barcelona publishes, how to take part, and Sabadell, Terrassa,
 * Badalona and L'Hospitalet in one answer. Title, description and lead
 * wording untouched (window to 28 Nov); only the lead's check date moves.
 * Re-read checkpoints: reis-towns.ts REIS_REREAD_BY (1, 15, 22 Dec, 2 Jan).
 *
 * 25 Nov 2026: every council and Barcelona's press room re-read (reis-towns.ts
 * header lists what is new). No new time or route: Sabadell, Reus and
 * Granollers unchanged. Barcelona: still nothing (press room tag "reis",
 * searches "cavalcada reis" and "nadal", barcelona.cat/nadal still "Nadal
 * 2025"); the sign-up form is now paused, so SIGNUPS_CLOSED reads "closed".
 * Mataró (19 Nov) and Badalona (draw held) news2027 updated. Lleida (second
 * pass, same day): La Paeria's 18 Nov news gives the 5 January parade, the
 * page draw (5-22 Dec) and the floats at the Cucalòcum; no time or route. Title,
 * description, H1 and lead wording untouched (window to 28 Nov); only the
 * check dates move.
 *
 * 27 Nov 2026 (batch 8I): Barcelona and every council re-read. Barcelona: no
 * programme yet (parade page still "Cavalcada de Reis 2026", /nadal/ca "Nadal
 * 2025", press room tag "reis" newest 2 Jan 2026, tag "nadal-2026" only the
 * lights); new on /nadal/ca/els-reis-dorient: the result of the 2027 sign-up
 * draw (BARCELONA_NEWS_2027.results), which the sign-up sentence and a new
 * FAQ now give. Vic has published its 2027 parade (reis-towns.ts). Reus,
 * Sabadell and Granollers unchanged. Title, description, H1 and lead wording
 * untouched (window to 28 Nov); only the check dates move.
 *
 * 1 Dec 2026 (worker 20C): Barcelona and every council re-read (reis-towns.ts
 * header). Barcelona: parade page still "Quan: 5 de gener de 2026 ... A les
 * 16.30 h ... A partir de les 18.00 h", /nadal/ca/els-reis-dorient still "Els
 * Reis d'Orient 2025", press room tag "reis" newest item 2 Jan 2026, tag
 * "nadal-2026" newest 27 Nov (lights only). New on the parade page and the
 * Christmas site: "Divendres 4 de desembre podràs consultar totes les
 * activitats d'aquest Nadal 2026 a Barcelona" (BARCELONA_PROGRAMME_DUE), now
 * in the "when is it published" FAQ. Lloret de Mar (arrival 17:45, reception
 * 19:30) and Calella (camp 2-4 Jan) get 2027 news; no new parade time or
 * route anywhere. Title, description, H1 and lead untouched; check dates move.
 *
 * 4 Dec 2026 (worker 40B, early morning): every council re-read (reis-towns.ts
 * header). Badalona (route map of 2 Dec with passing times, new route because
 * of roadworks), Tarragona (the council's season magazine: 18:15 arrival at El
 * Serrallo, 19:00 from carrer Reial) and Figueres (programme 2026-2027, 19:00)
 * have published 2027: seven towns now print a 2027 time. A town's passing
 * times print under its route (townStopsLine). The Tarragona/Lleida FAQ gives
 * Tarragona's 2027 times. Per-town pages were considered (the Christmas fairs
 * pattern) and not built: the ES page is the P6 treatment of the top-3
 * portfolio until 30 Dec, and the reis-towns.ts reasons still hold. Title,
 * description, H1 and lead wording untouched (window to 26 Dec).
 *
 * No new photograph: the hero is the shops guide's lead picture (Christmas
 * lights on a Barcelona shopping street), also the Christmas in Barcelona
 * hero, with its exact alt text and caption, because media rows are keyed by
 * file.
 */

/** The day the page was last brought up to date. Every "checked" line reads this, never the clock. */
export const REIS_AS_OF = "2026-12-04";

/**
 * Read 1 Dec 2026 on REIS_WATCH.barcelonaPage and barcelona.cat/nadal/ca: "Prepara't per a Nadal! Divendres 4 de
 * desembre podràs consultar totes les activitats d'aquest Nadal 2026 a Barcelona." In 2025 the parade's arrival and
 * start time came out with the Christmas programme (PAST.programme2025). The FAQ says so while REIS_AS_OF is before
 * `date`; from the day after it a test fails until the page is re-read (fill ANNOUNCED_2027.barcelona if it is out).
 */
export const BARCELONA_PROGRAMME_DUE = { date: "2026-12-04", read: "2026-12-01" } as const;

/* -------------------------------------------------------------------------- */
/* The days, from the shared modules                                          */
/* -------------------------------------------------------------------------- */

const REIS_HOLIDAY = CATALONIA_HOLIDAYS.find((holiday) => holiday.date.endsWith("-01-06"));
if (!REIS_HOLIDAY) throw new Error("reis: 6 January is missing from Ordre EMT/52/2026 (holidays/payload.ts)");

/** Reis, Wednesday 6 January 2027: a Catalonia-wide holiday (Ordre EMT/52/2026). */
export const REIS_DAY: string = REIS_HOLIDAY.date;
/** The parade is on the evening before. */
export const PARADE_DAY: string = addDays(REIS_DAY, -1);

const SCHOOL_YEAR = SCHOOL_YEARS.find((year) => year.christmas[0] <= REIS_DAY && REIS_DAY <= year.christmas[1]);
if (!SCHOOL_YEAR) throw new Error("reis: no school year in Ordre EDF/66/2026 covers 6 January 2027");

/** The 2026-2027 school Christmas holidays, both days inclusive (Ordre EDF/66/2026). */
export const SCHOOL_CHRISTMAS = { label: SCHOOL_YEAR.label, from: SCHOOL_YEAR.christmas[0], to: SCHOOL_YEAR.christmas[1] } as const;

/** Shops around Reis, from Ordre EMT/89/2026 (shops.ts). */
export const SHOP_DAYS = {
  /** Whether 6 January is one of the general opening days of 2027. */
  reisIsOpeningDay: (OPENING_2027.general as readonly string[]).includes(REIS_DAY),
  /** General opening days before Reis, for the presents. */
  before: OPENING_2027.general.filter((iso) => iso.startsWith("2027-01") && iso < REIS_DAY),
  /** The default municipal day in January (for councils that choose none). */
  municipalJanuary: OPENING_2027.municipalDefault.find((iso) => iso.startsWith("2027-01")),
} as const;

/* -------------------------------------------------------------------------- */
/* Parades                                                                    */
/* -------------------------------------------------------------------------- */

export interface RouteStop {
  /** Expected passing time, "18:35". */
  time: string;
  /** Where, as the council names it. */
  place: string;
}

/** What a council publishes about one parade. Place names stay as the council writes them. */
export interface Parade {
  /** ISO day of the parade. */
  date: string;
  /** Start of the parade, "18:00". */
  time: string;
  /** Where it sets off. */
  start?: string;
  /** Streets and squares in order, between the start and the end. */
  route?: readonly string[];
  /** Where it ends. */
  end?: string;
  /** When it is expected at the end, "21:10". */
  endTime?: string;
  /** The Kings' arrival before the parade, when the council gives it. */
  arrival?: { time?: string; place: string };
  /** Expected passing times (Barcelona publishes them). */
  stops?: readonly RouteStop[];
  /** The council's own page. */
  url: string;
  /** The day that page was read, ISO. */
  read: string;
  /** What else the council's page says about this parade (the camp, a quiet stretch), in each language. */
  notes?: Record<Locale, string>;
}

/** A past parade, always printed with its year. */
export interface PastParade extends Parade {
  /**
   * The day `url` was found removed from the council's site (it answered 404).
   * The facts read before stay, with the read date, but the page is no longer
   * linked or listed as a source.
   */
  gone?: string;
  /** The arrival as one short phrase, for the towns table. */
  arrivalText: Record<Locale, string>;
  /** The start as one short phrase, when "time, start" would mislead. */
  startText?: Record<Locale, string>;
  /** What else the council said, in each language. */
  notes: Record<Locale, string>;
  /** The route is the one the council announced (it may have changed on the day). */
  announcedRoute?: true;
  /** The day the council published the programme, when its page shows it. */
  published?: string;
  /** Every official page used. */
  sources: B2Source[];
}

export type TownKey = "girona" | "lleida" | "tarragona" | "reus" | "sabadell" | "mataro" | "badalona" | "igualada";

export interface Town {
  key: TownKey;
  name: string;
  /** The council's hosts: a 2027 slot must cite one of them. */
  hosts: RegExp;
  /** Where the 2027 programme is expected. */
  watch: string;
  past: PastParade;
  /** Something official about 2027 already out (the date, a call for volunteers), never a time. */
  news2027?: { published: string; url: string; alsoUrl?: string; text: Record<Locale, string> };
  /** Our guide to getting there from Barcelona. */
  guide?: B2Key;
}

/* -------------------------------------------------------------------------- */
/* The slots: filled as each council publishes                                */
/* -------------------------------------------------------------------------- */

export interface Announced2027 {
  barcelona: Parade | null;
  towns: Record<TownKey, Parade | null>;
}

/**
 * The 5 January 2027 parades, as each council publishes them. `null` = nothing
 * official on REIS_AS_OF. Fill only from the council's own page; a press
 * cutting, an aggregator or last year's page is refused by paradeProblems().
 *
 * Template (Barcelona 2026, as a shape only; the tests refuse a 2026 date):
 *
 *   barcelona: {
 *     date: "2027-01-05",
 *     time: "18:00",
 *     arrival: { time: "16:30", place: "Portal de la Pau" },
 *     start: "Parc de la Ciutadella",
 *     end: "Font Màgica de Montjuïc",
 *     route: ["passeig de Colom", "avinguda del Paral·lel", ...],
 *     stops: [{ time: "18:00", place: "Parc de la Ciutadella" }, { time: "18:35", place: "Passeig de Colom amb Via Laietana" }, ...],
 *     endTime: "21:10",
 *     url: "https://ajuntament.barcelona.cat/premsa/2027/01/0X/...",
 *     read: "2027-01-0X",
 *   },
 */
export const ANNOUNCED_2027: Announced2027 = {
  // The City Council's parade page (REIS_WATCH.barcelonaPage), updated on the morning of 4 Dec 2026, the day it
  // presented the Christmas programme (read 10:57 CET; the <title> still says "Cavalcada de Reis 2026", the content is
  // 2027's): "Cavalcada de Reis 2027"; "Quan: 5 de gener de 2027"; "Arribada dels Reis d'Orient al Portal de la Pau A
  // les 16.30 h"; "Cavalcada de Reis A partir de les 18.00 h"; "després de l'arribada per mar dels Reis d'Orient a bord
  // del pailebot Santa Eulàlia"; "RECORREGUT 2027 El seguici reial es posarà en marxa a les 18.00 hores per fer un
  // recorregut des de l'avinguda del Marquès de l'Argentera (amb passeig de la Circumval·lació) fins a la Font Màgica
  // de Montjuïc"; "des de l'avinguda del Marquès de l'Argentera i el passeig de Colom, cap a l'avinguda del Paral·lel i
  // la ronda de Sant Pau. Quan haurà passat pel Mercat de Sant Antoni, la Cavalcada s'adreçarà, pel carrer de
  // Sepúlveda, cap a la plaça d'Espanya"; "L'horari previst és el següent: 18.00 h. Sortida des del parc de la
  // Ciutadella / 18.35 h. Pg. Colom amb via Laietana / 18.55 h. Monument a Colom / 19.10 h. Portal de Santa Madrona /
  // 19.30 h. Av. Paral·lel amb rda. Sant Pau / 19.45 h. Mercat de Sant Antoni / 20.10 h. C/ Sepúlveda amb Comte Borrell
  // / 20.30 h. C/ Sepúlveda amb Entença / 20.,50 h. Av. Reina Maria Cristina [sic: 20.50] / 21.10 h. Av. Francesc
  // Ferrer i Guàrdia"; "enguany la Cavalcada repeteix el recorregut de l'any passat"; reserved areas: "el pla de Palau
  // (costat mar), la cantonada de la plaça de les Drassanes amb l'avinguda del Paral·lel, el Mercat de Sant Antoni (c.
  // Manso amb c. Comte d'Urgell) i la plaça d'Espanya (L3 - costat Paral·lel). També hi haurà un espai reservat al
  // Portal de la Pau" (the same four as 2026, BARCELONA_RESERVED_2026). Same times and stops as 2026.
  barcelona: {
    date: "2027-01-05",
    time: "18:00",
    arrival: { time: "16:30", place: "Portal de la Pau" },
    start: "Parc de la Ciutadella",
    route: ["avinguda del Marquès de l'Argentera", "passeig de Colom", "avinguda del Paral·lel", "ronda de Sant Pau", "carrer de Sepúlveda", "avinguda de la Reina Maria Cristina"],
    end: "Font Màgica de Montjuïc",
    endTime: "21:10",
    stops: [
      { time: "18:00", place: "Parc de la Ciutadella" },
      { time: "18:35", place: "Passeig de Colom amb Via Laietana" },
      { time: "18:55", place: "Monument a Colom" },
      { time: "19:10", place: "Portal de Santa Madrona" },
      { time: "19:30", place: "Avinguda del Paral·lel amb ronda de Sant Pau" },
      { time: "19:45", place: "Mercat de Sant Antoni" },
      { time: "20:10", place: "Carrer de Sepúlveda amb Comte Borrell" },
      { time: "20:30", place: "Carrer de Sepúlveda amb Entença" },
      { time: "20:50", place: "Avinguda de la Reina Maria Cristina" },
      { time: "21:10", place: "Avinguda de Francesc Ferrer i Guàrdia" },
    ],
    url: "https://www.barcelona.cat/nadal/ca/els-reis-dorient/la-cavalcada-de-reis",
    read: "2026-12-04",
  },
  towns: {
    girona: null,
    lleida: null,
    // The City Council's season magazine "tardor - hivern, setembre 2026 – febrer 2027" (PDF on tarragona.cat, file of
    // 14 Sep 2026; read 4 Dec 2026), "Festes i cultura popular", p. 125: "Cavalcada de Reis. El 5 de gener del 2027, a
    // les 18.15 h arribada per mar al Serrallo i a les 19 h des del carrer Reial"; "la comitiva inicia el seu recorregut
    // des del carrer Reial i la plaça dels Infants fins a la plaça de la Font, on reben les claus de la ciutat". No
    // street-by-street route and no end time yet. The 2027 agenda page (tarragona.cat/cultura/agenda/2027/gener) has
    // no parade item yet.
    tarragona: {
      date: "2027-01-05",
      time: "19:00",
      arrival: { time: "18:15", place: "el Serrallo" },
      start: "carrer Reial",
      end: "plaça de la Font",
      url: "https://www.tarragona.cat/cultura/fitxers/altres/teatres-1/revista-tardor-hivern-arts-esceniques-2026",
      read: "2026-12-04",
      notes: {
        ca: "Ho diu la revista de la temporada de tardor i hivern (setembre 2026-febrer 2027) de l'Ajuntament: els Reis arriben per mar al Serrallo a les 18:15 i a les 19:00 la comitiva surt del carrer Reial i la plaça dels Infants cap a la plaça de la Font, on reben les claus de la ciutat. El recorregut carrer a carrer encara no s'ha publicat.",
        es: "Lo dice la revista de la temporada de otoño e invierno (septiembre 2026-febrero 2027) del Ayuntamiento: los Reyes llegan por mar al Serrallo a las 18:15 y a las 19:00 la comitiva sale de la calle Reial y la plaza dels Infants hacia la plaza de la Font, donde reciben las llaves de la ciudad. El recorrido calle a calle aún no se ha publicado.",
        en: "The City Council's autumn and winter season magazine (September 2026 to February 2027) gives it: the Kings arrive by sea at El Serrallo at 18:15, and at 19:00 the procession sets off from Carrer Reial and Plaça dels Infants for Plaça de la Font, where they receive the keys to the city. The street-by-street route has not been published yet.",
      },
    },
    // "Reus convida a celebrar el Nadal amb tots els sentits" (presentation of the 2026 Christmas campaign, dated
    // Wednesday 18 Nov 2026; read 21 Nov 2026): "El 5 de gener, a les 16.30 h, a la plaça d'Anton Borrell, arribaran
    // Ses Majestats els Reis d'Orient. A les 18.30 h, des del Capdamunt del carrer Ample, s'iniciarà la Cavalcada [...]
    // En arribar a l'Ajuntament, Ses Majestats sortiran al balcó per rebre les claus de la ciutat." "Els emissaris
    // reials [...] recolliran cartes als Campaments Reials de La Palma els dies 30 de desembre i 2, 3 i 4 de gener."
    // No route beyond the start and the end yet.
    reus: {
      date: "2027-01-05",
      time: "18:30",
      arrival: { time: "16:30", place: "plaça d'Anton Borrell" },
      start: "capdamunt del carrer Ample",
      end: "Ajuntament",
      url: "https://www.reus.cat/noticia/reus-convida-celebrar-el-nadal-amb-tots-els-sentits",
      read: "2026-11-21",
      notes: {
        ca: "L'Ajuntament ho va presentar el 18 de novembre de 2026, amb la campanya de Nadal. La cavalcada l'obre l'estel; en arribar a l'Ajuntament, els Reis surten al balcó a rebre les claus de la ciutat. Els emissaris reials recullen cartes als Campaments Reials de La Palma el 30 de desembre i el 2, 3 i 4 de gener. El recorregut complet encara no s'ha publicat.",
        es: "El Ayuntamiento lo presentó el 18 de noviembre de 2026, con la campaña de Navidad. Abre la cabalgata la estrella; al llegar al Ayuntamiento, los Reyes salen al balcón a recibir las llaves de la ciudad. Los emisarios reales recogen cartas en los Campamentos Reales de La Palma el 30 de diciembre y el 2, 3 y 4 de enero. El recorrido completo aún no se ha publicado.",
        en: "The City Council announced it on 18 November 2026, with its Christmas programme. A star leads the parade; at the town hall the Kings come out on the balcony to receive the keys to the city. The royal emissaries collect letters at the royal camps in La Palma on 30 December and 2, 3 and 4 January. The full route has not been published yet.",
      },
    },
    // web.sabadell.cat, the council's Christmas agenda (read 21 Nov 2026): "CAVALCADA DE REIS. Eix central de la Ciutat
    // de nord a sud. Inici: carrer de Les Palmeres. Final: pl. de la Nova Creu." "Recorregut: carrer de Les Palmeres,
    // av. Matadepera, av. Concòrdia, av. Francesc Layret, Ctra. de Prats, av. Onze de Setembre, Via Massagué,
    // pg. Manresa, pg. de la Plaça Major, pl. Doctor Robert, Rambla, av. Barberà, ctra. de Barcelona i pl. de la Nova
    // Creu." "Dimarts 5 de gener de 2027. Horari: de 18 a 21 h". Ambassador (id 116649): "Dissabte 26 de desembre de
    // 2026, de 12 a 13 h, Ajuntament de Sabadell, pl. de Sant Roc, 1". Royal camp (id 116648): "26 de desembre: de 17
    // a 20.30 h. Del 27 de desembre al 4 de gener: d'11 a 14 h i de 17 a 20.30 h", Casa Duran, c. del Pedregar, 7.
    sabadell: {
      date: "2027-01-05",
      time: "18:00",
      start: "carrer de les Palmeres",
      route: ["avinguda de Matadepera", "avinguda de la Concòrdia", "avinguda de Francesc Layret", "carretera de Prats de Lluçanès", "avinguda de l'Onze de Setembre", "via de Massagué", "passeig de Manresa", "passeig de la Plaça Major", "plaça del Doctor Robert", "Rambla", "avinguda de Barberà", "carretera de Barcelona"],
      end: "plaça de la Nova Creu",
      endTime: "21:00",
      url: "https://web.sabadell.cat/index.php?option=com_content&view=article&id=116565&Itemid=371",
      read: "2026-11-21",
      notes: {
        ca: "Aquest any la cavalcada va de nord a sud, al revés que el 2026. Abans, l'Ambaixador Reial arriba a l'Ajuntament (plaça de Sant Roc, 1) el dissabte 26 de desembre, de 12:00 a 13:00, i el Campament Reial obre a la Casa Duran (carrer del Pedregar, 7) del 26 de desembre (de 17:00 a 20:30) al 4 de gener (d'11:00 a 14:00 i de 17:00 a 20:30).",
        es: "Este año la cabalgata va de norte a sur, al revés que en 2026. Antes, el Embajador Real llega al Ayuntamiento (plaza de Sant Roc, 1) el sábado 26 de diciembre, de 12:00 a 13:00, y el Campamento Real abre en la Casa Duran (calle del Pedregar, 7) del 26 de diciembre (de 17:00 a 20:30) al 4 de enero (de 11:00 a 14:00 y de 17:00 a 20:30).",
        en: "This year the parade runs north to south, the other way round from 2026. Before it, the Royal Ambassador arrives at the town hall (Plaça de Sant Roc, 1) on Saturday 26 December, 12:00 to 13:00, and the royal camp is open at Casa Duran (Carrer del Pedregar, 7) from 26 December (17:00 to 20:30) to 4 January (11:00 to 14:00 and 17:00 to 20:30).",
      },
    },
    mataro: null,
    // The council's "Reis 2026-2027" page (badalona.cat/.../reis/reis-26-27, read 4 Dec 2026): "El programa de Nadal i
    // Reis acabarà el 5 de gener de 2027 amb l'arribada en helicòpter dels Reis d'Orient al passeig Marítim, a
    // l'altura de la platja del Coco. Des d'allà, Ses Majestats es desplaçaran fins al Pont del Petroli, on tindrà lloc
    // la rebuda institucional, abans de donar pas a la tradicional Cavalcada de Reis. El nou recorregut passarà per
    // l'avinguda de Pius XII, el carrer del Marquès de Sant Mori, el carrer de Joan Valera, el carrer d'Alfons XIII, el
    // carrer de Francesc Macià, el carrer de la Creu, el carrer de Martí Pujol, la Via Augusta i el carrer del
    // President Companys, on finalitzarà a la cantonada amb el carrer de Mestre Lluís Millet." Its sub-page
    // "Cavalcada de Reis 2026-2027": "La Cavalcada de Reis començarà a les 18 h"; "avinguda de Pius XII, cantonada amb
    // el carrer de Ramiro de Maeztu"; "un recorregut diferent de l'habitual a causa de les obres". The linked map
    // "Plànol de la Cavalcada de Reis 2027" (PDF, file of 2 Dec 2026): "Cavalcada de Reis 2027. 5 de gener, 18 h";
    // "Recorregut i horaris de pas aproximat": Inici 18 h; Av. del Marquès de Sant Mori 18.15 h; C. de Joan Valera
    // 18.30 h; Av. d'Alfons XIII 18.45 h and 19 h (by the Pavelló Municipal d'Esports, Pl. del President Tarradellas);
    // C. de Francesc Macià 19.30 h (Pep Ventura); C. de la Creu 19.45 h; Via Augusta 20 h (Badalona-Pompeu Fabra);
    // "FINAL 20.45 h". Reserved areas for people with reduced mobility at the Pavelló and by the Museu de Badalona;
    // "Tram amigable" (low stimulus, no sweets thrown) on Av. del President Companys; "Amb motiu de les obres de
    // millora del carrer Via Augusta, l'espai per al públic en aquest tram pot ser més reduït". No arrival time.
    badalona: {
      date: "2027-01-05",
      time: "18:00",
      arrival: { place: "passeig Marítim, a l'altura de la platja del Coco" },
      start: "avinguda de Pius XII amb carrer de Ramiro de Maeztu",
      route: ["carrer del Marquès de Sant Mori", "carrer de Joan Valera", "carrer d'Alfons XIII", "carrer de Francesc Macià", "carrer de la Creu", "carrer de Martí Pujol", "Via Augusta"],
      end: "carrer del President Companys amb carrer de Mestre Lluís Millet",
      endTime: "20:45",
      stops: [
        { time: "18:00", place: "avinguda de Pius XII amb carrer de Ramiro de Maeztu" },
        { time: "18:15", place: "carrer del Marquès de Sant Mori" },
        { time: "18:30", place: "carrer de Joan Valera" },
        { time: "18:45", place: "carrer d'Alfons XIII" },
        { time: "19:00", place: "carrer d'Alfons XIII, a la plaça del President Tarradellas" },
        { time: "19:30", place: "carrer de Francesc Macià, a l'estació de metro de Pep Ventura" },
        { time: "19:45", place: "carrer de la Creu" },
        { time: "20:00", place: "Via Augusta, a l'estació de metro de Badalona Pompeu Fabra" },
        { time: "20:45", place: "carrer del President Companys amb carrer de Mestre Lluís Millet" },
      ],
      url: "https://www.badalona.cat/ca/serveis-ajuntament/cultura/festes/reis/reis-26-27",
      read: "2026-12-04",
      notes: {
        ca: "Els Reis arriben en helicòpter al passeig Marítim i, després de la rebuda institucional al Pont del Petroli, comença la cavalcada. Aquest any el recorregut canvia per les obres a la ciutat: a la Via Augusta, en obres, l'espai per al públic pot ser més reduït. Hi ha espais reservats per a persones amb mobilitat reduïda al carrer d'Alfons XIII (Pavelló Municipal d'Esports) i a la Via Augusta (Museu de Badalona), i un tram amigable, sense llançament de caramels, al carrer del President Companys. Abans, el Campament Reial obre el 28, 29 i 30 de desembre i el 2, 3 i 4 de gener. L'horari de pas és el del plànol de l'Ajuntament, aproximat.",
        es: "Los Reyes llegan en helicóptero al paseo Marítimo y, tras la recepción institucional en el Pont del Petroli, empieza la cabalgata. Este año el recorrido cambia por las obras en la ciudad: en la Via Augusta, en obras, el espacio para el público puede ser más reducido. Hay espacios reservados para personas con movilidad reducida en la calle d'Alfons XIII (Pabellón Municipal de Deportes) y en la Via Augusta (Museu de Badalona), y un tramo amigable, sin lanzamiento de caramelos, en la calle del President Companys. Antes, el Campamento Real abre el 28, 29 y 30 de diciembre y el 2, 3 y 4 de enero. El horario de paso es el del plano del Ayuntamiento, aproximado.",
        en: "The Kings arrive by helicopter on the seafront promenade and, after the official welcome at the Pont del Petroli pier, the parade begins. This year the route changes because of roadworks: on Via Augusta, under works, there may be less room for the public. There are reserved areas for people with reduced mobility on Carrer d'Alfons XIII (municipal sports hall) and on Via Augusta (Museu de Badalona), and a low-stimulus stretch with no sweets thrown on Carrer del President Companys. Before that, the royal camp opens on 28, 29 and 30 December and 2, 3 and 4 January. Passing times are the approximate ones on the council's map.",
      },
    },
    igualada: null,
  },
};

/** The first day this page checked every council: no 2027 time existed before it. */
const FIRST_CHECKED = "2026-10-31";

/** The window a 2027 parade must fall in. */
export const SEASON_2027 = { from: "2027-01-02", to: REIS_DAY } as const;

/** Barcelona City Council's hosts (its press room serves dossiers from dtibcn.cat): ANNOUNCED_2027.barcelona must cite one. */
export const BARCELONA_HOSTS = /(^|\.)(barcelona\.cat|dtibcn\.cat)$/;

/** Where to watch for each 2027 programme. */
/**
 * Something official about Barcelona's 2027 parade before its programme: the
 * City Council's sign-up form for people taking part (read 5 Nov 2026):
 * "Inscripcions a la Cavalcada Reis 2027 ... El període d'inscripció començarà
 * el 19 d'octubre de 2026, a les 12:00 h, i finalitzarà el 23 de novembre de
 * 2026, a les 23:59 h." Linked from barcelona.cat/barcelonacultura. Not a time
 * or a route; drop it once ANNOUNCED_2027.barcelona is filled.
 */
export const BARCELONA_NEWS_2027 = {
  opens: "2026-10-19",
  closes: "2026-11-23",
  // 25 Nov 2026: the form answers "L'enquesta està en pausa i no s'hi pot accedir" (past the 23 Nov deadline).
  url: "https://inscripcions-ajuntament.barcelona.cat/index.php/469371?lang=ca",
  read: "2026-11-21",
  /**
   * The draw's result, linked from barcelona.cat/nadal/ca/els-reis-dorient ("Resultat de les inscripcions a la
   * Cavalcada. Vols saber si participaràs a la Cavalcada 2027? Només cal que entris aquí per confirmar-ho"), a
   * 4-page PDF "Cavalcada de Reis. Resultat del sorteig de la Crida 2027" (file dated 25 Nov 2026; read 27 Nov
   * 2026): "Abans del 5 de desembre es posaran en contacte amb la gent afortunada pel sorteig, en cas contrari
   * envieu un correu electrònic a Crida Ciutadana Reis cridaciutadanareis@bcn.cat". Four lists of entry numbers:
   * "Els patges més petits de 8 a 10 anys", "Patges de benvinguda d'11 a 13 anys", "Assistents seguici de 14 a 17
   * anys", "Col·laboradors tècnics de 18 anys endavant".
   */
  results: {
    url: "https://www.barcelona.cat/barcelonacultura/sites/default/files/resultat_sorteig_crida_2027.pdf",
    page: "https://www.barcelona.cat/nadal/ca/els-reis-dorient",
    contactBy: "2026-12-05",
    email: "cridaciutadanareis@bcn.cat",
    read: "2026-11-27",
  },
} as const;

/** True once the page's check date is past the sign-up deadline: the sentence then says they have closed. */
export const SIGNUPS_CLOSED = REIS_AS_OF > BARCELONA_NEWS_2027.closes;

export const REIS_WATCH = {
  barcelonaPage: "https://www.barcelona.cat/nadal/ca/els-reis-dorient/la-cavalcada-de-reis",
  barcelonaPress: "https://ajuntament.barcelona.cat/premsa/tag/reis/",
  tmbNews: "https://noticies.tmb.cat/sala-de-premsa",
} as const;

/** Why a filled slot cannot be printed, or nothing when it can. */
export function paradeProblems(parade: Parade, hosts: RegExp): string[] {
  const problems: string[] = [];
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  const valid = (value: string) => iso.test(value) && new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value;
  const hhmm = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!valid(parade.date)) problems.push(`date ${parade.date} is not an ISO date`);
  else if (parade.date < SEASON_2027.from || parade.date > SEASON_2027.to) problems.push(`date ${parade.date} is not in January 2027 before Reis`);
  if (!hhmm.test(parade.time)) problems.push(`time ${parade.time} is not HH:MM`);
  if (parade.arrival?.time !== undefined && !hhmm.test(parade.arrival.time)) problems.push(`arrival time ${parade.arrival.time} is not HH:MM`);
  if (parade.arrival && !parade.arrival.place.trim()) problems.push("arrival place is empty");
  if (parade.endTime !== undefined && !hhmm.test(parade.endTime)) problems.push(`end time ${parade.endTime} is not HH:MM`);
  for (const name of [parade.start, parade.end, ...(parade.route ?? [])]) {
    if (name !== undefined && !name.trim()) problems.push("an empty place name");
  }
  const stops = parade.stops ?? [];
  for (const [i, stop] of stops.entries()) {
    if (!hhmm.test(stop.time)) problems.push(`stop ${stop.place}: ${stop.time} is not HH:MM`);
    if (!stop.place.trim()) problems.push(`stop ${i + 1} has no place`);
    if (i > 0 && stop.time < stops[i - 1]!.time) problems.push(`stop ${stop.place} is earlier than the one before`);
  }
  try {
    const url = new URL(parade.url);
    if (url.protocol !== "https:") problems.push(`${parade.url} is not https`);
    if (!hosts.test(url.host)) problems.push(`${url.host} is not the council's own site`);
    if (/[?&]utm_/.test(parade.url)) problems.push(`${parade.url} carries tracking`);
  } catch {
    problems.push(`${parade.url} is not a URL`);
  }
  if (!valid(parade.read)) problems.push(`read ${parade.read} is not an ISO date`);
  else if (parade.read < FIRST_CHECKED) problems.push(`read ${parade.read} is before this page first checked the councils`);
  if (parade.notes) {
    for (const locale of ["ca", "es", "en"] as Locale[]) {
      if (!parade.notes[locale]?.trim()) problems.push(`notes: empty ${locale} text`);
    }
  }
  return problems;
}

/** True once `today` is past Reis but Barcelona's 2027 parade was never filled in. */
export function isStale(today: string, barcelona: Parade | null = ANNOUNCED_2027.barcelona): boolean {
  return today > REIS_DAY && barcelona === null;
}

/* -------------------------------------------------------------------------- */
/* 2026: Barcelona                                                            */
/* -------------------------------------------------------------------------- */

const U = {
  bcnRoute2026: PAST.cavalcada2026.url,
  bcnDossier2026: "https://prod.premsa.dtibcn.cat/premsa/wp-content/uploads/2026/01/Dossier-Reis-2026.pdf",
  bcnProgramme2025: PAST.programme2025.url,
  bcnParadePage: REIS_WATCH.barcelonaPage,
  bcnReisPage: "https://www.barcelona.cat/nadal/ca/els-reis-dorient",
  bcnTraditions: "https://www.barcelona.cat/nadal/ca/tradicions/tradicions-de-reis",
  bcnCulturaPopular: "https://www.barcelona.cat/culturapopular/ca/festes-i-tradicions/cavalcada-de-reis",
  tmb2026: "https://noticies.tmb.cat/sala-de-premsa/transport-public-cavalcada-de-reis-de-barcelona-2026",
  /** TMB's standing hours (re-read 27 Nov 2026): "Divendres i vigílies de festius intersetmanals De 5.00 a 2.00 hores". */
  tmbHours: "https://www.tmb.cat/ca/transport-barcelona/horari-metro-bus",
} as const;

export const REIS_URLS = U;

/**
 * Barcelona, 5 January 2026 (press note and dossier of 2 Jan 2026; the
 * Christmas site's parade page). The same route as 2025.
 */
export const BARCELONA_2026: PastParade = {
  date: "2026-01-05",
  time: "18:00",
  start: "Parc de la Ciutadella",
  route: ["avinguda del Marquès de l'Argentera", "passeig de Colom", "avinguda del Paral·lel", "ronda de Sant Pau", "carrer d'Urgell", "carrer de Sepúlveda", "avinguda de la Reina Maria Cristina"],
  end: "Font Màgica de Montjuïc",
  endTime: "21:10",
  arrival: { time: "16:30", place: "Portal de la Pau" },
  stops: [
    { time: "18:00", place: "Parc de la Ciutadella" },
    { time: "18:35", place: "Passeig de Colom amb Via Laietana" },
    { time: "18:55", place: "Monument a Colom" },
    { time: "19:10", place: "Portal de Santa Madrona" },
    { time: "19:30", place: "Avinguda del Paral·lel amb ronda de Sant Pau" },
    { time: "19:45", place: "Mercat de Sant Antoni" },
    { time: "20:10", place: "Carrer de Sepúlveda amb Comte Borrell" },
    { time: "20:30", place: "Carrer de Sepúlveda amb Entença" },
    { time: "20:50", place: "Avinguda de la Reina Maria Cristina" },
    { time: "21:10", place: "Avinguda de Francesc Ferrer i Guàrdia" },
  ],
  url: U.bcnRoute2026,
  read: "2026-10-31",
  published: PAST.cavalcada2026.route,
  arrivalText: {
    ca: "16:30, per mar, al Portal de la Pau",
    es: "16:30, por mar, en el Portal de la Pau",
    en: "16:30, by sea, at Portal de la Pau",
  },
  notes: {
    ca: "Els Reis van arribar per mar a bord de les Golondrines i l'alcalde els va donar el pa, la sal i la clau màgica de la ciutat. La comitiva feia més d'un quilòmetre, amb gairebé 1.300 ajudants, i no hi va haver aforaments limitats.",
    es: "Los Reyes llegaron por mar a bordo de las Golondrinas y el alcalde les dio el pan, la sal y la llave mágica de la ciudad. La comitiva medía más de un kilómetro, con casi 1.300 ayudantes, y no hubo aforos limitados.",
    en: "The Kings arrived by sea on one of the Golondrinas harbour boats, and the mayor gave them bread, salt and the magic key to the city. The procession was over a kilometre long, with almost 1,300 helpers, and there were no capacity limits.",
  },
  sources: [],
};

/** Where people with a disability card could watch in 2026 (the Christmas site's parade page). */
export const BARCELONA_RESERVED_2026: Record<Locale, readonly string[]> = {
  ca: ["el pla de Palau (costat mar)", "la cantonada de la plaça de les Drassanes amb l'avinguda del Paral·lel", "el Mercat de Sant Antoni (carrer de Manso amb carrer del Comte d'Urgell)", "la plaça d'Espanya (L3, costat Paral·lel)"],
  es: ["el pla de Palau (lado mar)", "la esquina de la plaza de les Drassanes con la avenida del Paral·lel", "el Mercat de Sant Antoni (calle de Manso con calle del Comte d'Urgell)", "la plaza d'Espanya (L3, lado Paral·lel)"],
  en: ["Pla de Palau (sea side)", "the corner of Plaça de les Drassanes and Avinguda del Paral·lel", "Mercat de Sant Antoni (Carrer de Manso at Carrer del Comte d'Urgell)", "Plaça d'Espanya (L3, Paral·lel side)"],
};

/**
 * 4 Dec 2026, the City Council's 2027 parade page: "Les tres zones habilitades són el pla de Palau (costat mar), la
 * cantonada de la plaça de les Drassanes amb l'avinguda del Paral·lel, el Mercat de Sant Antoni (c. Manso amb c. Comte
 * d'Urgell) i la plaça d'Espanya (L3 - costat Paral·lel). També hi haurà un espai reservat al Portal de la Pau per a
 * l'arribada de Ses Majestats." ("tres" but four places listed): the same four as 2026. "Per limitacions de l'espai,
 * les persones amb cadira de rodes podran anar acompanyades d'una o dues persones com a màxim."
 */
export const BARCELONA_RESERVED_2027_SAME_AS_2026 = { read: "2026-12-04" } as const;

/**
 * 4 Dec 2026, the same page: "després de l'arribada per mar dels Reis d'Orient a bord del pailebot Santa Eulàlia";
 * "l'alcalde Jaume Collboni els farà lliurament del pa i la sal, com a símbol d'hospitalitat, i de la clau màgica".
 * (In 2026 they came on the Golondrinas.) Printed in the arrival FAQ once ANNOUNCED_2027.barcelona is filled.
 */
export const BARCELONA_ARRIVAL_2027 = { vessel: "pailebot Santa Eulàlia", read: "2026-12-04" } as const;

/** TMB's note of 5 January 2026, the day itself. */
export const TRANSPORT_2026 = {
  published: "2026-01-05",
  metroUntil: "2:00",
  reinforcedFrom: "17:00",
  busFrom: "16:00",
  busTo: "21:30",
  stations: ["Drassanes", "Paral·lel", "Sant Antoni", "Poble Sec", "Espanya"],
  url: U.tmb2026,
} as const;

/**
 * The metro on the parade night under TMB's standing timetable, not a 2027
 * announcement (tmb.cat hours page, re-read 27 Nov 2026: "Divendres i
 * vigílies de festius intersetmanals De 5.00 a 2.00 hores"). 5 January 2027
 * is a Tuesday, the eve of a weekday holiday, so metroDay() gives 2:00.
 * TMB's own parade-night note (extra trains, bus diversions) comes out on
 * the day; until then the page prints 2026's, dated.
 */
export function paradeMetroStanding(locale: Locale): string {
  const close = {
    ca: { midnight: "tanca a mitjanit", two: "funciona fins a les 2:00", allNight: "funciona tota la nit", eleven: "tanca a les 23:00" },
    es: { midnight: "cierra a medianoche", two: "funciona hasta las 2:00", allNight: "funciona toda la noche", eleven: "cierra a las 23:00" },
    en: { midnight: "closes at midnight", two: "runs until 2:00", allNight: "runs all night", eleven: "closes at 23:00" },
  }[locale][metroDay(PARADE_DAY).close];
  const eve = dayDate(PARADE_DAY, locale, false);
  return {
    ca: `Segons l'horari general de TMB, el ${eve}, vigília de festiu, el metro ${close}.`,
    es: `Según el horario general de TMB, el ${eve}, víspera de festivo, el metro ${close}.`,
    en: `Under TMB's standing timetable, on ${eve}, the eve of a public holiday, the metro ${close}.`,
  }[locale];
}

/**
 * The Fira de Reis on the Gran Via. 2026-27 (4 Dec 2026, worker 46A): dates, place and hours from the shared
 * City Council data (festive.ts PROGRAMME_2026_27.firaReis, quotes there); the 2025-26 dates are kept only as
 * history and are no longer printed.
 */
export const FIRA_DE_REIS_2025 = { from: "2025-12-18", to: "2026-01-06", url: U.bcnReisPage } as const;
export const FIRA_DE_REIS = PROGRAMME_2026_27.firaReis;

/* -------------------------------------------------------------------------- */
/* 2026: the towns                                                            */
/* -------------------------------------------------------------------------- */

export const TOWNS: readonly Town[] = [
  {
    key: "girona",
    name: "Girona",
    hosts: /(^|\.)girona\.cat$/,
    watch: "https://web.girona.cat/nadal/reis/cavalcada",
    guide: "girona",
    past: {
      date: "2026-01-05",
      time: "18:00",
      start: "Camp de Mart del parc de la Devesa",
      route: ["carrer de Caterina Albert", "carrer del Mestre Francesc Civil", "carrer de Santa Eugènia", "plaça del Marquès de Camps", "carrer de Barcelona", "avinguda de Mariano Álvarez de Castro", "Gran Via de Jaume I", "avinguda de Sant Francesc", "carrer de Santa Clara", "carrer d'Anselm Clavé", "carrer de Francesc Eiximenis"],
      end: "plaça de l'U d'Octubre de 2017",
      endTime: "19:45",
      arrival: { time: "16:00", place: "Campament Reial, Camp de Mart (parc de la Devesa)" },
      url: "https://web.girona.cat/nadal/reis/cavalcada",
      read: "2026-10-31",
      startText: {
        ca: "18:00, Camp de Mart (parc de la Devesa)",
        es: "18:00, Camp de Mart (parque de la Devesa)",
        en: "18:00, Camp de Mart (La Devesa park)",
      },
      arrivalText: {
        ca: "Campament Reial al Camp de Mart (la Devesa), de 16:00 a 18:00",
        es: "Campamento Real en el Camp de Mart (la Devesa), de 16:00 a 18:00",
        en: "Royal camp at Camp de Mart (La Devesa park), 16:00 to 18:00",
      },
      notes: {
        ca: "Els Reis van passar la tarda als tres espais del Campament Reial, on se'ls podia veure de prop, i a les 18:00 van sortir en carrossa; l'últim tram el van fer a peu. A les 19:45, a la plaça de l'U d'Octubre de 2017, va començar l'acte final, amb les sis bandes de la cavalcada i la benvinguda de l'alcalde. Al matí, de 10:30 a 12:30, els patges reials havien fet actuacions als barris. Hi havia espais reservats per a persones amb mobilitat reduïda al carrer de Santa Eugènia (davant de la plaça de Joan Brossa), a la plaça de l'U d'Octubre (cantonada amb la plaça de Josep Pla) i al Campament Reial, i un punt silenciós per a infants amb sensibilitat acústica a la Gran Via de Jaume I, entre l'avinguda de Mariano Álvarez de Castro i l'avinguda de Sant Francesc.",
        es: "Los Reyes pasaron la tarde en los tres espacios del Campamento Real, donde se les podía ver de cerca, y a las 18:00 salieron en carroza; el último tramo lo hicieron a pie. A las 19:45, en la plaza de l'U d'Octubre de 2017, empezó el acto final, con las seis bandas de la cabalgata y la bienvenida del alcalde. Por la mañana, de 10:30 a 12:30, los pajes reales habían actuado en los barrios. Había espacios reservados para personas con movilidad reducida en la calle de Santa Eugènia (frente a la plaza de Joan Brossa), en la plaza de l'U d'Octubre (esquina con la plaza de Josep Pla) y en el Campamento Real, y un punto silencioso para niños con sensibilidad acústica en la Gran Via de Jaume I, entre la avenida de Mariano Álvarez de Castro y la avenida de Sant Francesc.",
        en: "The Kings spent the afternoon in the three areas of the royal camp, where children could see them up close, and set off on their floats at 18:00, walking the last stretch. The closing event began at 19:45 in Plaça de l'U d'Octubre de 2017, with the parade's six bands and a welcome from the mayor. That morning, from 10:30 to 12:30, the royal pages had performed around the neighbourhoods. There were reserved areas for people with reduced mobility on Carrer de Santa Eugènia (opposite Plaça de Joan Brossa), in Plaça de l'U d'Octubre (corner of Plaça de Josep Pla) and at the royal camp, and a quiet spot for children sensitive to noise on Gran Via de Jaume I, between Avinguda de Mariano Álvarez de Castro and Avinguda de Sant Francesc.",
      },
      sources: [{ name: "Cavalcada dels Reis d'Orient (2026)", url: "https://web.girona.cat/nadal/reis/cavalcada", publisher: "Ajuntament de Girona" }],
    },
  },
  {
    key: "lleida",
    name: "Lleida",
    hosts: /(^|\.)paeria\.cat$/,
    watch: "https://www.paeria.cat/ca/actualitat/agenda/",
    // Council news "18 de novembre de 2026" (read 25 Nov 2026), "La Factoria dels Reixos obre la venda d'entrades i
    // dona el tret de sortida a la programació de Nadal": "la programació de Nadal a Lleida inclou les visites a les
    // carrosses al Cucalòcum, el sorteig per participar com a patge, la Ruta del Camarlenc i la Cavalcada del 5 de
    // gener"; "La programació culminarà el 5 de gener amb la tradicional Cavalcada dels Reis d'Orient"; "Del 5 al 22 de
    // desembre es durà a terme el sorteig per participar com a patge de la Cavalcada"; "Del 27 de desembre al 4 de
    // gener, el Cucalòcum oferirà [...] l'oportunitat de descobrir de prop les carrosses dels Reis d'Orient"; Factoria
    // sessions "30 de desembre i 2, 3 i 4 de gener". No year on the 5 January line itself: the article is dated
    // 18 Nov 2026 and its weekdays (dimecres 30 de desembre, dissabte 2 de gener) are those of 2026-27. No time, no route.
    news2027: {
      published: "2026-11-18",
      url: "https://www.paeria.cat/ca/actualitat/noticies/la-factoria-dels-reixos-obre-la-venda-d2019entrades-i-dona-el-tret-de-sortida-a-la-programacio-de-nadal",
      text: {
        ca: "La Paeria ho va anunciar el 18 de novembre de 2026 amb la programació de Nadal: la cavalcada és el 5 de gener de 2027 i s'obre abans el sorteig per ser patge (del 5 al 22 de desembre). Les carrosses es poden veure al Cucalòcum del 27 de desembre al 4 de gener (visites a les 10:30, 12:30, 16:30 i 18:30; tancat l'1 de gener) i la Factoria dels Reixos fa funcions el 30 de desembre i el 2, 3 i 4 de gener.",
        es: "La Paeria lo anunció el 18 de noviembre de 2026 con la programación de Navidad: la cabalgata es el 5 de enero de 2027 y antes se abre el sorteo para ser paje (del 5 al 22 de diciembre). Las carrozas se pueden ver en el Cucalòcum del 27 de diciembre al 4 de enero (visitas a las 10:30, 12:30, 16:30 y 18:30; cerrado el 1 de enero) y la Factoria dels Reixos programa funciones el 30 de diciembre y el 2, 3 y 4 de enero.",
        en: "La Paeria announced it on 18 November 2026 with its Christmas programme: the parade is on 5 January 2027, and the draw to be a page opens first (5 to 22 December). The floats can be seen at the Cucalòcum from 27 December to 4 January (tours at 10:30, 12:30, 16:30 and 18:30; closed on 1 January) and the Factoria dels Reixos stages shows on 30 December and 2, 3 and 4 January.",
      },
    },
    past: {
      date: "2026-01-05",
      time: "18:00",
      start: "plaça de l'Estació",
      route: ["plaça de Ramon Berenguer IV", "rambla de Ferran", "avinguda de Francesc Macià", "avinguda de Blondel", "avinguda de Madrid", "plaça d'Espanya", "avinguda de Blondel"],
      end: "la Paeria",
      endTime: "20:00",
      arrival: { time: "17:30", place: "estació de Lleida-Pirineus" },
      url: "https://www.paeria.cat/ca/actualitat/agenda/cavalcada-de-reis-2026",
      read: "2026-10-31",
      arrivalText: {
        ca: "17:30, en tren, a l'estació de Lleida-Pirineus",
        es: "17:30, en tren, en la estación de Lleida-Pirineus",
        en: "17:30, by train, at Lleida-Pirineus station",
      },
      notes: {
        ca: "Des de les 17:00 hi havia animació a l'escenari de la plaça de l'Estació. A les 20:00 els Reis van saludar des del balcó de la Paeria, on van rebre les claus de la ciutat. La cavalcada, de més de 2 quilòmetres, tenia 12 carrosses i es van llançar 2 tones de caramels sense al·lèrgens. Al llarg del recorregut hi havia espais inclusius senyalitzats, i a la porta de l'estació per on sortien els Reis, un espai tranquil per a infants amb trastorn de l'espectre autista.",
        es: "Desde las 17:00 había animación en el escenario de la plaza de l'Estació. A las 20:00 los Reyes saludaron desde el balcón de la Paeria, donde recibieron las llaves de la ciudad. La cabalgata, de más de 2 kilómetros, tenía 12 carrozas y se lanzaron 2 toneladas de caramelos sin alérgenos. A lo largo del recorrido había espacios inclusivos señalizados, y en la puerta de la estación por donde salían los Reyes, un espacio tranquilo para niños con trastorno del espectro autista.",
        en: "There was entertainment on the stage in Plaça de l'Estació from 17:00. At 20:00 the Kings greeted the crowd from the balcony of the Paeria, the town hall, where they received the keys to the city. The parade, over 2 kilometres long, had 12 floats and threw 2 tonnes of allergen-free sweets. There were signposted inclusive areas along the route, and a quiet area for autistic children at the station door the Kings came out of.",
      },
      sources: [
        { name: "Cavalcada de Reis 2026", url: "https://www.paeria.cat/ca/actualitat/agenda/cavalcada-de-reis-2026", publisher: "La Paeria, Ajuntament de Lleida" },
        { name: "La Factoria dels Reixos incorpora nous oficis i l'espai de la plaça de la Llotja (30/12/2025)", url: "https://www.paeria.cat/ca/actualitat/noticies/la-factoria-dels-reixos-incorpora-nous-oficis-i-l2019espai-de-la-placa-de-la-llotja", publisher: "La Paeria, Ajuntament de Lleida" },
        { name: "La Factoria dels Reixos obre la venda d'entrades i dona el tret de sortida a la programació de Nadal (18/11/2026)", url: "https://www.paeria.cat/ca/actualitat/noticies/la-factoria-dels-reixos-obre-la-venda-d2019entrades-i-dona-el-tret-de-sortida-a-la-programacio-de-nadal", publisher: "La Paeria, Ajuntament de Lleida" },
      ],
    },
  },
  {
    key: "tarragona",
    name: "Tarragona",
    hosts: /(^|\.)tarragona\.cat$/,
    watch: "https://www.tarragona.cat/cultura/agenda/2027/gener",
    guide: "tarragona",
    past: {
      date: "2026-01-05",
      time: "19:00",
      start: "carrer Reial",
      route: ["plaça dels Carros", "carrer Apodaca", "plaça de la Mitja Lluna", "carrer Unió", "Rambla Nova (dos tombs)", "carrer Sant Agustí", "Portalet"],
      end: "plaça de la Font",
      endTime: "20:30",
      arrival: { time: "18:15", place: "el Serrallo" },
      url: "https://www.tarragona.cat/cultura/agenda/2026/gener/arribada-cavalcada-reis-dorient-tarragona",
      read: "2026-10-31",
      arrivalText: {
        ca: "18:15, per mar, al Serrallo",
        es: "18:15, por mar, en el Serrallo",
        en: "18:15, by sea, at El Serrallo",
      },
      notes: {
        ca: "Els Reis van arribar amb vaixell al barri mariner del Serrallo, saludats per les sirenes dels vaixells del port i 21 salves, i van saludar des del balcó del Teatret del Serrallo. La cavalcada la va obrir la carrossa del Fanal de la ciutat, amb les de l'Estel, la Sínia, el Dromedari, el Camell i l'Elefant. Cap a les 20:30 va arribar a la plaça de la Font, on l'alcalde va lliurar als Reis les claus de la ciutat. L'organitzen l'Ajuntament i el Consell Municipal de la Cavalcada de Reis i l'Home dels Nassos.",
        es: "Los Reyes llegaron en barco al barrio marinero del Serrallo, saludados por las sirenas de los barcos del puerto y 21 salvas, y saludaron desde el balcón del Teatret del Serrallo. Abrió la cabalgata la carroza del Fanal de la ciudad, con las de l'Estel, la Sínia, el Dromedari, el Camell y l'Elefant. Hacia las 20:30 llegó a la plaza de la Font, donde el alcalde entregó a los Reyes las llaves de la ciudad. La organizan el Ayuntamiento y el Consell Municipal de la Cavalcada de Reis i l'Home dels Nassos.",
        en: "The Kings arrived by boat in the fishermen's quarter of El Serrallo, greeted by the sirens of the ships in the port and a 21-shot salute, and spoke from the balcony of the Teatret del Serrallo. The city's Fanal float opened the parade, followed by others such as the Star, the Water Wheel, the Dromedary, the Camel and the Elephant. At about 20:30 it reached Plaça de la Font, where the mayor handed the Kings the keys to the city. It is run by the City Council and its Cavalcada de Reis and Home dels Nassos council.",
      },
      sources: [{ name: "L'arribada, la cavalcada i la salutació de Ses Majestats els Reis Mags d'Orient a Tarragona (2026)", url: "https://www.tarragona.cat/cultura/agenda/2026/gener/arribada-cavalcada-reis-dorient-tarragona", publisher: "Ajuntament de Tarragona" }],
    },
  },
  {
    key: "reus",
    name: "Reus",
    hosts: /(^|\.)reus\.cat$/,
    watch: "https://www.reus.cat/ajuntament/notes-de-premsa",
    past: {
      date: "2026-01-05",
      time: "18:30",
      start: "passeig de Sunyer",
      route: ["plaça del Nen de les Oques", "carrer de Sant Joan", "raval de Jesús", "raval de Martí Folguera", "raval de Robuster", "raval de Sant Pere", "raval del Pallol", "carrer de la Selva del Camp", "carrer de l'Amargura", "plaça del Pintor Fortuny", "carrer de Llovera"],
      end: "plaça del Mercadal",
      arrival: { time: "16:30", place: "plaça d'Anton Borrell" },
      url: "https://www.reus.cat/noticia/la-cavalcada-de-reis-2026-tindra-un-nou-recorregut",
      read: "2026-10-31",
      announcedRoute: true,
      published: "2025-12-15",
      arrivalText: {
        ca: "16:30, a la plaça d'Anton Borrell",
        es: "16:30, en la plaza d'Anton Borrell",
        en: "16:30, at Plaça d'Anton Borrell",
      },
      notes: {
        ca: "L'Ajuntament va presentar la cavalcada del 2026 el 15 de desembre de 2025, amb un recorregut diferent de l'habitual. Segons aquell anunci, les autoritats municipals havien de rebre els Reis a la plaça d'Anton Borrell i, al final, els Reis havien de baixar pel carrer de Llovera fins a la plaça del Mercadal per recollir les claus de la ciutat. Es preveien un tram tranquil per a persones amb sensibilitats sensorials al carrer de l'Amargura (entre els carrers de Salvador Espriu i de Nolla), un espai per a persones amb mobilitat reduïda al raval del Pallol i el repartiment de 4,5 tones de caramels. Els patges arribaven el 29 de desembre al balcó de la Casa Rull.",
        es: "El Ayuntamiento presentó la cabalgata de 2026 el 15 de diciembre de 2025, con un recorrido distinto del habitual. Según ese anuncio, las autoridades municipales tenían que recibir a los Reyes en la plaza d'Anton Borrell y, al final, los Reyes tenían que bajar por la calle de Llovera hasta la plaza del Mercadal para recoger las llaves de la ciudad. Se preveían un tramo tranquilo para personas con sensibilidades sensoriales en la calle de l'Amargura (entre las calles de Salvador Espriu y de Nolla), un espacio para personas con movilidad reducida en el raval del Pallol y el reparto de 4,5 toneladas de caramelos. Los pajes llegaban el 29 de diciembre al balcón de la Casa Rull.",
        en: "The City Council presented the 2026 parade on 15 December 2025, with a route that differed from the usual one. Under that plan, municipal officials were to receive the Kings in Plaça d'Anton Borrell and, at the end, the Kings were to come down Carrer de Llovera to Plaça del Mercadal to collect the keys to the city. It provided for a quiet stretch for people with sensory sensitivities on Carrer de l'Amargura (between Carrer de Salvador Espriu and Carrer de Nolla), an area for people with reduced mobility on Raval del Pallol and 4.5 tonnes of sweets. The royal pages were due on 29 December, on the balcony of the Casa Rull.",
      },
      sources: [{ name: "La Cavalcada de Reis 2026 tindrà un nou recorregut (15/12/2025)", url: "https://www.reus.cat/noticia/la-cavalcada-de-reis-2026-tindra-un-nou-recorregut", publisher: "Ajuntament de Reus" }],
    },
  },
  {
    key: "sabadell",
    name: "Sabadell",
    hosts: /(^|\.)sabadell\.cat$/,
    // The council moved to web.sabadell.cat in November 2026; its Christmas agenda lists the 2027 parade.
    watch: "https://web.sabadell.cat/nadal",
    past: {
      // Read on 31 Oct 2026; on 21 Nov 2026 the address redirected to web.sabadell.cat and answered 404.
      gone: "2026-11-21",
      date: "2026-01-05",
      time: "18:00",
      start: "ronda de Pau Vila amb carretera de Barcelona",
      route: ["carretera de Barcelona", "avinguda de Barberà", "Rambla", "plaça del Doctor Robert", "passeig de la Plaça Major", "passeig de Manresa", "via de Massagué", "avinguda de l'Onze de Setembre", "plaça de la Creu Alta", "carretera de Prats de Lluçanès", "carrer de Francesc Layret", "avinguda de la Concòrdia", "avinguda de Matadepera"],
      end: "avinguda de Can Deu",
      endTime: "21:00",
      url: "https://www.sabadell.cat/ca/?option=com_content&view=article&id=246271&Itemid=2907",
      read: "2026-10-31",
      startText: {
        ca: "18:00, ronda de Pau Vila amb carretera de Barcelona",
        es: "18:00, ronda de Pau Vila con carretera de Barcelona",
        en: "18:00, Ronda de Pau Vila at Carretera de Barcelona",
      },
      arrivalText: {
        ca: "La pàgina de la cavalcada no la detalla",
        es: "La página de la cabalgata no la detalla",
        en: "Not given on the parade page",
      },
      notes: {
        ca: "La cavalcada va anar de sud a nord: va sortir a les 18:00 de la ronda de Pau Vila amb la carretera de Barcelona i havia d'arribar a les 21:00 a l'avinguda de Can Deu, a la zona nord. Hi havia un tram de baix impacte sonor i lumínic.",
        es: "La cabalgata fue de sur a norte: salió a las 18:00 de la ronda de Pau Vila con la carretera de Barcelona y tenía que llegar a las 21:00 a la avenida de Can Deu, en la zona norte. Había un tramo de bajo impacto sonoro y lumínico.",
        en: "The parade ran south to north: it left the corner of Ronda de Pau Vila and Carretera de Barcelona at 18:00 and was due at Avinguda de Can Deu, in the north of the city, at 21:00. One stretch had low noise and low light.",
      },
      sources: [{ name: "Cavalcada de Reis (2026)", url: "https://www.sabadell.cat/ca/?option=com_content&view=article&id=246271&Itemid=2907", publisher: "Ajuntament de Sabadell" }],
    },
  },
  {
    key: "mataro",
    name: "Mataró",
    hosts: /(^|\.)(mataro\.cat|culturamataro\.cat)$/,
    watch: "https://www.mataro.cat/ca/actualitat/noticies",
    // Council news "dijous 19 novembre 2026" (read 25 Nov 2026): "El Nadal culminarà el 5 de gener amb l'arribada de Ses
    // Majestats els Reis d'Orient i la tradicional Cavalcada"; "el 5 de gener [el Port] es convertirà novament en
    // l'escenari de l'arribada per mar de Ses Majestats"; "el Parc Central tornarà a acollir el Campament Reial de l'1
    // al 4 de gener"; "Els Carters Reials també recorreran diferents barris de Mataró els dies 2, 3 i 4 de gener".
    // No time and no route yet. Earlier: 30 Oct 2026, 20 places for the new Serenins float, until 22 Nov.
    news2027: {
      published: "2026-11-19",
      url: "https://www.mataro.cat/ca/actualitat/noticies/2026/mataro-encendra-el-nadal-el-27-de-novembre-amb-una-gran-festa-participativa-al-nou-parc-central",
      alsoUrl: "https://www.mataro.cat/ca/actualitat/noticies/2026/l2019ajuntament-obre-la-cavalcada-de-reis-a-la-ciutadania-amb-una-carrossa-participativa",
      text: {
        ca: "L'Ajuntament ja ha confirmat que la cavalcada serà el 5 de gener de 2027, amb l'arribada dels Reis per mar al port i una carrossa nova, la dels Serenins, oberta al públic (la preinscripció es va tancar el 22 de novembre). El Campament Reial és al Parc Central de l'1 al 4 de gener i els carters reials passen pels barris el 2, 3 i 4 de gener.",
        es: "El Ayuntamiento ya ha confirmado que la cabalgata será el 5 de enero de 2027, con la llegada de los Reyes por mar al puerto y una carroza nueva, la de los Serenins, abierta al público (la preinscripción se cerró el 22 de noviembre). El Campamento Real está en el Parc Central del 1 al 4 de enero y los carteros reales recorren los barrios el 2, 3 y 4 de enero.",
        en: "The City Council has already confirmed the parade for 5 January 2027, with the Kings arriving by sea at the harbour and a new float, the Serenins, open to the public (applications closed on 22 November). The royal camp is in the Parc Central from 1 to 4 January and the royal letter-carriers tour the neighbourhoods on 2, 3 and 4 January.",
      },
    },
    past: {
      date: "2026-01-05",
      time: "17:00",
      start: "plaça de Josep Cusachs",
      route: ["avinguda del Perú", "passeig de Rocafonda", "ronda d'Alfons X el Savi", "plaça d'Espanya", "camí de la Geganta", "plaça de Granollers", "avinguda de Puig i Cadafalch", "avinguda de la Gatassa", "plaça de Manuel Serra i Xifra", "ronda de Leopoldo O'Donnell", "carrer de Joan Larrea", "ronda de Francesc Macià", "Camí Ral", "ronda de Barceló", "avinguda del Maresme", "carrer de Lepant", "la Rambla"],
      end: "la Riera",
      endTime: "21:30",
      arrival: { time: "12:00", place: "port de Mataró" },
      url: "https://www.mataro.cat/ca/actualitat/avisos/afectacions-al-transit-per-la-cavalcada-de-reis-2026-el-dia-5-de-gener",
      read: "2026-10-31",
      published: "2025-11-20",
      arrivalText: {
        ca: "12:00, per mar, al port de Mataró",
        es: "12:00, por mar, en el puerto de Mataró",
        en: "12:00, by sea, at Mataró harbour",
      },
      notes: {
        ca: "Els Reis van arribar al port amb el llaüt Sant Ramon i l'alcalde els va lliurar la clau de la ciutat. A la tarda, la cavalcada (21 grups i més de 700 participants) va sortir a les 17:00 i havia d'arribar a l'Ajuntament cap a les 21:00, on els Reis i l'alcalde parlaven als infants des del balcó; l'avís de trànsit en preveia el final a les 21:30. Hi havia sis espais accessibles, i el Campament Reial del Parc Central va obrir de l'1 al 4 de gener. L'Ajuntament en va publicar el programa el 20 de novembre de 2025 i el recorregut, el 22 de desembre.",
        es: "Los Reyes llegaron al puerto en el llaüt Sant Ramon y el alcalde les entregó la llave de la ciudad. Por la tarde, la cabalgata (21 grupos y más de 700 participantes) salió a las 17:00 y tenía que llegar al Ayuntamiento hacia las 21:00, donde los Reyes y el alcalde hablaban a los niños desde el balcón; el aviso de tráfico preveía el final a las 21:30. Había seis espacios accesibles, y el Campamento Real del Parc Central abrió del 1 al 4 de enero. El Ayuntamiento publicó el programa el 20 de noviembre de 2025 y el recorrido, el 22 de diciembre.",
        en: "The Kings landed at the harbour from the llaüt (a traditional boat) Sant Ramon, and the mayor gave them the key to the city. The afternoon parade (21 groups and over 700 participants) left at 17:00 and was due at the town hall at about 21:00, where the Kings and the mayor spoke to the children from the balcony; the traffic notice put the end at 21:30. There were six accessible areas, and the royal camp in Parc Central was open from 1 to 4 January. The City Council published the programme on 20 November 2025 and the route on 22 December.",
      },
      sources: [
        { name: "Tot a punt per viure un Nadal amb més llums que mai, i amb noves carrosses i nous personatges a la Cavalcada (20/11/2025)", url: "https://www.mataro.cat/ca/actualitat/noticies/2025/tot-a-punt-per-viure-un-nadal-amb-mes-llums-que-mai-i-amb-noves-carrosses-i-nous-personatges-a-la-cavalcada-1", publisher: "Ajuntament de Mataró" },
        { name: "Afectacions al trànsit per la Cavalcada de Reis 2026 el dia 5 de gener (22/12/2025)", url: "https://www.mataro.cat/ca/actualitat/avisos/afectacions-al-transit-per-la-cavalcada-de-reis-2026-el-dia-5-de-gener", publisher: "Ajuntament de Mataró" },
        { name: "Mataró encendrà el Nadal el 27 de novembre amb una gran festa participativa al Nou Parc Central (19/11/2026)", url: "https://www.mataro.cat/ca/actualitat/noticies/2026/mataro-encendra-el-nadal-el-27-de-novembre-amb-una-gran-festa-participativa-al-nou-parc-central", publisher: "Ajuntament de Mataró" },
        { name: "L'Ajuntament obre la Cavalcada de Reis a la ciutadania amb una carrossa participativa (30/10/2026)", url: "https://www.mataro.cat/ca/actualitat/noticies/2026/l2019ajuntament-obre-la-cavalcada-de-reis-a-la-ciutadania-amb-una-carrossa-participativa", publisher: "Ajuntament de Mataró" },
      ],
    },
  },
  {
    key: "badalona",
    name: "Badalona",
    hosts: /(^|\.)badalona\.cat$/,
    watch: "https://www.badalona.cat/ca/serveis-ajuntament/cultura/festes/reis",
    news2027: {
      published: "2026-10-13",
      url: "https://www.badalona.cat/ca/actualitat/noticies/el-proxim-dilluns-19-doctubre-sobre-el-termini-de-presentacio-de-sol-licituds-per-als-infants-que-vulguin-participar-en-la-cavalcada-de-reis-anant-a-dalt-de-les-carrosses",
      alsoUrl: "https://www.badalona.cat/ca/serveis-ajuntament/cultura/festes/reis/sorteig-per-escollir-els-infants-que-aniran-a-dalt-de-les-carrosses-de-la-cavalcada-de-reis-2027",
      text: {
        ca: "L'Ajuntament ja prepara la Cavalcada de Reis 2027: el sorteig dels infants que aniran a dalt de les carrosses es va fer el 12 de novembre (hi entraven els de 9 a 14 anys el 5 de gener de 2027) i la seva web ja en publica l'acta amb les llistes finals.",
        es: "El Ayuntamiento ya prepara la Cabalgata de Reyes 2027: el sorteo de los niños que irán en las carrozas se hizo el 12 de noviembre (entraban los de 9 a 14 años el 5 de enero de 2027) y su web ya publica el acta con las listas finales.",
        en: "The City Council is already preparing the 2027 parade: the draw for the children who ride on the floats was held on 12 November (open to those aged 9 to 14 on 5 January 2027) and its website now publishes the minutes with the final lists.",
      },
    },
    past: {
      date: "2026-01-05",
      time: "18:00",
      start: "avinguda de Pius XII amb carrer de Ramiro de Maeztu",
      arrival: { time: "16:00", place: "Estadi Municipal de Badalona" },
      url: "https://www.badalona.cat/ca/serveis-ajuntament/cultura/festes/reis/reis-2025-2026",
      read: "2026-10-31",
      startText: {
        ca: "18:00, avinguda de Pius XII, cantonada amb el carrer de Ramiro de Maeztu",
        es: "18:00, avenida de Pius XII, esquina con la calle de Ramiro de Maeztu",
        en: "18:00, Avinguda de Pius XII at Carrer de Ramiro de Maeztu",
      },
      arrivalText: {
        ca: "16:00, en helicòpter, a l'Estadi Municipal",
        es: "16:00, en helicóptero, en el Estadi Municipal",
        en: "16:00, by helicopter, at the Estadi Municipal",
      },
      notes: {
        ca: "La rebuda a l'Estadi Municipal era gratuïta però calia reservar l'entrada (des del 22 de desembre a badalona.cat); les portes obrien a les 14:30 i tancaven a les 15:30. L'alcalde va lliurar als Reis la Clau Màgica que obre totes les llars de la ciutat. El lema de la cavalcada era «El somni que ens guia». Al carrer de Sant Bru, entre el carrer de Martí i Julià i la riera de Canyadó, hi havia un tram amigable amb les persones neurodiverses: la música baixava, la llum s'atenuava i els caramels es repartien en lloc de llançar-se. L'Ajuntament només en va detallar en text el punt de sortida.",
        es: "La recepción en el Estadi Municipal era gratuita pero había que reservar la entrada (desde el 22 de diciembre en badalona.cat); las puertas abrían a las 14:30 y cerraban a las 15:30. El alcalde entregó a los Reyes la Llave Mágica que abre todos los hogares de la ciudad. El lema de la cabalgata era «El somni que ens guia». En la calle de Sant Bru, entre la calle de Martí i Julià y la riera de Canyadó, había un tramo amigable con las personas neurodiversas: la música bajaba, la luz se atenuaba y los caramelos se repartían en lugar de lanzarse. El Ayuntamiento solo detalló por escrito el punto de salida.",
        en: "The welcome at the Estadi Municipal was free but needed a ticket (bookable from 22 December on badalona.cat); doors opened at 14:30 and closed at 15:30. The mayor handed the Kings the Magic Key that opens every home in the city. The parade's theme was 'El somni que ens guia' (the dream that guides us). On Carrer de Sant Bru, between Carrer de Martí i Julià and Riera de Canyadó, a stretch was friendly to neurodivergent people: music down, lights dimmed and sweets handed out rather than thrown. The council gave only the starting point in writing.",
      },
      sources: [
        { name: "Reis 2025-2026", url: "https://www.badalona.cat/ca/serveis-ajuntament/cultura/festes/reis/reis-2025-2026", publisher: "Ajuntament de Badalona" },
        { name: "Cavalcada de Reis (agenda, 5/1/2026)", url: "https://www.badalona.cat/ca/serveis-ajuntament/cultura/agenda/cavalcada-de-reis-1", publisher: "Ajuntament de Badalona" },
        { name: "Sorteig per escollir els infants per la Cavalcada de Reis 2027 (acta, 12/11/2026)", url: "https://www.badalona.cat/ca/serveis-ajuntament/cultura/festes/reis/sorteig-per-escollir-els-infants-que-aniran-a-dalt-de-les-carrosses-de-la-cavalcada-de-reis-2027", publisher: "Ajuntament de Badalona" },
        { name: "Sol·licituds per als infants que vulguin participar en la Cavalcada de Reis 2027 (13/10/2026)", url: "https://www.badalona.cat/ca/actualitat/noticies/el-proxim-dilluns-19-doctubre-sobre-el-termini-de-presentacio-de-sol-licituds-per-als-infants-que-vulguin-participar-en-la-cavalcada-de-reis-anant-a-dalt-de-les-carrosses", publisher: "Ajuntament de Badalona" },
      ],
    },
  },
  {
    key: "igualada",
    name: "Igualada",
    hosts: /(^|\.)igualada\.cat$/,
    watch: "https://www.igualada.cat/ca/la-ciutat/festes-i-tradicions/festa-de-reis",
    past: {
      date: "2026-01-05",
      time: "18:00",
      url: "https://www.igualada.cat/ca/noticies/ses-majestats-i-el-patge-faruk-a-punt-d2019arribar-a-igualada-tot-preparat-per-la-cxxxi-festa-de-reis-d2019igualada",
      read: "2026-10-31",
      published: "2025-12-11",
      arrivalText: {
        ca: "Concert de bandes a les 17:15 i rebuda de l'alcalde cap a les 18:00",
        es: "Concierto de bandas a las 17:15 y recepción del alcalde hacia las 18:00",
        en: "Band concert at 17:15, mayor's welcome at about 18:00",
      },
      startText: {
        ca: "Cap a les 18:00, pels carrers del centre",
        es: "Hacia las 18:00, por las calles del centro",
        en: "About 18:00, through the town centre",
      },
      notes: {
        ca: "La Festa dels Reis d'Igualada és festa patrimonial d'interès nacional des del 2016 (Acord GOV/166/2016 de la Generalitat). Segons la declaració, la primera cavalcada documentada és del 1899, i el repartiment de regals ja es feia abans, amb referències orals des del 1895. El que la fa única: centenars de patges pugen als balcons amb llargues escales de fusta de colors i lliuren els regals a les cases del recorregut, i quan acaba la cavalcada reparteixen la resta per tota la ciutat. Abans, el 28 de desembre arriba el patge Faruk, que porta un llibre blanc i un de negre, i l'1 de gener els infants li lliuren la carta al Teatre Municipal l'Ateneu. El 2026, el 5 de gener, hi va haver concert de bandes al passeig de Verdaguer a les 17:15; cap a les 18:00 l'alcalde va rebre els Reis, i la carrossa del patge Faruk va obrir la cavalcada. Hi havia una zona tranquil·la al final del passeig de Mossèn Jacint Verdaguer, a l'altura de l'estació de tren. L'organitza la Comissió Cavalcada de Reis d'Igualada amb el suport de l'Ajuntament, que en va publicar el programa l'11 de desembre de 2025.",
        es: "La Festa dels Reis de Igualada es fiesta patrimonial de interés nacional desde 2016 (Acuerdo GOV/166/2016 de la Generalitat). Según la declaración, la primera cabalgata documentada es de 1899, y el reparto de regalos ya se hacía antes, con referencias orales desde 1895. Lo que la hace única: cientos de pajes suben a los balcones con largas escaleras de madera de colores y entregan los regalos en las casas del recorrido, y cuando acaba la cabalgata reparten el resto por toda la ciudad. Antes, el 28 de diciembre llega el paje Faruk, que lleva un libro blanco y uno negro, y el 1 de enero los niños le entregan la carta en el Teatre Municipal l'Ateneu. En 2026, el 5 de enero, hubo concierto de bandas en el paseo de Verdaguer a las 17:15; hacia las 18:00 el alcalde recibió a los Reyes, y la carroza del paje Faruk abrió la cabalgata. Había una zona tranquila al final del paseo de Mossèn Jacint Verdaguer, a la altura de la estación de tren. La organiza la Comissió Cavalcada de Reis d'Igualada con el apoyo del Ayuntamiento, que publicó el programa el 11 de diciembre de 2025.",
        en: "Igualada's Festa dels Reis has been a festival of national heritage interest since 2016 (Generalitat agreement GOV/166/2016). According to the declaration, the first documented parade dates from 1899, and presents were already being handed out before that, with oral accounts from 1895. What makes it unique: hundreds of royal pages climb long, coloured wooden ladders to the balconies and deliver the presents to the homes along the route, then hand out the rest across town once the parade is over. Before that, Patge Faruk, the royal messenger, arrives on 28 December with a white book and a black one, and on 1 January children give him their letters at the Teatre Municipal l'Ateneu. On 5 January 2026 there was a band concert on Passeig de Verdaguer at 17:15; at about 18:00 the mayor welcomed the Kings, and Patge Faruk's float opened the parade. There was a quiet area at the end of Passeig de Mossèn Jacint Verdaguer, by the train station. It is run by the Comissió Cavalcada de Reis d'Igualada with the City Council's support; the council published the programme on 11 December 2025.",
      },
      sources: [
        { name: "Ses Majestats i el Patge Faruk, a punt d'arribar a Igualada: tot preparat per la CXXXI Festa de Reis d'Igualada (11/12/2025)", url: "https://www.igualada.cat/ca/noticies/ses-majestats-i-el-patge-faruk-a-punt-d2019arribar-a-igualada-tot-preparat-per-la-cxxxi-festa-de-reis-d2019igualada", publisher: "Ajuntament d'Igualada" },
        { name: "Festa de Reis", url: "https://www.igualada.cat/ca/la-ciutat/festes-i-tradicions/festa-de-reis", publisher: "Ajuntament d'Igualada" },
        { name: "ACORD GOV/166/2016, de 27 de desembre, pel qual es declara festa patrimonial d'interès nacional la Festa dels Reis d'Igualada (DOGC núm. 7276, 29.12.2016)", url: "https://dogc.gencat.cat/ca/document-del-dogc/?documentId=770302", publisher: "DOGC" },
      ],
    },
  },
];

/** Igualada's declaration (DOGC núm. 7276, 29.12.2016). */
export const IGUALADA_DECLARATION = {
  name: "Acord GOV/166/2016",
  agreed: "2016-12-27",
  published: "2016-12-29",
  url: "https://dogc.gencat.cat/ca/document-del-dogc/?documentId=770302",
} as const;

export function townByKey(key: TownKey): Town {
  const town = TOWNS.find((t) => t.key === key);
  if (!town) throw new Error(`reis: no town ${key}`);
  return town;
}

/* -------------------------------------------------------------------------- */
/* Sources                                                                    */
/* -------------------------------------------------------------------------- */

const shopsSource = (part: string) => SHOPS.sources.find((s) => s.name.includes(part));

const BASE_SOURCES: B2Source[] = [
  { name: "Els Reis d'Orient tornen a Barcelona amb una Cavalcada plena de novetats (2/1/2026)", url: U.bcnRoute2026, publisher: "Ajuntament de Barcelona" },
  { name: "Dossier de premsa: Reis 2026 (2/1/2026)", url: U.bcnDossier2026, publisher: "Ajuntament de Barcelona" },
  { name: "Cavalcada de Reis 2026: horari i recorregut", url: U.bcnParadePage, publisher: "Ajuntament de Barcelona" },
  { name: "Barcelona vibra amb la màgia del Nadal (programa del 2025, 12/11/2025)", url: U.bcnProgramme2025, publisher: "Ajuntament de Barcelona" },
  { name: "Els Reis d'Orient (Nadal 2026)", url: U.bcnReisPage, publisher: "Ajuntament de Barcelona" },
  { name: `${FIRA_DE_REIS.officialName} (16/12/2026-6/1/2027)`, url: FIRA_DE_REIS.activityUrl, publisher: "Ajuntament de Barcelona" },
  { name: "Tradicions de Reis", url: U.bcnTraditions, publisher: "Ajuntament de Barcelona" },
  { name: "Cavalcada de Reis", url: U.bcnCulturaPopular, publisher: "Ajuntament de Barcelona, Cultura Popular" },
  { name: "Servei de Premsa: Reis", url: REIS_WATCH.barcelonaPress, publisher: "Ajuntament de Barcelona" },
  { name: "Inscripcions a la Cavalcada de Reis 2027", url: BARCELONA_NEWS_2027.url, publisher: "Ajuntament de Barcelona" },
  { name: "Cavalcada de Reis: resultat del sorteig de la Crida 2027", url: BARCELONA_NEWS_2027.results.url, publisher: "Ajuntament de Barcelona" },
  { name: "Transport públic per a la Cavalcada de Reis de Barcelona 2026 (5/1/2026)", url: U.tmb2026, publisher: "TMB" },
  { name: "Horaris del metro i bus de Barcelona", url: U.tmbHours, publisher: "TMB" },
  ...HOLIDAY_SOURCES_2027.slice(0, 1).map((s) => ({ name: s.name, url: s.url, publisher: s.publisher })),
  { name: SCHOOL_SOURCE.name, url: SCHOOL_SOURCE.url, publisher: SCHOOL_SOURCE.publisher },
  ...[shopsSource("EMT/89/2026"), shopsSource("Llei 18/2017")].filter((s): s is B2Source => Boolean(s)),
];

/** "Ajuntament de Terrassa", "Ajuntament d'Igualada", "Ajuntament de l'Hospitalet de Llobregat", "Ajuntament del Prat de Llobregat". */
export function councilName(town: string): string {
  if (/^El /.test(town)) return `Ajuntament del ${town.slice(3)}`;
  if (/^L'/.test(town)) return `Ajuntament de l'${town.slice(2)}`;
  if (/^[AEIOUÀÈÉÍÒÓÚ]/i.test(town)) return `Ajuntament d'${town}`;
  return `Ajuntament de ${town}`;
}

/** Every source the page cites, the 2027 slots' pages first, each once. */
export function reisSources(announced: Announced2027 = ANNOUNCED_2027, moreTowns: readonly ReisTown[] = REIS_TOWNS): B2Source[] {
  const filled: B2Source[] = [];
  if (announced.barcelona) filled.push({ name: "Cavalcada de Reis 2027", url: announced.barcelona.url, publisher: "Ajuntament de Barcelona" });
  for (const town of TOWNS) {
    const slot = announced.towns[town.key];
    if (slot) filled.push({ name: `Cavalcada de Reis 2027 (${town.name})`, url: slot.url, publisher: town.past.sources[0]?.publisher ?? town.name });
  }
  for (const town of moreTowns) {
    if (town.y2027) filled.push({ name: `Cavalcada de Reis 2027 (${town.name})`, url: town.y2027.url, publisher: councilName(town.name) });
  }
  const more: B2Source[] = moreTowns.flatMap((town) => [
    { name: `Cavalcada de Reis 2026 (${town.name})`, url: town.y2026.url, publisher: councilName(town.name) },
    ...(town.y2026.alsoUrl ? [{ name: `Cavalcada de Reis 2026 (${town.name})`, url: town.y2026.alsoUrl, publisher: councilName(town.name) }] : []),
    ...(town.news2027 ? [{ name: `Cavalcada de Reis 2027 (${town.name})`, url: town.news2027.url, publisher: councilName(town.name) }] : []),
    ...(town.news2027?.alsoUrl ? [{ name: `Cavalcada de Reis 2027 (${town.name})`, url: town.news2027.alsoUrl, publisher: councilName(town.name) }] : []),
  ]);
  const seen = new Set<string>();
  const out: B2Source[] = [];
  const pastSources = TOWNS.flatMap((t) => (t.past.gone ? t.past.sources.filter((s) => s.url !== t.past.url) : t.past.sources));
  for (const source of [...filled, ...BASE_SOURCES, ...pastSources, ...more]) {
    if (seen.has(source.url)) continue;
    seen.add(source.url);
    out.push(source);
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/* Wording helpers                                                            */
/* -------------------------------------------------------------------------- */

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

function joinList(items: readonly string[], locale: Locale): string {
  const and = { ca: "i", es: "y", en: "and" }[locale];
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

/**
 * A council's place name in the page's language: "amb" (at the corner of)
 * and "dos tombs" (twice round) translated, and a capital in English, where
 * street names are proper nouns ("Passeig de Colom").
 */
export function localPlace(place: string, locale: Locale): string {
  if (locale === "ca") return place;
  const out = place
    .replace(/ amb /g, locale === "es" ? " con " : " at ")
    .replace("(dos tombs)", locale === "es" ? "(dos vueltas)" : "(twice)");
  return locale === "en" ? cap(out).replace(/ at ([a-zà-ú])/g, (_, c: string) => ` at ${c.toUpperCase()}`) : out;
}

/** "a les 18:00" / "a las 18:00" / "at 18:00". */
function at(time: string, locale: Locale): string {
  return { ca: `a les ${time}`, es: `a las ${time}`, en: `at ${time}` }[locale];
}

/** "Sortida: X. Recorregut: a, b, c. Arribada: Y (21:10)." for any council's list. */
function routeLine(p: Parade, locale: Locale): string {
  const t = {
    ca: { start: "Sortida", route: "Recorregut", end: "Arribada" },
    es: { start: "Salida", route: "Recorrido", end: "Llegada" },
    en: { start: "Start", route: "Route", end: "End" },
  }[locale];
  const parts: string[] = [];
  if (p.start) parts.push(`${t.start}: ${localPlace(p.start, locale)} (${p.time})`);
  if (p.route?.length) parts.push(`${t.route}: ${p.route.map((name) => localPlace(name, locale)).join(", ")}`);
  if (p.end) parts.push(`${t.end}: ${localPlace(p.end, locale)}${p.endTime ? ` (${p.endTime})` : ""}`);
  return parts.length ? `${parts.join(". ")}.` : "";
}

const AS_OF: Record<Locale, string> = {
  ca: `comprovat ${elDateYear(REIS_AS_OF)}`,
  es: `comprobado el ${dateYear(REIS_AS_OF, "es")}`,
  en: `checked on ${dateYear(REIS_AS_OF, "en")}`,
};

/** ", però anuncia que el divendres 4 de desembre hi publicarà tot el programa de Nadal" while that day is still ahead of REIS_AS_OF. */
function programmeDue(locale: Locale): string {
  if (REIS_AS_OF > BARCELONA_PROGRAMME_DUE.date) return "";
  const day = dayDate(BARCELONA_PROGRAMME_DUE.date, locale);
  return {
    ca: `, però anuncia que el ${day} hi publicarà totes les activitats del Nadal 2026`,
    es: `, pero anuncia que el ${day} publicará en ella todas las actividades de la Navidad 2026`,
    en: `, but says it will post all of its Christmas 2026 activities on ${day}`,
  }[locale];
}

const COUNCIL: Record<Locale, string> = { ca: "Ajuntament", es: "Ayuntamiento", en: "City Council" };

/** The towns the page covers: "Girona, Lleida, Tarragona, Sabadell, Terrassa i 19 ciutats més". */
export function townNames(locale: Locale): string {
  const all = [...TOWNS.map((t) => t.name), ...REIS_TOWNS.map((t) => t.name)];
  const first = ["Girona", "Lleida", "Tarragona", "Sabadell", "Terrassa"].filter((name) => all.includes(name));
  const rest = all.length - first.length;
  if (rest <= 0) return joinList(first, locale);
  const more = { ca: `${rest} ciutats més`, es: `${rest} ciudades más`, en: `${rest} more towns` }[locale];
  return joinList([...first, more], locale);
}

/* -------------------------------------------------------------------------- */
/* Meta                                                                       */
/* -------------------------------------------------------------------------- */

type Meta = { path: string; title: string; excerpt: string };

export const REIS_META: Record<Locale, Meta> = {
  ca: {
    path: "guies/cavalcada-de-reis-barcelona",
    title: "Cavalcada de Reis 2027 a Barcelona i Catalunya: horari i recorregut",
    excerpt: "La Cavalcada de Reis 2027 a Barcelona, Girona, Lleida, Tarragona, Igualada i altres ciutats: a quina hora és, el recorregut, on arriben els Reis i què obre el dia 6.",
  },
  es: {
    path: "guias/cabalgata-de-reyes-barcelona",
    title: "Cabalgata de Reyes 2027 en Barcelona y Cataluña: horario y recorrido",
    excerpt: "La Cabalgata de Reyes 2027 en Barcelona, Girona, Lleida, Tarragona, Igualada y otras ciudades: a qué hora es, el recorrido, dónde llegan los Reyes y qué abre el día 6.",
  },
  en: {
    path: "guides/three-kings-parade-barcelona",
    title: "Three Kings Parade 2027 in Barcelona and Catalonia: times and route",
    excerpt: "The 2027 Three Kings parade in Barcelona, Girona, Lleida, Tarragona, Igualada and other towns: what time it starts, the route, where the Kings arrive and what opens on the 6th.",
  },
};

/**
 * The search title: the parade's day until Barcelona publishes, then the start time.
 * Pending wording changed 28 Nov 2026 (batch 11D, CTR): the searches are "cabalgata de reyes 2027" and
 * "cuándo es la cabalgata de reyes 2027" (Spain-wide, not only Barcelona), so the title opens with them
 * and answers the day; "horario y recorrido" promised a 2027 timetable that is not published yet.
 */
export function reisSeoTitle(locale: Locale, barcelona: Parade | null = ANNOUNCED_2027.barcelona): string {
  if (barcelona) {
    return {
      ca: `Cavalcada de Reis 2027 Barcelona: recorregut i hora, ${barcelona.time}`,
      es: `Cabalgata de Reyes 2027 Barcelona: recorrido y hora, ${barcelona.time}`,
      en: `Three Kings Parade 2027 Barcelona: ${barcelona.time} start and route`,
    }[locale];
  }
  const day = shortDate(PARADE_DAY, locale);
  return {
    ca: `Cavalcada de Reis 2027: ${day}, Barcelona i Catalunya`,
    es: `Cabalgata de Reyes 2027: ${day}, Barcelona y Cataluña`,
    en: `Three Kings Parade 2027: ${day}, Barcelona and Catalonia`,
  }[locale];
}

/** Answer-first description: the day until Barcelona publishes, then its times. */
export function reisDescription(locale: Locale, barcelona: Parade | null = ANNOUNCED_2027.barcelona): string {
  if (barcelona) {
    const day = dayDate(barcelona.date, locale, false);
    const arrival = barcelona.arrival?.time;
    return {
      ca: `Cavalcada de Reis 2027 a Barcelona: ${day}, ${arrival ? `arribada dels Reis a les ${arrival} i ` : ""}sortida a les ${barcelona.time}. Recorregut, horaris i altres ciutats.`,
      es: `Cabalgata de Reyes 2027 en Barcelona: ${day}, ${arrival ? `llegada de los Reyes a las ${arrival} y ` : ""}salida a las ${barcelona.time}. Recorrido, horarios y otras ciudades.`,
      en: `Barcelona's 2027 Three Kings parade: ${day}, ${arrival ? `Kings arrive at ${arrival}, ` : ""}parade starts at ${barcelona.time}. Route, passing times and other towns.`,
    }[locale];
  }
  // Pending (28 Nov 2026, batch 11D): the day first, Barcelona's 2026 start time, and the towns whose
  // 2027 start time is already on the page (names only, from the filled slots); the old wording if it does not fit.
  const eve = dayDate(PARADE_DAY, locale, false);
  const names = joinList(allTowns().filter((t) => t.slot).map((t) => t.name), locale);
  const withTowns = names
    ? {
        ca: `La Cavalcada de Reis 2027: el vespre ${caDel(eve)}. Barcelona encara no té hora (el 2026, ${BARCELONA_2026.time}); ja la tenen ${names}.`,
        es: `La Cabalgata de Reyes 2027: la tarde del ${eve}. Barcelona aún no tiene hora (en 2026, ${BARCELONA_2026.time}); ya la tienen ${names}.`,
        en: `The 2027 Three Kings parade: the evening of ${eve}. No Barcelona time yet (${BARCELONA_2026.time} in 2026); ${names} have theirs.`,
      }[locale]
    : "";
  if (withTowns && withTowns.length <= 155) return withTowns;
  return {
    ca: `La Cavalcada de Reis 2027 de Barcelona és el vespre ${caDel(eve)}. Horari i recorregut del 2026, i les de Girona, Lleida i Tarragona.`,
    es: `La Cabalgata de Reyes 2027 de Barcelona es la tarde del ${eve}. Horario y recorrido de 2026, y las de Girona, Lleida y Tarragona.`,
    en: `Barcelona's 2027 Three Kings parade is on the evening of ${eve}. The 2026 route and times, plus Girona, Lleida and Tarragona.`,
  }[locale];
}

/* -------------------------------------------------------------------------- */
/* Barcelona                                                                  */
/* -------------------------------------------------------------------------- */

const B = BARCELONA_2026;
const B_ARRIVAL = B.arrival?.time ?? "";

/** The lead: Barcelona's 2027 parade, or the day and last year's times until it is published. */
export function reisLead(locale: Locale, barcelona: Parade | null = ANNOUNCED_2027.barcelona): string {
  const holiday = holidayOn(REIS_DAY);
  const reis = dayDate(REIS_DAY, locale, false);
  const holidayLine = holiday
    ? { ca: `El ${reis} és festiu a tot Catalunya.`, es: `El ${reis} es festivo en toda Cataluña.`, en: `${cap(reis)} is a public holiday across Catalonia.` }[locale]
    : "";
  if (barcelona) {
    const where = [barcelona.start, barcelona.end].filter(Boolean).join(" → ");
    const arrival = barcelona.arrival
      ? {
          ca: ` Els Reis arriben${barcelona.arrival.time ? ` ${at(barcelona.arrival.time, "ca")}` : ""} (${barcelona.arrival.place}).`,
          es: ` Los Reyes llegan${barcelona.arrival.time ? ` ${at(barcelona.arrival.time, "es")}` : ""} (${barcelona.arrival.place}).`,
          en: ` The Kings arrive${barcelona.arrival.time ? ` ${at(barcelona.arrival.time, "en")}` : ""} (${barcelona.arrival.place}).`,
        }[locale]
      : "";
    const more = barcelona.stops?.length
      ? { ca: " L'horari de pas, carrer a carrer, és a la taula de sota.", es: " El horario de paso, calle a calle, está en la tabla de abajo.", en: " The passing times, street by street, are in the table below." }[locale]
      : barcelona.route?.length
        ? { ca: " El recorregut és a sota.", es: " El recorrido está abajo.", en: " The route is below." }[locale]
        : { ca: " L'Ajuntament encara no n'ha publicat el recorregut complet.", es: " El Ayuntamiento aún no ha publicado el recorrido completo.", en: " The City Council has not published the full route yet." }[locale];
    return {
      ca: `**La Cavalcada de Reis 2027 de Barcelona és el ${dayDate(barcelona.date, "ca")} ${at(barcelona.time, "ca")}${where ? ` (${where})` : ""}.**${arrival} ${holidayLine}${more} Font: [Ajuntament de Barcelona](${barcelona.url}), consultada ${caEl(dateYear(barcelona.read, "ca"))}.`,
      es: `**La Cabalgata de Reyes 2027 de Barcelona es el ${dayDate(barcelona.date, "es")} ${at(barcelona.time, "es")}${where ? ` (${where})` : ""}.**${arrival} ${holidayLine}${more} Fuente: [Ayuntamiento de Barcelona](${barcelona.url}), consultada el ${dateYear(barcelona.read, "es")}.`,
      en: `**Barcelona's 2027 Three Kings parade is on ${dayDate(barcelona.date, "en")} ${at(barcelona.time, "en")}${where ? ` (${where})` : ""}.**${arrival} ${holidayLine}${more} Source: [Barcelona City Council](${barcelona.url}), read on ${dateYear(barcelona.read, "en")}.`,
    }[locale];
  }
  return {
    ca: `**La Cavalcada de Reis de Barcelona del 2027 és el vespre ${caDel(dayDate(PARADE_DAY, "ca"))}, i el ${reis} és festiu a tot Catalunya.** L'Ajuntament encara no n'ha publicat l'horari ni el recorregut (${AS_OF.ca}). El 2026 els Reis van arribar per mar al Portal de la Pau a les ${B_ARRIVAL}, i a les ${B.time} la cavalcada va sortir del parc de la Ciutadella cap a la Font Màgica de Montjuïc; l'horari previst acabava a les ${B.endTime}. Aquí tens el recorregut i l'horari de pas del 2026 i les cavalcades de ${townNames("ca")}; els del 2027 els afegim el dia que es publiquin.`,
    es: `**La Cabalgata de Reyes de Barcelona de 2027 es la tarde del ${dayDate(PARADE_DAY, "es")}, y el ${reis} es festivo en toda Cataluña.** El Ayuntamiento aún no ha publicado el horario ni el recorrido (${AS_OF.es}). En 2026 los Reyes llegaron por mar al Portal de la Pau a las ${B_ARRIVAL}, y a las ${B.time} la cabalgata salió del parque de la Ciutadella hacia la Font Màgica de Montjuïc; el horario previsto terminaba a las ${B.endTime}. Aquí tienes el recorrido y el horario de paso de 2026 y las cabalgatas de ${townNames("es")}; los de 2027 los añadimos el día que se publiquen.`,
    en: `**Barcelona's 2027 Three Kings parade is on the evening of ${dayDate(PARADE_DAY, "en")}, and ${reis} is a public holiday across Catalonia.** The City Council has not published the times or the route yet (${AS_OF.en}). In 2026 the Kings arrived by sea at Portal de la Pau at ${B_ARRIVAL}, and at ${B.time} the parade left Parc de la Ciutadella for the Magic Fountain of Montjuïc; the timetable ended at ${B.endTime}. Here are the 2026 route and passing times and the parades in ${townNames("en")}; the 2027 ones go in the day they are published.`,
  }[locale];
}

/** The route table: 2027's stops once published, 2026's (labelled) until then. */
export function stopsTable(locale: Locale, barcelona: Parade | null = ANNOUNCED_2027.barcelona): Block {
  const current = barcelona?.stops?.length ? barcelona : null;
  const p = current ?? B;
  const year = current ? current.date.slice(0, 4) : B.date.slice(0, 4);
  const caption = {
    ca: `Horari de pas previst de la Cavalcada de Reis de Barcelona, ${year}`,
    es: `Horario de paso previsto de la Cabalgata de Reyes de Barcelona, ${year}`,
    en: `Barcelona Three Kings parade: expected passing times, ${year}`,
  }[locale];
  const headers = { ca: ["Hora", "Punt del recorregut"], es: ["Hora", "Punto del recorrido"], en: ["Time", "Point on the route"] }[locale];
  const startLabel = { ca: "sortida", es: "salida", en: "start" }[locale];
  const rows = (p.stops ?? []).map((stop, i) => [stop.time, i === 0 ? `${localPlace(stop.place, locale)} (${startLabel})` : localPlace(stop.place, locale)]);
  const source = current
    ? { ca: `Font: [Ajuntament de Barcelona](${current.url}), consultada ${caEl(dateYear(current.read, "ca"))}.`, es: `Fuente: [Ayuntamiento de Barcelona](${current.url}), consultada el ${dateYear(current.read, "es")}.`, en: `Source: [Barcelona City Council](${current.url}), read on ${dateYear(current.read, "en")}.` }[locale]
    : {
        ca: `Horari del 2026, publicat per l'Ajuntament el ${dateYear(PAST.cavalcada2026.route, "ca")}; el del 2027 encara no s'ha publicat. Les hores són previstes: la cavalcada pot anar més lenta.`,
        es: `Horario de 2026, publicado por el Ayuntamiento el ${dateYear(PAST.cavalcada2026.route, "es")}; el de 2027 aún no se ha publicado. Las horas son previstas: la cabalgata puede ir más lenta.`,
        en: `The 2026 timetable, published by the City Council on ${dateYear(PAST.cavalcada2026.route, "en")}; the 2027 one is not out yet. Times are expected times: the parade can run late.`,
      }[locale];
  // The table note is plain text: strip the link markdown there.
  return table(caption, headers, rows, source.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"));
}

/* -------------------------------------------------------------------------- */
/* The towns                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * One view over both kinds of town: the eight first covered (`TOWNS`, with
 * long notes) and the ones added on 5 Nov 2026 (`REIS_TOWNS`, compact rows
 * from reis-towns.ts). The table and the sections list them together, in
 * alphabetical order without the article ("El Prat" under P).
 */
export interface TownView {
  name: string;
  hosts: RegExp;
  watch: string;
  slot: Parade | null;
  news2027?: { published: string; url: string; alsoUrl?: string; text: Record<Locale, string>; confirmsDate?: true };
  /** True for the first eight towns, whose notes are a full account of 2026. */
  full: boolean;
  past: Parade;
  arrivalText?: Record<Locale, string>;
  startText?: Record<Locale, string>;
  notes?: Record<Locale, string>;
  announcedRoute?: true;
  guide?: B2Key;
  /** The day the 2026 page was found removed (then it is named, not linked). */
  gone?: string;
}

const sortName = (name: string) => name.replace(/^(L'|El |La |Les |Els )/, "");

export function allTowns(announced: Announced2027 = ANNOUNCED_2027, more: readonly ReisTown[] = REIS_TOWNS): TownView[] {
  const views: TownView[] = [
    ...TOWNS.map((t) => ({
      name: t.name,
      hosts: t.hosts,
      watch: t.watch,
      slot: announced.towns[t.key],
      // Both towns with 2027 news here (Mataró, Badalona) confirmed the date in it.
      news2027: t.news2027 ? { ...t.news2027, confirmsDate: true as const } : undefined,
      past: t.past,
      arrivalText: t.past.arrivalText,
      startText: t.past.startText,
      notes: t.past.notes,
      announcedRoute: t.past.announcedRoute,
      guide: t.guide,
      gone: t.past.gone,
      full: true,
    })),
    ...more.map((t) => ({ name: t.name, hosts: t.hosts, watch: t.watch, slot: t.y2027, news2027: t.news2027, past: t.y2026, startText: t.startText, arrivalText: t.arrivalText, notes: t.notes, announcedRoute: t.announcedRoute, guide: t.guide, full: false })),
  ];
  return views.sort((a, b) => sortName(a.name).localeCompare(sortName(b.name), "ca"));
}

/**
 * " Horari de pas aproximat: 18:15, carrer X; 18:30, carrer Y." for a town whose council gives passing times
 * (Badalona's 2027 map, 4 Dec 2026). The first and last stops are the start and the end, already in routeLine.
 */
export function townStopsLine(slot: Parade, locale: Locale): string {
  const middle = (slot.stops ?? []).slice(1, -1);
  if (!middle.length) return "";
  const label = { ca: "Horari de pas aproximat", es: "Horario de paso aproximado", en: "Approximate passing times" }[locale];
  return ` ${label}: ${middle.map((stop) => `${stop.time}, ${localPlace(stop.place, locale)}`).join("; ")}.`;
}

const PENDING: Record<Locale, string> = { ca: "per confirmar", es: "por confirmar", en: "to be confirmed" };

function townStatus(town: TownView, locale: Locale): string {
  const slot = town.slot;
  if (slot) {
    const notes = slot.notes ? ` ${slot.notes[locale]}` : "";
    const stops = townStopsLine(slot, locale);
    const arrival = slot.arrival ? { ca: `Arribada dels Reis: ${slot.arrival.place}${slot.arrival.time ? ` (${slot.arrival.time})` : ""}. `, es: `Llegada de los Reyes: ${slot.arrival.place}${slot.arrival.time ? ` (${slot.arrival.time})` : ""}. `, en: `The Kings arrive: ${slot.arrival.place}${slot.arrival.time ? ` (${slot.arrival.time})` : ""}. ` }[locale] : "";
    return {
      ca: `**2027:** ${dayDate(slot.date, "ca")}, ${at(slot.time, "ca")}. ${arrival}${routeLine(slot, "ca")}${stops}${notes} Font: [${COUNCIL.ca}](${slot.url}), consultada ${caEl(dateYear(slot.read, "ca"))}.`,
      es: `**2027:** ${dayDate(slot.date, "es")}, ${at(slot.time, "es")}. ${arrival}${routeLine(slot, "es")}${stops}${notes} Fuente: [${COUNCIL.es}](${slot.url}), consultada el ${dateYear(slot.read, "es")}.`,
      en: `**2027:** ${dayDate(slot.date, "en")}, ${at(slot.time, "en")}. ${arrival}${routeLine(slot, "en")}${stops}${notes} Source: [${COUNCIL.en}](${slot.url}), read on ${dateYear(slot.read, "en")}.`,
    }[locale];
  }
  const news = town.news2027 ? ` ${town.news2027.text[locale]}` : "";
  return {
    ca: `**2027:** ${PENDING.ca}. L'Ajuntament encara no n'ha publicat l'horari (${TOWNS_AS_OF.ca}); el publicarà a [la seva web](${town.watch}).${news}`,
    es: `**2027:** ${PENDING.es}. El Ayuntamiento aún no ha publicado el horario (${TOWNS_AS_OF.es}); lo publicará en [su web](${town.watch}).${news}`,
    en: `**2027:** ${PENDING.en}. The council has not published the times yet (${TOWNS_AS_OF.en}); it will post them on [its website](${town.watch}).${news}`,
  }[locale];
}

/**
 * "Sortida a les 18:35 (avinguda del Maresme); final cap a les 21:50 (plaça de
 * Sant Ildefons). Els Reis havien arribat a les 18:00 (avinguda de la Fama)."
 * from the row itself. Place names go in brackets, as the council writes
 * them, so no article has to be guessed in front of them.
 */
function pastSummary(p: Parade, locale: Locale, startText?: Record<Locale, string>): string {
  const place = (name: string) => ` (${localPlace(name, locale)})`;
  const start = startText
    ? { ca: `Sortida: ${lower(startText.ca)}`, es: `Salida: ${lower(startText.es)}`, en: `Start: ${lower(startText.en)}` }[locale]
    : { ca: `Sortida ${at(p.time, "ca")}`, es: `Salida ${at(p.time, "es")}`, en: `Start ${at(p.time, "en")}` }[locale] + (p.start && !startText ? place(p.start) : "");
  const endWord = { ca: "final", es: "final", en: "end" }[locale];
  const endAt = p.endTime ? { ca: ` cap a les ${p.endTime}`, es: ` hacia las ${p.endTime}`, en: ` at about ${p.endTime}` }[locale] : "";
  const end = p.endTime && (p.end || !startText)
    ? `; ${endWord}${endAt}${p.end ? place(p.end) : ""}`
    : p.end
      ? `; ${endWord}: ${localPlace(p.end, locale)}`
      : "";
  const arrival = p.arrival
    ? ` ${{ ca: "Els Reis havien arribat", es: "Los Reyes habían llegado", en: "The Kings had arrived" }[locale]}${p.arrival.time ? ` ${at(p.arrival.time, locale)}` : ""}${place(p.arrival.place)}.`
    : "";
  return `${start}${end}.${arrival}`;
}

const SOURCE_LINK: Record<Locale, (url: string) => string> = {
  ca: (url) => `Font: [web de l'Ajuntament](${url}).`,
  es: (url) => `Fuente: [web del Ayuntamiento](${url}).`,
  en: (url) => `Source: [council website](${url}).`,
};

/** A 2026 page the council has since removed: named with the day it was read, not linked. */
const GONE_SOURCE: Record<Locale, (read: string) => string> = {
  ca: (read) => `Font: web de l'Ajuntament, consultada ${caEl(dateYear(read, "ca"))}; l'Ajuntament ja l'ha retirada.`,
  es: (read) => `Fuente: web del Ayuntamiento, consultada el ${dateYear(read, "es")}; el Ayuntamiento ya la ha retirado.`,
  en: (read) => `Source: council website, read on ${dateYear(read, "en")}; the council has since taken the page down.`,
};

function townPast(town: TownView, locale: Locale): string[] {
  const p = town.past;
  const route = routeLine(p, locale);
  const routeLabel = town.announcedRoute
    ? { ca: "Recorregut del 2026, tal com el va anunciar l'Ajuntament", es: "Recorrido de 2026, tal como lo anunció el Ayuntamiento", en: "The 2026 route as the council announced it" }[locale]
    : { ca: "Recorregut del 2026", es: "Recorrido de 2026", en: "The 2026 route" }[locale];
  const how = { ca: "Com va ser el 2026", es: "Cómo fue en 2026", en: "How 2026 went" }[locale];
  // The first eight towns carry a full account; the others a summary built from the row.
  const account = town.full && town.notes ? town.notes[locale] : [pastSummary(p, locale, town.startText), town.notes?.[locale]].filter(Boolean).join(" ");
  const source = town.gone ? GONE_SOURCE[locale](p.read) : SOURCE_LINK[locale](p.url);
  const out = [`**${how}:** ${account} ${source}`];
  if (route && p.route?.length) out.push(`**${routeLabel}:** ${route}`);
  return out;
}

const GUIDE_LINE: Partial<Record<B2Key, Record<Locale, string>>> = {
  girona: { ca: "Si hi vas des de Barcelona", es: "Si vas desde Barcelona", en: "Going from Barcelona" },
  tarragona: { ca: "Si hi vas des de Barcelona", es: "Si vas desde Barcelona", en: "Going from Barcelona" },
  figueres: { ca: "Si hi vas des de Barcelona", es: "Si vas desde Barcelona", en: "Going from Barcelona" },
};

function townBlocks(locale: Locale, announced: Announced2027): Block[] {
  const blocks: Block[] = [];
  for (const town of allTowns(announced)) {
    const texts = [townStatus(town, locale), ...townPast(town, locale)];
    if (town.guide) {
      const label = GUIDE_LINE[town.guide]?.[locale] ?? "";
      texts.push(`${label}: ${b2link(town.guide, locale, B2_TITLES[town.guide][locale])}.`);
    }
    blocks.push(...h3(town.name, ...texts));
  }
  return blocks;
}

const NOT_GIVEN: Record<Locale, string> = { ca: "La web no la detalla", es: "La web no la detalla", en: "Not given on the council's page" };

/** The towns at a glance: 2026 arrival and start, and where 2027 stands. */
export function townRows(locale: Locale, announced: Announced2027 = ANNOUNCED_2027, more: readonly ReisTown[] = REIS_TOWNS): string[][] {
  return allTowns(announced, more).map((town) => {
    const p = town.past;
    const start = town.startText?.[locale] ?? `${p.time}, ${localPlace(p.start ?? "", locale)}`;
    const arrival = town.arrivalText?.[locale] ?? (p.arrival ? `${p.arrival.time ? `${p.arrival.time}, ` : ""}${localPlace(p.arrival.place, locale)}` : NOT_GIVEN[locale]);
    const pending = town.news2027?.confirmsDate
      ? { ca: "Per confirmar (dia confirmat, 5 de gener)", es: "Por confirmar (día confirmado, 5 de enero)", en: "To be confirmed (date confirmed, 5 January)" }[locale]
      : cap(PENDING[locale]);
    const now = town.slot ? `${cap(dayDate(town.slot.date, locale, false))}, ${town.slot.time}` : pending;
    return [town.name, arrival, start, now];
  });
}

const TOWNS_AS_OF: Record<Locale, string> = {
  ca: `comprovat ${elDateYear(REIS_TOWNS_AS_OF)}`,
  es: `comprobado el ${dateYear(REIS_TOWNS_AS_OF, "es")}`,
  en: `checked on ${dateYear(REIS_TOWNS_AS_OF, "en")}`,
};

function townTable(locale: Locale, announced: Announced2027): Block {
  const n = allTowns(announced).length;
  const caption = { ca: `Cavalcades de Reis a ${n} ciutats de Catalunya: el 2026 i el 2027`, es: `Cabalgatas de Reyes en ${n} ciudades de Cataluña: 2026 y 2027`, en: `Three Kings parades in ${n} Catalan towns: 2026 and 2027` }[locale];
  const headers = {
    ca: ["Ciutat", "Arribada dels Reis (2026)", "Cavalcada (2026)", "2027"],
    es: ["Ciudad", "Llegada de los Reyes (2026)", "Cabalgata (2026)", "2027"],
    en: ["Town", "Kings arrive (2026)", "Parade starts (2026)", "2027"],
  }[locale];
  const note = {
    ca: `De la web de cada ajuntament, ${TOWNS_AS_OF.ca}. Les dades del 2026 són de l'última edició: l'horari del 2027 pot canviar.`,
    es: `De la web de cada ayuntamiento, ${TOWNS_AS_OF.es}. Los datos de 2026 son de la última edición: el horario de 2027 puede cambiar.`,
    en: `From each council's website, ${TOWNS_AS_OF.en}. The 2026 details are from the last edition: 2027 times may change.`,
  }[locale];
  return table(caption, headers, townRows(locale, announced), note);
}

/** Where the towns stand: who has published 2027, who has confirmed the date, who is left out. */
export function townsIntro(locale: Locale, announced: Announced2027 = ANNOUNCED_2027): string {
  const towns = allTowns(announced);
  const published = towns.filter((t) => t.slot).map((t) => t.name);
  const dated = towns.filter((t) => !t.slot && t.news2027?.confirmsDate).map((t) => t.name);
  const status = published.length
    ? {
        ca: `Ja han publicat l'horari del 2027: ${joinList(published, "ca")}. La resta, encara no (${TOWNS_AS_OF.ca}).`,
        es: `Ya han publicado el horario de 2027: ${joinList(published, "es")}. El resto, aún no (${TOWNS_AS_OF.es}).`,
        en: `Already published for 2027: ${joinList(published, "en")}. The rest, not yet (${TOWNS_AS_OF.en}).`,
      }[locale]
    : {
        ca: `Cap ajuntament no ha publicat encara l'horari del 2027 (${TOWNS_AS_OF.ca}): fins que ho facin, és ${PENDING.ca}.`,
        es: `Ningún ayuntamiento ha publicado aún el horario de 2027 (${TOWNS_AS_OF.es}): hasta que lo hagan, está ${PENDING.es}.`,
        en: `No council has published its 2027 times yet (${TOWNS_AS_OF.en}): until they do, they are ${PENDING.en}.`,
      }[locale];
  const confirmed = dated.length
    ? {
        ca: ` ${joinList(dated, "ca")} ja ${dated.length > 1 ? "n'han" : "n'ha"} confirmat la data, el 5 de gener.`,
        es: ` ${joinList(dated, "es")} ya ${dated.length > 1 ? "han" : "ha"} confirmado la fecha, el 5 de enero.`,
        en: ` ${joinList(dated, "en")} ${dated.length > 1 ? "have" : "has"} confirmed the date, 5 January.`,
      }[locale]
    : "";
  const when = {
    ca: " Els ajuntaments solen publicar el recorregut a la segona quinzena de desembre: el 2025, Reus el va presentar el 15 de desembre i Mataró el va publicar el 22.",
    es: " Los ayuntamientos suelen publicar el recorrido en la segunda quincena de diciembre: en 2025, Reus lo presentó el 15 de diciembre y Mataró lo publicó el 22.",
    en: " Councils usually publish the route in the second half of December: in 2025 Reus presented it on 15 December and Mataró published it on the 22nd.",
  }[locale];
  const leftOut = REIS_TOWNS_LEFT_OUT.length ? ` ${REIS_TOWNS_LEFT_OUT.map((t) => t.reason[locale]).join(" ")}` : "";
  return {
    ca: `${status}${confirmed}${when} A la taula i a sota, com van ser les del 2026, segons la web de cada ajuntament.${leftOut}`,
    es: `${status}${confirmed}${when} En la tabla y debajo, cómo fueron las de 2026, según la web de cada ayuntamiento.${leftOut}`,
    en: `${status}${confirmed}${when} The table and the sections below show how the 2026 parades went, from each council's website.${leftOut}`,
  }[locale];
}

/* -------------------------------------------------------------------------- */
/* 5 and 6 January                                                            */
/* -------------------------------------------------------------------------- */

function daysParas(locale: Locale): string[] {
  const holiday = holidayOn(REIS_DAY);
  const reis = dayDate(REIS_DAY, locale);
  const eve = dayDate(PARADE_DAY, locale, false);
  const from = dayDate(SCHOOL_CHRISTMAS.from, locale);
  const to = dayDate(SCHOOL_CHRISTMAS.to, locale);
  const before = SHOP_DAYS.before.map((iso) => dayDate(iso, locale, false));
  const municipal = SHOP_DAYS.municipalJanuary ? dayDate(SHOP_DAYS.municipalJanuary, locale, false) : "";
  const schoolLink = (label: string) => `[${label}](/${locale}/${TOOL_PATHS.school[locale]}/)`;
  const T = TRANSPORT_2026;
  const published = dateYear(T.published, locale);
  const stations = joinList(T.stations, locale);

  const holidayText = holiday
    ? {
        ca: `**Festiu.** El ${reis} és festiu a tot Catalunya (${holiday.name.ca}, Ordre EMT/52/2026). El ${eve}, dia de la cavalcada, és feiner.`,
        es: `**Festivo.** El ${reis} es festivo en toda Cataluña (${holiday.name.es}, Orden EMT/52/2026). El ${eve}, día de la cabalgata, es laborable.`,
        en: `**Public holiday.** ${cap(reis)} is a public holiday across Catalonia (${holiday.name.en}, Order EMT/52/2026). ${cap(eve)}, the day of the parade, is a working day.`,
      }[locale]
    : "";
  const shops = SHOP_DAYS.reisIsOpeningDay
    ? {
        ca: `**Botigues.** El 6 de gener és un dels dies d'obertura del calendari general del 2027 (Ordre EMT/89/2026).`,
        es: `**Tiendas.** El 6 de enero es uno de los días de apertura del calendario general de 2027 (Orden EMT/89/2026).`,
        en: `**Shops.** 6 January is one of the general opening days of 2027 (Order EMT/89/2026).`,
      }[locale]
    : {
        ca: `**Botigues.** El 5 de gener cada botiga obre amb el seu horari. El 6 no és cap dels dies d'obertura del calendari general del 2027 (Ordre EMT/89/2026): les botigues amb horari general tanquen, i només poden obrir les exemptes, com els forns i les pastisseries, les floristeries o les botigues de conveniència.${before.length ? ` Per als regals, el ${joinList(before, locale)} sí que és dia d'obertura del calendari general` : ""}${municipal ? `, i el ${municipal} és el dia d'obertura municipal per defecte als municipis que no en triïn un altre.` : "."} Tots els dies, a ${b2link("shops", "ca", "botigues obertes en festius")}.`,
        es: `**Tiendas.** El 5 de enero cada tienda abre con su horario. El 6 no es ninguno de los días de apertura del calendario general de 2027 (Orden EMT/89/2026): las tiendas con horario general cierran, y solo pueden abrir las exentas, como las panaderías y pastelerías, las floristerías o las tiendas de conveniencia.${before.length ? ` Para los regalos, el ${joinList(before, locale)} sí es día de apertura del calendario general` : ""}${municipal ? `, y el ${municipal} es el día de apertura municipal por defecto en los municipios que no elijan otro.` : "."} Todos los días, en ${b2link("shops", "es", "tiendas abiertas en festivos")}.`,
        en: `**Shops.** On 5 January each shop keeps its own hours. The 6th is not one of the general opening days of 2027 (Order EMT/89/2026): shops on the general timetable close, and only exempt ones may open, such as bakeries and cake shops, florists and convenience stores.${before.length ? ` For the presents, ${joinList(before, locale)} is a general opening day` : ""}${municipal ? `, and ${municipal} is the default municipal opening day in towns that do not choose another.` : "."} Every date is in ${b2link("shops", "en", "shops open on Sundays and holidays")}.`,
      }[locale];
  return [
    holidayText,
    {
      ca: `**Escola.** Les vacances de Nadal del curs ${SCHOOL_CHRISTMAS.label} van ${caDel(from)} ${caAl(to)}, tots dos inclosos (Ordre EDF/66/2026): el dia de la cavalcada i el de Reis encara són de vacances. Tot el curs, al ${schoolLink("calendari escolar")}.`,
      es: `**Colegio.** Las vacaciones de Navidad del curso ${SCHOOL_CHRISTMAS.label} van del ${from} al ${to}, ambos incluidos (Orden EDF/66/2026): el día de la cabalgata y el de Reyes aún son de vacaciones. Todo el curso, en el ${schoolLink("calendario escolar")}.`,
      en: `**School.** The ${SCHOOL_CHRISTMAS.label} Christmas holidays run from ${from} to ${to}, both inclusive (Order EDF/66/2026), so children are still off on the day of the parade and on Reis. The whole year is in the ${schoolLink("school calendar")}.`,
    }[locale],
    shops,
    {
      ca: `**Metro i bus a Barcelona.** TMB publica les mesures el mateix dia. El ${published} va anunciar que el metro funcionaria fins a les ${T.metroUntil}, per ser vigília de festiu, amb més trens a partir de les ${T.reinforcedFrom}, i que la majoria de línies de bus serien limitades o desviades entre les ${T.busFrom} i les ${T.busTo}, aproximadament; va reforçar el personal d'estacions com ${stations}. Per al 2027 encara no ha publicat res. ${paradeMetroStanding("ca")} Els horaris de cada nit, a ${b2link("hours", "ca", "l'horari del metro de Barcelona")}, i els de bus, Rodalies, FGC i tram el 5 i el 6, a ${b2link("christmasTransport", "ca", "transport per Nadal i Cap d'Any")}.`,
      es: `**Metro y bus en Barcelona.** TMB publica las medidas el mismo día. El ${published} anunció que el metro funcionaría hasta las ${T.metroUntil}, por ser víspera de festivo, con más trenes a partir de las ${T.reinforcedFrom}, y que la mayoría de líneas de bus serían limitadas o desviadas entre las ${T.busFrom} y las ${T.busTo}, aproximadamente; reforzó el personal de estaciones como ${stations}. Para 2027 aún no ha publicado nada. ${paradeMetroStanding("es")} Los horarios de cada noche, en ${b2link("hours", "es", "el horario del metro de Barcelona")}, y los de bus, Rodalies, FGC y tranvía el 5 y el 6, en ${b2link("christmasTransport", "es", "transporte en Navidad y Nochevieja")}.`,
      en: `**Metro and buses in Barcelona.** TMB announces its arrangements on the day itself. On ${published} it said the metro would run until ${T.metroUntil}, as it was the eve of a holiday, with extra trains from ${T.reinforcedFrom}, and that most bus lines would be cut short or diverted between about ${T.busFrom} and ${T.busTo}; it added staff at stations such as ${stations}. Nothing has been published for 2027 yet. ${paradeMetroStanding("en")} Each night's hours are in ${b2link("hours", "en", "Barcelona metro hours")}, and buses, Rodalies, FGC and the tram on the 5th and 6th in ${b2link("christmasTransport", "en", "public transport at Christmas and New Year")}.`,
    }[locale],
    {
      ca: `**Pont.** El 6 cau en dimecres: si vols fer pont, mira ${b2link("bridges2027", "ca", "els ponts del 2027")}.`,
      es: `**Puente.** El 6 cae en miércoles: si quieres hacer puente, mira ${b2link("bridges2027", "es", "los puentes de 2027")}.`,
      en: `**Long weekend.** The 6th falls on a Wednesday: to make a long weekend of it, see ${b2link("bridges2027", "en", "the 2027 long weekends")}.`,
    }[locale],
  ].filter(Boolean);
}

/* -------------------------------------------------------------------------- */
/* Body                                                                       */
/* -------------------------------------------------------------------------- */

const RELATED = ["christmasBarcelona", "christmasTraditions", "barcelonaDecember", "newYear", "shops", "winterSales", "barcelonaWinter", "bridges2027", "hours"] as const;

/** Where to see whether you were drawn, and what happens next (the council's PDF of the draw). */
export function drawResultsSentence(locale: Locale): string {
  const r = BARCELONA_NEWS_2027.results;
  const by = dateYear(r.contactBy, locale);
  // Past the contact deadline (by the page's check date, never the clock) the sentence says so.
  const past = REIS_AS_OF > r.contactBy;
  return past
    ? {
        ca: `El [resultat del sorteig](${r.url}) ja és públic: és una llista dels números d'inscripció escollits en cada franja d'edat. L'Ajuntament havia de contactar les persones seleccionades abans ${caDel(by)}; si el teu número hi surt i no t'han dit res, cal escriure a ${r.email}.`,
        es: `El [resultado del sorteo](${r.url}) ya es público: es una lista de los números de inscripción elegidos en cada franja de edad. El Ayuntamiento tenía que contactar a las personas seleccionadas antes del ${by}; si tu número sale y no te han dicho nada, hay que escribir a ${r.email}.`,
        en: `The [draw result](${r.url}) is out: a list of the entry numbers drawn in each age group. The City Council was to contact those selected before ${by}; if your number is on it and you have not heard from them, email ${r.email}.`,
      }[locale]
    : {
        ca: `El [resultat del sorteig](${r.url}) ja és públic: és una llista dels números d'inscripció escollits en cada franja d'edat. L'Ajuntament es posa en contacte amb les persones seleccionades abans ${caDel(by)}; si el teu número hi surt i no t'han dit res, cal escriure a ${r.email}.`,
        es: `El [resultado del sorteo](${r.url}) ya es público: es una lista de los números de inscripción elegidos en cada franja de edad. El Ayuntamiento se pone en contacto con las personas seleccionadas antes del ${by}; si tu número sale y no te han dicho nada, hay que escribir a ${r.email}.`,
        en: `The [draw result](${r.url}) is out: a list of the entry numbers drawn in each age group. The City Council contacts those selected before ${by}; if your number is on it and you have not heard from them, email ${r.email}.`,
      }[locale];
}

/** Barcelona's call for people to take part: open until 23 Nov 2026, then in the past tense. */
function signupsSentence(): Record<Locale, string> {
  const n = BARCELONA_NEWS_2027;
  const d = (iso: string, locale: Locale) => dateYear(iso, locale);
  return SIGNUPS_CLOSED
    ? {
        ca: `Ja s'hi està treballant: les [inscripcions per participar a la Cavalcada de Reis 2027](${n.url}), per a majors de 8 anys, van estar obertes ${caDel(d(n.opens, "ca"))} ${caAl(d(n.closes, "ca"))} i ja s'han tancat. ${drawResultsSentence("ca")}`,
        es: `Ya se está preparando: las [inscripciones para participar en la Cabalgata de Reyes 2027](${n.url}), para mayores de 8 años, estuvieron abiertas del ${d(n.opens, "es")} al ${d(n.closes, "es")} y ya se han cerrado. ${drawResultsSentence("es")}`,
        en: `Preparations have started: [sign-ups to take part in the 2027 parade](${n.url}), for anyone aged 8 or over, ran from ${d(n.opens, "en")} to ${d(n.closes, "en")} and have now closed. ${drawResultsSentence("en")}`,
      }
    : {
        ca: `Ja s'hi està treballant: l'Ajuntament ha obert les [inscripcions per participar a la Cavalcada de Reis 2027](${n.url}) ${caDel(d(n.opens, "ca"))} ${caAl(d(n.closes, "ca"))}, a les 23:59, per a majors de 8 anys.`,
        es: `Ya se está preparando: el Ayuntamiento ha abierto las [inscripciones para participar en la Cabalgata de Reyes 2027](${n.url}) del ${d(n.opens, "es")} al ${d(n.closes, "es")}, a las 23:59, para mayores de 8 años.`,
        en: `Preparations have started: the City Council has opened [sign-ups to take part in the 2027 parade](${n.url}) from ${d(n.opens, "en")} to ${d(n.closes, "en")} at 23:59, for anyone aged 8 or over.`,
      };
}

/** "Granollers (17:30), Reus (18:30) i Sabadell (18:00)": the towns whose 2027 slot is filled, with the start time. */
export function publishedTownsList(locale: Locale, announced: Announced2027 = ANNOUNCED_2027): string {
  return joinList(
    allTowns(announced)
      .filter((t) => t.slot)
      .map((t) => `${t.name} (${t.slot!.time})`),
    locale,
  );
}

function keyFactItems(locale: Locale, barcelona: Parade | null): { label: string; value: string }[] {
  const L = <T,>(value: Record<Locale, T>) => value[locale];
  const holiday = holidayOn(REIS_DAY);
  const time = barcelona
    ? barcelona.time
    : L({ ca: `Encara no anunciada (el 2026, a les ${B.time})`, es: `Aún no anunciada (en 2026, a las ${B.time})`, en: `Not announced yet (${B.time} in 2026)` });
  const arrival = barcelona?.arrival
    ? `${barcelona.arrival.place}${barcelona.arrival.time ? `, ${barcelona.arrival.time}` : ""}`
    : L({ ca: `El 2026, per mar al Portal de la Pau, a les ${B_ARRIVAL}`, es: `En 2026, por mar al Portal de la Pau, a las ${B_ARRIVAL}`, en: `In 2026, by sea at Portal de la Pau, ${B_ARRIVAL}` });
  const route = barcelona && (barcelona.start || barcelona.end)
    ? [barcelona.start, barcelona.end].filter(Boolean).join(" → ")
    : L({ ca: "El 2026, del parc de la Ciutadella a la Font Màgica de Montjuïc", es: "En 2026, del parque de la Ciutadella a la Font Màgica de Montjuïc", en: "In 2026, Parc de la Ciutadella to the Magic Fountain of Montjuïc" });
  return [
    { label: L({ ca: "Cavalcada de Barcelona", es: "Cabalgata de Barcelona", en: "Barcelona parade" }), value: cap(dayDate(barcelona?.date ?? PARADE_DAY, locale)) },
    { label: L({ ca: "Hora de sortida", es: "Hora de salida", en: "Start time" }), value: time },
    { label: L({ ca: "Arribada dels Reis", es: "Llegada de los Reyes", en: "The Kings arrive" }), value: arrival },
    { label: L({ ca: "Recorregut", es: "Recorrido", en: "Route" }), value: route },
    ...(holiday ? [{ label: L({ ca: "Dia de Reis", es: "Día de Reyes", en: "Three Kings' Day" }), value: L({ ca: `${cap(dayDate(REIS_DAY, "ca"))}, festiu a tot Catalunya`, es: `${cap(dayDate(REIS_DAY, "es"))}, festivo en toda Cataluña`, en: `${dayDate(REIS_DAY, "en")}, public holiday across Catalonia` }) }] : []),
    { label: L({ ca: "Vacances escolars", es: "Vacaciones escolares", en: "School holidays" }), value: L({ ca: `Fins ${caAl(dayDate(SCHOOL_CHRISTMAS.to, "ca"))}`, es: `Hasta el ${dayDate(SCHOOL_CHRISTMAS.to, "es")}`, en: `Until ${dayDate(SCHOOL_CHRISTMAS.to, "en")}` }) },
    { label: L({ ca: "Altres ciutats", es: "Otras ciudades", en: "Other towns" }), value: L({ ca: `${townNames("ca")}, a la taula de sota`, es: `${townNames("es")}, en la tabla de abajo`, en: `${townNames("en")}, in the table below` }) },
  ];
}

/*
 * Top-3 portfolio, pair P6 (config/top3-portfolio.json, frozen 2 Dec 2026):
 * "cabalgata de reyes 2027" on the SPANISH page (treatment). The Catalan page
 * is its CONTROL and must render exactly as before until the day-28 read
 * (30 Dec 2026, read 2 Jan 2027), so this block is drawn for Spanish and
 * English only; a test holds that.
 *
 * The top 3 on 2 Dec 2026 (escapadaambnens.com, rove.me, irbarcelona.org;
 * timeout.es refused the fetch) print Barcelona's 2026 times as if they were
 * 2027's and no other town. Under the glance box: the parades whose council
 * HAS published the 2027 time (the same rows as the town table below, each
 * with its council page and read date), Barcelona's status, and a calendar
 * file. Barcelona's programme was not out on 2 Dec 2026 (barcelona.cat
 * "La Cavalcada de Reis" and the council's press tag "reis" read that day:
 * only the participants' draw for 2027); nothing about it is guessed.
 */
export const REIS_TOP3_LOCALES: readonly Locale[] = ["es", "en"];
/** The day Barcelona's 2027 programme was last looked for, for this block. */
export const REIS_TOP3_BCN_CHECKED = "2026-12-04";
/** While Barcelona's 2027 parade is not filled in, a test fails from this day: look again and move REIS_TOP3_BCN_CHECKED. */
export const REIS_TOP3_BCN_RECHECK_BY = "2026-12-05";

export function reisTop3Blocks(locale: Locale, announced: Announced2027 = ANNOUNCED_2027): Block[] {
  if (!REIS_TOP3_LOCALES.includes(locale)) return [];
  const es = locale === "es";
  const confirmed = allTowns(announced).filter((t) => t.slot && t.slot.date === PARADE_DAY);
  const bcn = announced.barcelona;
  const council = es ? "Ayuntamiento" : "City Council";
  const read = (iso: string) => (es ? `consultada el ${dateYear(iso, "es")}` : `read on ${dateYear(iso, "en")}`);
  const rows: string[][] = [
    bcn
      ? ["Barcelona", bcn.time, `${localPlace(bcn.start ?? "", locale)}${bcn.end ? ` → ${localPlace(bcn.end, locale)}` : ""}`, `[${council}](${bcn.url}), ${read(bcn.read)}`]
      : ["Barcelona", es ? "Por confirmar" : "To be confirmed", es ? "Aún no publicado" : "Not published yet", es ? `Comprobado el ${dateYear(REIS_TOP3_BCN_CHECKED, "es")}` : `Checked on ${dateYear(REIS_TOP3_BCN_CHECKED, "en")}`],
    ...confirmed.map((t) => {
      const p = t.slot!;
      return [t.name, p.time, `${p.start ? localPlace(p.start, locale) : ""}${p.end ? ` → ${localPlace(p.end, locale)}` : ""}`, `[${council}](${p.url}), ${read(p.read)}`];
    }),
  ];
  const names = joinList(confirmed.map((t) => t.name), locale);
  const t = es
    ? {
        h: "Cabalgatas de Reyes 2027 con hora ya publicada",
        p: `A ${dateYear(REIS_TOP3_BCN_CHECKED, "es")}, ${confirmed.length} ayuntamientos ya han publicado la hora de su cabalgata del martes 5 de enero de 2027: ${names}. ${bcn ? "Barcelona también." : "Barcelona todavía no: en cuanto la publique, la añadimos aquí y en la tabla de abajo."} Las demás ciudades, con su cabalgata de 2026 como referencia, están más abajo.`,
        caption: "Cabalgatas de Reyes del 5 de enero de 2027 con hora publicada por el ayuntamiento",
        head: ["Ciudad", "Salida", "Recorrido (inicio → final)", "Fuente"],
        cal: "Cabalgatas de Reyes 2027",
        download: "Añadir al calendario (.ics)",
        event: (name: string, time: string) => `Cabalgata de Reyes de ${name} (salida a las ${time})`,
        bcnEvent: "Cabalgata de Reyes de Barcelona (hora por confirmar)",
        reyes: "Día de Reyes: festivo en toda Cataluña",
        note: "Días enteros: la hora de cada cabalgata va en el título. Puede cambiar por el tiempo el mismo día: mira los avisos del ayuntamiento.",
      }
    : {
        h: "2027 Three Kings parades with a published time",
        p: `As of ${dateYear(REIS_TOP3_BCN_CHECKED, "en")}, ${confirmed.length} councils have published the time of their parade on Tuesday 5 January 2027: ${names}. ${bcn ? "Barcelona has too." : "Barcelona has not yet: we will add it here and in the table below as soon as it does."} The other towns, with their 2026 parade for reference, are further down.`,
        caption: "Three Kings parades on 5 January 2027 with a time published by the council",
        head: ["Town", "Start", "Route (start → end)", "Source"],
        cal: "Three Kings parades 2027",
        download: "Add to calendar (.ics)",
        event: (name: string, time: string) => `${name} Three Kings parade (starts at ${time})`,
        bcnEvent: "Barcelona Three Kings parade (time to be confirmed)",
        reyes: "Three Kings' Day: public holiday across Catalonia",
        note: "All-day entries: each parade's time is in its title. It can change on the day because of the weather: check the council's notices.",
      };
  return [
    ...h2(t.h, t.p),
    table(t.caption, t.head, rows),
    {
      type: "calendar",
      title: t.cal,
      downloadLabel: t.download,
      filename: es ? "cabalgatas-reyes-2027" : "three-kings-parades-2027",
      events: [
        { date: PARADE_DAY, title: bcn ? t.event("Barcelona", bcn.time) : t.bcnEvent, scope: "Barcelona" },
        ...confirmed.map((x) => ({ date: PARADE_DAY, title: t.event(x.name, x.slot!.time), scope: x.name })),
        { date: REIS_DAY, title: t.reyes, scope: es ? "Cataluña" : "Catalonia" },
      ],
      note: t.note,
    } as Block,
  ];
}

export function buildReisBody(locale: Locale, announced: Announced2027 = ANNOUNCED_2027): Block[] {
  const L = <T,>(value: Record<Locale, T>) => value[locale];
  const bcn = announced.barcelona;
  const programme = dateYear(PAST.programme2025.published, locale);
  const routeDay = dateYear(PAST.cavalcada2026.route, locale);
  const fira = { from: dayDate(FIRA_DE_REIS.from, locale, false), to: dayDate(FIRA_DE_REIS.to, locale, false) };
  const fairsPage = fairsTownPath(locale, "barcelona");
  const reserved = joinList(BARCELONA_RESERVED_2026[locale], locale);
  const bRoute = joinList((B.route ?? []).map((name) => localPlace(name, locale)), locale);

  const whenParas: string[] = bcn
    ? [
        L({
          ca: `L'Ajuntament ha publicat la cavalcada del 2027: ${dayDate(bcn.date, "ca")}, sortida ${at(bcn.time, "ca")}.${bcn.arrival ? ` Arribada dels Reis: ${bcn.arrival.place}${bcn.arrival.time ? `, ${at(bcn.arrival.time, "ca")}` : ""}.` : ""} ${routeLine(bcn, "ca")} ([font](${bcn.url}), consultada ${caEl(dateYear(bcn.read, "ca"))}).`,
          es: `El Ayuntamiento ha publicado la cabalgata de 2027: ${dayDate(bcn.date, "es")}, salida ${at(bcn.time, "es")}.${bcn.arrival ? ` Llegada de los Reyes: ${bcn.arrival.place}${bcn.arrival.time ? `, ${at(bcn.arrival.time, "es")}` : ""}.` : ""} ${routeLine(bcn, "es")} ([fuente](${bcn.url}), consultada el ${dateYear(bcn.read, "es")}).`,
          en: `The City Council has published the 2027 parade: ${dayDate(bcn.date, "en")}, starting ${at(bcn.time, "en")}.${bcn.arrival ? ` The Kings arrive: ${bcn.arrival.place}${bcn.arrival.time ? `, ${at(bcn.arrival.time, "en")}` : ""}.` : ""} ${routeLine(bcn, "en")} ([source](${bcn.url}), read on ${dateYear(bcn.read, "en")}).`,
        }),
      ]
    : [
        L({
          ca: `Encara no s'ha anunciat (${AS_OF.ca}). La cavalcada és sempre el vespre del 5 de gener, la vigília de Reis, i el 2027 cau en ${dayDate(PARADE_DAY, "ca", false).split(" ")[0]}. L'Ajuntament en publica l'horari en dues fases: per a la del 2026, el ${programme} va anunciar l'arribada dels Reis i l'hora de sortida, i el ${routeDay} el recorregut complet amb l'horari de pas.`,
          es: `Aún no se ha anunciado (${AS_OF.es}). La cabalgata es siempre la tarde del 5 de enero, la víspera de Reyes, y en 2027 cae en ${dayDate(PARADE_DAY, "es", false).split(" ")[0]}. El Ayuntamiento publica el horario en dos fases: para la de 2026, el ${programme} anunció la llegada de los Reyes y la hora de salida, y el ${routeDay} el recorrido completo con el horario de paso.`,
          en: `Not announced yet (${AS_OF.en}). The parade is always on the evening of 5 January, the eve of Three Kings' Day, which in 2027 is a ${dayDate(PARADE_DAY, "en", false).split(" ")[0]}. The City Council publishes the times in two stages: for the 2026 parade, it announced the Kings' arrival and the start time on ${programme}, and the full route with passing times on ${routeDay}.`,
        }),
        L(signupsSentence()),
        L({
          ca: `Com a referència, el 2026 els Reis van arribar al Portal de la Pau a les ${B_ARRIVAL} i la cavalcada va sortir a les ${B.time}; l'horari previst la feia arribar al final, l'avinguda de Francesc Ferrer i Guàrdia, a les ${B.endTime}. ${B.notes.ca}`,
          es: `Como referencia, en 2026 los Reyes llegaron al Portal de la Pau a las ${B_ARRIVAL} y la cabalgata salió a las ${B.time}; el horario previsto la hacía llegar al final, la avenida de Francesc Ferrer i Guàrdia, a las ${B.endTime}. ${B.notes.es}`,
          en: `For reference, in 2026 the Kings arrived at Portal de la Pau at ${B_ARRIVAL} and the parade set off at ${B.time}; the timetable had it reaching the end, Avinguda de Francesc Ferrer i Guàrdia, at ${B.endTime}. ${B.notes.en}`,
        }),
      ];

  return [
    lead(reisLead(locale, bcn)),
    keyFacts(L({ ca: "La Cavalcada de Reis 2027, d'un cop d'ull", es: "La Cabalgata de Reyes 2027, de un vistazo", en: "The 2027 Three Kings parade at a glance" }), keyFactItems(locale, bcn)),
    // Top-3 portfolio P6 (2 Dec 2026): the 2027 parades with a published time and a calendar file. Not in Catalan (control).
    ...reisTop3Blocks(locale, announced),
    callout(
      "official",
      L({ ca: "Com tractem les dates", es: "Cómo tratamos las fechas", en: "How we handle dates" }),
      L({
        ca: "Només donem un horari o un recorregut del 2027 quan l'ha publicat l'ajuntament; els del 2026 sempre porten l'any al costat. Les cavalcades poden canviar a l'últim moment per la meteorologia: el mateix dia, mira els avisos de l'ajuntament.",
        es: "Solo damos un horario o un recorrido de 2027 cuando lo ha publicado el ayuntamiento; los de 2026 siempre llevan el año al lado. Las cabalgatas pueden cambiar en el último momento por el tiempo: el mismo día, mira los avisos del ayuntamiento.",
        en: "We only give a 2027 time or route once the council has published it; the 2026 ones always carry their year. Parades can change at the last minute because of the weather: on the day, check the council's notices.",
      }),
    ),
    ...h2(L({ ca: "A quina hora és la Cavalcada de Reis 2027 a Barcelona?", es: "¿A qué hora es la Cabalgata de Reyes 2027 en Barcelona?", en: "What time is the 2027 Three Kings parade in Barcelona?" }), ...whenParas),
    ...h2(
      L({ ca: "Recorregut i horari de pas a Barcelona", es: "Recorrido y horario de paso en Barcelona", en: "Barcelona parade route and passing times" }),
      bcn?.route?.length
        ? L({ ca: `Recorregut del 2027: ${routeLine(bcn, "ca")}`, es: `Recorrido de 2027: ${routeLine(bcn, "es")}`, en: `The 2027 route: ${routeLine(bcn, "en")}` })
        : L({
            ca: `El recorregut del 2026 va ser el mateix que el del 2025: va sortir del parc de la Ciutadella i va seguir, per aquest ordre, ${bRoute}, fins a la Font Màgica de Montjuïc. És un recorregut d'uns cinc quilòmetres per carrers amples del centre.`,
            es: `El recorrido de 2026 fue el mismo que el de 2025: salió del parque de la Ciutadella y siguió, por este orden, ${bRoute}, hasta la Font Màgica de Montjuïc. Es un recorrido de unos cinco kilómetros por calles anchas del centro.`,
            en: `The 2026 route was the same as in 2025: from Parc de la Ciutadella along, in this order, ${bRoute}, to the Magic Fountain of Montjuïc. It covers about five kilometres of wide central streets.`,
          }),
    ),
    stopsTable(locale, bcn),
    ...paras(
      bcn ? L({
        ca: `**Espais reservats.** El 2027 hi ha espais reservats per a persones amb discapacitat en els mateixos quatre punts del recorregut que el 2026: ${reserved}. N'hi ha un altre al Portal de la Pau per a l'arribada. Cal portar la targeta acreditativa i arribar-hi amb temps; les persones amb cadira de rodes hi poden anar amb una o dues persones com a màxim. L'Ajuntament també publica una guia cognitivament accessible per a persones amb trastorn de l'espectre autista.`,
        es: `**Espacios reservados.** En 2027 hay espacios reservados para personas con discapacidad en los mismos cuatro puntos del recorrido que en 2026: ${reserved}. Hay otro en el Portal de la Pau para la llegada. Hay que llevar la tarjeta acreditativa y llegar con tiempo; las personas en silla de ruedas pueden ir con una o dos personas como máximo. El Ayuntamiento también publica una guía cognitivamente accesible para personas con trastorno del espectro autista.`,
        en: `**Reserved areas.** In 2027 there are reserved areas for disabled people at the same four points on the route as in 2026: ${reserved}. There is another at Portal de la Pau for the arrival. Bring your disability card and arrive in good time; wheelchair users can bring one or two companions at most. The City Council also publishes an easy-to-understand guide for autistic people.`,
      }) : L({
        ca: `**Espais reservats.** El 2026 hi havia espais reservats per a persones amb discapacitat, amb rampa d'accés, en quatre punts del recorregut: ${reserved}. N'hi havia un altre al Portal de la Pau per a l'arribada. Calia portar la targeta acreditativa i arribar-hi amb temps; les persones amb cadira de rodes hi podien anar amb una o dues persones com a màxim. L'Ajuntament també publica una guia cognitivament accessible per a persones amb trastorn de l'espectre autista.`,
        es: `**Espacios reservados.** En 2026 había espacios reservados para personas con discapacidad, con rampa de acceso, en cuatro puntos del recorrido: ${reserved}. Había otro en el Portal de la Pau para la llegada. Había que llevar la tarjeta acreditativa y llegar con tiempo; las personas en silla de ruedas podían ir con una o dos personas como máximo. El Ayuntamiento también publica una guía cognitivamente accesible para personas con trastorno del espectro autista.`,
        en: `**Reserved areas.** In 2026 there were reserved areas with ramps for disabled people at four points on the route: ${reserved}. There was another at Portal de la Pau for the arrival. You needed your disability card and to arrive in good time; wheelchair users could bring one or two companions at most. The City Council also publishes an easy-to-understand guide for autistic people.`,
      }),
      L({
        ca: "**Consells de l'Ajuntament.** Quedeu-vos darrere les tanques, no baixeu a la calçada a agafar caramels mentre passen les carrosses, no us enfileu a contenidors ni semàfors i, si aneu en grup, acordeu un punt de trobada fora de la zona plena de gent.",
        es: "**Consejos del Ayuntamiento.** Quedaos detrás de las vallas, no bajéis a la calzada a coger caramelos mientras pasan las carrozas, no os subáis a contenedores ni semáforos y, si vais en grupo, acordad un punto de encuentro fuera de la zona llena de gente.",
        en: "**The City Council's advice.** Stay behind the barriers, never step into the road for sweets while floats are passing, do not climb on bins or traffic lights, and if you are in a group, agree a meeting point away from the crowd.",
      }),
    ),
    ...h2(
      L({ ca: "On arriben els Reis a Barcelona?", es: "¿Dónde llegan los Reyes a Barcelona?", en: "Where do the Three Kings arrive in Barcelona?" }),
      L({
        ca: `Per mar. Des dels anys seixanta els Reis arriben a Barcelona amb vaixell i l'alcalde els rep al moll, els dona pa i sal com a símbol d'hospitalitat i els lliura la clau màgica que obre totes les cases de la ciutat durant una nit. El 2026 van arribar a les ${B_ARRIVAL} al Portal de la Pau, a bord de les Golondrines, i en cotxes d'època van anar fins al passeig de la Circumval·lació, a la Ciutadella, d'on surt la cavalcada.`,
        es: `Por mar. Desde los años sesenta los Reyes llegan a Barcelona en barco y el alcalde los recibe en el muelle, les da pan y sal como símbolo de hospitalidad y les entrega la llave mágica que abre todas las casas de la ciudad durante una noche. En 2026 llegaron a las ${B_ARRIVAL} al Portal de la Pau, a bordo de las Golondrinas, y en coches de época fueron hasta el paseo de la Circumval·lació, en la Ciutadella, de donde sale la cabalgata.`,
        en: `By sea. Since the 1960s the Kings have come to Barcelona by boat, and the mayor meets them on the quay, gives them bread and salt as a sign of hospitality and hands them the magic key that opens every home in the city for one night. In 2026 they arrived at ${B_ARRIVAL} at Portal de la Pau on the Golondrinas harbour boats and rode in vintage cars to Passeig de la Circumval·lació, by the Ciutadella, where the parade starts.`,
      }),
      L({
        ca: `**Més Reis a la ciutat.** Molts barris fan la seva pròpia cavalcada, i la [Fira de Reis](${FIRA_DE_REIS.activityUrl}) omple de parades la ${FIRA_DE_REIS.place.ca}: ${caDel(fira.from)} ${caAl(fira.to)}, ${FIRA_DE_REIS.hours.ca}, amb més de ${FIRA_DE_REIS.stallsOver} parades de joguines, regals, artesania i llaminadures i entrada gratuïta. Horaris i les altres fires a [fires de Nadal a Barcelona](${fairsPage}).`,
        es: `**Más Reyes en la ciudad.** Muchos barrios hacen su propia cabalgata, y la [Fira de Reis](${FIRA_DE_REIS.activityUrl}) llena de puestos la ${FIRA_DE_REIS.place.es}: del ${fira.from} al ${fira.to}, ${FIRA_DE_REIS.hours.es}, con más de ${FIRA_DE_REIS.stallsOver} puestos de juguetes, regalos, artesanía y golosinas y entrada gratuita. Horarios y las demás ferias en [mercados de Navidad en Barcelona](${fairsPage}).`,
        en: `**More Kings in the city.** Many neighbourhoods hold their own parade, and the [Fira de Reis](${FIRA_DE_REIS.activityUrl}) has its stalls on ${FIRA_DE_REIS.place.en}: from ${fira.from} to ${fira.to}, ${FIRA_DE_REIS.hours.en}, with over ${FIRA_DE_REIS.stallsOver} stalls of toys, gifts, crafts and sweets, and free entry. Hours and the other markets: [Christmas markets in Barcelona](${fairsPage}).`,
      }),
    ),
    ...h2(
      L({ ca: `Cavalcades de Reis 2027 a ${townNames("ca")}`, es: `Cabalgatas de Reyes 2027 en ${townNames("es")}`, en: `Three Kings parades 2027 in ${townNames("en")}` }),
      townsIntro(locale, announced),
    ),
    townTable(locale, announced),
    ...townBlocks(locale, announced),
    ...h2(L({ ca: "El 5 i el 6 de gener: festiu, escola, botigues i metro", es: "El 5 y el 6 de enero: festivo, colegio, tiendas y metro", en: "5 and 6 January: holiday, school, shops and the metro" }), ...daysParas(locale)),
    ...h2(
      L({ ca: "Tradicions de Reis: la carta, el carbó i el tortell", es: "Tradiciones de Reyes: la carta, el carbón y el roscón", en: "Three Kings traditions: the letter, the coal and the tortell" }),
      L({
        ca: `A Catalunya els regals de Reis els porten Melcior, Gaspar i Baltasar. Els infants els escriuen abans una carta per demanar els jocs i les joguines que volen, i la donen als patges i carters reials, que la recullen els dies abans i fins i tot durant la cavalcada. La nit del 5 al 6 els Reis van de casa en casa, i el 6 al matí s'obren els regals; qui no ha fet bondat pot trobar carbó al costat de les sabates. El dia de Reis és costum compartir en família el tortell de Reis, que amaga una fava seca i una figureta de rei: qui troba la fava paga el tortell, i qui troba la figureta és coronat rei. Les altres tradicions, del tió al caganer, són a ${b2link("christmasTraditions", "ca", "les tradicions de Nadal a Catalunya")}, i abans, al desembre, hi ha ${b2link("christmas", "ca", "les fires de Nadal")}, com la de Santa Llúcia, i ${b2link("pessebres", "ca", "els pessebres vivents")}.`,
        es: `En Cataluña los regalos de Reyes los traen Melchor, Gaspar y Baltasar. Los niños les escriben antes una carta para pedir los juegos y juguetes que quieren, y la dan a los pajes y carteros reales, que la recogen los días antes e incluso durante la cabalgata. La noche del 5 al 6 los Reyes van de casa en casa, y el 6 por la mañana se abren los regalos; quien no se ha portado bien puede encontrar carbón junto a los zapatos. El día de Reyes es costumbre compartir en familia el tortell de Reis, el roscón catalán, que esconde un haba seca y una figurita de rey: quien encuentra el haba paga el tortell, y quien encuentra la figurita es coronado rey. Las demás tradiciones, del tió al caganer, están en ${b2link("christmasTraditions", "es", "las tradiciones de Navidad en Cataluña")}, y antes, en diciembre, hay ${b2link("christmas", "es", "mercados de Navidad")}, como la Fira de Santa Llúcia, y ${b2link("pessebres", "es", "belenes vivientes")}.`,
        en: `In Catalonia it is the Three Kings, Melcior, Gaspar and Baltasar, who bring children their presents, on the night of 5 January. Children write them a letter asking for the games and toys they want and hand it to the royal pages and postmen, who collect letters in the days before and even during the parade. That night the Kings go from house to house, and the presents are opened on the morning of the 6th; a child who has misbehaved may find coal beside their shoes. On Three Kings' Day families share a tortell de Reis, a ring-shaped pastry hiding a dried broad bean and a little king figure: whoever finds the bean pays for the tortell, and whoever finds the king is crowned. The other traditions, from the tió log to the caganer, are in ${b2link("christmasTraditions", "en", "Catalan Christmas traditions")}; before that, in December, come ${b2link("christmas", "en", "the Christmas markets")}, Santa Llúcia's among them, and ${b2link("pessebres", "en", "the living nativity scenes")}.`,
      }),
      calendarLine(locale),
    ),
    faq(faqItems(locale, announced)),
    ...paras(verifiedLine(locale, REIS_AS_OF)),
    ...b2Related([...RELATED], locale),
  ].filter((block) => !(block.type === "paragraph" && !(block as { text: string }).text));

  function faqItems(loc: Locale, a: Announced2027): { question: string; answer: string }[] {
    const LL = <T,>(value: Record<Locale, T>) => value[loc];
    const b = a.barcelona;
    const girona = townByKey("girona");
    const gironaSlot = a.towns.girona;
    const tarragona = townByKey("tarragona");
    const tarragonaSlot = a.towns.tarragona;
    const lleida = townByKey("lleida");
    const holiday = holidayOn(REIS_DAY);
    const T = TRANSPORT_2026;
    const mariaCristina = B.stops?.find((stop) => stop.place.includes("Maria Cristina"))?.time ?? "";
    const published = publishedTownsList(loc, a);
    const views = allTowns(a);
    /** "a Sabadell, a les 18:00 (2027, ja publicada)" or "a Terrassa, per confirmar (el 2026, a les 18:00)". */
    const townClause = (name: string): string => {
      const view = views.find((t) => t.name === name);
      if (!view) return "";
      const s = view.slot;
      return s
        ? LL({ ca: `a ${name}, ${at(s.time, "ca")} (2027, ja publicada)`, es: `en ${name}, ${at(s.time, "es")} (2027, ya publicada)`, en: `in ${name}, ${at(s.time, "en")} (2027, already published)` })
        : LL({ ca: `a ${name}, per confirmar (el 2026, ${at(view.past.time, "ca")})`, es: `en ${name}, por confirmar (en 2026, ${at(view.past.time, "es")})`, en: `in ${name}, to be confirmed (${view.past.time} in 2026)` });
    };
    const bigTowns = ["Sabadell", "Terrassa", "Badalona", "L'Hospitalet de Llobregat"].map(townClause).filter(Boolean);
    const signupAges = { ca: "persones que l'1 de gener de 2027 tinguin 8 anys o més, en quatre franges d'edat (de 8 a 10, d'11 a 13, de 14 a 17 i a partir de 18); els menors de 14 anys, amb el pare, la mare o el tutor", es: "personas que el 1 de enero de 2027 tengan 8 años o más, en cuatro franjas de edad (de 8 a 10, de 11 a 13, de 14 a 17 y a partir de 18); los menores de 14 años, con el padre, la madre o el tutor", en: "anyone aged 8 or over on 1 January 2027, in four age groups (8 to 10, 11 to 13, 14 to 17, and 18 and over); under-14s through a parent or guardian" };
    return [
      {
        question: LL({ ca: "A quina hora és la Cavalcada de Reis 2027 a Barcelona?", es: "¿A qué hora es la Cabalgata de Reyes 2027 en Barcelona?", en: "What time is the Three Kings parade in Barcelona in 2027?" }),
        answer: b
          ? LL({
              ca: `El ${dayDate(b.date, "ca")}, ${at(b.time, "ca")}${b.arrival?.time ? `; els Reis arriben ${at(b.arrival.time, "ca")} (${b.arrival.place})` : ""}, segons l'Ajuntament.`,
              es: `El ${dayDate(b.date, "es")}, ${at(b.time, "es")}${b.arrival?.time ? `; los Reyes llegan ${at(b.arrival.time, "es")} (${b.arrival.place})` : ""}, según el Ayuntamiento.`,
              en: `On ${dayDate(b.date, "en")} ${at(b.time, "en")}${b.arrival?.time ? `; the Kings arrive ${at(b.arrival.time, "en")} (${b.arrival.place})` : ""}, according to the City Council.`,
            })
          : LL({
              ca: `L'Ajuntament encara no ho ha publicat (${AS_OF.ca}). Serà el vespre ${caDel(dayDate(PARADE_DAY, "ca"))}. El 2026 els Reis van arribar al Portal de la Pau a les ${B_ARRIVAL} i la cavalcada va sortir a les ${B.time}.`,
              es: `El Ayuntamiento aún no lo ha publicado (${AS_OF.es}). Será la tarde del ${dayDate(PARADE_DAY, "es")}. En 2026 los Reyes llegaron al Portal de la Pau a las ${B_ARRIVAL} y la cabalgata salió a las ${B.time}.`,
              en: `The City Council has not published it yet (${AS_OF.en}). It will be on the evening of ${dayDate(PARADE_DAY, "en")}. In 2026 the Kings arrived at Portal de la Pau at ${B_ARRIVAL} and the parade set off at ${B.time}.`,
            }),
      },
      {
        question: LL({ ca: "Quan és la Cavalcada de Reis 2027?", es: "¿Cuándo es la Cabalgata de Reyes 2027?", en: "When is the Three Kings parade in 2027?" }),
        answer: LL({
          ca: `El vespre ${caDel(dayDate(PARADE_DAY, "ca"))}, la vigília de Reis, a Barcelona i a la resta de Catalunya; el ${dayDate(REIS_DAY, "ca")} és festiu.${published ? ` Ja n'han publicat l'hora: ${published}.` : ""} ${b ? `A Barcelona, ${at(b.time, "ca")}.` : `Barcelona encara no (${AS_OF.ca}); el 2026 la cavalcada va sortir a les ${B.time}.`}`,
          es: `La tarde del ${dayDate(PARADE_DAY, "es")}, la víspera de Reyes, en Barcelona y en el resto de Cataluña; el ${dayDate(REIS_DAY, "es")} es festivo.${published ? ` Ya han publicado la hora: ${published}.` : ""} ${b ? `En Barcelona, ${at(b.time, "es")}.` : `Barcelona aún no (${AS_OF.es}); en 2026 la cabalgata salió a las ${B.time}.`}`,
          en: `On the evening of ${dayDate(PARADE_DAY, "en")}, the eve of Three Kings' Day, in Barcelona and across Catalonia; ${dayDate(REIS_DAY, "en")} is a public holiday.${published ? ` Start times already published: ${published}.` : ""} ${b ? `In Barcelona, ${at(b.time, "en")}.` : `Not Barcelona yet (${AS_OF.en}); in 2026 its parade set off at ${B.time}.`}`,
        }),
      },
      {
        question: LL({ ca: "Quin és el recorregut de la Cavalcada de Reis de Barcelona?", es: "¿Cuál es el recorrido de la Cabalgata de Reyes de Barcelona?", en: "What is the route of the Barcelona Three Kings parade?" }),
        answer: b?.route?.length
          ? routeLine(b, loc)
          : LL({
              ca: `El del 2027 encara no s'ha publicat. El 2026 va sortir del parc de la Ciutadella i va passar per ${bRoute} fins a la Font Màgica de Montjuïc, el mateix recorregut que el 2025.`,
              es: `El de 2027 aún no se ha publicado. En 2026 salió del parque de la Ciutadella y pasó por ${bRoute} hasta la Font Màgica de Montjuïc, el mismo recorrido que en 2025.`,
              en: `The 2027 route is not out yet. In 2026 the parade left Parc de la Ciutadella and followed ${bRoute} to the Magic Fountain of Montjuïc, the same route as in 2025.`,
            }),
      },
      {
        question: LL({ ca: "On arriben els Reis a Barcelona?", es: "¿Dónde llegan los Reyes Magos a Barcelona?", en: "Where do the Three Kings arrive in Barcelona?" }),
        answer: b?.arrival
          ? LL({ ca: `El 2027, a ${b.arrival.place}${b.arrival.time ? ` ${at(b.arrival.time, "ca")}` : ""}.${BARCELONA_ARRIVAL_2027.vessel ? ` Arriben per mar a bord del pailebot Santa Eulàlia, i l'alcalde els lliura el pa, la sal i la clau màgica de la ciutat.` : ""}`, es: `En 2027, en ${b.arrival.place}${b.arrival.time ? ` ${at(b.arrival.time, "es")}` : ""}.${BARCELONA_ARRIVAL_2027.vessel ? ` Llegan por mar a bordo del pailebote Santa Eulàlia, y el alcalde les entrega el pan, la sal y la llave mágica de la ciudad.` : ""}`, en: `In 2027, at ${b.arrival.place}${b.arrival.time ? ` ${at(b.arrival.time, "en")}` : ""}.${BARCELONA_ARRIVAL_2027.vessel ? ` They come by sea on the schooner Santa Eulàlia, and the mayor gives them bread, salt and the magic key to the city.` : ""}` })
          : LL({
              ca: `Per mar. El 2026 van arribar al Portal de la Pau a les ${B_ARRIVAL}, a bord de les Golondrines, i l'alcalde els va donar el pa, la sal i la clau màgica de la ciutat.`,
              es: `Por mar. En 2026 llegaron al Portal de la Pau a las ${B_ARRIVAL}, a bordo de las Golondrinas, y el alcalde les dio el pan, la sal y la llave mágica de la ciudad.`,
              en: `By sea. In 2026 they arrived at Portal de la Pau at ${B_ARRIVAL} on the Golondrinas harbour boats, and the mayor gave them bread, salt and the magic key to the city.`,
            }),
      },
      {
        question: LL({ ca: "A quina hora arriba la cavalcada a la Font Màgica?", es: "¿A qué hora llega la cabalgata a la Font Màgica?", en: "What time does the parade reach the Magic Fountain?" }),
        answer: b?.endTime
          ? LL({ ca: `El 2027, l'horari previst la fa arribar al final ${at(b.endTime, "ca")}.`, es: `En 2027, el horario previsto la hace llegar al final ${at(b.endTime, "es")}.`, en: `In 2027 the timetable has it reaching the end ${at(b.endTime, "en")}.` })
          : LL({
              ca: `El 2026 l'horari previst la feia passar per l'avinguda de la Reina Maria Cristina a les ${mariaCristina} i arribar a l'avinguda de Francesc Ferrer i Guàrdia, al final, a les ${B.endTime}. L'horari del 2027 encara no s'ha publicat.`,
              es: `En 2026 el horario previsto la hacía pasar por la avenida de la Reina Maria Cristina a las ${mariaCristina} y llegar a la avenida de Francesc Ferrer i Guàrdia, al final, a las ${B.endTime}. El horario de 2027 aún no se ha publicado.`,
              en: `In 2026 the timetable had it on Avinguda de la Reina Maria Cristina at ${mariaCristina} and at the end, Avinguda de Francesc Ferrer i Guàrdia, at ${B.endTime}. The 2027 timetable is not out yet.`,
            }),
      },
      {
        question: LL({ ca: "Hi ha espais reservats per a persones amb discapacitat a la cavalcada de Barcelona?", es: "¿Hay espacios reservados para personas con discapacidad en la cabalgata de Barcelona?", en: "Are there reserved viewing areas for disabled people at the Barcelona parade?" }),
        answer: b ? LL({
          ca: `Sí. El 2027 n'hi ha quatre al llarg del recorregut, els mateixos que el 2026, amb accés amb la targeta acreditativa: ${reserved}. N'hi ha un altre al Portal de la Pau per a l'arribada.`,
          es: `Sí. En 2027 hay cuatro a lo largo del recorrido, los mismos que en 2026, con acceso con la tarjeta acreditativa: ${reserved}. Hay otro en el Portal de la Pau para la llegada.`,
          en: `Yes. In 2027 there are four along the route, the same as in 2026, entered with a disability card: ${reserved}. There is another at Portal de la Pau for the arrival.`,
        }) : LL({
          ca: `Sí. El 2026 n'hi havia quatre al llarg del recorregut, amb accés amb la targeta acreditativa: ${reserved}. N'hi havia un altre al Portal de la Pau per a l'arribada.`,
          es: `Sí. En 2026 había cuatro a lo largo del recorrido, con acceso con la tarjeta acreditativa: ${reserved}. Había otro en el Portal de la Pau para la llegada.`,
          en: `Yes. In 2026 there were four along the route, entered with a disability card: ${reserved}. There was another at Portal de la Pau for the arrival.`,
        }),
      },
      {
        question: LL({ ca: "Quan es publica l'horari i el recorregut de la Cavalcada de Barcelona 2027?", es: "¿Cuándo se publica el horario y el recorrido de la Cabalgata de Barcelona 2027?", en: "When are the times and route of Barcelona's 2027 parade published?" }),
        answer: b
          ? LL({
              ca: `L'Ajuntament ja els ha publicat: ${dayDate(b.date, "ca")}, ${at(b.time, "ca")}${b.stops?.length ? ", amb l'horari de pas carrer a carrer" : ""} ([font](${b.url}), consultada ${caEl(dateYear(b.read, "ca"))}).`,
              es: `El Ayuntamiento ya los ha publicado: ${dayDate(b.date, "es")}, ${at(b.time, "es")}${b.stops?.length ? ", con el horario de paso calle a calle" : ""} ([fuente](${b.url}), consultada el ${dateYear(b.read, "es")}).`,
              en: `The City Council has published them: ${dayDate(b.date, "en")} ${at(b.time, "en")}${b.stops?.length ? ", with street-by-street passing times" : ""} ([source](${b.url}), read on ${dateYear(b.read, "en")}).`,
            })
          : LL({
              ca: `Encara no s'han publicat (${AS_OF.ca}): el [web de Nadal de l'Ajuntament](${REIS_WATCH.barcelonaPage}) encara mostra la cavalcada del 2026${programmeDue("ca")}. Per a la del 2026, l'Ajuntament va anunciar l'arribada dels Reis i l'hora de sortida el ${dateYear(PAST.programme2025.published, "ca")}, amb el programa de Nadal, i el recorregut complet amb l'horari de pas el ${dateYear(PAST.cavalcada2026.route, "ca")}.`,
              es: `Aún no se han publicado (${AS_OF.es}): la [web de Navidad del Ayuntamiento](${REIS_WATCH.barcelonaPage}) aún muestra la cabalgata de 2026${programmeDue("es")}. Para la de 2026, el Ayuntamiento anunció la llegada de los Reyes y la hora de salida el ${dateYear(PAST.programme2025.published, "es")}, con el programa de Navidad, y el recorrido completo con el horario de paso el ${dateYear(PAST.cavalcada2026.route, "es")}.`,
              en: `Not yet (${AS_OF.en}): the [City Council's Christmas website](${REIS_WATCH.barcelonaPage}) still shows the 2026 parade${programmeDue("en")}. For the 2026 parade, the council announced the Kings' arrival and start time on ${dateYear(PAST.programme2025.published, "en")}, in its Christmas programme, and the full route with passing times on ${dateYear(PAST.cavalcada2026.route, "en")}.`,
            }),
      },
      {
        question: LL({ ca: "Com es pot participar a la Cavalcada de Reis 2027 de Barcelona?", es: "¿Cómo se puede participar en la Cabalgata de Reyes 2027 de Barcelona?", en: "How can you take part in Barcelona's 2027 Three Kings parade?" }),
        answer: SIGNUPS_CLOSED
          ? LL({
              ca: `Amb el sorteig de l'Ajuntament, que ja s'ha tancat: s'hi podien inscriure ${signupAges.ca}, ${caDel(dateYear(BARCELONA_NEWS_2027.opens, "ca"))} ${caAl(dateYear(BARCELONA_NEWS_2027.closes, "ca"))}.`,
              es: `Con el sorteo del Ayuntamiento, que ya se ha cerrado: podían inscribirse ${signupAges.es}, del ${dateYear(BARCELONA_NEWS_2027.opens, "es")} al ${dateYear(BARCELONA_NEWS_2027.closes, "es")}.`,
              en: `Through the City Council's draw, now closed: it was open to ${signupAges.en}, from ${dateYear(BARCELONA_NEWS_2027.opens, "en")} to ${dateYear(BARCELONA_NEWS_2027.closes, "en")}.`,
            })
          : LL({
              ca: `Inscrivint-te al [sorteig de l'Ajuntament](${BARCELONA_NEWS_2027.url}) fins ${caAl(dateYear(BARCELONA_NEWS_2027.closes, "ca"))}, a les 23:59. S'hi poden inscriure ${signupAges.ca}.`,
              es: `Inscribiéndote en el [sorteo del Ayuntamiento](${BARCELONA_NEWS_2027.url}) hasta el ${dateYear(BARCELONA_NEWS_2027.closes, "es")}, a las 23:59. Pueden inscribirse ${signupAges.es}.`,
              en: `By entering the [City Council's draw](${BARCELONA_NEWS_2027.url}) by ${dateYear(BARCELONA_NEWS_2027.closes, "en")} at 23:59. It is open to ${signupAges.en}.`,
            }),
      },
      ...(SIGNUPS_CLOSED
        ? [
            {
              question: LL({ ca: "On es pot consultar el resultat del sorteig de la Cavalcada de Reis de Barcelona?", es: "¿Dónde se consulta el resultado del sorteo de la Cabalgata de Reyes de Barcelona?", en: "Where can I check the result of the Barcelona Three Kings parade draw?" }),
              answer: LL({ ca: drawResultsSentence("ca"), es: drawResultsSentence("es"), en: drawResultsSentence("en") }),
            },
          ]
        : []),
      {
        question: LL({ ca: "Quan és la Cavalcada de Reis 2027 a Girona?", es: "¿Cuándo es la Cabalgata de Reyes 2027 en Girona?", en: "When is the 2027 Three Kings parade in Girona?" }),
        answer: gironaSlot
          ? LL({ ca: `El ${dayDate(gironaSlot.date, "ca")}, ${at(gironaSlot.time, "ca")}, segons l'Ajuntament de Girona.`, es: `El ${dayDate(gironaSlot.date, "es")}, ${at(gironaSlot.time, "es")}, según el Ayuntamiento de Girona.`, en: `On ${dayDate(gironaSlot.date, "en")} ${at(gironaSlot.time, "en")}, according to Girona City Council.` })
          : LL({
              ca: `L'Ajuntament encara no n'ha publicat l'horari (${AS_OF.ca}). El 2026 els Reis van estar al Campament Reial del Camp de Mart, a la Devesa, de 16:00 a 18:00, i la cavalcada va sortir a les ${girona.past.time} cap a la plaça de l'U d'Octubre de 2017, on l'acte final va començar a les ${girona.past.endTime}.`,
              es: `El Ayuntamiento aún no ha publicado el horario (${AS_OF.es}). En 2026 los Reyes estuvieron en el Campamento Real del Camp de Mart, en la Devesa, de 16:00 a 18:00, y la cabalgata salió a las ${girona.past.time} hacia la plaza de l'U d'Octubre de 2017, donde el acto final empezó a las ${girona.past.endTime}.`,
              en: `The council has not published the times yet (${AS_OF.en}). In 2026 the Kings were at the royal camp at Camp de Mart, in La Devesa park, from 16:00 to 18:00, and the parade left at ${girona.past.time} for Plaça de l'U d'Octubre de 2017, where the closing event began at ${girona.past.endTime}.`,
            }),
      },
      ...(bigTowns.length
        ? [
            {
              question: LL({ ca: "A quina hora és la Cavalcada de Reis 2027 a Sabadell, Terrassa, Badalona i l'Hospitalet?", es: "¿A qué hora es la Cabalgata de Reyes 2027 en Sabadell, Terrassa, Badalona y L'Hospitalet?", en: "What time is the 2027 Three Kings parade in Sabadell, Terrassa, Badalona and L'Hospitalet?" }),
              answer: LL({
                ca: `${cap(bigTowns.join("; "))}. La resta de detalls de cada ciutat (arribada dels Reis i recorregut) és a la secció de la ciutat, més amunt.`,
                es: `${cap(bigTowns.join("; "))}. El resto de detalles de cada ciudad (llegada de los Reyes y recorrido) está en la sección de la ciudad, más arriba.`,
                en: `${cap(bigTowns.join("; "))}. Each town's other details (the Kings' arrival and the route) are in its section above.`,
              }),
            },
          ]
        : []),
      {
        question: LL({ ca: "A quina hora arriben els Reis a Tarragona i a Lleida?", es: "¿A qué hora llegan los Reyes a Tarragona y a Lleida?", en: "What time do the Kings arrive in Tarragona and Lleida?" }),
        answer: tarragonaSlot
          ? LL({
              ca: `A Tarragona, el ${dayDate(tarragonaSlot.date, "ca")} arriben per mar al Serrallo${tarragonaSlot.arrival?.time ? ` ${at(tarragonaSlot.arrival.time, "ca")}` : ""} i la cavalcada surt ${at(tarragonaSlot.time, "ca")}, segons l'Ajuntament. A Lleida, el 2026 van arribar en tren a l'estació a les ${lleida.past.arrival?.time} i la cavalcada va sortir a les ${lleida.past.time}; l'horari del 2027 encara no s'ha publicat.`,
              es: `En Tarragona, el ${dayDate(tarragonaSlot.date, "es")} llegan por mar al Serrallo${tarragonaSlot.arrival?.time ? ` ${at(tarragonaSlot.arrival.time, "es")}` : ""} y la cabalgata sale ${at(tarragonaSlot.time, "es")}, según el Ayuntamiento. En Lleida, en 2026 llegaron en tren a la estación a las ${lleida.past.arrival?.time} y la cabalgata salió a las ${lleida.past.time}; el horario de 2027 aún no se ha publicado.`,
              en: `In Tarragona, on ${dayDate(tarragonaSlot.date, "en")} they arrive by sea at El Serrallo${tarragonaSlot.arrival?.time ? ` ${at(tarragonaSlot.arrival.time, "en")}` : ""} and the parade sets off ${at(tarragonaSlot.time, "en")}, according to the City Council. In Lleida, in 2026 they came by train at ${lleida.past.arrival?.time} and the parade left at ${lleida.past.time}; the 2027 times are not out yet.`,
            })
          : LL({
              ca: `El 2026, a Tarragona van arribar per mar al Serrallo a les ${tarragona.past.arrival?.time} i la cavalcada va sortir a les ${tarragona.past.time}; a Lleida van arribar en tren a l'estació a les ${lleida.past.arrival?.time} i la cavalcada va sortir a les ${lleida.past.time}. Els horaris del 2027 encara no s'han publicat.`,
              es: `En 2026, en Tarragona llegaron por mar al Serrallo a las ${tarragona.past.arrival?.time} y la cabalgata salió a las ${tarragona.past.time}; en Lleida llegaron en tren a la estación a las ${lleida.past.arrival?.time} y la cabalgata salió a las ${lleida.past.time}. Los horarios de 2027 aún no se han publicado.`,
              en: `In 2026 the Kings reached Tarragona by sea at El Serrallo at ${tarragona.past.arrival?.time} and the parade left at ${tarragona.past.time}; in Lleida they came by train at ${lleida.past.arrival?.time} and the parade left at ${lleida.past.time}. The 2027 times are not out yet.`,
            }),
      },
      {
        question: LL({ ca: "Per què és famosa la Cavalcada de Reis d'Igualada?", es: "¿Por qué es famosa la Cabalgata de Reyes de Igualada?", en: "Why is the Igualada Three Kings parade famous?" }),
        answer: LL({
          ca: `Perquè és una de les més antigues de Catalunya (la primera documentada és del 1899) i perquè els patges pugen als balcons amb escales de fusta per lliurar els regals. És festa patrimonial d'interès nacional des del 2016.`,
          es: `Porque es una de las más antiguas de Cataluña (la primera documentada es de 1899) y porque los pajes suben a los balcones con escaleras de madera para entregar los regalos. Es fiesta patrimonial de interés nacional desde 2016.`,
          en: `It is one of the oldest in Catalonia (the first documented one was in 1899), and its pages climb wooden ladders to the balconies to deliver the presents. It has been a festival of national heritage interest since 2016.`,
        }),
      },
      ...(holiday
        ? [
            {
              question: LL({ ca: "El 6 de gener de 2027 és festiu?", es: "¿El 6 de enero de 2027 es festivo?", en: "Is 6 January 2027 a public holiday?" }),
              answer: LL({
                ca: `Sí, a tot Catalunya: el ${dayDate(REIS_DAY, "ca")}, Reis, és un dels ${CATALONIA_HOLIDAYS.length} festius del 2027 a Catalunya (Ordre EMT/52/2026). El 5 és feiner.`,
                es: `Sí, en toda Cataluña: el ${dayDate(REIS_DAY, "es")}, Reyes, es uno de los ${CATALONIA_HOLIDAYS.length} festivos de 2027 en Cataluña (Orden EMT/52/2026). El 5 es laborable.`,
                en: `Yes, across Catalonia: ${dayDate(REIS_DAY, "en")}, Three Kings' Day, is one of Catalonia's ${CATALONIA_HOLIDAYS.length} public holidays in 2027 (Order EMT/52/2026). The 5th is a working day.`,
              }),
            },
          ]
        : []),
      {
        question: LL({ ca: "Obren les botigues el dia de Reis?", es: "¿Abren las tiendas el día de Reyes?", en: "Are shops open on Three Kings' Day?" }),
        answer: SHOP_DAYS.reisIsOpeningDay
          ? LL({ ca: "Sí: el 6 de gener és dia d'obertura del calendari general del 2027.", es: "Sí: el 6 de enero es día de apertura del calendario general de 2027.", en: "Yes: 6 January is a general opening day in 2027." })
          : LL({
              ca: "La majoria no: el 6 de gener no és dia d'obertura comercial i les botigues amb horari general tanquen. Poden obrir les exemptes, com els forns i les pastisseries, les floristeries i les botigues de conveniència.",
              es: "La mayoría no: el 6 de enero no es día de apertura comercial y las tiendas con horario general cierran. Pueden abrir las exentas, como las panaderías y pastelerías, las floristerías y las tiendas de conveniencia.",
              en: "Most are not: 6 January is not a trading day, so shops on the general timetable close. Exempt shops, such as bakeries and cake shops, florists and convenience stores, may open.",
            }),
      },
      {
        question: LL({ ca: "Funciona el metro de Barcelona la nit de la cavalcada?", es: "¿Funciona el metro de Barcelona la noche de la cabalgata?", en: "Does the Barcelona metro run late on the night of the parade?" }),
        answer: LL({
          ca: `${paradeMetroStanding("ca")} El 2026 TMB el va allargar fins a les ${T.metroUntil}, per ser vigília de festiu, i en va reforçar el servei des de les ${T.reinforcedFrom}. Els reforços i els desviaments de bus d'aquella nit els anuncia el mateix dia; per al 2027 encara no n'ha publicat cap.`,
          es: `${paradeMetroStanding("es")} En 2026 TMB lo alargó hasta las ${T.metroUntil}, por ser víspera de festivo, y reforzó el servicio desde las ${T.reinforcedFrom}. Los refuerzos y los desvíos de bus de esa noche los anuncia el mismo día; para 2027 aún no ha publicado ninguno.`,
          en: `${paradeMetroStanding("en")} In 2026 TMB ran it until ${T.metroUntil}, as it was the eve of a holiday, with extra trains from ${T.reinforcedFrom}. It announces that night's extra trains and bus diversions on the day; nothing has been published for 2027 yet.`,
        }),
      },
    ];
  }
}

/* -------------------------------------------------------------------------- */
/* The article                                                                */
/* -------------------------------------------------------------------------- */

export const REIS: B2Article = {
  key: "reis",
  entryKey: "guide-three-kings-parade-barcelona",
  categoryKey: "festivals",
  sources: reisSources(),
  // Reused from the manifest, not a new photograph. Same alt and caption as
  // the shops guide: media rows are keyed by file.
  heroKey: SHOPS.heroKey,
  heroAlt: SHOPS.heroAlt,
  heroCaption: SHOPS.heroCaption,
  verifiedAt: REIS_AS_OF,
  publishedAt: "2026-10-31T18:00:00+01:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [
      locale,
      { ...REIS_META[locale], seoTitle: reisSeoTitle(locale), seoDescription: reisDescription(locale), blocks: buildReisBody(locale) },
    ]),
  ) as B2Article["editions"],
};

/** For tests: the weekday of the parade day, from the date itself. */
export const PARADE_WEEKDAY = weekdayIndex(PARADE_DAY);

/** For tests: the festive.ts day the other pages print for the parade. */
export const FESTIVE_PARADE_DAY = DAYS.reisEve;

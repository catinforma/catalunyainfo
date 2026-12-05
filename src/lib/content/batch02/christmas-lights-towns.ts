import type { B2Key } from "./shared";

/**
 * Christmas lights switch-on ("encesa de llums de Nadal") in 27 towns of
 * Catalonia: the data behind the town table of the lights page
 * (christmas-lights.ts). Barcelona is not here: its dates live in festive.ts
 * (ANNOUNCED_2026.lightsSwitchOn, PAST, SWITCH_ON_HISTORY).
 *
 * Every row was read on 4 November 2026 on the council's own site (news,
 * press room, Christmas site or municipal agenda); the URL and the quote are
 * next to each row, and the fact pack is research_notes/llums-nadal-2026.md.
 * Newspapers, aggregators, merchants' associations and social media were used
 * only to find the council page, never as the source (escapadaambnens.com and
 * similar sites carry "2026" headlines over 2025 details).
 *
 * On that day no council of the 25 had published its 2026 switch-on: the
 * newest items on their news pages ran to 2-4 Nov 2026 with nothing on it
 * (Manresa's note of 2 Nov 2026 on this year's lights gives no date). Every
 * `y2026` is therefore null and every row shows its 2025 date, labelled 2025.
 * In 2025 the councils announced between 12 and 25 November, so the re-read
 * that matters is around 15-25 November.
 *
 * Gaps: Vic and Rubí have no 2025 date on any council page we could read (Vic's
 * pages do not mention it; rubi.cat refuses automated requests), Sant Cugat
 * only 2024's (`y2024`). Times: the one the council gives for the switch-on
 * event; Igualada's and Castelldefels' pages contradict themselves, so their
 * time is left out. Girona's and Sabadell's 2025 pages print no year; the
 * weekday fixes it (see the rows). Terrassa's date comes from its Christmas
 * site's own iCal export (the page shows a maintenance notice). Santa Coloma's
 * site refuses plain requests; it was read through a translation proxy.
 *
 * HOW TO UPDATE (by hand or from a watch):
 *  - Read each town's `watch` page (the council's news or press room) and, if
 *    its 2026 switch-on is out, fill `y2026` with what the council's own page
 *    says: ISO date, start time and place if it gives them, the page's URL and
 *    the read date. A newspaper, an aggregator, a merchants' association or a
 *    social-media post is not a source; switchOnProblems() refuses any host
 *    that is not the council's (`hosts`).
 *  - Move LIGHTS_TOWNS_AS_OF to the day every row was re-read (only then: it
 *    is printed as the check date of the whole table).
 *  - Run the tests, deploy, publish `?only=llums-nadal`.
 *  - `y2025` stays as it is: it is printed with its year, never as 2026's.
 */

/**
 * Re-read on 12 Nov 2026: 23 of the 25 councils' news pages (items up to 9-12
 * Nov 2026). Four had published 2026: Badalona (note of 10 Nov), Igualada
 * (10 Nov), Terrassa (Christmas site iCal, event modified 11 Nov) and Rubí
 * (20 Oct, missed on 4 Nov because rubi.cat refused automated requests then).
 * Badalona, Castelldefels, Figueres and Vic answered a normal browser request
 * this time; Girona's old agenda URL is 404 (its agenda and web.girona.cat/nadal
 * have no 2026 switch-on). Santa Coloma (403) and Vilanova (no answer) could not
 * be read: LIGHTS_TOWNS_NOT_REREAD, printed under the table with the 4 Nov date.
 */

/**
 * Re-read on 25 Nov 2026 (curl with a browser user agent, each date sentence
 * grepped; council pages only): six more councils published 2026 (Figueres,
 * Vic, Sant Cugat, Sabadell, Reus, Tortosa); Rubí's programme note gave its
 * time and place; two towns of the 30 largest that were not in the table are
 * now in it (Cerdanyola, Sant Boi); the other dated towns were read again
 * unchanged. Blanes, Tarragona, Lleida, Sitges, Cornellà and Vilanova have no
 * 2026 switch-on on their news pages or agendas. Only Santa Coloma (403)
 * could not be read: LIGHTS_TOWNS_NOT_REREAD keeps its 4 Nov reading.
 * Left out for lack of a council page with date, time and place: Gavà (its
 * home page says Friday 27 Nov, nothing else), Viladecans (403), Sant Feliu de
 * Llobregat (no answer), Esplugues (no 2026 page), Mollet (2024 only).
 */
/** The day the rows below were last read on the councils' own sites (all but LIGHTS_TOWNS_NOT_REREAD). */
/**
 * Re-read on 20 Nov 2026 (curl with a browser user agent, each date sentence
 * grepped): eight more councils published 2026 (Girona, Olot, Granollers,
 * L'Hospitalet, El Prat, Mataró, Manresa, Castelldefels). Figueres, Blanes,
 * Vic, Sant Cugat, Tarragona, Tortosa, Lleida, Sitges, Cornellà and Vilanova
 * (read with its invalid certificate accepted) have no 2026 date yet. Sabadell
 * (its Christmas pages answer 404), Reus (Cloudflare challenge) and Santa
 * Coloma (403) could not be read: LIGHTS_TOWNS_NOT_REREAD keeps their last
 * reading.
 */
/**
 * Re-read on 27 Nov 2026, 02:45-03:00 CET (curl with a browser user agent, each date sentence grepped; council pages only; docs/SEO_EXPERIMENTS.md,
 * "2026-11-27 — Christmas lights re-read"): the two towns whose day had passed both switched on as announced on Thursday 26 Nov: Reus (photo
 * gallery note: «La Campanya de Nadal 2026 ha donat el tret de sortida aquest dijous, 26 de novembre, amb l'espectacle lumínic "La llum de Nadal"»)
 * and L'Hospitalet (home page, 26/11/2026 19:00: «Una gran nevada protagonitza l'acte d'encesa de les llums de Nadal a L'Hospitalet»). Three
 * councils published 2026: Tarragona (25 Nov: Thursday 3 Dec, 18:30, plaça de la Font), Lleida (26 Nov: Friday 27 Nov, 18:30, plaça de la Paeria)
 * and Sitges (municipal agenda: 27/11/2026, 17:30-18:30, Cap de la Vila). Every other dated row was read again, unchanged (Cerdanyola with its
 * certificate chain not verifiable from this server). Blanes, Cornellà and Vilanova: no 2026 switch-on on their news pages or agendas. Santa Coloma
 * still 403.
 */
/**
 * Re-read on 28 Nov 2026, 10:25-10:35 CET (curl with a browser user agent, each date sentence grepped; council pages only; docs/SEO_EXPERIMENTS.md,
 * "2026-11-28 — Christmas lights re-read after 27 Nov"): the thirteen rows of Friday 27 Nov. No council moved, postponed or cancelled its switch-on;
 * every announcement page still gives the same day, time and place. Two councils published a note of the evening itself: Rubí («L'encesa de
 * l'enllumenat ha obert aquest divendres la programació [...] el gran moment, que ha convocat centenars de persones a la plaça de Pere Aguilera»;
 * the note's subtitle says "plaça de l'Ajuntament", the same square: the council's address is "Pl. Pere Aguilera, 1") and Sitges (news of 27 Nov:
 * «Sitges encén avui el Nadal [...] arrenca amb l'acte d'encesa de llums nadalenques al Cap de la Vila»). Igualada: a second council note (18 Nov)
 * gives the time, now in the row. Blanes, which had no 2026 date on 27 Nov, published two notes on 27 Nov saying it took place that evening at 18 h:
 * now in the table. Every other row read again unchanged (Olot and Terrassa still Saturday 28 Nov; Tarragona 3 Dec; Tortosa 4 Dec). Cornellà and
 * Vilanova: no 2026 switch-on on their news pages. Santa Coloma still 403. Girona and Sabadell had also been read that morning by worker 11A.
 */
/**
 * Re-read on 29 Nov 2026, 01:30-01:45 CET (curl with a browser user agent, each date sentence grepped; council pages only; docs/SEO_EXPERIMENTS.md,
 * "2026-11-29 — Christmas lights re-read after 28 Nov"): the two rows of Saturday 28 Nov. Neither council moved, postponed or cancelled it. Olot: the
 * announcement still reads «Aquest 2026 tindrà lloc el dissabte 28 de novembre a la plaça Major a les 18:30 h», and its note of 25 Nov («Olot reforça i
 * millora l'enllumenat de Nadal») «Els llums de Nadal d'Olot s'encendran el dissabte 28 de novembre a les 19 h»; its news list (newest item 27 Nov) has
 * no note of the evening yet. Terrassa: the Christmas site's event still shows «28 novembre | 18:00 [...] Encesa de llums [...] Raval de Montserrat»,
 * schema.org "eventStatus":"EventScheduled", iCal "DTSTART;TZID=Europe/Paris:20261128T180000", "LAST-MODIFIED:20261126T115330Z"; www.terrassa.cat
 * answers 403, so no council note of the evening could be read. Tortosa's note now gives 18.00 h, not 17.30 h (row changed). Every other row read
 * again unchanged (Cerdanyola with its certificate chain not verifiable from this server). Cornellà and Vilanova: no 2026 switch-on on their news
 * pages. Santa Coloma still 403.
 */
/**
 * Re-read on 4 Dec 2026, 01:00 CET (head, curl with a browser user agent): Tarragona's switch-on of Thursday 3 Dec took place as announced. The
 * council's note dated 03/12/2026 («Tarragona dona la benvinguda al Nadal amb l'encesa de llums a la plaça de la Font») reads «Tarragona ha encès
 * aquest dijous els llums de Nadal amb un espectacle familiar a la plaça de la Font». Tortosa's (Fri 4 Dec, 18.00 h) is re-read on 5 Dec.
 */
/**
 * Re-read on 5 Dec 2026, 09:00 CET (head, curl with a browser user agent): Tortosa's switch-on of Friday 4 Dec. The council's note
 * (noticia.php?id=14463, dated 24/11/2026) still reads «l'encesa dels llums de Nadal tindrà lloc a la plaça de l'Ajuntament a partir de les 18.00
 * hores»; its news list (newest item 04/12/2026) has no note of postponement or cancellation and no note of the evening yet. Row unchanged.
 */
export const LIGHTS_TOWNS_AS_OF = "2026-12-05";

/** Towns whose council site could not be read at LIGHTS_TOWNS_AS_OF, with the day they last were. */
export const LIGHTS_TOWNS_NOT_REREAD: readonly { key: string; read: string }[] = [{ key: "santa-coloma", read: "2026-11-04" }];

export interface TownSwitchOn {
  /** ISO day of the switch-on. */
  date: string;
  /** Start time as the council gives it, "18:00". */
  time?: string;
  /** Where, as the council names it (a place name, printed as written in every language). */
  place?: string;
  /** The council's own page that says it. */
  url: string;
  /** A second council page that gives part of the row (the place, say), when `url` does not. */
  alsoUrl?: string;
  /** The day that page was read, ISO. */
  read: string;
  /**
   * The council's other switch-ons that day or the next, per language, as one clause (Sabadell: four points over two days).
   * Printed only on the town's Christmas fair page (christmas-fairs/lights.ts), after the row's own date, time and place.
   */
  more?: { ca: string; es: string; en: string };
}

export interface LightsTown {
  key: string;
  /** The town's name as printed in every language. */
  name: string;
  /** The council's hosts: every `url` must be on one of them. */
  hosts: RegExp;
  /** Where the council publishes its news (for the next re-read). */
  watch: string;
  /** This year's switch-on, or `null` while the council has not published it. */
  y2026: TownSwitchOn | null;
  /** Last year's, from the council's own page, always printed with "2025". */
  y2025: TownSwitchOn | null;
  /** 2024's, only for a town whose 2025 date is on no council page we could read. */
  y2024?: TownSwitchOn;
  /** Our guide to the town, when there is one. */
  guide?: B2Key;
}

const READ = "2026-11-04";
const READ_25NOV = "2026-11-25";
const READ_29NOV = "2026-11-29";

export const LIGHTS_TOWNS: readonly LightsTown[] = [
  {
    key: "girona",
    name: "Girona",
    hosts: /(^|\.)girona\.cat$/,
    watch: "https://www.girona.cat/turisme/cat/agenda.php",
    // Council traffic notice (read again 25 Nov 2026): "El divendres 27 de novembre, de 16 a 19 h, amb motiu de l'encesa de les llums de Nadal, el vial Oest de la plaça de Catalunya romandrà tancat al trànsit." The council's Christmas page (web.girona.cat/nadal, read 25 Nov) shows "Encesa de llums de Nadal / Divendres 27 de novembre / Plaça de Catalunya". No time for the switch-on itself on either.
    // 28 Nov 2026, 10:50 CET: the traffic notice is gone (its URL now answers with the empty "Incidències" list), so the row cites the Christmas page,
    // re-read: "Encesa de llums de Nadal Divendres 27 de novembre Plaça de Catalunya". The agenda's market entry (fitxa 44370, same day) still says
    // "Després de l'acte de l'encesa de llums de la plaça Catalunya, una cercavila anima a arribar fins a la plaça Independència"; the Christmas
    // programme PDF (web.girona.cat/documents/d/guest/programa-nadal-26-27) gives no time for it either.
    y2026: { date: "2026-11-27", place: "plaça de Catalunya", url: "https://web.girona.cat/nadal", read: READ_29NOV }, // read on 27 Nov as the alsoUrl and again on 28 Nov (worker 11A, then 10:26 CET), unchanged
    // Council agenda: "DIVENDRES 28 DE NOVEMBRE · Encesa de llums de Nadal [...] Plaça de Catalunya 17.50 h Parlament 18 h Encesa de llums 18.05 h Actuació musical amb Els Beta de SX3". The page prints no year: Friday 28 November is 2025 (in 2026 it is a Saturday; SX3 rules out 2014).
    y2025: { date: "2025-11-28", time: "18:00", place: "plaça de Catalunya", url: "https://www.girona.cat/turisme/cat/index_agenda.php?idReg=4658", read: READ },
    guide: "girona",
  },
  {
    key: "figueres",
    name: "Figueres",
    hosts: /(^|\.)figueres\.cat$/,
    watch: "https://www.figueres.cat/actualitat/noticies",
    // Council news of 23 Nov 2026 (read 25 Nov): "L'encesa de llums de Nadal marcarà l'inici de la temporada aquest divendres 27 de novembre (17.45 h) amb la il·luminació del gran arbre de la Rambla, corals i l'aparició d'en Fumera i la Nadalina".
    y2026: { date: "2026-11-27", time: "17:45", place: "la Rambla", url: "https://www.figueres.cat/actualitat/noticies/figueres-presenta-la-campanya-de-nadal-amb-dues-pistes-de-gel-un-parc-infantil-i-concurs-de-balcons-entre-les-novetats", read: READ_29NOV },
    // "L'encesa de llums de Nadal marcarà l'inici de la temporada aquest divendres 28 de novembre (18 h) a la Rambla, i a les 20 h a la plaça de l'Església" (24 Nov 2025).
    y2025: { date: "2025-11-28", time: "18:00", place: "la Rambla", url: "https://www.figueres.cat/actualitat/noticies/figueres-presenta-la-campanya-de-nadal-amb-mes-il-luminacio-nadalenca-arbres-naturals-parc-d2019atraccions-i-pista-de-gel", read: READ },
    guide: "figueres",
  },
  {
    key: "olot",
    name: "Olot",
    hosts: /(^|\.)olot\.cat$/,
    watch: "https://www.olot.cat/ajuntament/comunicacio/actualitat",
    // Council news (read 20 Nov 2026): "Aquest 2026 tindrà lloc el dissabte 28 de novembre a la plaça Major a les 18:30 h"; "l'encesa dels llums a les 19 h". The row gives the festa's start.
    y2026: { date: "2026-11-28", time: "18:30", place: "plaça Major", url: "https://www.olot.cat/ajuntament/comunicacio/actualitat/pln217/olot-encendra-els-llums-de-nadal-amb-una-festa-a-la-placa-major", read: READ_29NOV },
    // "Tindrà lloc el divendres 28 de novembre a les 19.30 h a la Plaça Major" (19 Nov 2025).
    y2025: { date: "2025-11-28", time: "19:30", place: "plaça Major", url: "https://www.olot.cat/ajuntament/comunicacio/actualitat/pln217/olot-el-millor-regal-de-nadal-2", read: READ },
  },
  {
    key: "blanes",
    name: "Blanes",
    hosts: /(^|\.)blanes\.cat$/,
    watch: "https://www.blanes.cat/noticies",
    // Council news of 27 Nov 2026 (read 28 Nov; blanes.cat/noticies had no 2026 date at the 27 Nov re-read), "Inaugurat el 34è Pessebre Monumental [...],
    // coincidint amb l'encesa de la il·luminació de Nadal": «Blanes ha repetit aquest divendres [...] la inauguració del Pessebre Monumental i l'encesa de la
    // il·luminació i la decoració nadalenca [...] A les sis del vespre s'ha fet el tret de sortida de l'encesa dels llums». The second note of that day
    // (the lights, 91.500 €): «Pel que fa a l'altre ingredient inaugurat aquest divendres, la il·luminació nadalenca, avui s'ha posat en funcionament».
    // No place named for the switch-on itself (the crib is on the Passeig de Dintre, in front of the town hall): left out, as for 2025.
    y2026: { date: "2026-11-27", time: "18:00", url: "https://www.blanes.cat/docweb/2026-11-27-pessebre", alsoUrl: "https://www.blanes.cat/docweb/2026-11-27-llums", read: READ_29NOV },
    // Report of 28 Nov 2025: "ha estat el vespre d'aquest divendres, 28 de novembre [...] A les sis del vespre s'ha fet el tret de sortida de l'encesa dels llums". The place is described, not named (the button "al costat del muntatge del pessebre"): left out.
    y2025: { date: "2025-11-28", time: "18:00", url: "https://www.blanes.cat/docweb/2025-11-28-nadal1", read: READ },
  },
  {
    key: "vic",
    name: "Vic",
    hosts: /(^|\.)vic\.cat$/,
    watch: "https://www.vic.cat/ajuntament/comunicacio-i-protocol/noticies",
    // Council news of 23 Nov 2026 (read 25 Nov): "Vic donarà la benvinguda a Nadal aquest divendres, 27 de novembre, amb l'encesa dels llums de Nadal a la Plaça Major de Vic, que tindrà lloc a les 6 de la tarda."
    y2026: { date: "2026-11-27", time: "18:00", place: "plaça Major", url: "https://www.vic.cat/ajuntament/comunicacio-i-protocol/noticies/vic-encendra-els-llums-de-nadal-aquest-divendres-amb-un-espectacle-de-llum-i-musica-coral", read: READ_29NOV },
    // No council page gives the 2025 switch-on: the news of 14 Oct-12 Dec 2025, the 12 Dec 2025 Christmas note and the 2025 programme PDF do not mention it (the newest council pages are 2018 and 2019). A newspaper's date is not used.
    y2025: null,
  },
  {
    key: "terrassa",
    name: "Terrassa",
    hosts: /(^|\.)terrassa\.cat$/,
    watch: "https://terrassanadal.terrassa.cat/",
    // Same Christmas site, event "Inauguració del Nadal a la Ciutat" (read 12 Nov 2026; the page shows the maintenance notice, its iCal export reads "DTSTART;TZID=Europe/Paris:20261128T180000", "SUMMARY:Inauguració del Nadal a la Ciutat", "DESCRIPTION:Encesa de llums", "LOCATION:Raval de Montserrat, Raval de Montserrat, 14, Terrassa", "LAST-MODIFIED:20261111T120409Z"). Read again 25 Nov 2026: the page itself now loads ("Inauguració del Nadal a la Ciutat 28 novembre | 18:00 [...] Encesa de llums [...] Recinte Raval de Montserrat, Raval de Montserrat, 14 Terrassa"). 28 Nov 2026 is a Saturday.
    y2026: { date: "2026-11-28", time: "18:00", place: "Raval de Montserrat", url: "https://terrassanadal.terrassa.cat/esdeveniment/inauguracio-del-nadal-a-la-ciutat/", read: READ_29NOV },
    // The council's Christmas site, event "Acte d'encesa de llums" (organiser Ajuntament de Terrassa). The page shows a maintenance notice; its own iCal export (same URL + ?ical=1) reads "DTSTART;TZID=Europe/Paris:20251129T180000", "LOCATION:Raval de Montserrat, 14, Terrassa". www.terrassa.cat answers with a bot challenge.
    y2025: { date: "2025-11-29", time: "18:00", place: "Raval de Montserrat", url: "https://terrassanadal.terrassa.cat/esdeveniment/acte-dencesa-de-llums/", read: READ },
  },
  {
    key: "sabadell",
    name: "Sabadell",
    hosts: /(^|\.)sabadell\.cat$/,
    watch: "https://web.sabadell.cat/servei-de-premsa/notes-premsa",
    // Press note "Un Nadal de postal que arriba a més barris" of 12 Nov 2026 (read 25 Nov): "El divendres, 27 de novembre, els llums s'encendran a les 18 h al passeig de la Plaça Major, a les 19 h a l'Avinguda de Matadepera (altura plaça del Pi) i a les 20 h a la plaça de la Creu de Barberà. L'endemà, dissabte 28 de novembre, l'encesa tindrà lloc a les 18 h a l'Eix Macià". The row gives the first.
    // 28 Nov 2026, 10:50 CET: the note is unchanged, and the council's Christmas page (web.sabadell.cat/nadal) lists the same: "ENCESA DE LLUMS 27 de novembre • 18 h - Pg. de
    // la Plaça Major. A les 17 h per l'accés a l'espai PMR • 19 h - Pl. del Pi • 20 h - Pl. de la Creu de Barberà 28 de novembre • 18 h - Av. de Francesc Macià, 58-60".
    y2026: {
      date: "2026-11-27",
      time: "18:00",
      place: "passeig de la Plaça Major",
      url: "https://web.sabadell.cat/servei-de-premsa/notes-premsa/item/un-nadal-de-postal-que-arriba-a-mes-barris",
      read: READ_29NOV, // re-read 28 Nov (worker 11A, then 10:26 CET), unchanged (above)
      more: {
        ca: "el mateix dia, a les 19 h a l'avinguda de Matadepera (altura plaça del Pi) i a les 20 h a la plaça de la Creu de Barberà, i el dissabte 28 de novembre a les 18 h a l'Eix Macià (passeig lateral de l'avinguda de Francesc Macià)",
        es: "el mismo día, a las 19 h en la avenida de Matadepera (altura plaza del Pi) y a las 20 h en la plaza de la Creu de Barberà, y el sábado 28 de noviembre a las 18 h en el Eix Macià (paseo lateral de la avenida de Francesc Macià)",
        en: "the same day at 19:00 on Avinguda de Matadepera (by Plaça del Pi) and at 20:00 in Plaça de la Creu de Barberà, and on Saturday 28 November at 18:00 on the Eix Macià (the side promenade of Avinguda de Francesc Macià)",
      },
    },
    // Press note of 13 Nov 2025: "Divendres, 28 de novembre, hi haurà encesa a les 18 h al Passeig, a les 19 h a la plaça del Pi i a les 20 h a la plaça de la Creu de Barberà. Al dia següent, dissabte, 29, els llums s'encendran a les 18 h a l'Eix Macià." The row gives the first.
    y2025: { date: "2025-11-28", time: "18:00", place: "el Passeig", url: "https://web.sabadell.cat/servei-de-premsa/notes-premsa/item/el-nadal-portara-noves-cancons-i-personatges-del-somriu-nova-decoracio-i-un-espectacle-de-llum-musica-i-aigua-al-passeig", read: READ },
  },
  {
    key: "rubi",
    name: "Rubí",
    hosts: /(^|\.)rubi\.cat$/,
    watch: "https://www.rubi.cat/ca/actualitat/noticies",
    // Council note of 18 Nov 2026 (read 25 Nov): "Rubí obrirà la programació de Nadal el pròxim divendres 27 de novembre, amb la tradicional encesa de l'enllumenat a la plaça de Pere Aguilera"; "La programació arrencarà el 27 de novembre a les 18 h a la plaça de Pere Aguilera, amb un acte d'encesa totalment renovat". The earlier note of 20 Oct 2026 ("l'encesa, prevista per al 27 de novembre", no time or place; second year of the 2025/2026-2026/2027 contract, so 2026) is the second source.
    y2026: { date: "2026-11-27", time: "18:00", place: "plaça de Pere Aguilera", url: "https://www.rubi.cat/ca/actualitat/noticies/rubi-es-prepara-per-fer-la-seva-magia-en-un-nadal-marcadament-familiar", alsoUrl: "https://www.rubi.cat/ca/actualitat/noticies/rubi-prepara-l2019enllumenat-de-nadal-que-s2019encendra-el-27-de-novembre", read: READ_29NOV },
    // 28 Nov 2026: it took place as announced; council note of 27 Nov 2026 ("La màgia del Nadal arriba a Rubí amb un espectacle ple de sorpreses i
    // l'encesa de l'enllumenat"): «L'encesa de l'enllumenat ha obert aquest divendres la programació [...] ha precedit el gran moment, que ha convocat
    // centenars de persones a la plaça de Pere Aguilera». (Its subtitle says "plaça de l'Ajuntament": the same square, the council's address is "Pl. Pere Aguilera, 1".)
    // No council page gives the 2025 switch-on.
    y2025: null,
  },
  {
    key: "sant-cugat",
    name: "Sant Cugat del Vallès",
    hosts: /(^|\.)santcugat\.cat$/,
    watch: "https://premsa.santcugat.cat/",
    // The council's visitor site, "Encesa dels llums de Nadal 2026 a Sant Cugat" of 23 Nov 2026 (read 25 Nov; "Organitza: Ajuntament de Sant Cugat"): "El divendres 27 de novembre a les 18:30 h [...] Encesa de llums a la Plaça Octavià [...] 18:30 h Acte d'encesa dels llums, amb representants del Consell d'infants i joves"; "Lloc: plaça d'Octavià". The press room (premsa.santcugat.cat) has no 2026 note yet.
    y2026: { date: "2026-11-27", time: "18:30", place: "plaça d'Octavià", url: "https://visit.santcugat.cat/encessa-llums-de-nadal/", read: READ_29NOV },
    // The council's 2025 Christmas note (2 Dec 2025) does not mention the switch-on. 2024, press room 26 Nov 2024: "Sant Cugat s'il·luminarà [...] el proper divendres, 29 de novembre, amb la tradicional festa de l'Encesa de llums, que es farà a les 18.30 h, a la plaça d'Octavià."
    y2025: null,
    y2024: { date: "2024-11-29", time: "18:30", place: "plaça d'Octavià", url: "https://premsa.santcugat.cat/ajuntament/bon-nadal-sant-cugat-programa-mes-de-300-activitats-de-l1-de-desembre-al-5-de-gener/", read: READ },
  },
  {
    key: "granollers",
    name: "Granollers",
    hosts: /(^|\.)granollers\.cat$/,
    watch: "https://www.granollers.cat/noticies",
    // Council news of 17 Nov 2026 (read 20 Nov): "L'encesa oficial del Nadal tindrà lloc el divendres 27 de novembre, a les 18.30 h, a la plaça de la Porxada."
    y2026: { date: "2026-11-27", time: "18:30", place: "plaça de la Porxada", url: "https://www.granollers.cat/noticies/ajuntament/granollers-enc%C3%A9n-el-nadal-amb-un-nou-mapping-la-t%C3%A8rmica-una-campanya-fomentar-el", read: READ_29NOV },
    // Press room, 20 Nov 2025: "L'encesa de Nadal serà aquest dilluns 1 de desembre, a les 18 h, amb l'arribada del Patge Gregori, la Patgessa Llum i en Picarol a la plaça Barangé."
    y2025: { date: "2025-12-01", time: "18:00", place: "plaça Barangé", url: "https://www.granollers.cat/noticies/sala-de-premsa/granollers-torna-encendre-la-ciutat-de-llum-colors-m%C3%BAsica-i-la-m%C3%A0gia-de-0", read: READ },
  },
  {
    key: "tarragona",
    name: "Tarragona",
    hosts: /(^|\.)tarragona\.cat$/,
    watch: "https://www.tarragona.cat/comerc/noticies/noticies-2026",
    // Council note of 25 Nov 2026 (read 27 Nov), "L'encesa de llums de Nadal repetirà escenari a la plaça de la Font el 3 de desembre": "L'arrencada de la programació s'iniciarà el proper dijous 3 de desembre amb l'encesa de llums a la plaça de la Font a les 18.30h."
    y2026: { date: "2026-12-03", time: "18:30", place: "plaça de la Font", url: "https://www.tarragona.cat/comerc/noticies/noticies-2026/lencesa-de-llums-de-nadal-repetira-escenari-a-la-placa-de-la-font-el-3-de-desembre", read: "2026-12-04" },
    // "L'arrencada de la programació s'iniciarà el proper divendres 28 de novembre a partir de les 18.30 hores des de la Plaça de la Font on enguany tindrà lloc la festa de l'encesa." (20 Nov 2025)
    y2025: { date: "2025-11-28", time: "18:30", place: "plaça de la Font", url: "https://www.tarragona.cat/comerc/noticies/noticies-2025/lencesa-de-llums-de-nadal-de-tarragona-se-celebrara-el-28-de-novembre-des-de-la-placa-de-la-font", read: READ },
    guide: "tarragona",
  },
  {
    key: "reus",
    name: "Reus",
    hosts: /(^|\.)reus\.cat$/,
    watch: "https://www.reus.cat/ajuntament/notes-de-premsa",
    // Council note of 23 Nov 2026 on the Christmas safety plan (read 25 Nov): "posa en marxa aquest dijous, 26 de novembre, el dispositiu especial de seguretat de la campanya de Nadal 2026-2027, coincidint amb l'encesa de l'enllumenat nadalenc". No time or place on any council page we could read (the agenda pages answer 403).
    // 27 Nov 2026: it took place that day; the council's photo gallery note: "La Campanya de Nadal 2026 ha donat el tret de sortida aquest dijous, 26 de novembre, amb l'espectacle lumínic "La llum de Nadal", que s'ha projectat a la façana de l'Ajuntament".
    y2026: {
      date: "2026-11-26",
      url: "https://www.reus.cat/noticia/reus-activa-el-dispositiu-de-seguretat-de-nadal-mes-coordinacio-i-proximitat-reforcar-la",
      alsoUrl: "https://www.reus.cat/noticia/galeria-fotografica-reus-dona-la-benvinguda-al-nadal-amb-lespectacle-la-llum-de-nadal",
      read: READ_29NOV,
    },
    // "La festa començarà el dijous, 27 de novembre, a les 18.45 h, amb l'espectacle lumínic inaugural [...] que donarà pas a l'encesa dels llums de Nadal de la ciutat, que serà a les 19 h." (25 Nov 2025); the place from the photo gallery of 27 Nov 2025 ("des de qualsevol punt de la plaça del Mercadal").
    y2025: {
      date: "2025-11-27",
      time: "18:45",
      place: "plaça del Mercadal",
      url: "https://www.reus.cat/noticia/reus-es-prepara-lespectacle-de-lencesa-dels-llums-de-la-campanya-de-nadal-2025",
      alsoUrl: "https://www.reus.cat/noticia/galeria-fotografica-lespectacle-el-batec-del-nadal-encen-els-llums-de-nadal-reus",
      read: READ,
    },
  },
  {
    key: "tortosa",
    name: "Tortosa",
    hosts: /(^|\.)tortosa\.cat$/,
    watch: "https://www2.tortosa.cat/noticies/",
    // Press note of 24 Nov 2026 (read 25 Nov): "Tortosa farà l'encesa dels llums de Nadal la tarda del proper divendres 4 de desembre [...] l'encesa dels llums de Nadal tindrà lloc a la plaça de l'Ajuntament a partir de les 17.30 hores".
    // 29 Nov 2026, 01:40 CET: the same note now gives a later start: «l'encesa dels llums de Nadal tindrà lloc a la plaça de l'Ajuntament a partir de les
    // 18.00 hores» (no "17.30" left on the page); day and place unchanged («la tarda del proper divendres 4 de desembre»). Time moved to 18:00.
    y2026: { date: "2026-12-04", time: "18:00", place: "plaça de l'Ajuntament", url: "https://www2.tortosa.cat/noticies/noticia.php?lang=ca&id=14463", read: "2026-12-05" },
    // Published Monday 24 Nov 2025: "L'encesa dels llums de Nadal aquest divendres [...] començarà a partir de les 18.15 a la plaça de l'Ajuntament [...] aproximadament a les 18.45 serà el moment d'il·luminar Tortosa." "Aquest divendres" = 28 Nov 2025.
    y2025: { date: "2025-11-28", time: "18:15", place: "plaça de l'Ajuntament", url: "https://www2.tortosa.cat/noticies/noticia.php?lang=ca&id=14202", read: READ },
  },
  {
    key: "lleida",
    name: "Lleida",
    hosts: /(^|\.)paeria\.cat$/,
    watch: "https://www.paeria.cat/ca/actualitat/noticies",
    // Council note of 26 Nov 2026 (read 27 Nov; its canonical URL is ".../noticies/nadal"): "L'encesa de llums tindrà lloc aquest divendres, 27 de novembre. La primera activitat serà a les 18.30 h a la plaça de la Paeria, amb el videomapatge".
    y2026: { date: "2026-11-27", time: "18:30", place: "plaça de la Paeria", url: "https://www.paeria.cat/ca/actualitat/noticies/nadal", read: READ_29NOV },
    // "Aquest divendres, 28 de novembre, es donarà el tret de sortida a la campanya amb l'encesa de llums, primer a la Plaça de la Paeria [...], després a la Zona Alta [...] i finalment, a La Bordeta." (24 Nov 2025). No time on any council page.
    y2025: { date: "2025-11-28", place: "plaça de la Paeria", url: "https://www.paeria.cat/ca/actualitat/noticies/presentacio-campanya-de-nadal", read: READ },
  },
  {
    key: "sitges",
    name: "Sitges",
    hosts: /(^|\.)sitges\.cat$/,
    watch: "https://www.sitges.cat/actualitat/noticies",
    // Council agenda, "Encesa de llums nadalenques" (read 27 Nov 2026; its iCal: DTSTART 20261127T173000, LOCATION Cap de la Vila): "Quan 27/11/2026 de 17:30 a 18:30 On Cap de la Vila".
    y2026: { date: "2026-11-27", time: "17:30", place: "Cap de la Vila", url: "https://www.sitges.cat/actualitat/agenda/encesa-de-llums-nadalenques", read: READ_29NOV },
    // Council agenda, "Encesa de llums i xocolatada amb xurros": "Quan 28/11/2025 de 17:30 a 18:30 [...] On Cap de la Vila".
    y2025: { date: "2025-11-28", time: "17:30", place: "Cap de la Vila", url: "https://www.sitges.cat/serveis/promocio-economica/actualitat/agenda/encesa-de-llums-i-xocolatada-amb-xurros", read: READ },
    guide: "sitges",
  },
  {
    key: "badalona",
    name: "Badalona",
    hosts: /(^|\.)badalona\.cat$/,
    watch: "https://www.badalona.cat/ca/actualitat/noticies",
    // Council note of 10 Nov 2026 (read 12 Nov, read again 25 Nov 2026): "L'encesa general de la il·luminació de Nadal a Badalona es farà el divendres 20 de novembre a les 18 hores." No place for it; the 40 m tree in plaça del President Tarradellas is lit on Saturday 21 November at 19 h.
    y2026: { date: "2026-11-20", time: "18:00", url: "https://www.badalona.cat/ca/actualitat/noticies/badalona-aposta-per-continuar-essent-un-referent-del-nadal-amb-mes-il-luminacio-als-carrers-una-oferta-cultural-ampliada-i-una-inversio-de-prop-de-2-5-milions-deuros", read: READ_29NOV },
    // "Divendres 21 a les 18 hores s'encendrà l'arbre de Nadal de la plaça de la Vila i la il·luminació de tots els carrers" (20 Nov 2025). The 42 m tree in plaça del President Tarradellas was lit the next day.
    y2025: { date: "2025-11-21", time: "18:00", place: "plaça de la Vila", url: "https://www.badalona.cat/ca/actualitat/noticies/el-nadal-arriba-aquest-cap-de-setmana-a-badalona-amb-lencesa-del-gran-arbre-de-la-placa-del-president-tarradellas", read: READ },
  },
  {
    key: "hospitalet",
    name: "L'Hospitalet de Llobregat",
    hosts: /(^|\.)(l-h|lh-on)\.cat$/,
    watch: "https://www.l-h.cat/",
    // The council's flyer, linked from l-h.cat's home page as "Encesa llums de nadal 26" (PDF on lh-on.cat, created 29 Oct 2026; read 20 Nov): "Dijous, 26 de novembre, a les 18 h · Plaça de l'Ajuntament".
    // Read again 25 Nov 2026 on l-h.cat's home page (news of 24 Nov 2026): "L'Hospitalet donarà la benvinguda al Nadal dijous, 26 de novembre, amb l'encesa de l'enllumenat nadalenc, a les 18 hores, a la plaça de l'Ajuntament."
    // 27 Nov 2026: it took place (l-h.cat home, 26/11/2026 19:00): "L'Hospitalet ha donat avui la benvinguda al Nadal amb una gran nevada a la plaça de l'Ajuntament per encendre els llums".
    y2026: { date: "2026-11-26", time: "18:00", place: "plaça de l'Ajuntament", url: "https://lh-on.cat/documents/encesa_2026.pdf", alsoUrl: "https://www.l-h.cat/", read: READ_29NOV },
    // Christmas programme 2025 (PDF): "Dijous, 27 de novembre / Plaça de l'Ajuntament / 18 h / Encesa dels llums de Nadal".
    y2025: { date: "2025-11-27", time: "18:00", place: "plaça de l'Ajuntament", url: "https://l-h.cat/webs/especials/nadal/2025/docs/PROGRAMA_nadal_2025.pdf", read: READ },
  },
  {
    key: "santa-coloma",
    name: "Santa Coloma de Gramenet",
    hosts: /(^|\.)gramenet\.cat$/,
    watch: "https://ajuntamentinforma.gramenet.cat/",
    y2026: null,
    // Christmas site 2025: "Encesa dels llums de Nadal / 28 de novembre de 2025"; the mayor's message: "l'encesa dels llums de Nadal a la plaça de la Vila". The site refuses plain requests (403); read through a translation proxy. No time on a page we could read.
    y2025: {
      date: "2025-11-28",
      place: "plaça de la Vila",
      url: "https://www.gramenet.cat/sites/nadal-2025/encesa-dels-llums/",
      alsoUrl: "https://www.gramenet.cat/sites/nadal-2025/missatge-de-lalcaldessa/",
      read: READ,
    },
  },
  {
    key: "cornella",
    name: "Cornellà de Llobregat",
    hosts: /(^|\.)cornella\.cat$/,
    watch: "https://www.cornella.cat/ca/actualitat/noticies",
    y2026: null,
    // "Com sempre, es farà a la plaça de Catalunya, a partir de les 18.30 h, el dissabte 29 de novembre." (24 Nov 2025); the lights themselves at 19 h.
    y2025: { date: "2025-11-29", time: "18:30", place: "plaça de Catalunya", url: "https://www.cornella.cat/ca/actualitat/noticies/la-festa-de-lencesa-dels-llums-de-nadal-se-celebra-aquest-dissabte", read: READ },
  },
  {
    key: "el-prat",
    name: "El Prat de Llobregat",
    hosts: /(^|\.)elprat\.cat$/,
    watch: "https://www.elprat.cat/actualitat/noticies",
    // Council Christmas page (elprat.cat/nadal, dated 2 Nov 2026; read 20 Nov): "El 21 de novembre a partir de les 18:30 h, vine a l'acte d'encesa de l'enllumenat Nadalenc a la plaça de Catalunya."
    y2026: { date: "2026-11-21", time: "18:30", place: "plaça de Catalunya", url: "https://www.elprat.cat/la-magia-illumina-el-prat", read: READ_29NOV },
    // Council agenda: "Quan 20/11/2025 [...] A les 18:30 h, encesa de llums On Plaça de Catalunya" (entertainment from earlier in the afternoon).
    y2025: { date: "2025-11-20", time: "18:30", place: "plaça de Catalunya", url: "https://www.elprat.cat/la-ciutat/guia-agenda/encesa-dels-llums-de-nadal", read: READ },
  },
  {
    key: "mataro",
    name: "Mataró",
    hosts: /(^|\.)mataro\.cat$/,
    watch: "https://www.mataro.cat/ca/actualitat/noticies",
    // Council news (2026 section; read 20 Nov 2026): "El divendres 27 de novembre, la ciutat donarà el tret de sortida a les festes nadalenques"; "L'encesa de les llums de Nadal tindrà lloc divendres 27 de novembre, a les 18.30 h, a l'Espai Firal del Nou Parc Central".
    y2026: { date: "2026-11-27", time: "18:30", place: "Espai Firal del Nou Parc Central", url: "https://www.mataro.cat/ca/actualitat/noticies/2026/mataro-encendra-el-nadal-el-27-de-novembre-amb-una-gran-festa-participativa-al-nou-parc-central", read: READ_29NOV },
    // "L'encesa de l'enllumenat es farà a les 19 h a la plaça de l'Ajuntament" on Friday 28 November (20 Nov 2025); three neighbourhood switch-ons followed on the 29th.
    y2025: { date: "2025-11-28", time: "19:00", place: "plaça de l'Ajuntament", url: "https://www.mataro.cat/ca/actualitat/noticies/2025/tot-a-punt-per-viure-un-nadal-amb-mes-llums-que-mai-i-amb-noves-carrosses-i-nous-personatges-a-la-cavalcada-1", read: READ },
  },
  {
    key: "manresa",
    name: "Manresa",
    hosts: /(^|\.)manresa\.cat$/,
    watch: "https://web.manresa.cat/web/noticies",
    // Council news (read 20 Nov 2026): "Manresa donarà el pròxim divendres 27 de novembre (17.30 h) la benvinguda a les festes de Nadal amb un espectacle a la Plaça de Nadal, en el qual es viurà [...] l'encesa dels llums de carrers i places."
    y2026: { date: "2026-11-27", time: "17:30", place: "Plaça de Nadal", url: "https://web.manresa.cat/web/noticies/14488-nadal-desembarca-al-centre-de-manresa-i-connecta-la-placa-major-i-neus-catala", read: READ_29NOV },
    // "L'encesa dels llums de Nadal, que es farà el divendres 28 de novembre a Sant Domènec" (12 Nov 2025). No time. The council's 2 Nov 2026 note on this year's lights gives no date.
    y2025: { date: "2025-11-28", place: "Sant Domènec", url: "https://web.manresa.cat/web/noticies/13499-la-placa-de-nadal-es-renova-amb-mes-activitat-i-l-arribada-d-un-nou-personatge-magic-i-ple-de-llum", read: READ },
  },
  {
    key: "igualada",
    name: "Igualada",
    hosts: /(^|\.)igualada\.cat$/,
    watch: "https://www.igualada.cat/ca/noticies",
    // Council note of 10 Nov 2026 (read 12 Nov 2026): "L'acte central d'encesa dels llums de Nadal tornarà al cor del nucli antic i es farà a la plaça de l'Ajuntament"; "L'encesa de llums serà el dia 27 de novembre." Its only time is 19.30 h for collecting the light element in other squares, not the start: left out.
    // 28 Nov 2026: the council's second note, of 18 Nov 2026 ("«Batecs de Nadal», encendrà les llums de Nadal des de la Plaça de l'Ajuntament"), gives the
    // start: «La façana de l'Ajuntament serà enguany l'escenari de l'encesa de llums [...] Divendres 27 de novembre a les 20h tindrà lloc "Batecs de Nadal"»,
    // a show that «culminarà amb l'encesa dels llums de la plaça». (Its material is handed out from 19.00 h; the 10 Nov note said 19.30 h: neither is the start.)
    y2026: {
      date: "2026-11-27",
      time: "20:00",
      place: "plaça de l'Ajuntament",
      url: "https://www.igualada.cat/ca/noticies/201cbatecs-de-nadal201d-encendra-les-llums-de-nadal-des-de-la-placa-de-l2019ajuntament",
      alsoUrl: "https://www.igualada.cat/ca/noticies/igualada-viura-un-nadal-amb-mes-carrers-il-luminats-suport-al-comerc-local-i-un-espectacle-interactiu-d2019encesa-de-llums-des-de-la-placa-de-l2019ajuntament",
      read: READ_29NOV,
    },
    // "El bosc màgic del Passeig Verdaguer tornarà a ser l'escenari de l'encesa de llums divendres vinent 28 de novembre" (24 Nov 2025). Time left out: that page says the show starts at 20 h, the council's 12 Nov page said "a partir de dos quarts de vuit del vespre".
    y2025: { date: "2025-11-28", place: "passeig de Verdaguer", url: "https://www.igualada.cat/ca/noticies/el-bosc-magic-del-passeig-verdaguer-escenari-de-l2019encesa-amb-l2019espectacle-interactiu-201ccolors-per-tornar-a-casa201d", read: READ },
  },
  {
    key: "sant-boi",
    name: "Sant Boi de Llobregat",
    hosts: /(^|\.)santboi\.cat$/,
    watch: "https://www.santboi.cat/",
    // Municipal agenda, "Encesa de llums de Nadal 2026" (read 25 Nov 2026): "novembre 20 18:00 - 19:30 Plaça de l'Ajuntament"; "L'acte [...] comptarà amb un videomapping a la façana de l'Ajuntament". The home page news of 23 Nov 2026 says it took place: "Sant Boi viu una encesa de llums plena de màgia i emoció".
    y2026: { date: "2026-11-20", time: "18:00", place: "plaça de l'Ajuntament", url: "https://www.santboi.cat/agenda/encesa-de-llums-de-nadal-2026", read: READ_29NOV },
    // The council's magazine "Viure Sant Boi", November 2025 (PDF; read 25 Nov 2026): "El 28 de novembre els carrers de Sant Boi s'il·luminaran"; "un espectacle de vídeo mapping a la plaça de l'Ajuntament, a les 18 h. Aquest serà l'acte principal de l'encesa."
    y2025: { date: "2025-11-28", time: "18:00", place: "plaça de l'Ajuntament", url: "https://www.santboi.cat/Documents/VIURESB/2025/VSBnovembre25.pdf", read: READ_25NOV },
  },
  {
    key: "cerdanyola",
    name: "Cerdanyola del Vallès",
    hosts: /(^|\.)cerdanyola\.cat$/,
    watch: "https://www.cerdanyola.cat/actualitat",
    // Council news of 24 Nov 2026 (read 25 Nov): "Cerdanyola donarà el tret de sortida oficial a les festes de Nadal aquest divendres 27 de novembre, a partir de les 17:30 h, amb el tradicional acte d'encesa de llums. La celebració tindrà lloc a les places de Francesc Layret i d'Abat Oliba, davant de l'arbre de Nadal".
    y2026: { date: "2026-11-27", time: "17:30", place: "plaça de Francesc Layret, plaça d'Abat Oliba", url: "https://www.cerdanyola.cat/actualitat/cerdanyola-donara-la-benvinguda-al-nadal-amb-lencesa-de-llums-aquest-divendres", read: READ_29NOV },
    // The council's pages we found are of 2022 (1 Dec 2022); no 2025 page.
    y2025: null,
  },
  {
    key: "vilanova",
    name: "Vilanova i la Geltrú",
    hosts: /(^|\.)vilanova\.cat$/,
    watch: "https://www.vilanova.cat/noticies",
    y2026: null,
    // "L'encesa de l'enllumenat nadalenc —que romandrà actiu del 28 de novembre al 6 de gener, de 17.30 h a 23 h—" (27 Nov 2025). No ceremony, time or place given.
    y2025: { date: "2025-11-28", url: "https://www.vilanova.cat/noticies/detall?id=99998178", read: READ },
  },
  {
    key: "castelldefels",
    name: "Castelldefels",
    hosts: /(^|\.)castelldefels\.org$/,
    watch: "https://www.castelldefels.org/ca/actualitat/elcastell/noticies",
    // Council news dated 16 and 20 Nov 2026 (read 20 Nov): "Castelldefels encén els llums de Nadal aquest dissabte" (Saturday 21 Nov); "A les 18.00 hores, a la plaça de l'Església, Castelldefels celebra l'acte d'Encesa de Llums de Nadal".
    y2026: { date: "2026-11-21", time: "18:00", place: "plaça de l'Església", url: "https://www.castelldefels.org/ca/actualitat/elcastell/noticies/castelldefels-encendra-llums-de-nadal-aquest-dissabte", read: READ_29NOV },
    // "la Plaça de l'Església acull aquest dissabte 22 de novembre (a les 17 h) l'acte oficial d'encesa dels llums de Nadal". Time left out: the same page's detail line says "de 18:00 a 22:00".
    y2025: { date: "2025-11-22", place: "plaça de l'Església", url: "https://www.castelldefels.org/ca/actualitat/agenda/encesa-de-llum-de-nadal", read: READ },
  },
];

/** The windows a switch-on of each year must fall in. */
export const SEASONS = {
  2026: { from: "2026-11-01", to: "2026-12-24" },
  2025: { from: "2025-11-01", to: "2025-12-24" },
  2024: { from: "2024-11-01", to: "2024-12-24" },
} as const;

/** Why a row's slot cannot be printed, or nothing when it can. */
export function switchOnProblems(town: LightsTown, year: 2024 | 2025 | 2026): string[] {
  const slot = year === 2026 ? town.y2026 : year === 2025 ? town.y2025 : town.y2024;
  if (year === 2024 && slot && town.y2025) return [`${town.name}: a 2024 slot is only for towns without a 2025 one`];
  if (!slot) return [];
  const problems: string[] = [];
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  const valid = (value: string) => iso.test(value) && new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value;
  const season = SEASONS[year];
  if (!valid(slot.date)) problems.push(`${town.name} ${year}: date ${slot.date} is not an ISO date`);
  else if (slot.date < season.from || slot.date > season.to) problems.push(`${town.name} ${year}: ${slot.date} is outside its season`);
  if (slot.time !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.time)) problems.push(`${town.name} ${year}: time ${slot.time} is not HH:MM`);
  if (slot.place !== undefined && !slot.place.trim()) problems.push(`${town.name} ${year}: empty place`);
  for (const href of [slot.url, ...(slot.alsoUrl ? [slot.alsoUrl] : [])]) {
    try {
      const url = new URL(href);
      if (url.protocol !== "https:") problems.push(`${href} is not https`);
      if (!town.hosts.test(url.host)) problems.push(`${town.name} ${year}: ${url.host} is not the council's own site`);
      if (/[?&]utm_/.test(href)) problems.push(`${href} carries tracking`);
    } catch {
      problems.push(`${town.name} ${year}: ${href} is not a URL`);
    }
  }
  if (!valid(slot.read)) problems.push(`${town.name} ${year}: read ${slot.read} is not an ISO date`);
  else if (slot.read > LIGHTS_TOWNS_AS_OF) problems.push(`${town.name} ${year}: read ${slot.read} is after LIGHTS_TOWNS_AS_OF`);
  return problems;
}

/** Towns whose 2026 switch-on is out, in date order. */
export function announcedTowns(towns: readonly LightsTown[] = LIGHTS_TOWNS): LightsTown[] {
  return towns.filter((t) => t.y2026).sort((a, b) => a.y2026!.date.localeCompare(b.y2026!.date) || a.name.localeCompare(b.name, "ca"));
}

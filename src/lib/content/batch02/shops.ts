import { slugifyAnchor, type Block } from "@/lib/content/blocks";
import type { Locale } from "@/lib/i18n/config";
import { dec7LocalTowns } from "@/lib/programmatic/holidays/barcelona-dec7";
import { municipalityBySlug } from "@/lib/programmatic/holidays/data";
import { nameKey } from "@/lib/programmatic/holidays/dogc";
import { weekdayDayMonth } from "@/lib/programmatic/holidays/format";
import { esName, joinList } from "@/lib/programmatic/holidays/names";
import { datePath } from "@/lib/programmatic/holidays/paths";

import {
  b2Related,
  b2link,
  b2href,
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
import { phased } from "./election-after";
import { CHRISTMAS_SHOPS_CHECKED, compactDays, windowDaysFromDiff, type ChristmasSourceKey } from "./shops-christmas";
import { BADALONA_2027 } from "./shops-council-calendars";
import { notIn } from "./shops-sundays";
import { spainSundaysTable } from "./shops-spain-december";
import { SELECTOR_TITLE, TOWNS_NOV_DEC, closedOn, extraOn } from "./shops-towns-nov-dec";

/**
 * Shops open on Sundays and holidays in Catalonia: the yearly calendar.
 *
 * Re-checked on 24 Oct 2026 against the DOGC texts themselves (Ordre EMT/77/2025
 * for 2026, Resolució EMT/4342/2025 for the 2026 municipal days, Ordre
 * EMT/89/2026 for 2027), the BOE consolidated text of Llei 18/2017 (in force
 * from 1 Jan 2026) and Barcelona City Council's 2026 timetable sheet.
 *
 * Fixed on 24 Oct: the "75 hours a week" limit was removed - art. 36.2.b was
 * declared void by STC 117/2022. The "sales traditionally start on 7 January"
 * line was removed: the Agència Catalana del Consum gives no date, only that
 * the Consell Assessor recommends dates each year. Added from the texts: 1 Nov
 * 2026 is an opening day only in l'Ametlla del Vallès and Mollet del Vallès
 * (Resolució EMT/4342/2025); the art. 37 exclusions (bakeries,
 * convenience stores, pharmacies...) are outside the art. 36
 * limits; the 2027 order's consecutive-holidays rule (art. 4.2) and the food
 * retailers' three-date swap (art. 6).
 *
 * The 2027 municipal days are not published yet (councils had until 1 Nov
 * 2026; the DOGC list came out on 27 Nov last year): the page says so and
 * gives the default that applies when a council chooses none.
 *
 * 30 Oct 2026 (top-3 push):
 * - Resolució EMT/4342/2025 re-read in full: every one of its 77
 *   municipalities (re-counted on 5 Nov; this note said 83) compared with the default November-December days
 *   (29 Nov; 6, 8, 13, 20, 27 Dec). The 30 that differ are in
 *   TOWNS_NOV_DEC below, transcribed from the DOGC text (several lists print
 *   "6, 8,13" without a space: La Garriga, Masquefa, Pallejà, Piera and Roda
 *   de Ter keep all six days; Sallent prints "6,13" and drops the 8th).
 * - Art. 37.1.j and 37.1.k of Llei 18/2017 (shops of up to 300 m² selling
 *   everyday food, and SME shops of up to 300 m²) ARE in force: STC 117/2022
 *   voided the 2017 wording, and Llei 3/2023, art. 83 (BOE-A-2023-10344)
 *   added both letters back; the BOE consolidated text prints them. The
 *   24 Oct note that removed them from this page was wrong; they are back in
 *   the "always open" list.
 *
 * 30 Oct 2026 (CTR sweep wave 4, logged in docs/SEO_EXPERIMENTS.md): the CA
 * title in the searchers' words ("festius obertura comercial 2026", "festius
 * oberts", "diumenges oberts 2026"), like the ES one, and a first FAQ for
 * "quins festius d'obertura queden". No new facts: the dates and the count
 * are the ones above.
 *
 * 3 Nov 2026 (CTR sweep): CTR rose from 1.8 % to about 3.3 % after the
 * 30 Oct title, still below the curve at position 4.4. The visible queries
 * say "botigues obertes" ("botigues obertes avui a barcelona 2026",
 * "diumenges botigues obertes 2026", "botigues obertes diumenge
 * barcelona"), words the title dropped. The title is kept (inside its
 * window); the CA description now opens with "Botigues obertes diumenges i
 * festius 2026" and the Barcelona days left. Same dates, same count.
 *
 * 3 Nov 2026 (29N and Christmas push, owner request; logged in
 * docs/SEO_EXPERIMENTS.md): the first screen answers the dated questions of
 * the next weeks. Read again on 3 Nov, all on the official text: Ordre
 * EMT/77/2025 art. 1 and 6; Resolució EMT/4342/2025 (defaults, Barcelona,
 * Gironella, Martorell, Salt); Ordre EMT/89/2026 arts. 1-6; Llei 18/2017
 * arts. 36.2.a/c/d and 37.1 (BOE consolidated text, last update 31.12.2025);
 * Ordre EMT/66/2025 and Ordre EMT/52/2026 (24 and 31 Dec 2026 and 5 Jan 2027
 * are not public holidays); RD 605/1999 art. 13.1 (up to four paid hours to
 * vote); Barcelona's commerce page and its 2026 sheet (no 2027 days, ZGAT
 * 15 May-15 Sep only) and its holiday calendar (local days 25 May and
 * 24 Sep 2026, 17 May and 24 Sep 2027). Not published on 3 Nov: the DOGC
 * list of 2027 municipal days and swaps (every DOGC title from 14 Oct to
 * 3 Nov scanned), the art. 6.3 list of food retailers' swaps, Barcelona's
 * 2027 days.
 * - Sunday 29 November is polling day of the general election (RD 806/2026)
 *   and an opening day in the general calendar; no rule makes polling day a
 *   closing day (art. 36.2.d lists the closing days). Three towns swapped it.
 * - The "date -> can shops open?" table (NEXT_WEEKS) replaces the "days left
 *   in 2026" table; its exceptions are computed from TOWNS_NOV_DEC.
 * - Friday 27 November is an ordinary working day; the page does not name
 *   the retail promotion of that week (the Black Friday rule in the tests).
 *
 * 5 Nov 2026 (December push; logged in docs/SEO_EXPERIMENTS.md; titles and
 * descriptions unchanged): the body leads with December. Read again on
 * 5 Nov (research_notes/x10/obertura-comercial-nadal-2026.md): the same
 * DOGC texts and BOE articles, DOGC summaries up to núm. 9788 (no 2027
 * municipal list, no correction of the 2026 one), Barcelona's commerce page
 * (ZGAT 15 May-15 Sep only, no 2027 days) and BOE-A-2025-21667 (26 December
 * 2026 is a regional holiday in Catalonia and the Balearic Islands only).
 * - The lead answers December first; 29N stays in it and in the table.
 * - The date table starts at 29N; the November Sundays (no opening day in any
 *   town) move to a sentence under it. Every row names its sources
 *   (ChristmasSourceKey, each with its check date in shops-christmas.ts).
 * - New "your town" section: the `shopsChristmas` block, a searchable table
 *   of all 947 municipalities with their 29 Nov-31 Dec days. The resolution
 *   lists 77 councils by name; its preamble sets the days of every other one.
 * - FAQ: 6 December, supermarkets on 26 December.
 *
 * 11 Nov 2026 (CTR retitles, docs/SEO_EXPERIMENTS.md): from 7 Nov the ES
 * page fell to 1.2 % at 6.4 (4.4 % at 5.1 before), on "tiendas abiertas
 * hoy / mañana / domingo barcelona", words the 3 Nov title lacked. Titles now
 * say "domingo(s) y festivos" and promise the date table; the descriptions
 * keep 29 November and the December days, then the table and the 30 towns.
 * Same dates, same count.
 *
 * 18 Nov 2026 (day-7 review, same entry): the CA edition is reverted to its
 * 3 Nov title and description. Position 5.3 -> 7.1 with CTR 2.3 % -> 0.5 %
 * (29 Oct-11 Nov vs 12-16 Nov), the rule's "position down more than 1.5 with
 * no CTR gain". ES (2.7 % -> 1.6 %, at 6.3 on 25 % fewer impressions; 1.2 %
 * in 6-11 Nov) and EN (3.5 % on 113) keep the 11 Nov strings.
 *
 * 23 Nov 2026 (docs/SEO_EXPERIMENTS.md; body only, titles, descriptions and
 * leads unchanged; publish `shops` on/after 26 Nov, after a deploy): a
 * "today / this Sunday" section (the day-dependent `shopsToday` block,
 * shops-today.ts), the rest of Spain's first Christmas Sunday from the
 * Ministry calendar, the Barcelona-area towns where the large shopping
 * centres are, and every source re-read (CHRISTMAS_SHOPS_CHECKED 23 Nov; DOGC
 * summaries to issue 9800: still no 2027 municipal list).
 */

const VERIFIED = CHRISTMAS_SHOPS_CHECKED;

/**
 * `ref` = bulletin number and publication date, read on 25 Nov 2026 in the
 * footer of each DOGC PDF ("Núm. 9551 - 27.11.2025"); the template prints it
 * after the publisher and, apart, "consultat el 25/11/2026" for the read date.
 * A test holds them to CHRISTMAS_SOURCES (shops-christmas.ts).
 */
const SOURCES: B2Source[] = [
  { name: "Ordre EMT/77/2025, calendari d'obertura comercial en diumenges i festius per al 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1015009&type=01&language=ca_ES", publisher: "DOGC", ref: "núm. 9421, 27.5.2025" },
  { name: "Resolució EMT/4342/2025, dies festius d'obertura comercial dels municipis per al 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1030324&type=01&language=ca_ES", publisher: "DOGC", ref: "núm. 9551, 27.11.2025" },
  { name: "Ordre EMT/89/2026, calendari d'obertura comercial en diumenges i festius per al 2027", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1045357&type=01&language=ca_ES", publisher: "DOGC", ref: "núm. 9674, 28.5.2026" },
  { name: "Llei 18/2017, de comerç, serveis i fires (text consolidat, articles 36 i 37)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2017-11320", publisher: "BOE" },
  // 27 Nov 2026: the state floor of ten opening Sundays and holidays (art. 4; read that day, quotes at WHY_TEN).
  { name: "Ley 1/2004, de 21 de diciembre, de horarios comerciales (texto consolidado, artículo 4)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2004-21421", publisher: "BOE" },
  { name: "Llei 3/2023, de mesures fiscals, financeres, administratives i del sector públic per al 2023 (article 83: lletres j i k de l'article 37.1 de la Llei 18/2017)", url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-10344", publisher: "BOE" },
  { name: "Ordre EMT/66/2025, calendari oficial de festes laborals a Catalunya per a l'any 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1013204&type=01&language=ca_ES", publisher: "DOGC", ref: "núm. 9406, 6.5.2025" },
  { name: "Ordre EMT/52/2026, calendari oficial de festes laborals a Catalunya per a l'any 2027", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1040896&type=01&language=ca_ES", publisher: "DOGC", ref: "núm. 9637, 1.4.2026" },
  // 26 Nov 2026: the Monday 7 December row (local holidays; read that day: "Sant Boi de Llobregat, 20 de maig i 7 de desembre.").
  { name: "Ordre EMT/208/2025, calendari de festes locals a Catalunya per a l'any 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1032232&type=01&language=ca_ES", publisher: "DOGC", ref: "núm. 9565, 17.12.2025" },
  { name: "Real Decreto 605/1999, de regulación complementaria de los procesos electorales (artículo 13: horas para votar)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1999-8583", publisher: "BOE" },
  { name: "Horaris comercials", url: "https://ajuntament.barcelona.cat/comerc/ca/el-comerc-barcelona/horaris-comercials", publisher: "Ajuntament de Barcelona" },
  { name: "Calendari de festius (festes locals 2026 i 2027)", url: "https://ajuntament.barcelona.cat/calendarifestius/ca/", publisher: "Ajuntament de Barcelona" },
  { name: "Horaris comercials 2026", url: "https://ajuntament.barcelona.cat/comerc/sites/default/files/2026-01/Horaris%20Comercial%202026.pdf", publisher: "Ajuntament de Barcelona" },
  { name: "Rebaixes", url: "https://consum.gencat.cat/ca/els-meus-drets/rebaixes/", publisher: "Agència Catalana del Consum" },
  // 2 Dec 2026 (worker 27B): Badalona's own 2027 days, read that day (BADALONA_2027).
  { name: "Calendari d'obertura d'establiments comercials en diumenges i festius (2026 i 2027)", url: BADALONA_2027.url, publisher: "Ajuntament de Badalona" },
  { name: "Resolución de 17 de octubre de 2025, relación de fiestas laborales para el año 2026 (26 de diciembre: Cataluña e Illes Balears)", url: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-21667", publisher: "BOE" },
];

/**
 * 20 Nov 2026 (docs/SEO_EXPERIMENTS.md; publish `shops` only after the 25 Nov
 * review): "domingos abiertos 2026" and "cuando abren las tiendas los domingos"
 * (the page's largest query group, at 6-9) had no question in their words.
 * Read again on 20 Nov 2026 in the DOGC PDFs: Ordre EMT/77/2025 (DOGC 9421,
 * 27.5.2025) art. 1, "4 de gener. 15 d'agost. 12 d'octubre. 29 de novembre.
 * 6, 13, 20 i 27 de desembre.", and art. 6, defaults "el dia 11 de gener i el
 * dia 8 de desembre per a l'any 2026"; Resolució EMT/4342/2025 (DOGC 9551,
 * 27.11.2025), Barcelona: "4 i 11 de gener. 15 d'agost. 12 d'octubre. 29 de
 * novembre. 6, 8, 13, 20 i 27 de desembre." No new fact: every date is
 * already in the page's 2026 calendar section.
 */
const SUNDAYS_2026_FAQ: Record<Locale, { question: string; answer: string }[]> = {
  ca: [
    {
      question: "Quins diumenges obren les botigues el 2026?",
      answer: "A Barcelona i als municipis que no han triat dies propis, els diumenges 4 i 11 de gener, 29 de novembre i 6, 13, 20 i 27 de desembre, i a més els festius 15 d'agost, 12 d'octubre i 8 de desembre. Són els vuit dies generals de l'Ordre EMT/77/2025 més els dos municipals per defecte (11 de gener i 8 de desembre). Els ajuntaments que n'han triat d'altres són a la Resolució EMT/4342/2025: busca el teu a la taula de Nadal.",
    },
    {
      question: "Quan obren les botigues els diumenges a Catalunya?",
      answer: "No cada diumenge: les botigues amb horari general només poden obrir deu diumenges o festius a l'any, vuit fixats per la Generalitat per a tot Catalunya i dos per cada ajuntament. Al novembre i al desembre del 2026 són el diumenge 29 de novembre i els diumenges 6, 13, 20 i 27 de desembre (i el dimarts 8). Les botigues d'alimentació de fins a 300 m², les fleques o les de conveniència, entre d'altres, poden obrir qualsevol diumenge.",
    },
  ],
  es: [
    {
      question: "¿Qué domingos abren las tiendas en 2026?",
      answer: "En Barcelona y en los municipios que no han elegido días propios, los domingos 4 y 11 de enero, 29 de noviembre y 6, 13, 20 y 27 de diciembre, y además los festivos 15 de agosto, 12 de octubre y 8 de diciembre. Son los ocho días generales de la Orden EMT/77/2025 más los dos municipales por defecto (11 de enero y 8 de diciembre). Los ayuntamientos que eligieron otros están en la Resolución EMT/4342/2025: busca el tuyo en la tabla de Navidad.",
    },
    {
      question: "¿Cuándo abren las tiendas los domingos en Cataluña?",
      answer: "No todos los domingos: las tiendas con horario general solo pueden abrir diez domingos o festivos al año, ocho fijados por la Generalitat para toda Cataluña y dos por cada ayuntamiento. En noviembre y diciembre de 2026 son el domingo 29 de noviembre y los domingos 6, 13, 20 y 27 de diciembre (y el martes 8). Las tiendas de alimentación de hasta 300 m², las panaderías o las de conveniencia, entre otras, pueden abrir cualquier domingo.",
    },
  ],
  en: [
    {
      question: "Which Sundays can shops open in 2026?",
      answer: "In Barcelona and in towns that did not choose days of their own: Sundays 4 and 11 January, 29 November and 6, 13, 20 and 27 December, plus the holidays of 15 August, 12 October and 8 December. These are the eight general days of Order EMT/77/2025 plus the two default municipal days (11 January and 8 December). Councils that chose other days are in Resolution EMT/4342/2025: look yours up in the Christmas table.",
    },
    {
      question: "When are shops open on Sundays in Catalonia?",
      answer: "Not every Sunday: shops on the general timetable may open on only ten Sundays or holidays a year, eight set by the Generalitat for all of Catalonia and two by each council. In November and December 2026 they are Sunday 29 November and Sundays 6, 13, 20 and 27 December (and Tuesday 8). Food shops of up to 300 m², bakeries and convenience stores, among others, may open on any Sunday.",
    },
  ],
};

/**
 * 27 Nov 2026 (ci-numero1, v3; docs/SEO_EXPERIMENTS.md): the standfirst under
 * the H1 is the only text a phone shows on the first screen (412x915, measured
 * live: H1 167-316 px, standfirst and byline to 460, photo 461-676, top ad
 * 824-1273, lead from 1305). It described the page ("Los domingos y festivos en
 * que las tiendas pueden abrir...: lo que queda de 2026..."); now it answers
 * "cuándo abren las tiendas los domingos". Not one of the four window items
 * (title, description, H1, lead); unchanged since 18 Oct. Facts: Llei 18/2017
 * art. 36.2.c (ten a year) and 36.2.d (25-26 Dec closed); Ordre EMT/77/2025
 * art. 1 and 6 and Resolució EMT/4342/2025 (Barcelona "6, 8, 13, 20 i 27 de
 * desembre"), read 27 Nov 2026. Stale after 27 Dec: KEY_FACTS_REREAD_BY guard.
 */
export const SHOPS_EXCERPT: Record<Locale, string> = {
  ca: "Les botigues de Catalunya poden obrir deu diumenges o festius l'any. Al desembre: diumenges 6, 13, 20 i 27 i dimarts 8, a Barcelona i a la majoria de municipis; el 25 i el 26, tancament obligatori.",
  es: "Las tiendas de Cataluña pueden abrir diez domingos o festivos al año. En diciembre: domingos 6, 13, 20 y 27 y martes 8, en Barcelona y la mayoría de municipios; el 25 y el 26, cierre obligatorio.",
  en: "Shops in Catalonia may open on ten Sundays or holidays a year. In December: Sundays 6, 13, 20 and 27 and Tuesday 8, in Barcelona and most towns; 25 and 26 December are closing days by law.",
};

const META: Record<Locale, { path: string; title: string; seoTitle: string; seoDescription: string; excerpt: string }> = {
  ca: {
    path: "guies/botigues-obertes-festius-catalunya",
    title: "Botigues obertes en diumenges i festius a Catalunya: calendari 2026 i 2027",
    seoTitle: "Botigues obertes a Barcelona: diumenge 29 nov i desembre",
    seoDescription:
      "Diumenge 29 de novembre, dia d'eleccions: sí que poden obrir a Barcelona i Catalunya. Al desembre, 6, 8, 13, 20 i 27; 25 i 26, no. 30 municipis canvien.",
    excerpt: SHOPS_EXCERPT.ca,
  },
  es: {
    path: "guias/tiendas-abiertas-festivos-cataluna",
    title: "Tiendas abiertas en domingos y festivos en Cataluña: calendario 2026 y 2027",
    seoTitle: "Tiendas abiertas domingo y festivos Barcelona: fecha a fecha",
    seoDescription:
      "Domingo 29 de noviembre (elecciones) y 6, 8, 13, 20 y 27 de diciembre: pueden abrir; 25 y 26, no. Tabla fecha a fecha y los 30 municipios que cambian.",
    excerpt: SHOPS_EXCERPT.es,
  },
  en: {
    path: "guides/shops-open-sundays-holidays-catalonia",
    title: "Shops open on Sundays and holidays in Catalonia: 2026 and 2027 dates",
    seoTitle: "Are shops open on Sundays in Barcelona? Date-by-date table",
    seoDescription:
      "Shops may open on Sunday 29 November (election day) and on 6, 8, 13, 20 and 27 December, not on 25-26. Date-by-date table and the 30 towns that differ.",
    excerpt: SHOPS_EXCERPT.en,
  },
};

type Row = [Record<Locale, string>, Record<Locale, string>];

const D = (ca: string, es: string, en: string) => ({ ca, es, en });

/** Ordre EMT/89/2026, article 1, and the article 5 default municipal days. */
const DAYS_2027: Row[] = [
  [D("Diumenge 3 de gener", "Domingo 3 de enero", "Sunday 3 January"), D("Calendari general", "Calendario general", "General calendar")],
  [D("Diumenge 10 de gener", "Domingo 10 de enero", "Sunday 10 January"), D("Dia municipal per defecte", "Día municipal por defecto", "Default municipal day")],
  [D("Diumenge 27 de juny", "Domingo 27 de junio", "Sunday 27 June"), D("Calendari general", "Calendario general", "General calendar")],
  [D("Dilluns 1 de novembre", "Lunes 1 de noviembre", "Monday 1 November"), D("Calendari general", "Calendario general", "General calendar")],
  [D("Diumenge 28 de novembre", "Domingo 28 de noviembre", "Sunday 28 November"), D("Calendari general", "Calendario general", "General calendar")],
  [D("Diumenge 5 de desembre", "Domingo 5 de diciembre", "Sunday 5 December"), D("Dia municipal per defecte", "Día municipal por defecto", "Default municipal day")],
  [D("Dilluns 6 de desembre", "Lunes 6 de diciembre", "Monday 6 December"), D("Calendari general", "Calendario general", "General calendar")],
  [D("Dimecres 8 de desembre", "Miércoles 8 de diciembre", "Wednesday 8 December"), D("Calendari general", "Calendario general", "General calendar")],
  [D("Diumenge 12 de desembre", "Domingo 12 de diciembre", "Sunday 12 December"), D("Calendari general", "Calendario general", "General calendar")],
  [D("Diumenge 19 de desembre", "Domingo 19 de diciembre", "Sunday 19 December"), D("Calendari general", "Calendario general", "General calendar")],
];

/**
 * The same 2027 days as dates, for the pages that reason about them (the
 * Easter 2027 guide): Ordre EMT/89/2026, art. 1 (general) and art. 5 (the
 * default municipal pair). A test holds them to the table above.
 */
export const OPENING_2027 = {
  general: ["2027-01-03", "2027-06-27", "2027-11-01", "2027-11-28", "2027-12-06", "2027-12-08", "2027-12-12", "2027-12-19"],
  municipalDefault: ["2027-01-10", "2027-12-05"],
} as const;

export { TOWNS_NOV_DEC, closedOn };

/** The towns that do not open on Tuesday 8 December, for the lead and the FAQ. */
const NO_8_DEC = closedOn("2026-12-08");

/** The towns that do not open on Sunday 29 November, polling day of the general election (RD 806/2026). */
const NO_29_NOV = closedOn("2026-11-29");

/** Examples of NO_8_DEC named in the lead, the table and the FAQ. */
const NO_8_DEC_EXAMPLES = ["Badalona", "Manresa", "Santa Coloma de Gramenet"];

const YES: Record<Locale, string> = { ca: "**Sí**", es: "**Sí**", en: "**Yes**" };
const NO: Record<Locale, string> = { ca: "**No**", es: "**No**", en: "**No**" };

/**
 * A short list of towns after "excepte a" / "salvo en" / "except in". Catalan
 * repeats the preposition for a pair, so "Riells i Viabrea i a Terrassa"
 * does not read as one name.
 */
function townList(towns: string[], locale: Locale): string {
  return locale === "ca" && towns.length === 2 ? `${towns[0]} i a ${towns[1]}` : joinList(towns, locale);
}

/** "**Sí**, excepte a Gironella, Martorell i Salt", from the towns table. */
function yesExcept(iso: string, locale: Locale): string {
  const towns = closedOn(iso);
  if (!towns.length) return YES[locale];
  const except = { ca: "excepte a", es: "salvo en", en: "except in" }[locale];
  if (towns.length <= 3) return `${YES[locale]}, ${except} ${townList(towns, locale)}`;
  const word = { ca: "municipis, com", es: "municipios, como", en: "towns, such as" }[locale];
  const or = { ca: "o", es: "o", en: "and" }[locale];
  const shown = towns.filter((t) => NO_8_DEC_EXAMPLES.includes(t));
  return `${YES[locale]}, ${except} ${towns.length} ${word} ${shown.slice(0, -1).join(", ")} ${or} ${shown.at(-1)}`;
}

const CLOSING = D("tancament obligatori", "cierre obligatorio", "closed by law");
const WORKING = D("Laborable: horari habitual de cada botiga", "Laborable: horario habitual de cada tienda", "Working day: each shop's usual hours");
const GENERAL_2026 = D("Ordre EMT/77/2025, art. 1", "Orden EMT/77/2025, art. 1", "Ordre EMT/77/2025, art. 1");
const ART_36_2_D = D("Llei 18/2017, art. 36.2.d", "Ley 18/2017, art. 36.2.d", "Llei 18/2017, art. 36.2.d");

/**
 * The first-screen table (3 Nov 2026): every date of the next weeks people
 * ask about, with the answer for Catalonia and for Barcelona and the text it
 * comes from. Catalonia-wide exceptions are computed from TOWNS_NOV_DEC.
 * Weekdays: Ordre EMT/66/2025 (2026) and Ordre EMT/52/2026 (2027).
 */
type NextRow = {
  day: Record<Locale, string>;
  cat: (l: Locale) => string;
  bcn: (l: Locale) => string;
  basis: Record<Locale, string>;
  /** The texts the row is read from, each with its check date (shops-christmas.ts). */
  sources: ChristmasSourceKey[];
};

const TEN_DAYS: ChristmasSourceKey[] = ["order2026", "resolution2026"];

/**
 * Monday 7 December 2026 for Catalonia: a working day, except in the towns
 * whose local holiday it is, where shops on the general timetable may open
 * only if the council chose the 7th as an opening day (computed from the
 * holiday snapshot, `dec7LocalTowns`).
 */
function monday7Cell(locale: Locale): string {
  const { towns, shopsOpen } = dec7LocalTowns();
  const name = (n: string) => (locale === "es" ? esName(n) : n);
  const examples = joinList(towns.slice(0, 2).map(name), locale);
  const open = joinList(shopsOpen.map(name), locale);
  return {
    ca: `${WORKING.ca}. Als ${towns.length} municipis on és festa local, com ${examples}, només hi poden obrir si és un dels seus dies d'obertura${shopsOpen.length ? `: ho és a ${open}` : ""}`,
    es: `${WORKING.es}. En los ${towns.length} municipios donde es fiesta local, como ${examples}, solo pueden abrir si es uno de sus días de apertura${shopsOpen.length ? `: lo es en ${open}` : ""}`,
    en: `${WORKING.en}. In the ${towns.length} towns where it is a local holiday, such as ${examples}, shops may open only if it is one of their opening days${shopsOpen.length ? `: it is in ${open}` : ""}`,
  }[locale];
}

/** The FAQ entry for Monday 7 December (26 Nov 2026): the row above, as an answer. */
function monday7Faq(locale: Locale): { question: string; answer: string } {
  const { towns, shopsOpen } = dec7LocalTowns();
  const name = (n: string) => (locale === "es" ? esName(n) : n);
  const examples = joinList(towns.slice(0, 2).map(name), locale);
  const open = joinList(shopsOpen.map(name), locale);
  return {
    ca: {
      question: "Obren les botigues el dilluns 7 de desembre?",
      answer: `Sí, amb l'horari de cada botiga: el dilluns 7 de desembre és un dia feiner a Catalunya, també a Barcelona. Als ${towns.length} municipis on és festa local, com ${examples}, les botigues amb horari general només hi poden obrir si és un dels seus dies d'obertura${shopsOpen.length ? `, i només ho és a ${open}` : ""}.`,
    },
    es: {
      question: "¿Abren las tiendas el lunes 7 de diciembre?",
      answer: `Sí, con el horario de cada tienda: el lunes 7 de diciembre es laborable en Cataluña, también en Barcelona. En los ${towns.length} municipios donde es fiesta local, como ${examples}, las tiendas con horario general solo pueden abrir si es uno de sus días de apertura${shopsOpen.length ? `, y solo lo es en ${open}` : ""}.`,
    },
    en: {
      question: "Are shops open on Monday 7 December?",
      answer: `Yes, with each shop's own hours: Monday 7 December is a working day in Catalonia, Barcelona included. In the ${towns.length} towns where it is a local holiday, such as ${examples}, shops on the general timetable may open only if it is one of their opening days${shopsOpen.length ? `, and it is only in ${open}` : ""}.`,
    },
  }[locale];
}

/**
 * 5 Nov 2026: the Christmas table starts at polling day (29N, kept) and runs
 * to 10 January; the November Sundays are a sentence under it.
 */
export const NEXT_WEEKS: NextRow[] = [
  {
    day: D("Diumenge 29 de novembre (eleccions generals)", "Domingo 29 de noviembre (elecciones generales)", "Sunday 29 November (general election)"),
    cat: (l) => yesExcept("2026-11-29", l),
    bcn: (l) => YES[l],
    basis: GENERAL_2026,
    sources: TEN_DAYS,
  },
  {
    day: D("Diumenge 6 de desembre (Constitució)", "Domingo 6 de diciembre (Constitución)", "Sunday 6 December (Constitution Day)"),
    cat: (l) => yesExcept("2026-12-06", l),
    bcn: (l) => YES[l],
    basis: GENERAL_2026,
    sources: TEN_DAYS,
  },
  // 26 Nov 2026 (docs/SEO_EXPERIMENTS.md): the bridge's Monday, which the
  // table skipped. A working day; the 43 towns with a local holiday and the
  // one of them that keeps it as an opening day come from the holiday
  // snapshot (Ordre EMT/208/2025; Resolució EMT/4342/2025: Sant Boi "6, 7, 8,
  // 13, 20 i 27 de desembre", Barcelona "6, 8, 13, 20 i 27 de desembre", both
  // read 26 Nov 2026).
  {
    day: D("Dilluns 7 de desembre (pont)", "Lunes 7 de diciembre (puente)", "Monday 7 December (bridge day)"),
    cat: (l) => monday7Cell(l),
    bcn: (l) => `${WORKING[l]} ${{ ca: "(a Barcelona no és festa local)", es: "(en Barcelona no es fiesta local)", en: "(not a local holiday in Barcelona)" }[l]}`,
    basis: D("Ordre EMT/66/2025; Ordre EMT/208/2025; Resolució EMT/4342/2025", "Orden EMT/66/2025; Orden EMT/208/2025; Resolución EMT/4342/2025", "Ordre EMT/66/2025; Ordre EMT/208/2025; Resolució EMT/4342/2025"),
    sources: ["holidays2026", "resolution2026"],
  },
  {
    day: D("Dimarts 8 de desembre (la Immaculada)", "Martes 8 de diciembre (la Inmaculada)", "Tuesday 8 December (Immaculate Conception)"),
    cat: (l) => yesExcept("2026-12-08", l),
    bcn: (l) => `${YES[l]} ${{ ca: "(dia municipal de Barcelona)", es: "(día municipal de Barcelona)", en: "(Barcelona's municipal day)" }[l]}`,
    basis: D("Resolució EMT/4342/2025; Ordre EMT/77/2025, art. 6", "Resolución EMT/4342/2025; Orden EMT/77/2025, art. 6", "Resolució EMT/4342/2025; Ordre EMT/77/2025, art. 6"),
    sources: ["resolution2026", "order2026", "holidays2026"],
  },
  {
    day: D("Diumenge 13 de desembre", "Domingo 13 de diciembre", "Sunday 13 December"),
    cat: (l) => yesExcept("2026-12-13", l),
    bcn: (l) => YES[l],
    basis: GENERAL_2026,
    sources: TEN_DAYS,
  },
  {
    day: D("Diumenge 20 de desembre", "Domingo 20 de diciembre", "Sunday 20 December"),
    cat: (l) => yesExcept("2026-12-20", l),
    bcn: (l) => YES[l],
    basis: GENERAL_2026,
    sources: TEN_DAYS,
  },
  {
    day: D("Dijous 24 i dijous 31 de desembre", "Jueves 24 y jueves 31 de diciembre", "Thursday 24 and Thursday 31 December"),
    cat: (l) => WORKING[l],
    bcn: (l) => WORKING[l],
    basis: D("Ordre EMT/66/2025 (no són festius)", "Orden EMT/66/2025 (no son festivos)", "Ordre EMT/66/2025 (not public holidays)"),
    sources: ["holidays2026"],
  },
  {
    day: D("Divendres 25 i dissabte 26 de desembre (Nadal i Sant Esteve)", "Viernes 25 y sábado 26 de diciembre (Navidad y San Esteban)", "Friday 25 and Saturday 26 December (Christmas and St Stephen's Day)"),
    cat: (l) => `${NO[l]}: ${CLOSING[l]}`,
    bcn: (l) => NO[l],
    basis: ART_36_2_D,
    sources: ["retailLaw", "holidays2026"],
  },
  {
    day: D("Diumenge 27 de desembre", "Domingo 27 de diciembre", "Sunday 27 December"),
    cat: (l) => yesExcept("2026-12-27", l),
    bcn: (l) => YES[l],
    basis: GENERAL_2026,
    sources: TEN_DAYS,
  },
  {
    day: D("Divendres 1 de gener de 2027 (Cap d'Any)", "Viernes 1 de enero de 2027 (Año Nuevo)", "Friday 1 January 2027 (New Year's Day)"),
    cat: (l) => `${NO[l]}: ${CLOSING[l]}`,
    bcn: (l) => NO[l],
    basis: ART_36_2_D,
    sources: ["retailLaw", "holidays2027"],
  },
  {
    day: D("Diumenge 3 de gener de 2027", "Domingo 3 de enero de 2027", "Sunday 3 January 2027"),
    cat: (l) => `${YES[l]}: ${{ ca: "calendari general del 2027 (els canvis de cada municipi encara no s'han publicat)", es: "calendario general de 2027 (los cambios de cada municipio aún no se han publicado)", en: "2027 general calendar (each town's changes are not published yet)" }[l]}`,
    bcn: (l) => `${YES[l]}, ${{ ca: "si l'Ajuntament no l'ha canviat (encara no ho ha publicat)", es: "si el Ayuntamiento no lo ha cambiado (aún no lo ha publicado)", en: "unless the council has swapped it (not published yet)" }[l]}`,
    basis: D("Ordre EMT/89/2026, art. 1", "Orden EMT/89/2026, art. 1", "Ordre EMT/89/2026, art. 1"),
    sources: ["order2027"],
  },
  {
    day: D("Dimarts 5 de gener de 2027 (vigília de Reis)", "Martes 5 de enero de 2027 (víspera de Reyes)", "Tuesday 5 January 2027 (eve of Epiphany)"),
    cat: (l) => WORKING[l],
    bcn: (l) => WORKING[l],
    basis: D("Ordre EMT/52/2026 (no és festiu)", "Orden EMT/52/2026 (no es festivo)", "Ordre EMT/52/2026 (not a public holiday)"),
    sources: ["holidays2027"],
  },
  {
    day: D("Dimecres 6 de gener de 2027 (Reis)", "Miércoles 6 de enero de 2027 (Reyes)", "Wednesday 6 January 2027 (Epiphany)"),
    cat: (l) => `${NO[l]}: ${CLOSING[l]}`,
    bcn: (l) => NO[l],
    basis: ART_36_2_D,
    sources: ["retailLaw", "holidays2027"],
  },
  {
    day: D("Diumenge 10 de gener de 2027", "Domingo 10 de enero de 2027", "Sunday 10 January 2027"),
    cat: (l) => ({ ca: "Dia per defecte: s'aplica als municipis que no van comunicar els seus dos dies. La llista encara no és al DOGC", es: "Día por defecto: se aplica en los municipios que no comunicaron sus dos días. La lista aún no está en el DOGC", en: "Default day: applies in towns that did not report their two days. The list is not in the DOGC yet" })[l],
    bcn: (l) => ({ ca: "Pendent: Barcelona encara no ha publicat els seus dies del 2027", es: "Pendiente: Barcelona aún no ha publicado sus días de 2027", en: "Pending: Barcelona has not published its 2027 days yet" })[l],
    basis: D("Ordre EMT/89/2026, art. 5", "Orden EMT/89/2026, art. 5", "Ordre EMT/89/2026, art. 5"),
    sources: ["order2027"],
  },
];

/** The November Sundays before polling day: an opening day in no town (computed from TOWNS_NOV_DEC). */
const NOVEMBER_SUNDAYS = ["2026-11-08", "2026-11-15", "2026-11-22"];

function novemberSundays(locale: Locale): string {
  const towns = [...new Set(NOVEMBER_SUNDAYS.flatMap(extraOn))];
  const head = { ca: "Els diumenges 8, 15 i 22 de novembre", es: "Los domingos 8, 15 y 22 de noviembre", en: "Sundays 8, 15 and 22 November" }[locale];
  const basis = locale === "es" ? "Orden EMT/77/2025 y Resolución EMT/4342/2025" : locale === "ca" ? "Ordre EMT/77/2025 i Resolució EMT/4342/2025" : "Ordre EMT/77/2025 and Resolució EMT/4342/2025";
  if (towns.length) {
    const except = { ca: "excepte a", es: "salvo en", en: "except in" }[locale];
    return `${head} ${{ ca: "no són dies d'obertura", es: "no son días de apertura", en: "are not opening days" }[locale]}, ${except} ${townList(towns, locale)} (${basis}).`;
  }
  return `${head} ${{ ca: "no són dies d'obertura a cap municipi de Catalunya", es: "no son días de apertura en ningún municipio de Cataluña", en: "are not opening days in any town in Catalonia" }[locale]} (${basis}).`;
}

/** The towns that do not open on Sunday 6 December. */
const NO_6_DEC = closedOn("2026-12-06");

/**
 * 27 Nov 2026 (ci-numero1, docs/SEO_EXPERIMENTS.md): the lead in five
 * sentences, so the page can drop the ones whose day has passed without a
 * republish (`electionPhased`: `pre` until 29 Nov, `after` from 30 Nov, `over`
 * from 8 Dec). `pre` is the lead exactly as it was live (a test holds the
 * join to the string). From 30 Nov the 29N sentence goes (tense correction:
 * the day is past); from 8 Dec the 6/8 December exceptions go too (the date
 * table keeps them). No new fact.
 */
type LeadPart = "open" | "close" | "n29" | "exceptions" | "rule";
const LEAD_PARTS: Record<Locale, Record<LeadPart, string>> = {
  ca: {
    open: "**Al desembre, les botigues poden obrir el diumenge 6, el dimarts 8 i els diumenges 13, 20 i 27** a Barcelona i a la majoria de municipis de Catalunya.",
    close: "**El divendres 25 i el dissabte 26 de desembre (Sant Esteve) i l'1 i el 6 de gener han de tancar**, i el primer dia d'obertura del calendari general del 2027 és el **diumenge 3 de gener**.",
    n29: `Abans, el **diumenge 29 de novembre, dia de les eleccions generals, també poden obrir**, excepte a ${joinList(NO_29_NOV, "ca")}.`,
    exceptions: `${NO_8_DEC.length} municipis, com ${NO_8_DEC_EXAMPLES.slice(0, -1).join(", ")} o ${NO_8_DEC_EXAMPLES.at(-1)}, no obren el 8 de desembre, i el 6 no és dia d'obertura ${notIn(NO_6_DEC, "ca")}.`,
    rule: "A Catalunya les botigues poden obrir deu diumenges o festius l'any: vuit els fixa la Generalitat i dos més cada ajuntament. Les botigues d'alimentació de fins a 300 m², les fleques o les de conveniència, entre d'altres, no tenen aquest límit.",
  },
  es: {
    open: "**En diciembre, las tiendas pueden abrir el domingo 6, el martes 8 y los domingos 13, 20 y 27** en Barcelona y en la mayoría de municipios de Cataluña.",
    close: "**El viernes 25 y el sábado 26 de diciembre (San Esteban) y el 1 y el 6 de enero deben cerrar**, y el primer día de apertura del calendario general de 2027 es el **domingo 3 de enero**.",
    n29: `Antes, el **domingo 29 de noviembre, día de las elecciones generales, también pueden abrir**, salvo en ${joinList(NO_29_NOV, "es")}.`,
    exceptions: `${NO_8_DEC.length} municipios, como ${NO_8_DEC_EXAMPLES.slice(0, -1).join(", ")} o ${NO_8_DEC_EXAMPLES.at(-1)}, no abren el 8 de diciembre, y el 6 no es día de apertura ${notIn(NO_6_DEC, "es")}.`,
    rule: "En Cataluña las tiendas pueden abrir diez domingos o festivos al año: ocho los fija la Generalitat y dos más cada ayuntamiento. Las tiendas de alimentación de hasta 300 m², las panaderías o las de conveniencia, entre otras, no tienen ese límite.",
  },
  en: {
    open: "**In December, shops may open on Sunday 6, Tuesday 8 and Sundays 13, 20 and 27** in Barcelona and most towns in Catalonia.",
    close: "**They must close on Friday 25 and Saturday 26 December (St Stephen's Day) and on 1 and 6 January**, and the first opening day in the 2027 general calendar is **Sunday 3 January**.",
    n29: `Before that, **on Sunday 29 November, general election day, shops may open too**, except in ${joinList(NO_29_NOV, "en")}.`,
    exceptions: `${NO_8_DEC.length} towns, such as ${NO_8_DEC_EXAMPLES.slice(0, -1).join(", ")} and ${NO_8_DEC_EXAMPLES.at(-1)}, do not open on 8 December, and 6 December is not an opening day ${notIn(NO_6_DEC, "en")}.`,
    rule: "Shops in Catalonia may open on ten Sundays or public holidays a year: eight set by the Generalitat and two chosen by each town council. Food shops of up to 300 m², bakeries and convenience stores, among others, are not bound by that limit.",
  },
};

const LEAD_BY_PHASE: Record<"pre" | "after" | "over", LeadPart[]> = {
  pre: ["open", "close", "n29", "exceptions", "rule"],
  after: ["open", "close", "exceptions", "rule"],
  over: ["open", "close", "rule"],
};

/** The lead as it reads in a phase of the 29N layer (`pre` = the live lead of 5 Nov 2026). */
export function shopsLead(locale: Locale, phase: "pre" | "after" | "over"): string {
  return LEAD_BY_PHASE[phase].map((part) => LEAD_PARTS[locale][part]).join(" ");
}

type T = {
  lead: string;
  note: string;
  /** 16 Nov 2026: "cuando empiezan a abrir las tiendas los domingos" (~1,000 impressions in 14 days at 6–11, 0 clicks). */
  sundaysTitle: string;
  /** 25 Nov 2026: the answer under this H2 and the rest-of-Spain paragraph are the day-dependent `shopsSundays` blocks (shops-sundays.ts). */
  /** 23 Nov 2026: "tiendas abiertas hoy / este domingo en barcelona": the `shopsToday` block. */
  todayTitle: string;
  weeksTitle: string;
  weeksCaption: string;
  weeksHeaders: string[];
  weeksNote: string;
  weeksAfter: string;
  saintStephen: string;
  townsChristmasTitle: string;
  townsChristmasLead: string;
  electionTitle: string;
  election: string[];
  townsTitle: string;
  townsLead: string;
  townsCaption: string;
  townsHeaders: string[];
  townsNote: string;
  townsSame: string;
  mallsTitle: string;
  malls: string[];
  /** 23 Nov 2026: "festivos abiertos centros comerciales barcelona 2026" (334 impressions at 10.6). */
  mallsAreaLead: string;
  mallsAreaCaption: string;
  mallsAreaHeaders: string[];
  mallsAreaNote: string;
  alwaysTitle: string;
  always: string[];
  alwaysList: string[];
  nextTitle: string;
  nextCaption: string;
  nextHeaders: string[];
  nextNote: string;
  next: string[];
  rulesTitle: string;
  rules: string[];
  calendar: string;
  bcnTitle: string;
  bcn: string[];
  salesTitle: string;
  sales: string[];
  faq: { question: string; answer: string }[];
};

/**
 * 2 Dec 2026 (worker 27B, docs/SEO_EXPERIMENTS.md; body only): Badalona's
 * council page already prints its own two 2027 days (BADALONA_2027,
 * shops-council-calendars.ts, read that day); the DOGC list of every town's
 * days is still not out (summaries to núm. 9807, MUNICIPAL_2027_CHECK). The
 * press note's day names ("Rebaixes d'hivern", "Black Friday") stay on the
 * winter sales guide: this page does not tie the sales or that promotion to a
 * date (tests/batch02.test.ts).
 */
export const MUNICIPAL_2027_CHECK = { date: "2026-12-02", dogcIssue: 9807, rereadBy: "2026-12-09" } as const;

const BDN_QUOTE = BADALONA_2027.quotes[1];

const NEXT_2027_EXTRA: Record<Locale, string[]> = {
  ca: [
    `Badalona ja ha anunciat al seu web els seus dos dies del 2027, abans que surti la llista del DOGC: «${BDN_QUOTE}» (Ajuntament de Badalona, consultat el 2 de desembre de 2026). Tots dos són diumenge. Barcelona encara no ha publicat els seus.`,
  ],
  es: [
    `Badalona ya ha anunciado en su web sus dos días de 2027, antes de que salga la lista del DOGC: «${BDN_QUOTE}» (los domingos 10 de enero y 16 de mayo; Ayuntamiento de Badalona, consultado el 2 de diciembre de 2026). Barcelona aún no ha publicado los suyos.`,
  ],
  en: [
    `Badalona has already announced its own two days for 2027 on its website, before the DOGC list is out: «${BDN_QUOTE}» (Sundays 10 January and 16 May; Badalona City Council, read on 2 December 2026). Barcelona has not published its days yet.`,
  ],
};

/** 2 Dec 2026: "botigues obertes 10 de gener", the default municipal Sunday after Reis, in the searchers' words. */
const JANUARY_10_FAQ: Record<Locale, { question: string; answer: string }> = {
  ca: {
    question: "Obren les botigues el diumenge 10 de gener del 2027?",
    answer: "Depèn del municipi. El 10 de gener és un dels dos dies que s'apliquen on l'ajuntament no n'ha triat d'altres (Ordre EMT/89/2026, article 5). Badalona ja l'ha anunciat com a dia propi; Barcelona encara no ha publicat els seus dies del 2027, i a 2 de desembre la llista de cada municipi encara no és al DOGC. El primer dia d'obertura de tot Catalunya és el diumenge 3 de gener.",
  },
  es: {
    question: "¿Abren las tiendas el domingo 10 de enero de 2027?",
    answer: "Depende del municipio. El 10 de enero es uno de los dos días que se aplican donde el ayuntamiento no ha elegido otros (Orden EMT/89/2026, artículo 5). Badalona ya lo ha anunciado como día propio; Barcelona aún no ha publicado sus días de 2027, y a 2 de diciembre la lista de cada municipio aún no está en el DOGC. El primer día de apertura en toda Cataluña es el domingo 3 de enero.",
  },
  en: {
    question: "Are shops open on Sunday 10 January 2027?",
    answer: "It depends on the town. 10 January is one of the two days that apply where the council has chosen no others (Ordre EMT/89/2026, article 5). Badalona has already announced it as one of its own days; Barcelona has not published its 2027 days, and as of 2 December each town's list is not in the DOGC yet. The first opening day across Catalonia is Sunday 3 January.",
  },
};

const COPY: Record<Locale, T> = {
  ca: {
    lead: shopsLead("ca", "pre"),
    note: "Obrir aquests dies és una opció, no una obligació: cada botiga decideix si obre. Els dos dies municipals canvien d'un poble a un altre.",
    sundaysTitle: "Quan comencen a obrir les botigues els diumenges per Nadal?",
    todayTitle: "Obren avui les botigues a Barcelona? Avui i aquest diumenge",
    weeksTitle: "Poden obrir les botigues per Nadal? Del 29 de novembre al 10 de gener, dia per dia",
    weeksCaption: "Diumenges, festius i dies assenyalats de Nadal: poden obrir les botigues?",
    weeksHeaders: ["Dia", "Catalunya", "Barcelona", "Base oficial"],
    weeksNote: "«Sí» vol dir que les botigues hi poden obrir, no que hagin d'obrir. D'octubre a maig, cap botiga amb horari general no pot obrir entre les 21.00 i les 6.00 (Llei 18/2017, art. 36.2.a). Un dia laborable pot ser festa local en algun municipi, i llavors compta com a festiu.",
    weeksAfter: "Els dies de «No», hi poden obrir igualment les botigues exemptes de l'horari general: fleques, pastisseries, floristeries, premsa, botigues de conveniència, farmàcies i botigues d'alimentació o de pimes de fins a 300 m², entre d'altres (la llista és més avall). A Barcelona, la zona turística (ZGAT) només amplia l'obertura del 15 de maig al 15 de setembre: del novembre al gener hi valen els mateixos dies que a la resta de la ciutat.",
    saintStephen: "El dissabte 26 de desembre, Sant Esteve, és festiu a Catalunya (excepte a l'Aran) i dia de tancament obligatori per a les botigues amb horari general, encara que sigui dissabte. Les botigues d'alimentació de fins a 300 m² i les de conveniència, entre d'altres, hi poden obrir.",
    townsChristmasTitle: SELECTOR_TITLE.ca,
    townsChristmasLead: "Busca el municipi a la taula: hi són tots els de Catalunya, amb els diumenges i festius en què hi poden obrir les botigues del 29 de novembre al 31 de desembre. La pàgina de cada municipi a [festius locals per municipi](/ca/festius/) ho detalla dia per dia, amb les seves festes locals.",
    electionTitle: "Diumenge 29 de novembre, dia d'eleccions: quines botigues obren",
    election: [
      "El 29 de novembre és alhora la jornada de les eleccions generals i un dels vuit diumenges d'obertura del calendari comercial del 2026 (Ordre EMT/77/2025, article 1). Les eleccions no el converteixen en dia de tancament: la llei de comerç només obliga a tancar l'1 i el 6 de gener, el diumenge i el dilluns de Pasqua, l'1 de maig, el 24 de juny, l'11 de setembre i el 25 i el 26 de desembre (Llei 18/2017, article 36.2.d).",
      `Hi poden obrir totes les botigues, també les grans superfícies i els centres comercials, a Barcelona i a tots els municipis excepte ${joinList(NO_29_NOV, "ca")}, que l'han canviat per un altre dia (Resolució EMT/4342/2025). Poder obrir no vol dir que obrin totes: cada botiga decideix si obre i amb quin horari, sempre entre les 6.00 i les 21.00.`,
      `Qui treballi aquell dia té dret a fins a quatre hores retribuïdes per anar a votar, proporcionals si fa jornada reduïda (Reial decret 605/1999, article 13). Per a la resta de la jornada, mira ${b2link("voting", "ca", "com votar el 29 de novembre, també per correu")}.`,
    ],
    townsTitle: "Botigues obertes el 8 de desembre i els diumenges de desembre: municipis que canvien",
    townsLead: "Aquests 30 municipis tenen, del novembre al desembre del 2026, algun dia diferent de la llista general. La resta d'ajuntaments de la resolució, i tots els que no hi consten, obren el 29 de novembre i el 6, 8, 13, 20 i 27 de desembre.",
    townsCaption: "Municipis amb dies d'obertura diferents al novembre i al desembre del 2026",
    townsHeaders: ["Municipi", "No obre", "Obre també"],
    townsNote: "Resolució EMT/4342/2025 (DOGC 27.11.2025), comparada amb els dies per defecte el 30 d'octubre de 2026.",
    townsSame: "Barcelona, l'Hospitalet de Llobregat, Girona, Tarragona, Lleida, Reus, Sabadell, Mataró, Granollers, Figueres i Sant Cugat obren tots aquests dies. Qualsevol altre municipi és a la taula de Nadal de dalt, i a la seva pàgina a [festius locals per municipi](/ca/festius/), amb els seus dies d'obertura de tot l'any.",
    // 26 Nov 2026: "festivos abiertos centros comerciales barcelona 2026" (377 impressions at 10.7, 28 d), "que festivos abren los centros comerciales en 2026": the H2 in their words.
    mallsTitle: "Quins diumenges i festius obren els centres comercials a Barcelona el 2026?",
    malls: [
      "A Barcelona, els centres comercials poden obrir els deu diumenges i festius del 2026 de la ciutat: 4 i 11 de gener, 15 d'agost, 12 d'octubre, 29 de novembre i 6, 8, 13, 20 i 27 de desembre (Resolució EMT/4342/2025). Poder obrir no vol dir que ho facin tots: cada centre fixa el seu horari.",
      "Els mateixos dies que la resta de botigues del municipi: la llei de comerç i l'ordre del calendari no els en donen un de propi. Un centre comercial de Badalona, per exemple, no pot obrir el 8 de desembre, i un de Barcelona o de l'Hospitalet, sí. Dins dels centres, els establiments exclosos de l'horari general (per exemple, una farmàcia) poden obrir qualsevol dia.",
    ],
    mallsAreaLead: "Els grans centres comercials de l'àrea de Barcelona són en municipis diferents, i cada un obre els dies del seu. Del 29 de novembre al 31 de desembre:",
    mallsAreaCaption: "Diumenges i festius en què poden obrir les botigues i els centres comercials de l'àrea de Barcelona, del 29 de novembre al 31 de desembre de 2026",
    mallsAreaHeaders: ["Municipi", "Poden obrir", "No obren"],
    mallsAreaNote: "Resolució EMT/4342/2025 (DOGC 27.11.2025) i els dies per defecte de la mateixa resolució. Cada centre decideix si obre i amb quin horari, sempre entre les 6.00 i les 21.00.",
    alwaysTitle: "Quines botigues poden obrir qualsevol diumenge o festiu",
    always: [
      "La llei de comerç (article 37) deixa fora dels límits d'horari, de diumenges i de dies de tancament un seguit d'establiments. Per això trobaràs obert algun comerç fins i tot l'1 de novembre o el dia de Nadal. Entre d'altres:",
    ],
    alwaysList: [
      "Pastisseries, fleques, xurreries, plats preparats, premsa, floristeries i botigues de conveniència.",
      "Farmàcies, la venda de carburant i les botigues a les quals només s'accedeix des de dins d'estacions, aeroports i ports.",
      "Botigues dins de museus, monuments, parcs temàtics i hotels, i les dels municipis declarats turístics, durant el període aprovat.",
      "Botigues de fins a 300 m² de superfície de venda dedicades sobretot a l'alimentació de compra diària, i botigues de fins a 300 m² de petites i mitjanes empreses. El Tribunal Constitucional va anul·lar aquestes dues excepcions el 2022, però la Llei 3/2023 les va tornar a afegir a la llei de comerç, on són vigents.",
    ],
    nextTitle: "Calendari del 2027",
    nextCaption: "Diumenges i festius amb obertura comercial el 2027",
    nextHeaders: ["Dia", "Per què"],
    nextNote: "Ordre EMT/89/2026 (DOGC 28.5.2026). Els dies municipals per defecte s'apliquen on l'ajuntament no n'hagi triat d'altres.",
    next: [
      "El 2027, les botigues poden obrir el 3 de gener, el 27 de juny, l'1 de novembre, el 28 de novembre i el 6, 8, 12 i 19 de desembre (Ordre EMT/89/2026, article 1), més els dos dies de cada municipi: el 10 de gener i el 5 de desembre si l'ajuntament no n'ha triat d'altres (article 5).",
      "Els vuit dies generals del 2027 ja són oficials. Els dos de cada municipi, i els dies que hagin canviat els ajuntaments, encara no: s'havien de comunicar abans de l'1 de novembre del 2026 i, a 2 de desembre, el DOGC encara no n'ha publicat la llista. L'any passat va sortir el 27 de novembre (Resolució EMT/4342/2025). Barcelona tampoc no ha publicat encara els seus. Si un ajuntament no en va triar cap, s'apliquen el 10 de gener i el 5 de desembre.",
      "Dues novetats de l'ordre del 2027: els ajuntaments han de fixar l'obertura en un festiu quan coincideixin dos o més festius seguits, i les empreses de botigues d'alimentació i compra diària poden canviar fins a tres dates del calendari general. Ni els ajuntaments ni aquestes empreses poden moure l'1 de novembre ni el 6 de desembre. La llista d'empreses i de dates canviades també s'ha de publicar al DOGC, i encara no hi és.",
      ...NEXT_2027_EXTRA.ca,
    ],
    rulesTitle: "Horaris comercials a Catalunya: les normes",
    rules: [
      "**Dies sempre tancats:** l'1 i el 6 de gener, el diumenge i el dilluns de Pasqua, l'1 de maig, el 24 de juny, l'11 de setembre i el 25 i el 26 de desembre (excepte els establiments de la llista anterior).",
      "**Horari:** d'octubre a maig, cap botiga sotmesa a l'horari general pot obrir entre les 21.00 i les 6.00; de juny a setembre, entre les 22.00 i les 7.00. Dins d'aquest marc, cada botiga reparteix lliurement les hores.",
      "**Horari visible:** les botigues han d'exposar l'horari de manera que sigui visible al públic, fins i tot amb l'establiment tancat.",
    ],
    calendar: "Per als festius en què no es treballa, consulta el [calendari laboral](/ca/guies/calendari-laboral-catalunya/) i els [festius locals de cada municipi](/ca/guies/festius-locals-catalunya/).",
    bcnTitle: "Botigues obertes en diumenge a Barcelona: els dies del 2026 i la zona turística",
    bcn: [
      "Barcelona fa servir el 2026 els mateixos deu dies que la llista general (4 i 11 de gener, 15 d'agost, 12 d'octubre, 29 de novembre i 6, 8, 13, 20 i 27 de desembre). A 2 de desembre encara no ha publicat els seus dos dies del 2027, ni a la seva pàgina d'horaris comercials ni al DOGC.",
      "A més, a la **zona turística** (ZGAT), les botigues poden obrir els diumenges i festius **del 15 de maig al 15 de setembre, de 12 a 20 hores**. La zona inclou tots els barris de Ciutat Vella i de l'Eixample, i parts de Sants-Montjuïc, les Corts, Sarrià-Sant Gervasi, Gràcia, Horta-Guinardó i Sant Martí (Poblenou, Vila Olímpica i Diagonal Mar). Aquesta excepció no s'aplica entre el 16 de setembre i el 14 de maig: al novembre i al desembre, a la zona turística valen els mateixos dies que a la resta de la ciutat. La zona correspon a les àrees 1 i 2 del Pla especial urbanístic d'allotjaments turístics (PEUAT) i la va aprovar la Direcció General de Comerç de la Generalitat el 29 d'abril de 2022; el mapa i el perímetre districte per districte són a [la pàgina d'horaris comercials de l'Ajuntament](https://ajuntament.barcelona.cat/comerc/ca/el-comerc-barcelona/horaris-comercials).",
      `Què obre a la ciutat cada festiu del desembre, amb els museus i el metro, i l'agenda del mes són a ${b2link("barcelonaDecember", "ca", "què fer a Barcelona al desembre")}.`,
    ],
    salesTitle: "I les rebaixes?",
    sales: [
      "No hi ha cap data obligatòria: cada botiga decideix si fa rebaixes, i les ha d'anunciar amb aquest nom i amb el període que duren. El Consell Assessor de la Generalitat en matèria de comerç proposa cada any unes dates recomanades. El preu de referència ha de ser el més baix dels trenta dies anteriors, segons l'Agència Catalana del Consum. Els teus drets i el primer diumenge del 2027, a " + b2link("winterSales", "ca", "rebaixes d'hivern 2027 a Catalunya") + ".",
    ],
    faq: [
      { question: "Quins festius d'obertura comercial queden el 2026?", answer: `A Barcelona i a la majoria de municipis, el diumenge 29 de novembre, dia d'eleccions, i el 6, 8, 13, 20 i 27 de desembre. Són dies en què les botigues poden obrir, no dies en què hagin d'obrir. ${TOWNS_NOV_DEC.length} municipis en canvien algun (són a la taula de dalt).` },
      { question: "Obren les botigues el 29 de novembre, dia d'eleccions?", answer: `Sí. El diumenge 29 de novembre és dia d'obertura comercial a Barcelona i a tots els municipis excepte ${joinList(NO_29_NOV, "ca")}, i les eleccions no el converteixen en dia de tancament. Hi poden obrir també els centres comercials. Qui hi treballi té dret a fins a quatre hores retribuïdes per anar a votar.` },
      { question: "Quins diumenges obren les botigues el desembre del 2026?", answer: "A Barcelona i a la majoria de municipis, els diumenges 6, 13, 20 i 27 de desembre, i també el dimarts 8 de desembre. Alguns municipis, com Terrassa, Manresa, Olot o Badalona, en canvien algun." },
      ...SUNDAYS_2026_FAQ.ca,
      { question: "Obren les botigues el 8 de desembre de 2026?", answer: `A Barcelona i a la majoria de municipis, sí: el dimarts 8 de desembre és dia d'obertura. No ho és a ${NO_8_DEC.length} municipis que l'han canviat per un altre dia, entre els quals ${["Badalona", "Manresa", "Santa Coloma de Gramenet", "Mollet del Vallès", "Gavà", "Montcada i Reixac"].join(", ")}: la llista sencera és a la taula de dalt.` },
      monday7Faq("ca"),
      { question: "Obren les botigues el diumenge 6 de desembre?", answer: `Sí, a Barcelona i a tots els municipis excepte a ${townList(NO_6_DEC, "ca")}, que l'han canviat per un altre dia. El 6 de desembre és un dels vuit dies generals d'obertura del 2026.` },
      { question: "Obren els supermercats el 26 de desembre?", answer: "Els que segueixen l'horari general, no: el dissabte 26 de desembre, Sant Esteve, és dia de tancament obligatori, igual que el 25 (Llei 18/2017, article 36.2.d). Hi poden obrir els de fins a 300 m² de superfície de venda dedicats sobretot a l'alimentació, les botigues de pimes de fins a 300 m², les de conveniència, les fleques i les gasolineres, entre d'altres." },
      { question: "Obren les botigues el 24 i el 31 de desembre?", answer: "Sí, amb l'horari de cada botiga: el 24 i el 31 de desembre són dies laborables a Catalunya, no festius. Les botigues amb horari general no poden obrir entre les 21.00 i les 6.00, ni aquests dies ni cap altre de l'octubre al maig." },
      { question: "Obren les botigues el dia de Nadal o Sant Esteve?", answer: "Les botigues amb horari general, no: el 25 i el 26 de desembre són dies de tancament, igual que l'1 i el 6 de gener del 2027. Els establiments exclosos de l'horari general (fleques, conveniència, farmàcies...) sí que poden obrir." },
      { question: "Quins festius obren les botigues el 2027?", answer: "El primer dia general és el diumenge 3 de gener. Els vuit dies generals són el 3 de gener, el 27 de juny, l'1 i el 28 de novembre i el 6, el 8, el 12 i el 19 de desembre. Cada municipi n'hi afegeix dos; si no en va triar cap, el 10 de gener i el 5 de desembre. La llista de cada municipi encara no és al DOGC (l'any passat va sortir el 27 de novembre)." },
      JANUARY_10_FAQ.ca,
      { question: "Quins supermercats obren els diumenges i festius a Catalunya?", answer: "Els de fins a 300 m² de superfície de venda dedicats sobretot a l'alimentació de compra diària, i els de petites i mitjanes empreses de fins a 300 m², poden obrir qualsevol diumenge o festiu (article 37 de la llei de comerç). Els altres, només els dies d'obertura autoritzats del seu municipi." },
      { question: "Obren els centres comercials els diumenges de desembre?", answer: "Hi poden obrir els mateixos dies que la resta de botigues del municipi: a Barcelona i a la majoria de municipis, els diumenges 6, 13, 20 i 27 de desembre i el dimarts 8." },
      { question: "Quan comencen les rebaixes de gener?", answer: "No hi ha una data obligatòria: cada botiga decideix i ha d'indicar l'inici i el final. La Generalitat només en publica unes dates recomanades." },
      { question: "Obren les botigues l'1 de novembre?", answer: "El 2026 no va ser dia d'obertura comercial a Barcelona ni a la majoria de municipis: només l'havien triat l'Ametlla del Vallès i Mollet del Vallès. El 2027, en canvi, el dilluns 1 de novembre és un dels vuit dies generals d'obertura, i els ajuntaments no el poden canviar." },
    ],
  },
  es: {
    lead: shopsLead("es", "pre"),
    note: "Abrir esos días es una opción, no una obligación: cada tienda decide si abre. Los dos días municipales cambian de un pueblo a otro.",
    sundaysTitle: "¿Cuándo empiezan a abrir las tiendas los domingos en Navidad?",
    todayTitle: "¿Abren hoy las tiendas en Barcelona? Hoy y este domingo",
    weeksTitle: "¿Pueden abrir las tiendas en Navidad? Del 29 de noviembre al 10 de enero, día a día",
    weeksCaption: "Domingos, festivos y días señalados de Navidad: ¿pueden abrir las tiendas?",
    weeksHeaders: ["Día", "Cataluña", "Barcelona", "Base oficial"],
    weeksNote: "«Sí» quiere decir que las tiendas pueden abrir, no que deban hacerlo. De octubre a mayo, ninguna tienda con horario general puede abrir entre las 21.00 y las 6.00 (Ley 18/2017, art. 36.2.a). Un día laborable puede ser fiesta local en algún municipio, y entonces cuenta como festivo.",
    weeksAfter: "Los días de «No» pueden abrir igualmente las tiendas exentas del horario general: panaderías, pastelerías, floristerías, prensa, tiendas de conveniencia, farmacias y tiendas de alimentación o de pymes de hasta 300 m², entre otras (la lista está más abajo). En Barcelona, la zona turística (ZGAT) solo amplía la apertura del 15 de mayo al 15 de septiembre: de noviembre a enero valen los mismos días que en el resto de la ciudad.",
    saintStephen: "El sábado 26 de diciembre, San Esteban, es festivo en Cataluña (salvo en Arán) y en Baleares, pero no en el resto de España, y es día de cierre obligatorio para las tiendas con horario general en Cataluña, aunque caiga en sábado. Las tiendas de alimentación de hasta 300 m² y las de conveniencia, entre otras, pueden abrir.",
    townsChristmasTitle: SELECTOR_TITLE.es,
    townsChristmasLead: "Busca el municipio en la tabla: están todos los de Cataluña, con los domingos y festivos en que pueden abrir las tiendas del 29 de noviembre al 31 de diciembre. La página de cada municipio en [festivos locales por municipio](/es/festivos/) lo detalla día a día, con sus fiestas locales.",
    electionTitle: "Domingo 29 de noviembre, día de elecciones: qué tiendas abren",
    election: [
      "El 29 de noviembre es a la vez la jornada de las elecciones generales y uno de los ocho domingos de apertura del calendario comercial de 2026 (Orden EMT/77/2025, artículo 1). Las elecciones no lo convierten en día de cierre: la ley de comercio catalana solo obliga a cerrar el 1 y el 6 de enero, el domingo y el lunes de Pascua, el 1 de mayo, el 24 de junio, el 11 de septiembre y el 25 y el 26 de diciembre (Ley 18/2017, artículo 36.2.d).",
      `Pueden abrir todas las tiendas, también las grandes superficies y los centros comerciales, en Barcelona y en todos los municipios salvo ${joinList(NO_29_NOV, "es")}, que lo han cambiado por otro día (Resolución EMT/4342/2025). Poder abrir no quiere decir que abran todas: cada tienda decide si abre y con qué horario, siempre entre las 6.00 y las 21.00.`,
      `Quien trabaje ese día tiene derecho a hasta cuatro horas retribuidas para ir a votar, proporcionales si hace jornada reducida (Real Decreto 605/1999, artículo 13). Para el resto de la jornada, mira ${b2link("voting", "es", "cómo votar el 29 de noviembre, también por correo")}.`,
    ],
    townsTitle: "Tiendas abiertas el 8 de diciembre y los domingos de diciembre: municipios que cambian",
    townsLead: "Estos 30 municipios tienen, de noviembre a diciembre de 2026, algún día distinto de la lista general. El resto de ayuntamientos de la resolución, y todos los que no figuran en ella, abren el 29 de noviembre y el 6, 8, 13, 20 y 27 de diciembre.",
    townsCaption: "Municipios con días de apertura distintos en noviembre y diciembre de 2026",
    townsHeaders: ["Municipio", "No abre", "Abre también"],
    townsNote: "Resolución EMT/4342/2025 (DOGC 27.11.2025), comparada con los días por defecto el 30 de octubre de 2026.",
    townsSame: "Barcelona, L'Hospitalet de Llobregat, Girona, Tarragona, Lleida, Reus, Sabadell, Mataró, Granollers, Figueres y Sant Cugat abren todos esos días. Cualquier otro municipio está en la tabla de Navidad de arriba, y en su página en [festivos locales por municipio](/es/festivos/), con sus días de apertura de todo el año.",
    mallsTitle: "¿Qué domingos y festivos abren los centros comerciales en Barcelona en 2026?",
    malls: [
      "En Barcelona, los centros comerciales pueden abrir los diez domingos y festivos de 2026 de la ciudad: 4 y 11 de enero, 15 de agosto, 12 de octubre, 29 de noviembre y 6, 8, 13, 20 y 27 de diciembre (Resolución EMT/4342/2025). Poder abrir no quiere decir que abran todos: cada centro fija su horario.",
      "Los mismos días que el resto de tiendas del municipio: la ley de comercio y la orden del calendario no les dan uno propio. Un centro comercial de Badalona, por ejemplo, no puede abrir el 8 de diciembre, y uno de Barcelona o de L'Hospitalet, sí. Dentro de los centros, los establecimientos excluidos del horario general (por ejemplo, una farmacia) pueden abrir cualquier día.",
    ],
    mallsAreaLead: "Los grandes centros comerciales del área de Barcelona están en municipios distintos, y cada uno abre los días del suyo. Del 29 de noviembre al 31 de diciembre:",
    mallsAreaCaption: "Domingos y festivos en que pueden abrir las tiendas y los centros comerciales del área de Barcelona, del 29 de noviembre al 31 de diciembre de 2026",
    mallsAreaHeaders: ["Municipio", "Pueden abrir", "No abren"],
    mallsAreaNote: "Resolución EMT/4342/2025 (DOGC 27.11.2025) y los días por defecto de la misma resolución. Cada centro decide si abre y con qué horario, siempre entre las 6.00 y las 21.00.",
    alwaysTitle: "Qué tiendas pueden abrir cualquier domingo o festivo",
    always: [
      "La ley de comercio catalana (artículo 37) deja fuera de los límites de horario, de domingos y de días de cierre a una serie de establecimientos. Por eso encontrarás algún comercio abierto incluso el 1 de noviembre o el día de Navidad. Entre otros:",
    ],
    alwaysList: [
      "Pastelerías, panaderías, churrerías, platos preparados, prensa, floristerías y tiendas de conveniencia.",
      "Farmacias, la venta de carburante y las tiendas a las que solo se accede desde dentro de estaciones, aeropuertos y puertos.",
      "Tiendas dentro de museos, monumentos, parques temáticos y hoteles, y las de los municipios declarados turísticos, durante el periodo aprobado.",
      "Tiendas de hasta 300 m² de superficie de venta dedicadas sobre todo a la alimentación de compra diaria, y tiendas de hasta 300 m² de pequeñas y medianas empresas. El Tribunal Constitucional anuló estas dos excepciones en 2022, pero la Ley 3/2023 las volvió a añadir a la ley de comercio, donde están vigentes.",
    ],
    nextTitle: "Calendario de 2027",
    nextCaption: "Domingos y festivos con apertura comercial en 2027",
    nextHeaders: ["Día", "Por qué"],
    nextNote: "Orden EMT/89/2026 (DOGC 28.5.2026). Los días municipales por defecto se aplican donde el ayuntamiento no haya elegido otros.",
    next: [
      "En 2027, las tiendas pueden abrir el 3 de enero, el 27 de junio, el 1 de noviembre, el 28 de noviembre y el 6, 8, 12 y 19 de diciembre (Orden EMT/89/2026, artículo 1), más los dos días de cada municipio: el 10 de enero y el 5 de diciembre si el ayuntamiento no ha elegido otros (artículo 5).",
      "Los ocho días generales de 2027 ya son oficiales. Los dos de cada municipio, y los días que hayan cambiado los ayuntamientos, todavía no: debían comunicarse antes del 1 de noviembre de 2026 y, a 2 de diciembre, el DOGC aún no ha publicado la lista. El año pasado salió el 27 de noviembre (Resolución EMT/4342/2025). Barcelona tampoco ha publicado todavía los suyos. Si un ayuntamiento no eligió ninguno, se aplican el 10 de enero y el 5 de diciembre.",
      "Dos novedades de la orden de 2027: los ayuntamientos deben fijar la apertura en un festivo cuando coincidan dos o más festivos seguidos, y las empresas de tiendas de alimentación y compra diaria pueden cambiar hasta tres fechas del calendario general. Ni los ayuntamientos ni esas empresas pueden mover el 1 de noviembre ni el 6 de diciembre. La lista de empresas y de fechas cambiadas también debe publicarse en el DOGC, y aún no está.",
      ...NEXT_2027_EXTRA.es,
    ],
    rulesTitle: "Horarios comerciales en Cataluña: las normas",
    rules: [
      "**Días siempre cerrados:** el 1 y el 6 de enero, el domingo y el lunes de Pascua, el 1 de mayo, el 24 de junio, el 11 de septiembre y el 25 y el 26 de diciembre (salvo los establecimientos de la lista anterior).",
      "**Horario:** de octubre a mayo, ninguna tienda sujeta al horario general puede abrir entre las 21.00 y las 6.00; de junio a septiembre, entre las 22.00 y las 7.00. Dentro de ese marco, cada tienda reparte libremente las horas.",
      "**Horario visible:** las tiendas deben exponer su horario de forma que sea visible al público, incluso con el establecimiento cerrado.",
    ],
    calendar: "Para los festivos en que no se trabaja, consulta el [calendario laboral](/es/guias/calendario-laboral-cataluna/) y los [festivos locales de cada municipio](/es/guias/festivos-locales-cataluna/).",
    bcnTitle: "Tiendas abiertas en domingo en Barcelona: los días de 2026 y la zona turística",
    bcn: [
      "Barcelona usa en 2026 los mismos diez días que la lista general (4 y 11 de enero, 15 de agosto, 12 de octubre, 29 de noviembre y 6, 8, 13, 20 y 27 de diciembre). A 2 de diciembre aún no ha publicado sus dos días de 2027, ni en su página de horarios comerciales ni en el DOGC.",
      "Además, en la **zona turística** (ZGAT), las tiendas pueden abrir los domingos y festivos **del 15 de mayo al 15 de septiembre, de 12 a 20 horas**. La zona incluye todos los barrios de Ciutat Vella y del Eixample, y partes de Sants-Montjuïc, Les Corts, Sarrià-Sant Gervasi, Gràcia, Horta-Guinardó y Sant Martí (Poblenou, Vila Olímpica y Diagonal Mar). Esta excepción no se aplica entre el 16 de septiembre y el 14 de mayo: en noviembre y diciembre, en la zona turística valen los mismos días que en el resto de la ciudad. La zona corresponde a las áreas 1 y 2 del Plan especial urbanístico de alojamientos turísticos (PEUAT) y la aprobó la Dirección General de Comercio de la Generalitat el 29 de abril de 2022; el mapa y el perímetro distrito por distrito están en [la página de horarios comerciales del Ayuntamiento](https://ajuntament.barcelona.cat/comerc/es/el-comercio-en-barcelona/horarios-comerciales).",
      `Qué abre en la ciudad cada festivo de diciembre, con los museos y el metro, y la agenda del mes están en ${b2link("barcelonaDecember", "es", "qué hacer en Barcelona en diciembre")}.`,
    ],
    salesTitle: "¿Y las rebajas?",
    sales: [
      "No hay ninguna fecha obligatoria: cada tienda decide si hace rebajas, y debe anunciarlas con ese nombre y con el periodo que duran. El Consell Assessor de la Generalitat en materia de comercio propone cada año unas fechas recomendadas. El precio de referencia debe ser el más bajo de los treinta días anteriores, según la Agència Catalana del Consum. Tus derechos y el primer domingo de 2027, en " + b2link("winterSales", "es", "rebajas de enero 2027 en Cataluña") + ".",
    ],
    faq: [
      { question: "¿Abren las tiendas el domingo 29 de noviembre, día de elecciones?", answer: `Sí. El domingo 29 de noviembre es día de apertura comercial en Barcelona y en todos los municipios salvo ${joinList(NO_29_NOV, "es")}, y las elecciones no lo convierten en día de cierre. También pueden abrir los centros comerciales. Quien trabaje ese día tiene derecho a hasta cuatro horas retribuidas para ir a votar.` },
      { question: "¿Qué domingos abren las tiendas en diciembre de 2026 en Cataluña?", answer: "En Barcelona y en la mayoría de municipios, los domingos 6, 13, 20 y 27 de diciembre, y también el martes 8 de diciembre. Algunos municipios, como Terrassa, Manresa, Olot o Badalona, cambian alguno." },
      ...SUNDAYS_2026_FAQ.es,
      { question: "¿Abren las tiendas el 8 de diciembre de 2026?", answer: `En Barcelona y en la mayoría de municipios, sí: el martes 8 de diciembre es día de apertura. No lo es en ${NO_8_DEC.length} municipios que lo han cambiado por otro día, entre ellos ${["Badalona", "Manresa", "Santa Coloma de Gramenet", "Mollet del Vallès", "Gavà", "Montcada i Reixac"].join(", ")}: la lista completa está en la tabla de arriba.` },
      monday7Faq("es"),
      { question: "¿Abren las tiendas el domingo 6 de diciembre?", answer: `Sí, en Barcelona y en todos los municipios salvo en ${townList(NO_6_DEC, "es")}, que lo han cambiado por otro día. El 6 de diciembre es uno de los ocho días generales de apertura de 2026.` },
      { question: "¿Abren los supermercados el 26 de diciembre en Cataluña?", answer: "Los que siguen el horario general, no: el sábado 26 de diciembre, San Esteban, es día de cierre obligatorio en Cataluña, igual que el 25 (Ley 18/2017, artículo 36.2.d). Pueden abrir los de hasta 300 m² de superficie de venta dedicados sobre todo a la alimentación, las tiendas de pymes de hasta 300 m², las de conveniencia, las panaderías y las gasolineras, entre otros. El 26 es festivo en Cataluña y en Baleares, no en el resto de España." },
      { question: "¿Abren las tiendas el 24 y el 31 de diciembre?", answer: "Sí, con el horario de cada tienda: el 24 y el 31 de diciembre son días laborables en Cataluña, no festivos. Las tiendas con horario general no pueden abrir entre las 21.00 y las 6.00, ni esos días ni ningún otro de octubre a mayo." },
      { question: "¿Abren las tiendas el día de Navidad o San Esteban?", answer: "Las tiendas con horario general, no: el 25 y el 26 de diciembre son días de cierre, igual que el 1 y el 6 de enero de 2027. Los establecimientos excluidos del horario general (panaderías, conveniencia, farmacias...) sí pueden abrir." },
      { question: "¿Qué festivos abren las tiendas en 2027?", answer: "El primer día general es el domingo 3 de enero. Los ocho días generales son el 3 de enero, el 27 de junio, el 1 y el 28 de noviembre y el 6, el 8, el 12 y el 19 de diciembre. Cada municipio añade dos; si no eligió ninguno, el 10 de enero y el 5 de diciembre. La lista de cada municipio aún no está en el DOGC (el año pasado salió el 27 de noviembre)." },
      JANUARY_10_FAQ.es,
      { question: "¿Qué supermercados abren los domingos y festivos en Cataluña?", answer: "Los de hasta 300 m² de superficie de venta dedicados sobre todo a la alimentación de compra diaria, y los de pequeñas y medianas empresas de hasta 300 m², pueden abrir cualquier domingo o festivo (artículo 37 de la ley de comercio). Los demás, solo los días de apertura autorizados de su municipio." },
      { question: "¿Abren los centros comerciales los domingos de diciembre?", answer: "Pueden abrir los mismos días que el resto de tiendas del municipio: en Barcelona y en la mayoría de municipios, los domingos 6, 13, 20 y 27 de diciembre y el martes 8." },
      { question: "¿Cuándo empiezan las rebajas de enero?", answer: "No hay una fecha obligatoria: cada tienda decide y debe indicar el inicio y el final. La Generalitat solo publica unas fechas recomendadas." },
      { question: "¿Abren las tiendas el 1 de noviembre en Cataluña?", answer: "En 2026 no fue día de apertura comercial en Barcelona ni en la mayoría de municipios: solo lo habían elegido l'Ametlla del Vallès y Mollet del Vallès. En 2027, en cambio, el lunes 1 de noviembre es uno de los ocho días generales de apertura, y los ayuntamientos no pueden cambiarlo." },
    ],
  },
  en: {
    lead: shopsLead("en", "pre"),
    note: "Opening on these days is optional: each shop decides. The two municipal days vary from town to town.",
    sundaysTitle: "When do shops start opening on Sundays for Christmas?",
    todayTitle: "Are shops open today in Barcelona? Today and this Sunday",
    weeksTitle: "Can shops open over Christmas? 29 November to 10 January, date by date",
    weeksCaption: "Sundays, holidays and key dates over Christmas: can shops open?",
    weeksHeaders: ["Date", "Catalonia", "Barcelona", "Official basis"],
    weeksNote: "\"Yes\" means shops may open, not that they must. From October to May no shop on the general timetable may open between 21:00 and 6:00 (Llei 18/2017, art. 36.2.a). A working day can be a local holiday in some towns, and then it counts as a holiday.",
    weeksAfter: "On the \"No\" days, shops outside the general timetable may still open: bakeries, cake shops, florists, newsagents, convenience stores, pharmacies, and food or small-business shops of up to 300 m², among others (the list is further down). In Barcelona the tourist zone (ZGAT) only extends opening from 15 May to 15 September: from November to January it follows the same days as the rest of the city.",
    saintStephen: "Saturday 26 December, St Stephen's Day, is a public holiday in Catalonia (except Aran) and the Balearic Islands, not in the rest of Spain, and a compulsory closing day for shops on the general timetable in Catalonia, even though it is a Saturday. Food shops of up to 300 m² and convenience stores, among others, may open.",
    townsChristmasTitle: SELECTOR_TITLE.en,
    townsChristmasLead: "Find your town in the table: it lists every town in Catalonia, with the Sundays and holidays from 29 November to 31 December when shops may open there.",
    electionTitle: "Sunday 29 November, election day: which shops open",
    election: [
      "29 November is both general election day and one of the eight opening Sundays in the 2026 retail calendar (Ordre EMT/77/2025, article 1). The election does not make it a closing day: Catalonia's retail law only requires shops to close on 1 and 6 January, Easter Sunday and Monday, 1 May, 24 June, 11 September, and 25 and 26 December (Llei 18/2017, article 36.2.d).",
      `Every shop may open, large stores and shopping centres included, in Barcelona and in every town except ${joinList(NO_29_NOV, "en")}, which swapped it for another day (Resolució EMT/4342/2025). Being allowed to open does not mean every shop will: each shop decides whether to open and its hours, always between 6:00 and 21:00.`,
      `Anyone working that day is entitled to up to four paid hours off to vote, reduced pro rata for part-time work (Real Decreto 605/1999, article 13). For the rest of the day, see ${b2link("voting", "en", "how to vote on 29 November, including by post")}.`,
    ],
    townsTitle: "Shops open on 8 December and December Sundays: towns that differ",
    townsLead: "These 30 towns have at least one different day between November and December 2026. Every other council in the resolution, and every town not listed in it, opens on 29 November and 6, 8, 13, 20 and 27 December.",
    townsCaption: "Towns with different shop opening days in November and December 2026",
    townsHeaders: ["Town", "Does not open", "Also opens"],
    townsNote: "Resolució EMT/4342/2025 (DOGC 27 Nov 2025), compared with the default days on 30 October 2026.",
    townsSame: "Barcelona, L'Hospitalet de Llobregat, Girona, Tarragona, Lleida, Reus, Sabadell, Mataró, Granollers, Figueres and Sant Cugat open on all of these days. Any other town is in the Christmas table above.",
    mallsTitle: "Which Sundays and holidays are Barcelona shopping centres open in 2026?",
    malls: [
      "In Barcelona, shopping centres may open on the city's ten Sundays and holidays of 2026: 4 and 11 January, 15 August, 12 October, 29 November and 6, 8, 13, 20 and 27 December (Resolució EMT/4342/2025). Being allowed to open does not mean every centre will: each one sets its own hours.",
      "On the same days as every other shop in their town: retail law and the calendar order give them no calendar of their own. A shopping centre in Badalona, for example, may not open on 8 December; one in Barcelona or L'Hospitalet may. Inside a centre, businesses outside the general timetable (a pharmacy, for instance) may open on any day.",
    ],
    mallsAreaLead: "The large shopping centres around Barcelona sit in different towns, and each opens on its own town's days. From 29 November to 31 December:",
    mallsAreaCaption: "Sundays and holidays when shops and shopping centres around Barcelona may open, 29 November to 31 December 2026",
    mallsAreaHeaders: ["Town", "May open", "Do not open"],
    mallsAreaNote: "Resolució EMT/4342/2025 (DOGC 27 Nov 2025) and the same resolution's default days. Each centre decides whether to open and its hours, always between 6:00 and 21:00.",
    alwaysTitle: "Which shops may open on any Sunday or holiday",
    always: [
      "Catalonia's retail law (article 37) takes a list of businesses outside the limits on hours, Sundays and closing days. That is why you will find some shops open even on 1 November or Christmas Day. Among them:",
    ],
    alwaysList: [
      "Cake shops, bakeries, churro shops, ready meals, newsagents, florists and convenience stores.",
      "Pharmacies, fuel sales, and shops reachable only from inside stations, airports and ports.",
      "Shops inside museums, monuments, theme parks and hotels, and those in designated tourist municipalities, for the approved period.",
      "Shops with up to 300 m² of sales floor selling mainly everyday food, and shops of up to 300 m² run by small and medium-sized businesses. The Constitutional Court struck these two exemptions down in 2022, but Catalan Law 3/2023 put them back into the retail law, where they are in force.",
    ],
    nextTitle: "The 2027 calendar",
    nextCaption: "Sundays and holidays when shops may open in 2027",
    nextHeaders: ["Date", "Why"],
    nextNote: "Ordre EMT/89/2026 (DOGC 28 May 2026). The default municipal days apply where the council has chosen none.",
    next: [
      "In 2027, shops may open on 3 January, 27 June, 1 November, 28 November and 6, 8, 12 and 19 December (Ordre EMT/89/2026, article 1), plus each town's two days: 10 January and 5 December where the council chose none (article 5).",
      "The eight general days for 2027 are official. Each town's two extra days, and the days councils have swapped, are not out yet: they had to be reported before 1 November 2026 and, as of 2 December, the DOGC has not published the list. Last year it came out on 27 November (Resolució EMT/4342/2025). Barcelona has not published its days either. A council that chose none gets 10 January and 5 December.",
      "Two changes in the 2027 order: councils must set an opening day when two or more public holidays fall in a row, and companies running everyday food shops may swap up to three dates of the general calendar. Neither councils nor those companies may move 1 November or 6 December. The list of those companies and their swapped dates must also appear in the DOGC, and it has not yet.",
      ...NEXT_2027_EXTRA.en,
    ],
    rulesTitle: "Shop opening hours in Catalonia: the rules",
    rules: [
      "**Always closed:** 1 and 6 January, Easter Sunday and Monday, 1 May, 24 June, 11 September, and 25 and 26 December (except the businesses listed above).",
      "**Hours:** from October to May no shop on the general timetable may open between 21:00 and 6:00; from June to September, between 22:00 and 7:00. Within that frame each shop sets its own hours.",
      "**Posted hours:** shops must display their opening hours where the public can see them, even when closed.",
    ],
    calendar: "For the days off work, see the [Catalonia public holidays calendar](/en/guides/catalonia-public-holidays/) and the [local holidays in each town](/en/guides/local-holidays-catalonia/).",
    bcnTitle: "Shops open on Sundays in Barcelona: the 2026 days and the tourist zone",
    bcn: [
      "In 2026 Barcelona uses the same ten days as the general list (4 and 11 January, 15 August, 12 October, 29 November and 6, 8, 13, 20 and 27 December). As of 2 December it has not published its two days for 2027, on its retail hours page or in the DOGC.",
      "On top of that, in the **tourist zone** (ZGAT), shops may open on Sundays and holidays **from 15 May to 15 September, 12:00 to 20:00**. The zone covers every neighbourhood of Ciutat Vella and the Eixample, and parts of Sants-Montjuïc, Les Corts, Sarrià-Sant Gervasi, Gràcia, Horta-Guinardó and Sant Martí (Poblenou, Vila Olímpica and Diagonal Mar). The exception does not apply from 16 September to 14 May: in November and December the tourist zone follows the same days as the rest of the city. The zone is areas 1 and 2 of the city's special tourist accommodation plan (PEUAT), approved by the Generalitat's Director General of Commerce on 29 April 2022; the map and the boundary district by district are on [the City Council's trading hours page](https://ajuntament.barcelona.cat/comerc/en/commerce-barcelona/trading-hours).",
      `What's open in the city on each December holiday, museums and the metro included, and the month's events are in ${b2link("barcelonaDecember", "en", "Barcelona in December")}.`,
    ],
    salesTitle: "What about the sales?",
    sales: [
      "There is no compulsory date: each shop decides whether to hold sales and must announce them as such, with the period they cover. The Generalitat's retail advisory council proposes recommended dates every year. The reference price must be the lowest of the previous thirty days, according to the Catalan Consumer Agency. Your rights and the first Sunday of 2027 are in " + b2link("winterSales", "en", "winter sales 2027 in Barcelona and Catalonia") + ".",
    ],
    faq: [
      { question: "Are shops open on Sunday 29 November, election day?", answer: `Yes. Sunday 29 November is a shop opening day in Barcelona and every town except ${joinList(NO_29_NOV, "en")}, and the election does not make it a closing day. Shopping centres may open too. Anyone working that day is entitled to up to four paid hours off to vote.` },
      { question: "Are shops open on Sundays in Barcelona in December 2026?", answer: "Yes, on Sundays 6, 13, 20 and 27 December, and on Tuesday 8 December, in Barcelona and most towns. A few towns, such as Terrassa, Manresa, Olot or Badalona, change one of them." },
      ...SUNDAYS_2026_FAQ.en,
      { question: "Are shops open on 8 December 2026?", answer: `In Barcelona and most towns, yes: Tuesday 8 December is an opening day. It is not in ${NO_8_DEC.length} towns that swapped it for another day, including ${["Badalona", "Manresa", "Santa Coloma de Gramenet", "Mollet del Vallès", "Gavà", "Montcada i Reixac"].join(", ")}: the full list is in the table above.` },
      monday7Faq("en"),
      { question: "Are shops open on Sunday 6 December?", answer: `Yes, in Barcelona and every town except ${joinList(NO_6_DEC, "en")}, which swapped it for another day. 6 December is one of the eight general opening days of 2026.` },
      { question: "Are supermarkets open on 26 December in Catalonia?", answer: "Not those on the general timetable: Saturday 26 December, St Stephen's Day, is a compulsory closing day in Catalonia, like the 25th (Llei 18/2017, article 36.2.d). Shops of up to 300 m² of sales floor selling mainly food, small-business shops of up to 300 m², convenience stores, bakeries and petrol stations, among others, may open. The 26th is a public holiday in Catalonia and the Balearic Islands, not in the rest of Spain." },
      { question: "Are shops open on 24 and 31 December?", answer: "Yes, with each shop's own hours: 24 and 31 December are working days in Catalonia, not public holidays. Shops on the general timetable may not open between 21:00 and 6:00, on those days or any other from October to May." },
      { question: "Are shops open on Christmas Day or 26 December in Catalonia?", answer: "Shops on the general timetable are not: 25 and 26 December are closing days, as are 1 and 6 January 2027. Businesses outside the general timetable (bakeries, convenience stores, pharmacies...) may open." },
      { question: "Which holidays can shops open in 2027?", answer: "The first general day is Sunday 3 January. The eight general days are 3 January, 27 June, 1 and 28 November, and 6, 8, 12 and 19 December. Each town adds two; if it chose none, 10 January and 5 December. Each town's list is not in the DOGC yet (last year it came out on 27 November)." },
      JANUARY_10_FAQ.en,
      { question: "Which supermarkets are open on Sundays and holidays in Catalonia?", answer: "Those with up to 300 m² of sales floor selling mainly everyday food, and those of up to 300 m² run by small and medium-sized businesses, may open on any Sunday or holiday (article 37 of the retail law). Others only on their town's authorised opening days." },
      { question: "Are shopping centres open on Sundays in December?", answer: "They may open on the same days as every other shop in their town: in Barcelona and most towns, Sundays 6, 13, 20 and 27 December and Tuesday 8 December." },
      { question: "When do the January sales start?", answer: "There is no fixed date: each shop decides and must state when its sale starts and ends. The Generalitat only publishes recommended dates." },
      { question: "Are shops open on 1 November in Barcelona?", answer: "In 2026 it was not a shop opening day in Barcelona or most of Catalonia: only l'Ametlla del Vallès and Mollet del Vallès had chosen it. In 2027, by contrast, Monday 1 November is one of the eight general opening days, and councils may not swap it." },
    ],
  },
};

/**
 * 23 Nov 2026: the towns of the Barcelona area where the large shopping
 * centres are, with their 29 Nov-31 Dec days, computed like the per-town
 * table (TOWNS_NOV_DEC over the defaults of Resolució EMT/4342/2025; a test
 * holds every row to christmasTownRows). Not read through
 * shops-christmas-towns.ts, which imports this module. Towns only, never a
 * centre's own timetable: the official texts set days per municipality, and
 * each centre decides whether to use them. Names as the DOGC prints them.
 */
export const MALL_AREA_TOWNS = [
  "Barcelona",
  "l'Hospitalet de Llobregat",
  "Badalona",
  "Santa Coloma de Gramenet",
  "Sant Adrià de Besòs",
  "Cornellà de Llobregat",
  "el Prat de Llobregat",
  "Sant Boi de Llobregat",
  "Viladecans",
  "Gavà",
  "Sant Cugat del Vallès",
  "Sabadell",
  "Terrassa",
  "Mataró",
  "Granollers",
];

export function mallsAreaRows(locale: Locale): string[][] {
  return MALL_AREA_TOWNS.map((town) => {
    const { open, swapped } = windowDaysFromDiff(TOWNS_NOV_DEC.find((t) => nameKey(t.town) === nameKey(town)));
    return [locale === "ca" ? town : esName(town), compactDays(open, locale), compactDays(swapped, locale)];
  });
}

/**
 * 25 Nov 2026 (ci-edicio): the guide's summary points to its own town search,
 * which the Spain-wide guide's Catalonia cells also link to: the answer for a
 * town is the search's row (or the town's page), never a Catalonia-wide yes.
 */
/**
 * 27 Nov 2026: the inline formatter (content/inline-text.ts) turns
 * `[label](href)` into a link only when the href starts with `/`, `http(s)://`
 * or `mailto:`, so `(#anchor)` printed its raw markdown on the live page
 * ("[búscalo en la tabla](#tiendas-…)", read 27 Nov). The jumps now carry the
 * page's own path: same target, a real link.
 */
export const ownAnchor = (locale: Locale, heading: string) => `${b2href("shops", locale)}#${slugifyAnchor(heading)}`;

export const FIND_YOUR_TOWN: Record<Locale, string> = {
  ca: `El teu municipi pot tenir dies propis: [busca'l a la taula](${ownAnchor("ca", SELECTOR_TITLE.ca)}).`,
  es: `Tu municipio puede tener días propios: [búscalo en la tabla](${ownAnchor("es", SELECTOR_TITLE.es)}).`,
  en: `Your town may have days of its own: [find it in the table](${ownAnchor("en", SELECTOR_TITLE.en)}).`,
};

/**
 * 26 Nov 2026 (ci-demanda, batch 5B): "cuando abren las tiendas los domingos"
 * (GSC 28 d: 1,840 impressions at 10.4, 1 click; "cuando abren los domingos las
 * tiendas" 348 at 10.1, "domingos abiertos 2026" 103 at 8.0) asks the general
 * rule, not only Christmas. The answer sat in the FAQ; the first H2 is about
 * Christmas and its block changes with the date. Now a section in the query's
 * words: the ten-days rule and, in a three-line list, every opening day of 2026
 * (Barcelona, from the holiday snapshot's `shops`, which tests hold to the DOGC
 * text) and of 2027 (OPENING_2027: Ordre EMT/89/2026, art. 1 and art. 5).
 * Read 26 Nov 2026 (curl + pdftotext of the DOGC PDFs): Ordre EMT/89/2026 art. 1
 * "Els vuit dies festius ... l'any 2027 ... 3 de gener / 27 de juny / 1 de
 * novembre / 28 de novembre / 6, 8, 12 i 19 de desembre", art. 5 "el dia 10 de
 * gener i el dia 5 de desembre per a l'any 2027"; Resolució EMT/4342/2025,
 * Barcelona "4 i 11 de gener. 15 d'agost." (rest of the row as BARCELONA_DOGC_ENTRY).
 * Stale on 1 January 2027 (the 2026 row is past): tests/shops-sundays-year-26nov.
 */
export const SUNDAYS_YEAR_TITLE: Record<Locale, string> = {
  ca: "Quan obren les botigues els diumenges? Els dies del 2026 i el 2027 a Catalunya",
  es: "¿Cuándo abren las tiendas los domingos? Los días de 2026 y 2027 en Cataluña",
  en: "When are shops open on Sundays? The 2026 and 2027 days in Catalonia",
};

const BARCELONA_2026 = (municipalityBySlug("barcelona")?.shops ?? []).filter((d) => d.startsWith("2026-"));

/**
 * 27 Nov 2026 (ci-numero1): "why not every Sunday" and "what hours", the two
 * questions a reader of the ten-days rule asks next. Read 27 Nov 2026 on the
 * BOE consolidated texts (curl + grep):
 *  - Ley 1/2004, de horarios comerciales (BOE-A-2004-21421, art. 4 as amended
 *    by RDL 20/2012): "4.1 El número mínimo de domingos y días festivos en los
 *    que los comercios podrán permanecer abiertos al público será de
 *    dieciséis"; "4.2 ... sin que en ningún caso se pueda limitar por debajo
 *    de diez"; "4.3 Cada comerciante determinará libremente el horario
 *    correspondiente a cada domingo o día festivo";
 *  - Llei 18/2017 (BOE-A-2017-11320, "Última actualización publicada el
 *    31/12/2025"): art. 36.2.c "es de ocho al año. Cada ayuntamiento debe fijar
 *    dos festivos más"; 36.2.a "entre las 21.00 h y las 6.00 h" (October to
 *    May); 36.3 "el horario correspondiente a los domingos y festivos de
 *    actividad autorizada" is the shop's own.
 */
export const WHY_TEN: Record<Locale, string> = {
  ca: "**Per què només deu?** La llei estatal d'horaris comercials fixa un mínim de setze diumenges i festius d'obertura, però deixa que cada comunitat el redueixi, mai per sota de deu (Llei 1/2004, article 4). Catalunya en té deu: vuit per a tot el territori i dos per municipi (Llei 18/2017, article 36.2.c). Els diumenges d'obertura, cada botiga fixa el seu horari, sempre entre les 6.00 i les 21.00 de l'octubre al maig (articles 36.2.a i 36.3).",
  es: "**¿Por qué solo diez?** La ley estatal de horarios comerciales fija un mínimo de dieciséis domingos y festivos de apertura, pero deja que cada comunidad lo reduzca, nunca por debajo de diez (Ley 1/2004, artículo 4). Cataluña tiene diez: ocho para todo el territorio y dos por municipio (Ley 18/2017, artículo 36.2.c). En los domingos de apertura, cada tienda fija su horario, siempre entre las 6.00 y las 21.00 de octubre a mayo (artículos 36.2.a y 36.3).",
  en: "**Why only ten?** Spain's national shop-hours law sets a minimum of sixteen opening Sundays and holidays but lets each region lower it, never below ten (Ley 1/2004, article 4). Catalonia has ten: eight for the whole region and two per town (Llei 18/2017, article 36.2.c). On opening Sundays each shop sets its own hours, always between 6:00 and 21:00 from October to May (articles 36.2.a and 36.3).",
};

export function sundaysYearBlocks(locale: Locale): Block[] {
  const t = COPY[locale];
  const next = ownAnchor(locale, t.nextTitle);
  const town = ownAnchor(locale, SELECTOR_TITLE[locale]);
  const copy = {
    ca: {
      text: `No cada diumenge. Les botigues amb horari general només poden obrir **deu diumenges o festius l'any**: vuit que fixa la Generalitat per a tot Catalunya i dos que tria cada ajuntament (si no en tria cap, s'apliquen els de l'ordre). Les botigues d'alimentació de fins a 300 m², les fleques, les floristeries o les de conveniència, entre d'altres, poden obrir qualsevol diumenge. Aquests són els dies:`,
      rows: [
        ["2026, Barcelona", compactDays(BARCELONA_2026, "ca"), "Resolució EMT/4342/2025"],
        ["2027, tot Catalunya", compactDays(OPENING_2027.general, "ca"), "Ordre EMT/89/2026, art. 1"],
        ["2027, municipis que no en triïn d'altres", compactDays(OPENING_2027.municipalDefault, "ca"), "Ordre EMT/89/2026, art. 5"],
      ],
      note: `Fins al 31 de desembre, els dies del teu municipi són a [la taula per municipis](${town}); el calendari del 2027, dia a dia, a [la secció del calendari del 2027](${next}).`,
    },
    es: {
      text: `No todos los domingos. Las tiendas con horario general solo pueden abrir **diez domingos o festivos al año**: ocho que fija la Generalitat para toda Cataluña y dos que elige cada ayuntamiento (si no elige ninguno, se aplican los de la orden). Las tiendas de alimentación de hasta 300 m², las panaderías, las floristerías o las de conveniencia, entre otras, pueden abrir cualquier domingo. Estos son los días:`,
      rows: [
        ["2026, Barcelona", compactDays(BARCELONA_2026, "es"), "Resolución EMT/4342/2025"],
        ["2027, toda Cataluña", compactDays(OPENING_2027.general, "es"), "Orden EMT/89/2026, art. 1"],
        ["2027, municipios que no elijan otros", compactDays(OPENING_2027.municipalDefault, "es"), "Orden EMT/89/2026, art. 5"],
      ],
      note: `Hasta el 31 de diciembre, los días de tu municipio están en [la tabla por municipios](${town}); el calendario de 2027, día a día, en [la sección del calendario de 2027](${next}).`,
    },
    en: {
      text: `Not every Sunday. Shops on the general timetable may open on only **ten Sundays or holidays a year**: eight set by the Generalitat for all of Catalonia and two chosen by each council (if it chooses none, the order's two apply). Food shops of up to 300 m², bakeries, florists and convenience stores, among others, may open on any Sunday. These are the days:`,
      rows: [
        ["2026, Barcelona", compactDays(BARCELONA_2026, "en"), "Resolució EMT/4342/2025"],
        ["2027, all of Catalonia", compactDays(OPENING_2027.general, "en"), "Ordre EMT/89/2026, art. 1"],
        ["2027, towns that choose no other days", compactDays(OPENING_2027.municipalDefault, "en"), "Ordre EMT/89/2026, art. 5"],
      ],
      note: `Until 31 December, your town's days are in [the town table](${town}); the 2027 calendar, day by day, in [the 2027 calendar section](${next}).`,
    },
  }[locale];
  // A list, not a table: the guide's tables keep their places (tests index them), and three lines read fine on a phone.
  return [
    ...h2(SUNDAYS_YEAR_TITLE[locale], copy.text),
    list(...copy.rows.map(([year, days, basis]) => `**${year}:** ${days} (${basis})`)),
    ...paras(WHY_TEN[locale], copy.note),
  ];
}

/**
 * 27 Nov 2026 (ci-numero1): the guide's answers in one box under the lead,
 * worded as the questions people search ("cuándo abren las tiendas los
 * domingos", "qué tiendas abren el domingo", "a qué hora"). Every value is a
 * fact the page already states below, from the texts in SOURCES (re-read 27 Nov
 * 2026, CHRISTMAS_SHOPS_CHECKED). Calendar statements, true until 27 Dec:
 * tests/shops-key-facts-27nov.test.ts fails from KEY_FACTS_REREAD_BY.
 */
export const KEY_FACTS_REREAD_BY = "2026-12-28";

export const KEY_FACTS: Record<Locale, { title: string; items: { label: string; value: string }[] }> = {
  ca: {
    title: "Botigues obertes en diumenges i festius a Catalunya, d'un cop d'ull",
    items: [
      { label: "Diumenges de desembre", value: "Poden obrir el 6, 13, 20 i 27, i el dimarts 8 (festiu), a Barcelona i a la majoria de municipis" },
      { label: "Tancament obligatori", value: "25 i 26 de desembre, i 1 i 6 de gener del 2027 (excepte les botigues exemptes)" },
      { label: "Quants l'any", value: "Deu diumenges o festius: vuit per a tot Catalunya i dos que tria cada ajuntament" },
      { label: "24 i 31 de desembre", value: "Feiners: horari habitual de cada botiga" },
      { label: "Primer diumenge del 2027", value: "3 de gener (calendari general)" },
      { label: "Horari", value: "El fixa cada botiga, entre les 6.00 i les 21.00 (de l'octubre al maig)" },
      { label: "Obren qualsevol diumenge", value: "Fleques, floristeries, premsa, botigues de conveniència, farmàcies i botigues d'alimentació o de pimes de fins a 300 m², entre d'altres" },
      { label: "Centres comercials", value: "Els mateixos dies que la resta de botigues del seu municipi" },
      { label: "Zona turística de Barcelona", value: "Hi poden obrir diumenges i festius només del 15 de maig al 15 de setembre, de 12 a 20 h; al desembre, els mateixos dies que la resta de la ciutat" },
    ],
  },
  es: {
    title: "Tiendas abiertas en domingos y festivos en Cataluña, de un vistazo",
    items: [
      { label: "Domingos de diciembre", value: "Pueden abrir el 6, 13, 20 y 27, y el martes 8 (festivo), en Barcelona y en la mayoría de municipios" },
      { label: "Cierre obligatorio", value: "25 y 26 de diciembre, y 1 y 6 de enero de 2027 (salvo las tiendas exentas)" },
      { label: "Cuántos al año", value: "Diez domingos o festivos: ocho para toda Cataluña y dos que elige cada ayuntamiento" },
      { label: "24 y 31 de diciembre", value: "Laborables: horario habitual de cada tienda" },
      { label: "Primer domingo de 2027", value: "3 de enero (calendario general)" },
      { label: "Horario", value: "Lo fija cada tienda, entre las 6.00 y las 21.00 (de octubre a mayo)" },
      { label: "Abren cualquier domingo", value: "Panaderías, floristerías, prensa, tiendas de conveniencia, farmacias y tiendas de alimentación o de pymes de hasta 300 m², entre otras" },
      { label: "Centros comerciales", value: "Los mismos días que las demás tiendas de su municipio" },
      { label: "Zona turística de Barcelona", value: "Pueden abrir domingos y festivos solo del 15 de mayo al 15 de septiembre, de 12 a 20 h; en diciembre, los mismos días que el resto de la ciudad" },
    ],
  },
  en: {
    title: "Shops open on Sundays and holidays in Catalonia at a glance",
    items: [
      { label: "December Sundays", value: "Shops may open on 6, 13, 20 and 27 December, and on Tuesday 8 (a holiday), in Barcelona and most towns" },
      { label: "Closed by law", value: "25 and 26 December, and 1 and 6 January 2027 (exempt shops aside)" },
      { label: "How many a year", value: "Ten Sundays or holidays: eight for all of Catalonia and two chosen by each council" },
      { label: "24 and 31 December", value: "Working days: each shop's usual hours" },
      { label: "First Sunday of 2027", value: "3 January (general calendar)" },
      { label: "Hours", value: "Each shop sets its own, between 6:00 and 21:00 (October to May)" },
      { label: "Open on any Sunday", value: "Bakeries, florists, newsagents, convenience stores, pharmacies, and food or small-business shops of up to 300 m², among others" },
      { label: "Shopping centres", value: "The same days as every other shop in their town" },
      { label: "Barcelona tourist zone", value: "Sunday and holiday opening only from 15 May to 15 September, 12:00 to 20:00; in December, the same days as the rest of the city" },
    ],
  },
};

/**
 * 27 Nov 2026 (ci-numero1): three questions the page answered only in passing,
 * in the words people type ("por qué no abren las tiendas los domingos",
 * "horario tiendas domingo", "cuántos domingos pueden abrir las tiendas").
 * Facts and quotes at WHY_TEN (Ley 1/2004 art. 4; Llei 18/2017 arts. 36.2.a,
 * 36.2.c, 36.3), read 27 Nov 2026.
 */
export const SUNDAY_RULES_FAQ: Record<Locale, { question: string; answer: string }[]> = {
  ca: [
    { question: "Per què no obren les botigues tots els diumenges a Catalunya?", answer: "Perquè la llei catalana de comerç limita a deu els diumenges i festius d'obertura de les botigues amb horari general: vuit per a tot Catalunya i dos que tria cada ajuntament (Llei 18/2017, article 36.2.c). La llei estatal deixa que cada comunitat baixi de setze a deu (Llei 1/2004, article 4). Les fleques, les botigues de conveniència, les farmàcies o les d'alimentació de fins a 300 m², entre d'altres, poden obrir qualsevol diumenge." },
    { question: "Quin és l'horari comercial a Catalunya?", answer: "Cada botiga tria el seu, dins d'un marc: de l'octubre al maig no pot obrir entre les 21.00 i les 6.00, i del juny al setembre, entre les 22.00 i les 7.00 (Llei 18/2017, article 36.2.a). Dins d'aquestes hores reparteix lliurement l'horari dels dies feiners (article 36.3). Els diumenges i festius, només els dies d'obertura autoritzats, llevat de les botigues excloses de l'horari general." },
    { question: "Quin horari tenen les botigues els diumenges d'obertura?", answer: "El que decideixi cada botiga: la llei no en fixa cap per als diumenges i festius autoritzats, només que de l'octubre al maig no es pot obrir entre les 21.00 i les 6.00 (Llei 18/2017, articles 36.2.a i 36.3). Mira l'horari de la botiga concreta abans d'anar-hi." },
    { question: "Quants diumenges poden obrir les botigues a Espanya?", answer: `La llei estatal fixa un mínim de setze diumenges i festius d'obertura l'any, i cada comunitat el pot pujar o baixar, mai per sota de deu (Llei 1/2004, article 4). Catalunya en té deu. Els de desembre del 2026, comunitat per comunitat, són a ${b2link("shopsSpainDecember", "ca", "botigues obertes al desembre a cada comunitat")}.` },
  ],
  es: [
    { question: "¿Por qué no abren las tiendas todos los domingos en Cataluña?", answer: "Porque la ley catalana de comercio limita a diez los domingos y festivos de apertura de las tiendas con horario general: ocho para toda Cataluña y dos que elige cada ayuntamiento (Ley 18/2017, artículo 36.2.c). La ley estatal deja que cada comunidad baje de dieciséis a diez (Ley 1/2004, artículo 4). Las panaderías, las tiendas de conveniencia, las farmacias o las de alimentación de hasta 300 m², entre otras, pueden abrir cualquier domingo." },
    { question: "¿Cuál es el horario comercial en Cataluña?", answer: "Cada tienda elige el suyo, dentro de un marco: de octubre a mayo no puede abrir entre las 21.00 y las 6.00, y de junio a septiembre, entre las 22.00 y las 7.00 (Ley 18/2017, artículo 36.2.a). Dentro de esas horas reparte libremente el horario de los días laborables (artículo 36.3). Los domingos y festivos, solo los días de apertura autorizados, salvo las tiendas excluidas del horario general." },
    { question: "¿Qué horario tienen las tiendas los domingos de apertura?", answer: "El que decida cada tienda: la ley no fija ninguno para los domingos y festivos autorizados, solo que de octubre a mayo no se puede abrir entre las 21.00 y las 6.00 (Ley 18/2017, artículos 36.2.a y 36.3). Mira el horario de la tienda concreta antes de ir." },
    { question: "¿Cuántos domingos pueden abrir las tiendas en España?", answer: `La ley estatal fija un mínimo de dieciséis domingos y festivos de apertura al año, y cada comunidad puede subirlo o bajarlo, nunca por debajo de diez (Ley 1/2004, artículo 4). Cataluña tiene diez. Los de diciembre de 2026, comunidad por comunidad, están en ${b2link("shopsSpainDecember", "es", "tiendas abiertas en diciembre en cada comunidad")}.` },
  ],
  en: [
    { question: "Why are shops not open every Sunday in Catalonia?", answer: "Because Catalonia's retail law limits shops on the general timetable to ten opening Sundays and holidays: eight for the whole region and two chosen by each council (Llei 18/2017, article 36.2.c). Spain's national law lets each region go from sixteen down to ten (Ley 1/2004, article 4). Bakeries, convenience stores, pharmacies and food shops of up to 300 m², among others, may open on any Sunday." },
    { question: "What are normal shop opening hours in Barcelona and Catalonia?", answer: "Each shop sets its own within a frame: from October to May it may not open between 21:00 and 6:00, and from June to September between 22:00 and 7:00 (Llei 18/2017, article 36.2.a). Within those hours it spreads its weekday opening as it likes (article 36.3). On Sundays and holidays, only on the authorised opening days, except shops outside the general timetable." },
    { question: "What are shop opening hours on opening Sundays?", answer: "Whatever each shop decides: the law sets no hours for the authorised Sundays and holidays, only that from October to May no shop may open between 21:00 and 6:00 (Llei 18/2017, articles 36.2.a and 36.3). Check the hours of the shop you want before you go." },
    { question: "How many Sundays can shops open in Spain?", answer: `The national law sets a minimum of sixteen opening Sundays and holidays a year, and each region may raise or lower it, never below ten (Ley 1/2004, article 4). Catalonia has ten. December 2026's, region by region, are in ${b2link("shopsSpainDecember", "en", "shops open in December in each region")}.` },
  ],
};

/**
 * 27 Nov 2026, v3 (ci-numero1): "últim diumenge botigues obertes abans de Nadal"
 * is how the Catalan press frames it (beteve.cat ranks for the CA query with
 * that headline). The answer is the date table's: Sunday 20 December
 * (Ordre EMT/77/2025 art. 1), with the towns that swapped it computed from
 * TOWNS_NOV_DEC (none on 27 Nov 2026: Resolució EMT/4342/2025), then the 27th
 * and 3 Jan 2027 (Ordre EMT/89/2026 art. 1). Past after 20 Dec: KEY_FACTS_REREAD_BY.
 */
function lastSundayBeforeChristmasFaq(locale: Locale): { question: string; answer: string } {
  const not20 = closedOn("2026-12-20");
  const where = {
    ca: not20.length ? `a Barcelona i a tots els municipis excepte a ${townList(not20, "ca")}` : "a Barcelona i a tots els municipis de Catalunya: cap ajuntament no l'ha canviat",
    es: not20.length ? `en Barcelona y en todos los municipios salvo en ${townList(not20, "es")}` : "en Barcelona y en todos los municipios de Cataluña: ningún ayuntamiento lo ha cambiado",
    en: not20.length ? `in Barcelona and every town except ${townList(not20, "en")}` : "in Barcelona and every town in Catalonia: no council has swapped it",
  }[locale];
  return {
    ca: { question: "Quin és l'últim diumenge amb botigues obertes abans de Nadal?", answer: `El diumenge 20 de desembre, ${where}. Després de Nadal, les botigues poden tornar a obrir el diumenge 27 de desembre i, ja el 2027, el diumenge 3 de gener. El 24 de desembre és feiner (horari habitual) i el 25 i el 26 són dies de tancament obligatori.` },
    es: { question: "¿Cuál es el último domingo con tiendas abiertas antes de Navidad?", answer: `El domingo 20 de diciembre, ${where}. Después de Navidad, las tiendas pueden volver a abrir el domingo 27 de diciembre y, ya en 2027, el domingo 3 de enero. El 24 de diciembre es laborable (horario habitual) y el 25 y el 26 son días de cierre obligatorio.` },
    en: { question: "What is the last Sunday shops open before Christmas?", answer: `Sunday 20 December, ${where}. After Christmas, shops may open again on Sunday 27 December and, in 2027, on Sunday 3 January. 24 December is a working day (usual hours) and 25 and 26 December are compulsory closing days.` },
  }[locale];
}

/** A FAQ question about Sunday 29 November (polling day): gone from 30 Nov. */
const IS_29N_QUESTION = /29 (de )?(novembre|noviembre|November)/;

/** The CA question whose answer lists the opening days left in 2026. */
const DAYS_LEFT_QUESTION = "Quins festius d'obertura comercial queden el 2026?";

/**
 * The FAQ as it reads in a phase of the 29N layer. `pre` is the live FAQ plus
 * the three rule questions after the two Sunday ones; from 30 Nov the
 * polling-day questions go, and the CA "quins festius queden" answer drops the
 * 29th (from 8 Dec, the 6th and the 8th too).
 */
export function shopsFaq(locale: Locale, phase: "pre" | "after" | "over"): { question: string; answer: string }[] {
  const items = COPY[locale].faq;
  const sundays = SUNDAYS_2026_FAQ[locale];
  const at = items.findIndex((item) => item.question === sundays[0]!.question) + sundays.length;
  const withRules = [...items.slice(0, at), ...SUNDAY_RULES_FAQ[locale], lastSundayBeforeChristmasFaq(locale), ...items.slice(at)];
  if (phase === "pre") return withRules;
  // "over" starts on 8 Dec itself: "after the bridge" keeps the answer right on the 8th too.
  const left = phase === "after" ? "el 6, 8, 13, 20 i 27 de desembre" : "després del pont de desembre, els diumenges 13, 20 i 27 de desembre";
  return withRules
    .filter((item) => !IS_29N_QUESTION.test(item.question))
    .map((item) =>
      item.question === DAYS_LEFT_QUESTION
        ? { question: item.question, answer: `A Barcelona i a la majoria de municipis, ${left}. Són dies en què les botigues poden obrir, no dies en què hagin d'obrir. ${TOWNS_NOV_DEC.length} municipis en canvien algun (són a la taula de dalt).` }
        : item,
    );
}

/**
 * 26 Nov 2026: under the table, the bridge's Monday hands on to the two pages
 * that own it (the 7 December date page lists the towns; the bridge guide has
 * the days to take off). Same facts as the Monday 7 row.
 */
function bridgeMondayLine(locale: Locale): string {
  const n = dec7LocalTowns().towns.length;
  const dec7 = datePath(locale, "2026-12-07");
  return {
    ca: `El dilluns 7 de desembre no és festiu a Catalunya (el festiu del pont és el dimarts 8): és festa local només a ${n} municipis, que són a [on és festiu el 7 de desembre](${dec7}); quins dies demanar per fer pont, a ${b2link("decemberBridge", "ca", "el pont de desembre del 2026, dia a dia")}.`,
    es: `El lunes 7 de diciembre no es festivo en Cataluña (el festivo del puente es el martes 8): es fiesta local solo en ${n} municipios, que están en [dónde es festivo el 7 de diciembre](${dec7}); qué días pedir para hacer puente, en ${b2link("decemberBridge", "es", "el puente de diciembre de 2026, día a día")}.`,
    en: `Monday 7 December is not a public holiday in Catalonia (the bridge's holiday is Tuesday the 8th): it is a local holiday in only ${n} towns, listed in [where 7 December is a holiday](${dec7}); which days to take off for a long weekend are in ${b2link("decemberBridge", "en", "the December 2026 bridge, day by day")}.`,
  }[locale];
}

function body(locale: Locale) {
  const t = COPY[locale];
  // 30 Oct 2026 (seasonal top-3 push): the strongest page of the December
  // cluster also links the lights and the December bridge.
  const christmas: Record<Locale, string> = {
    ca: `Si surts a comprar per Nadal, mira també ${b2link("christmas", "ca", "els mercats de Nadal de Catalunya i les seves dates")}, ${b2link("christmasBarcelona", "ca", "quan és l'encesa de llums de Nadal a Barcelona")} i ${b2link("decemberBridge", "ca", "quins dies són festius al pont de desembre")}. Per a les festes, també ${b2link("newYear", "ca", "Cap d'Any a Barcelona 2026: metro i què obre l'1 de gener")} i ${b2link("reis", "ca", "la Cavalcada de Reis 2027")}.`,
    es: `Si sales de compras por Navidad, mira también ${b2link("christmas", "es", "los mercados de Navidad de Cataluña y sus fechas")}, ${b2link("christmasBarcelona", "es", "cuándo es el encendido de luces de Navidad en Barcelona")} y ${b2link("decemberBridge", "es", "qué días son festivos en el puente de diciembre")}. Para las fiestas, también ${b2link("newYear", "es", "Nochevieja en Barcelona 2026: metro y qué abre el 1 de enero")} y ${b2link("reis", "es", "la Cabalgata de Reyes 2027")}.`,
    en: `If you are out Christmas shopping, see also ${b2link("christmas", "en", "Catalonia's Christmas markets and their dates")}, ${b2link("christmasBarcelona", "en", "when Barcelona switches on its Christmas lights")} and ${b2link("decemberBridge", "en", "which days are holidays over the December long weekend")}. For the holidays, see also ${b2link("newYear", "en", "New Year's Eve in Barcelona 2026: metro and what is open on 1 January")} and ${b2link("reis", "en", "the 2027 Three Kings parade")}.`,
  };
  const days = (isos: string[]) => (isos.length ? isos.map((iso) => weekdayDayMonth(iso, locale)).join(", ") : "—");
  // 27 Nov 2026 (ci-numero1, docs/SEO_EXPERIMENTS.md): key facts under the
  // lead; the general "¿Cuándo abren las tiendas los domingos?" section moves up
  // from below the 947-town table to right after the Christmas Sundays answer;
  // the polling-day stretches are `electionPhased` (content/election-phased.ts):
  // as live until 29 Nov, gone from 30 Nov, without a republish.
  const faqBlock = (phase: "pre" | "after" | "over") => faq(shopsFaq(locale, phase));
  return [
    phased([lead(shopsLead(locale, "pre"))], [lead(shopsLead(locale, "after"))], [lead(shopsLead(locale, "over"))]),
    callout("official", verifiedLine(locale, VERIFIED), `${t.note} ${FIND_YOUR_TOWN[locale]}`),
    keyFacts(KEY_FACTS[locale].title, KEY_FACTS[locale].items),
    ...h2(t.sundaysTitle),
    { type: "shopsSundays", scope: "catalonia" } as Block,
    { type: "shopsSundays", scope: "spainRest" } as Block,
    // 3 Dec 2026 (lot 34B): the same answer for every other region as a table (shops-spain-december.ts spainSundaysTable).
    ...spainSundaysTable(locale),
    ...sundaysYearBlocks(locale),
    ...h2(t.todayTitle),
    { type: "shopsToday" } as Block,
    ...h2(t.weeksTitle),
    table(t.weeksCaption, t.weeksHeaders, NEXT_WEEKS.map((row) => [row.day[locale], row.cat(locale), row.bcn(locale), row.basis[locale]]), t.weeksNote),
    ...paras(t.weeksAfter, bridgeMondayLine(locale), t.saintStephen),
    phased(paras(novemberSundays(locale)), []),
    ...h2(t.townsChristmasTitle, t.townsChristmasLead),
    { type: "shopsChristmas" } as Block,
    phased(h2(t.electionTitle, ...t.election), []),
    ...h2(t.townsTitle, t.townsLead),
    table(t.townsCaption, t.townsHeaders, TOWNS_NOV_DEC.map((row) => [row.town, days(row.closed), days(row.extra)]), t.townsNote),
    ...paras(t.townsSame),
    ...h2(t.mallsTitle, ...t.malls, t.mallsAreaLead),
    table(t.mallsAreaCaption, t.mallsAreaHeaders, mallsAreaRows(locale), t.mallsAreaNote),
    ...h2(t.alwaysTitle, ...t.always),
    list(...t.alwaysList),
    ...h2(t.nextTitle, ...t.next),
    table(t.nextCaption, t.nextHeaders, DAYS_2027.map(([day, why]) => [day[locale], why[locale]]), t.nextNote),
    ...h2(t.rulesTitle),
    list(...t.rules),
    ...paras(t.calendar),
    ...h2(t.bcnTitle, ...t.bcn),
    ...h2(t.salesTitle, ...t.sales),
    ...paras(christmas[locale]),
    phased([faqBlock("pre")], [faqBlock("after")], [faqBlock("over")]),
    ...b2Related(["christmas", "barcelonaHub", "markets", "hours", "barcelonaWinter"], locale),
  ];
}

export const SHOPS: B2Article = {
  key: "shops",
  entryKey: "guide-shops-open-holidays-catalonia",
  categoryKey: "public-services",
  sources: SOURCES,
  heroKey: "botigues-llums-nadal-barcelona",
  heroAlt: {
    ca: "Llums de Nadal blaves i blanques sobre un carrer comercial de Barcelona, de nit",
    es: "Luces de Navidad azules y blancas sobre una calle comercial de Barcelona, de noche",
    en: "Blue and white Christmas lights over a shopping street in Barcelona at night",
  },
  heroCaption: {
    ca: "Llums de Nadal en un carrer comercial de Barcelona.",
    es: "Luces de Navidad en una calle comercial de Barcelona.",
    en: "Christmas lights on a Barcelona shopping street.",
  },
  secondaryKey: "botigues-carrer-llums-nadal",
  secondaryAlt: {
    ca: "Carrer de Barcelona amb llums de Nadal en forma d'arbre i gent passejant",
    es: "Calle de Barcelona con luces de Navidad en forma de árbol y gente paseando",
    en: "A Barcelona street with tree-shaped Christmas lights and people walking",
  },
  secondaryCaption: {
    ca: "Llums de Nadal a Barcelona.",
    es: "Luces de Navidad en Barcelona.",
    en: "Christmas lights in Barcelona.",
  },
  verifiedAt: VERIFIED,
  publishedAt: "2026-10-19T12:00:00+02:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [locale, { ...META[locale], blocks: body(locale) }]),
  ) as B2Article["editions"],
};

export { META as SHOPS_META };

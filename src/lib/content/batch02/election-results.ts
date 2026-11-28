import type { Block } from "@/lib/content/blocks";
import type { Locale } from "@/lib/i18n/config";
import { hubPath } from "@/lib/programmatic/elections/paths";
import { ELECTION_NIGHT_RESULTS_SOURCE, ELECTION_NIGHT_RESULTS_URL, resultsNightLine } from "@/lib/programmatic/elections/results-night";

import { CONGRESS_NEXT_AFTER, onceSiteOpens, phased, resultsAfterLine } from "./election-after";
import {
  b2link,
  b2Related,
  callout,
  faq,
  h2,
  lead,
  verifiedLine,
  type B2Article,
  type B2Source,
} from "./shared";

/**
 * Election results in Catalonia since 1977: Congress and the Parliament of
 * Catalonia, each on one page that reads the Generalitat's open data live
 * (see `elections/history.ts`), so the tables gain the 29 November 2026
 * general election once the Generalitat publishes it, with no edit here.
 *
 * The prose states only what the data itself shows or what the BOE says;
 * percentages in the tables are computed from the counts. No commentary on
 * parties: the pages are a record, not an analysis.
 */

const VERIFIED = "2026-10-12";

/**
 * The Parliament page's seat-allocation section and 2024 turnout, checked
 * 11 Nov 2026 (curl + grep):
 * - Estatut 1979 (BOE-A-1979-30178), disposició transitòria 4a.2: "El
 *   Parlamento de Cataluña estará integrado por 135 Diputados [...] la
 *   circunscripción de Barcelona elegirá [...] un máximo de 85 Diputados. Las
 *   circunscripciones de Gerona, Lérida y Tarragona [...] 17, 15 y 18
 *   Diputados, respectivamente." Opening line: "En tanto una Ley de Cataluña
 *   no regule el procedimiento para las elecciones al Parlamento".
 * - Estatut 2006 (BOE-A-2006-13087), DT 2a: the 1979 DT 3a, 4a and 6a
 *   "mantienen, en lo que corresponda, la vigencia como regulación
 *   transitoria"; art. 56.2: the electoral law needs "mayoría de dos terceras
 *   partes"; art. 56.4: the President calls the election "quince días antes de
 *   la finalización de la legislatura", held "entre cuarenta y sesenta días
 *   después de la convocatoria".
 * - eleccions.gencat.cat, "Repartiment d'escons: llindar electoral i Llei
 *   d'Hondt": "En les eleccions al Parlament de Catalunya [...] és del 3% dels
 *   vots vàlids emesos per a cadascuna de les circumscripcions"; its home page
 *   lists only the 29N general election (no Parliament election called).
 * - Open data irrv-2mfc, id_eleccio A20241: electorate 5,754,952, voters
 *   3,183,137 (55.31%); seats by province 85/17/15/18 with electorates
 *   4,279,067 / 553,338 / 318,856 / 603,691 (50,342 / 32,549 / 21,257 /
 *   33,538 per seat, computed). A20211: 51.29%; A20171: 79.09%.
 */
const PARLIAMENT_VERIFIED = "2026-11-11";

/**
 * "When is the next Catalan election?" (25 Nov 2026, English page at 8.7 for
 * "next catalan election"; body only, logged in docs/SEO_EXPERIMENTS.md).
 * Re-read 25 Nov 2026 on boe.es, Estatut 2006 (BOE-A-2006-13087, consolidated
 * text, last update 28/12/2022):
 * - art. 56.1 "elegidos para un plazo de cuatro años";
 * - art. 56.4 "El Presidente o Presidenta de la Generalitat, quince días antes
 *   de la finalización de la legislatura, debe convocar las elecciones, que
 *   deben tener lugar entre cuarenta y sesenta días después de la
 *   convocatoria";
 * - art. 66 "La legislatura finaliza por expiración del mandato legal al
 *   cumplirse los cuatro años de la fecha de las elecciones. También puede
 *   finalizar anticipadamente si no tiene lugar la investidura del presidente
 *   o presidenta de la Generalitat, o por disolución anticipada, acordada por
 *   el presidente o presidenta de la Generalitat";
 * - art. 67.3 "Si una vez transcurridos dos meses desde la primera votación de
 *   investidura, ningún candidato o candidata es elegido, el Parlamento queda
 *   disuelto automáticamente y el Presidente o Presidenta de la Generalitat en
 *   funciones convoca elecciones de forma inmediata, que deben tener lugar
 *   entre cuarenta y sesenta días después de la convocatoria".
 * The date is our arithmetic, and the timetable is the LOREG's, not the
 * Statute's 15 days: Ley Orgánica 5/1985 (BOE-A-1985-11672), read 25 Nov 2026,
 * disposición adicional primera.2 applies "los siguientes artículos del Título
 * I [...] 1 al 42" to elections to the regional assemblies, and art. 42.2 says
 * that when the President does not use the power of early dissolution "los
 * decretos de convocatoria se expiden el día vigésimo quinto anterior a la
 * expiración del mandato de las respectivas Cámaras, y se publican al día
 * siguiente" and "señalan la fecha de las elecciones que habrán de celebrarse
 * el día quincuagésimo cuarto posterior a la convocatoria". Election 12 May
 * 2024 + 4 years = term ends 12 May 2028; decree issued 17 April 2028 (25th
 * day before), published 18 April, election on the 54th day after publication
 * = Sunday 11 June 2028 (same count as the 2010 election: published 5 October,
 * vote 28 November). Statute art. 56.4 only says 40 to 60 days after the call,
 * which 54 satisfies; its "15 days before" is not printed. Precedent check by
 * the head: Catalonia 2010. tests/en-pages-25nov-demand.test.ts recomputes the
 * date. "No election called" is a statement that goes stale the day a snap
 * election is called: the guard test fails from PARLIAMENT_NEXT_REREAD_BY.
 */
export const PARLIAMENT_NEXT_REREAD_BY = "2026-12-23";

/**
 * The 29 November 2026 results, first thing after the lead (Congress page
 * only). 13 Nov 2026 (body only, logged in docs/SEO_EXPERIMENTS.md, "13 Nov
 * 2026 — 29N results night"): the shared results-night line (when, who,
 * provisional vs official; the official link once the switch in
 * elections/results-night.ts is set), then the night guide and the town pages.
 */
/** The guide's own link sentence under the 29N paragraph, the same before and after the vote. */
const NIGHT_TAIL: Record<Locale, string> = {
  ca: `Més detalls: ${b2link("electionNight", "ca", "a quina hora surten i com és l'escrutini provisional")}; per municipis, els [resultats electorals de cada municipi](${hubPath("ca")}).`,
  es: `Más detalles: ${b2link("electionNight", "es", "a qué hora salen y cómo es el escrutinio provisional")}; por municipios, los [resultados electorales de cada municipio](${hubPath("es")}).`,
  en: `More: ${b2link("electionNight", "en", "when they come out and how the provisional count works")}; town by town, the [election results in each Catalan town](${hubPath("en")}).`,
};

const NIGHT: Record<Locale, string> = {
  ca: `${resultsNightLine("ca")} Més detalls: ${b2link("electionNight", "ca", "a quina hora surten i com és l'escrutini provisional")}; per municipis, els [resultats electorals de cada municipi](${hubPath("ca")}).`,
  es: `${resultsNightLine("es")} Más detalles: ${b2link("electionNight", "es", "a qué hora salen y cómo es el escrutinio provisional")}; por municipios, los [resultados electorales de cada municipio](${hubPath("es")}).`,
  en: `${resultsNightLine("en")} More: ${b2link("electionNight", "en", "when they come out and how the provisional count works")}; town by town, the [election results in each Catalan town](${hubPath("en")}).`,
};

const DATA_SOURCES: B2Source[] = [
  { name: "Processos electorals — vots", url: "https://analisi.transparenciacatalunya.cat/d/ntc4-rnwr", publisher: "Generalitat de Catalunya. Departament de la Presidència" },
  { name: "Processos electorals — participació", url: "https://analisi.transparenciacatalunya.cat/d/irrv-2mfc", publisher: "Generalitat de Catalunya. Departament de la Presidència" },
  { name: "Processos electorals — convocatòries", url: "https://analisi.transparenciacatalunya.cat/d/tgns-3xuy", publisher: "Generalitat de Catalunya. Departament de la Presidència" },
];

type Meta = { path: string; title: string; seoTitle: string; seoDescription: string; excerpt: string };
type T = {
  lead: string;
  readTitle: string;
  read: string[];
  nextTitle: string;
  next: string;
  faq: { question: string; answer: string }[];
  note: string;
  /** Parliament only: how the seats are allocated (Statute + gencat). */
  seats?: { title: string; text: string[] };
};

function body(kind: "congress" | "parliament", t: T, locale: Locale): Block[] {
  return [
    lead(t.lead),
    // 24 Nov 2026: from 30 Nov the paragraph is past tense (election-after.ts); the pre text is what it always was.
    ...(kind === "congress"
      ? [
          phased(
            // 27 Nov 2026: the results site is named from now and linked only from Sat 28 Nov, when it opens.
            [onceSiteOpens([{ type: "paragraph", text: NIGHT[locale] } as Block], [{ type: "paragraph", text: `${resultsNightLine(locale, ELECTION_NIGHT_RESULTS_URL, "eve")} ${NIGHT_TAIL[locale]}` } as Block])],
            [{ type: "paragraph", text: resultsAfterLine(locale, "after", ELECTION_NIGHT_RESULTS_URL, NIGHT_TAIL[locale]) } as Block],
            [{ type: "paragraph", text: resultsAfterLine(locale, "over", ELECTION_NIGHT_RESULTS_URL, NIGHT_TAIL[locale]) } as Block],
          ),
        ]
      : []),
    callout("official", verifiedLine(locale, kind === "parliament" ? PARLIAMENT_VERIFIED : VERIFIED), t.note),
    { type: "electionHistory", kind } as Block,
    ...h2(t.readTitle, ...t.read),
    ...(t.seats ? h2(t.seats.title, ...t.seats.text) : []),
    ...(kind === "congress"
      ? [phased(h2(t.nextTitle, t.next), h2(CONGRESS_NEXT_AFTER[locale].title, CONGRESS_NEXT_AFTER[locale].text))]
      : h2(t.nextTitle, t.next)),
    faq(t.faq),
    ...b2Related(kind === "congress" ? ["electionNight", "voting", "mesa", "parliamentResults", "municipalResults"] : ["voting", "mesa", "congressResults", "municipalResults"], locale),
  ];
}

/* ========================================================================== */
/* Congress                                                                   */
/* ========================================================================== */

const CONGRESS_META: Record<Locale, Meta> = {
  ca: {
    path: "guies/resultats-eleccions-generals-catalunya",
    title: "Resultats de les eleccions generals a Catalunya des del 1977",
    seoTitle: "Resultats eleccions generals a Catalunya des del 1977",
    seoDescription:
      "Vots, percentatge i escons de cada candidatura a Catalunya a les eleccions al Congrés des del 1977, i la participació, amb dades obertes oficials.",
    excerpt: "Tots els resultats de les eleccions al Congrés a Catalunya des del 1977: vots, escons i participació, llegits de les dades oficials.",
  },
  es: {
    path: "guias/resultados-elecciones-generales-cataluna",
    title: "Resultados de las elecciones generales en Cataluña desde 1977",
    seoTitle: "Resultados elecciones generales en Cataluña desde 1977",
    seoDescription:
      "Votos, porcentaje y escaños de cada candidatura en Cataluña en las elecciones al Congreso desde 1977, y la participación, con datos abiertos oficiales.",
    excerpt: "Todos los resultados de las elecciones al Congreso en Cataluña desde 1977: votos, escaños y participación, leídos de los datos oficiales.",
  },
  en: {
    path: "guides/general-election-results-catalonia",
    title: "General election results in Catalonia since 1977",
    seoTitle: "Spanish general election results in Catalonia since 1977",
    seoDescription:
      "Votes, share and seats for every list in Catalonia at every Congress election since 1977, and turnout, from the Generalitat's open election data.",
    excerpt: "Every Congress election result in Catalonia since 1977: votes, seats and turnout, read from the official data.",
  },
};

const CONGRESS_COPY: Record<Locale, T> = {
  en: {
    lead: "Every general election since 1977, as it went in Catalonia: votes and seats for each list that won a seat, and turnout. The tables read the Generalitat's open election data directly, so they update when new results are published.",
    readTitle: "How to read the tables",
    read: [
      "Catalonia votes as four provinces, and seats are won province by province, which is why a list can take more seats than another with fewer votes across Catalonia. Today Catalonia elects 48 of the 350 deputies: Barcelona 32, Girona 6, Tarragona 6 and Lleida 4. In earlier elections the total was 46 or 47.",
      "Turnout is voters over the electorate, and each list's share is its votes over the valid votes; both are computed from the counts rather than copied from the source.",
    ],
    nextTitle: "The next one: 29 November 2026",
    next: "The next general election is on Sunday 29 November 2026. Its results will appear here once the Generalitat adds them to its open data; the official provisional count on election night is published by the Ministry of the Interior.",
    faq: [
      { question: "How many deputies does Catalonia elect?", answer: "48 of the 350 in the Congress of Deputies: Barcelona 32, Girona 6, Tarragona 6 and Lleida 4." },
      { question: "What was the turnout in Catalonia in the 2023 general election?", answer: "About 62.7%, computed from the Generalitat's data: voters over the electorate." },
      { question: "Where do these results come from?", answer: "From the Generalitat de Catalunya's open election data, which covers every election in Catalonia since 1977." },
    ],
    note: "The tables are read live from the Generalitat's open data.",
  },
  es: {
    lead: "Todas las elecciones generales desde 1977 tal como fueron en Cataluña: votos y escaños de cada candidatura que obtuvo representación, y la participación. Las tablas leen directamente los datos electorales abiertos de la Generalitat, así que se actualizan cuando se publican nuevos resultados.",
    readTitle: "Cómo leer las tablas",
    read: [
      "Cataluña vota en cuatro provincias y los escaños se reparten provincia a provincia, por eso una candidatura puede sacar más escaños que otra con menos votos en toda Cataluña. Hoy Cataluña elige 48 de los 350 diputados: Barcelona 32, Girona 6, Tarragona 6 y Lleida 4. En elecciones anteriores el total fue 46 o 47.",
      "La participación es votantes sobre censo, y el porcentaje de cada candidatura, sus votos sobre los votos válidos; los dos se calculan a partir de los recuentos, no se copian de la fuente.",
    ],
    nextTitle: "Las próximas: 29 de noviembre de 2026",
    next: "Las próximas elecciones generales son el domingo 29 de noviembre de 2026. Sus resultados aparecerán aquí cuando la Generalitat los incorpore a sus datos abiertos; el escrutinio provisional oficial de la noche electoral lo publica el Ministerio del Interior.",
    faq: [
      { question: "¿Cuántos diputados elige Cataluña?", answer: "48 de los 350 del Congreso de los Diputados: Barcelona 32, Girona 6, Tarragona 6 y Lleida 4." },
      { question: "¿Qué participación hubo en Cataluña en las generales de 2023?", answer: "Alrededor del 62,7 %, calculada con los datos de la Generalitat: votantes sobre censo." },
      { question: "¿De dónde salen estos resultados?", answer: "De los datos electorales abiertos de la Generalitat de Catalunya, que cubren todas las elecciones en Cataluña desde 1977." },
    ],
    note: "Las tablas se leen en directo de los datos abiertos de la Generalitat.",
  },
  ca: {
    lead: "Totes les eleccions generals des del 1977 tal com van anar a Catalunya: vots i escons de cada candidatura que va obtenir representació, i la participació. Les taules llegeixen directament les dades electorals obertes de la Generalitat, així que s'actualitzen quan es publiquen resultats nous.",
    readTitle: "Com llegir les taules",
    read: [
      "Catalunya vota en quatre províncies i els escons es reparteixen província a província, per això una candidatura pot treure més escons que una altra amb menys vots a tot Catalunya. Avui Catalunya escull 48 dels 350 diputats: Barcelona 32, Girona 6, Tarragona 6 i Lleida 4. En eleccions anteriors el total va ser 46 o 47.",
      "La participació és votants sobre cens, i el percentatge de cada candidatura, els seus vots sobre els vots vàlids; tots dos es calculen a partir dels recomptes, no es copien de la font.",
    ],
    nextTitle: "Les properes: 29 de novembre de 2026",
    next: "Les properes eleccions generals són el diumenge 29 de novembre de 2026. Els resultats apareixeran aquí quan la Generalitat els incorpori a les seves dades obertes; l'escrutini provisional oficial de la nit electoral el publica el Ministeri de l'Interior.",
    faq: [
      { question: "Quants diputats escull Catalunya?", answer: "48 dels 350 del Congrés dels Diputats: Barcelona 32, Girona 6, Tarragona 6 i Lleida 4." },
      { question: "Quina participació hi va haver a Catalunya a les generals del 2023?", answer: "Al voltant del 62,7 %, calculada amb les dades de la Generalitat: votants sobre cens." },
      { question: "D'on surten aquests resultats?", answer: "De les dades electorals obertes de la Generalitat de Catalunya, que cobreixen totes les eleccions a Catalunya des del 1977." },
    ],
    note: "Les taules es llegeixen en directe de les dades obertes de la Generalitat.",
  },
};

export const CONGRESS_RESULTS: B2Article = {
  key: "congressResults",
  entryKey: "guide-general-election-results-catalonia",
  categoryKey: "public-services",
  sources: [
    ...DATA_SOURCES,
    { name: "Real Decreto 806/2026 (convocatoria y escaños por provincia)", url: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20742", publisher: "Boletín Oficial del Estado" },
    { name: "Ley Orgánica 5/1985, del Régimen Electoral General (arts. 88 y 98: cierre de la votación e información provisional de resultados)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672", publisher: "Boletín Oficial del Estado" },
    { name: "Calendario electoral, elecciones generales 2026 (escrutinio general 4-7 de diciembre)", url: "https://www.juntaelectoralcentral.es/cs/jec/documentos/eg2026_calendario.pdf", publisher: "Junta Electoral Central" },
    // 27 Nov 2026: the note that names the results site, not the site itself (closed until Sat 28 Nov; the body links it from then).
    ...(ELECTION_NIGHT_RESULTS_URL && ELECTION_NIGHT_RESULTS_SOURCE ? [{ name: "Una web y una app facilitarán el seguimiento en tiempo real de los resultados electorales del 29N (nota de 26.11.2026)", url: ELECTION_NIGHT_RESULTS_SOURCE, publisher: "Ministerio del Interior" }] : []),
  ],
  heroKey: "congres-hemicicle-sostre",
  heroAlt: {
    ca: "El sostre pintat de l'hemicicle del Congrés dels Diputats",
    es: "El techo pintado del hemiciclo del Congreso de los Diputados",
    en: "The painted ceiling of the Congress of Deputies chamber",
  },
  heroCaption: {
    ca: "L'hemicicle del Congrés, on Catalunya té 48 dels 350 escons.",
    es: "El hemiciclo del Congreso, donde Cataluña tiene 48 de los 350 escaños.",
    en: "The Congress chamber, where Catalonia holds 48 of the 350 seats.",
  },
  secondaryKey: "senat-palau-passadis",
  secondaryAlt: {
    ca: "Un passadís del Palau del Senat a Madrid",
    es: "Un pasillo del Palacio del Senado en Madrid",
    en: "A corridor in the Senate palace in Madrid",
  },
  secondaryCaption: {
    ca: "El Senat: cada província catalana n'escull quatre senadors.",
    es: "El Senado: cada provincia catalana elige cuatro senadores.",
    en: "The Senate: each Catalan province elects four senators.",
  },
  verifiedAt: VERIFIED,
  publishedAt: "2026-10-12T23:00:00+02:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [
      locale,
      { ...CONGRESS_META[locale], blocks: body("congress", CONGRESS_COPY[locale], locale) },
    ]),
  ) as B2Article["editions"],
};

/* ========================================================================== */
/* Parliament of Catalonia                                                    */
/* ========================================================================== */

const PARLIAMENT_META: Record<Locale, Meta> = {
  ca: {
    path: "guies/resultats-eleccions-parlament-catalunya",
    title: "Resultats de les eleccions al Parlament de Catalunya des del 1980",
    seoTitle: "Resultats eleccions al Parlament de Catalunya des del 1980",
    seoDescription:
      "Vots, percentatge i escons de cada candidatura a les eleccions al Parlament de Catalunya des del 1980, i la participació, amb dades obertes oficials.",
    excerpt: "Tots els resultats de les eleccions al Parlament de Catalunya des del 1980: vots, escons i participació, llegits de les dades oficials.",
  },
  es: {
    path: "guias/resultados-elecciones-parlament-cataluna",
    title: "Resultados de las elecciones al Parlament de Catalunya desde 1980",
    seoTitle: "Resultados elecciones al Parlament de Catalunya desde 1980",
    seoDescription:
      "Votos, porcentaje y escaños de cada candidatura en las elecciones al Parlament de Catalunya desde 1980, y la participación, con datos abiertos oficiales.",
    excerpt: "Todos los resultados de las elecciones al Parlament de Catalunya desde 1980: votos, escaños y participación, leídos de los datos oficiales.",
  },
  en: {
    path: "guides/catalan-parliament-election-results",
    title: "Catalan Parliament election results since 1980",
    seoTitle: "Catalan Parliament election results since 1980",
    seoDescription:
      "Votes, share and seats for every list at every election to the Parliament of Catalonia since 1980, and turnout, from the Generalitat's open election data.",
    excerpt: "Every Parliament of Catalonia election result since 1980: votes, seats and turnout, read from the official data.",
  },
};

const PARLIAMENT_COPY: Record<Locale, T> = {
  en: {
    lead: "Every election to the Parliament of Catalonia since the first one in 1980: votes and seats for each list that won a seat, and turnout. The tables read the Generalitat's open election data directly.",
    readTitle: "How to read the tables",
    read: [
      "The Parliament has 135 seats, elected in four constituencies, the provinces, so seats follow the vote province by province rather than across Catalonia as a whole.",
      "Turnout is voters over the electorate, and each list's share is its votes over the valid votes; both are computed from the counts.",
    ],
    seats: {
      title: "How the 135 seats are shared out",
      text: [
        "Barcelona elects 85 deputies, Tarragona 18, Girona 17 and Lleida 15. The split comes from the fourth transitional provision of the 1979 Statute, which applies until a law of Catalonia regulates elections to the Parliament; the 2006 Statute keeps it in force, and a Catalan electoral law would need a two-thirds majority of the chamber.",
        "Within each province a list needs at least 3% of the valid votes to take part in the share-out, and seats are then allocated by the D'Hondt rule. Because seats are fixed per province, the electorate behind each seat differs: in 2024 it was about 50,300 voters per seat in Barcelona, 33,500 in Tarragona, 32,500 in Girona and 21,300 in Lleida (electorate divided by seats).",
      ],
    },
    nextTitle: "When is the next Catalan election?",
    next: "No election to the Parliament of Catalonia has been called (checked on 25 November 2026); the last one was on 12 May 2024. The Statute of Autonomy gives the Parliament a four-year term counted from the date of the election, so a full term ends on 12 May 2028. By our calculation the election would then be held on Sunday 11 June 2028: the decree is issued 25 days before the term ends (17 April), published the next day, and the election is held on the 54th day after its publication (electoral law, article 42.2, which applies to regional parliaments through its additional provision 1.2; the Statute, article 56.4, allows 40 to 60 days). It can come sooner: the President can dissolve the Parliament early, and if no president has been elected two months after the first investiture vote, the Parliament is dissolved automatically and the election is called at once (Statute, articles 66 and 67.3).",
    faq: [
      { question: "How many seats does the Parliament of Catalonia have?", answer: "135, elected in the four provinces: Barcelona 85, Tarragona 18, Girona 17 and Lleida 15." },
      { question: "What was the turnout at the 2024 Catalan election?", answer: "55.3%: 3,183,137 voters out of an electorate of 5,754,952, from the Generalitat's data. It was 51.3% in 2021 and 79.1% in 2017." },
      { question: "When was the last Catalan election?", answer: "On 12 May 2024." },
      { question: "When is the next Catalan election?", answer: "None has been called yet. By our calculation a full four-year term from the 12 May 2024 election would put the next one on Sunday 11 June 2028 (decree 17 April, election 54 days after its publication); the President can bring it forward by dissolving the Parliament." },
      { question: "How often are Catalan elections held?", answer: "Every four years at most: the Statute of Autonomy sets a four-year term from the election date, which an early dissolution can cut short. The last three were on 21 December 2017, 14 February 2021 and 12 May 2024." },
    ],
    note: "The tables are read live from the Generalitat's open data.",
  },
  es: {
    lead: "Todas las elecciones al Parlament de Catalunya desde las primeras, en 1980: votos y escaños de cada candidatura que obtuvo representación, y la participación. Las tablas leen directamente los datos electorales abiertos de la Generalitat.",
    readTitle: "Cómo leer las tablas",
    read: [
      "El Parlament tiene 135 escaños, elegidos en cuatro circunscripciones, las provincias, así que los escaños siguen el voto provincia a provincia y no en el conjunto de Cataluña.",
      "La participación es votantes sobre censo, y el porcentaje de cada candidatura, sus votos sobre los votos válidos; los dos se calculan a partir de los recuentos.",
    ],
    seats: {
      title: "Cómo se reparten los 135 escaños",
      text: [
        "Barcelona elige 85 diputados, Tarragona 18, Girona 17 y Lleida 15. El reparto viene de la disposición transitoria cuarta del Estatuto de 1979, que se aplica «en tanto una Ley de Cataluña no regule el procedimiento para las elecciones al Parlamento»; el Estatuto de 2006 la mantiene vigente, y una ley electoral catalana necesitaría una mayoría de dos tercios de la cámara.",
        "En cada provincia, una candidatura necesita al menos el 3 % de los votos válidos para entrar en el reparto, y los escaños se asignan con la regla D'Hondt. Como los escaños están fijados por provincia, el censo que hay detrás de cada escaño cambia: en 2024 eran unos 50.300 electores por escaño en Barcelona, 33.500 en Tarragona, 32.500 en Girona y 21.300 en Lleida (censo dividido por escaños).",
      ],
    },
    nextTitle: "¿Cuándo son las próximas elecciones catalanas?",
    next: "No hay ninguna elección al Parlament de Catalunya convocada (comprobado el 25 de noviembre de 2026); las últimas fueron el 12 de mayo de 2024. El Estatuto de Autonomía da al Parlament una legislatura de cuatro años contados desde la fecha de las elecciones, así que una legislatura completa acaba el 12 de mayo de 2028. Según nuestro cálculo, las elecciones serían entonces el domingo 11 de junio de 2028: el decreto se expide 25 días antes de que acabe el mandato (el 17 de abril), se publica al día siguiente y las elecciones se celebran el día 54 posterior a su publicación (ley electoral, artículo 42.2, que se aplica a los parlamentos autonómicos por su disposición adicional primera.2; el Estatuto, artículo 56.4, admite de 40 a 60 días). Pueden llegar antes: el presidente puede disolver el Parlament de forma anticipada, y si pasados dos meses de la primera votación de investidura no hay presidente elegido, el Parlament queda disuelto automáticamente y se convocan elecciones de inmediato (Estatuto, artículos 66 y 67.3).",
    faq: [
      { question: "¿Cuántos escaños tiene el Parlament de Catalunya?", answer: "135, elegidos en las cuatro provincias: Barcelona 85, Tarragona 18, Girona 17 y Lleida 15." },
      { question: "¿Qué participación hubo en las elecciones catalanas de 2024?", answer: "El 55,3 %: 3.183.137 votantes de un censo de 5.754.952, según los datos de la Generalitat. En 2021 fue el 51,3 % y en 2017, el 79,1 %." },
      { question: "¿Cuándo fueron las últimas elecciones catalanas?", answer: "El 12 de mayo de 2024." },
      { question: "¿Cuándo son las próximas elecciones catalanas?", answer: "Todavía no hay ninguna convocada. Según nuestro cálculo, una legislatura completa de cuatro años desde las elecciones del 12 de mayo de 2024 situaría las próximas el domingo 11 de junio de 2028 (decreto el 17 de abril, elecciones 54 días después de su publicación); el presidente puede adelantarlas disolviendo el Parlament." },
      { question: "¿Cada cuánto hay elecciones catalanas?", answer: "Como máximo cada cuatro años: el Estatuto de Autonomía fija una legislatura de cuatro años desde la fecha de las elecciones, que una disolución anticipada puede acortar. Las tres últimas fueron el 21 de diciembre de 2017, el 14 de febrero de 2021 y el 12 de mayo de 2024." },
    ],
    note: "Las tablas se leen en directo de los datos abiertos de la Generalitat.",
  },
  ca: {
    lead: "Totes les eleccions al Parlament de Catalunya des de les primeres, el 1980: vots i escons de cada candidatura que va obtenir representació, i la participació. Les taules llegeixen directament les dades electorals obertes de la Generalitat.",
    readTitle: "Com llegir les taules",
    read: [
      "El Parlament té 135 escons, escollits en quatre circumscripcions, les províncies, així que els escons segueixen el vot província a província i no al conjunt de Catalunya.",
      "La participació és votants sobre cens, i el percentatge de cada candidatura, els seus vots sobre els vots vàlids; tots dos es calculen a partir dels recomptes.",
    ],
    seats: {
      title: "Com es reparteixen els 135 escons",
      text: [
        "Barcelona escull 85 diputats, Tarragona 18, Girona 17 i Lleida 15. El repartiment ve de la disposició transitòria quarta de l'Estatut del 1979, que s'aplica mentre una llei de Catalunya no reguli el procediment per a les eleccions al Parlament; l'Estatut del 2006 la manté vigent, i una llei electoral catalana necessitaria una majoria de dos terços de la cambra.",
        "A cada província, una candidatura necessita com a mínim el 3 % dels vots vàlids per entrar al repartiment, i els escons s'assignen amb la regla D'Hondt. Com que els escons estan fixats per província, el cens que hi ha darrere de cada escó canvia: el 2024 eren uns 50.300 electors per escó a Barcelona, 33.500 a Tarragona, 32.500 a Girona i 21.300 a Lleida (cens dividit per escons).",
      ],
    },
    nextTitle: "Quan són les properes eleccions catalanes?",
    next: "No hi ha cap elecció al Parlament de Catalunya convocada (comprovat el 25 de novembre de 2026); les últimes van ser el 12 de maig de 2024. L'Estatut d'Autonomia dona al Parlament una legislatura de quatre anys comptats des de la data de les eleccions, així que una legislatura completa acaba el 12 de maig de 2028. Segons el nostre càlcul, les eleccions serien llavors el diumenge 11 de juny de 2028: el decret s'expedeix 25 dies abans que acabi el mandat (el 17 d'abril), es publica l'endemà i les eleccions se celebren el dia 54 posterior a la publicació (llei electoral, article 42.2, que s'aplica als parlaments autonòmics per la seva disposició addicional primera.2; l'Estatut, article 56.4, admet de 40 a 60 dies). Poden arribar abans: el president pot dissoldre el Parlament anticipadament, i si passats dos mesos de la primera votació d'investidura no hi ha president escollit, el Parlament queda dissolt automàticament i es convoquen eleccions de seguida (Estatut, articles 66 i 67.3).",
    faq: [
      { question: "Quants escons té el Parlament de Catalunya?", answer: "135, escollits a les quatre províncies: Barcelona 85, Tarragona 18, Girona 17 i Lleida 15." },
      { question: "Quina participació hi va haver a les eleccions catalanes del 2024?", answer: "El 55,3 %: 3.183.137 votants d'un cens de 5.754.952, segons les dades de la Generalitat. El 2021 va ser el 51,3 % i el 2017, el 79,1 %." },
      { question: "Quan van ser les últimes eleccions catalanes?", answer: "El 12 de maig de 2024." },
      { question: "Quan són les properes eleccions catalanes?", answer: "Encara no n'hi ha cap de convocada. Segons el nostre càlcul, una legislatura completa de quatre anys des de les eleccions del 12 de maig de 2024 situaria les properes el diumenge 11 de juny de 2028 (decret el 17 d'abril, eleccions 54 dies després de publicar-lo); el president les pot avançar dissolent el Parlament." },
      { question: "Cada quant hi ha eleccions catalanes?", answer: "Com a màxim cada quatre anys: l'Estatut d'Autonomia fixa una legislatura de quatre anys des de la data de les eleccions, que una dissolució anticipada pot escurçar. Les tres últimes van ser el 21 de desembre de 2017, el 14 de febrer de 2021 i el 12 de maig de 2024." },
    ],
    note: "Les taules es llegeixen en directe de les dades obertes de la Generalitat.",
  },
};

export const PARLIAMENT_RESULTS: B2Article = {
  key: "parliamentResults",
  entryKey: "guide-catalan-parliament-election-results",
  categoryKey: "public-services",
  sources: [
    ...DATA_SOURCES,
    { name: "Estatut d'Autonomia de Catalunya (arts. 56 i 66, disposició transitòria segona)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-13087", publisher: "Boletín Oficial del Estado" },
    { name: "Estatut d'Autonomia de Catalunya de 1979 (disposició transitòria quarta)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1979-30178", publisher: "Boletín Oficial del Estado" },
    { name: "Repartiment d'escons: llindar electoral i Llei d'Hondt", url: "https://eleccions.gencat.cat/ca/informacio-electoral/preguntes-frequents/el-repartiment-descons-llindar-electoral-i-llei-dhondt", publisher: "Generalitat de Catalunya" },
  ],
  heroKey: "parlament-sala-de-plens",
  heroAlt: {
    ca: "La Sala de Plens del Parlament de Catalunya, amb els escons vermells i les làmpades",
    es: "La Sala de Plenos del Parlament de Catalunya, con los escaños rojos y las lámparas",
    en: "The plenary chamber of the Parliament of Catalonia, with its red seats and chandeliers",
  },
  heroCaption: {
    ca: "La Sala de Plens: 135 escons.",
    es: "La Sala de Plenos: 135 escaños.",
    en: "The plenary chamber: 135 seats.",
  },
  secondaryKey: "parlament-palau-ciutadella",
  secondaryAlt: {
    ca: "La façana del Palau del Parlament al parc de la Ciutadella de Barcelona",
    es: "La fachada del Palacio del Parlament en el parque de la Ciutadella de Barcelona",
    en: "The front of the Parliament building in Barcelona's Parc de la Ciutadella",
  },
  secondaryCaption: {
    ca: "El Palau del Parlament, al parc de la Ciutadella.",
    es: "El Palacio del Parlament, en el parque de la Ciutadella.",
    en: "The Parliament building in the Parc de la Ciutadella.",
  },
  verifiedAt: PARLIAMENT_VERIFIED,
  publishedAt: "2026-10-12T23:00:00+02:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [
      locale,
      { ...PARLIAMENT_META[locale], blocks: body("parliament", PARLIAMENT_COPY[locale], locale) },
    ]),
  ) as B2Article["editions"],
};

export { CONGRESS_META, PARLIAMENT_META };

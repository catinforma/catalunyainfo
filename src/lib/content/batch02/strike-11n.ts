// 28 Nov 2026: MERGED into the strike hubs (strikes-merged.ts). These URLs answer a permanent redirect (migration/redirects.csv),
// are never published or linked again, and the publish groups that sent them out are gone. The module stays as the record
// whose facts the hubs' past-strikes sections read (and its tests); the `?only=` instructions below are historical.
import { NEWS_ALERTS, nextDateLinks } from "@/lib/alerts/news-alerts";
import type { Block } from "@/lib/content/blocks";
import { TRAINS } from "@/lib/content/features/trains";
import { PATHS as TOOL_PATHS } from "@/lib/content/home-tools";
import { SCHOOL_SOURCE, SCHOOL_YEARS } from "@/lib/content/school/calendar";
import type { Locale } from "@/lib/i18n/config";
import { hubPath as rodaliesHub } from "@/lib/programmatic/rodalies/paths";

import { dateYear, dayDate } from "./festive";
import {
  b2Related,
  b2link,
  callout,
  faq,
  h2,
  h3,
  keyFacts,
  languageLinks,
  lead,
  list,
  paras,
  table,
  verifiedLine,
  type B2Article,
  type B2Key,
  type B2Source,
} from "./shared";
import { strike11nCityLinks } from "./strike-11n-city-paths";
import { sourcesCheckedLine } from "./strike-citable";
import { STRIKES, STRIKE_URLS, checkedOn, isUpcoming } from "./strikes";
import { caAl, caDel, caEl } from "@/lib/programmatic/holidays/format";

/**
 * "Vaga general 11 de novembre": a page of its own for the 11 November 2026
 * general strike, beside the evergreen strikes hub (`strikes.ts`), so that a
 * title in the searched words is indexed before the day. The hub carries one
 * dated section per strike; this page carries the 11N detail sector by sector.
 *
 * Every fact was read on 29 Oct 2026 on the organisers' own pages (ccoo.es,
 * 11n.cat for CCOO de Catalunya, ugt.es, ugt.cat, cgtcatalunya.cat,
 * sindicat.net for USTEC·STEs), the BOE (Constitution art. 28.2, RDL 17/1977),
 * the DOGC (Ordres EMT/38/2024, EMT/201/2024, EDF/66/2026), the Departament
 * d'Empresa i Treball (strikes FAQ and its list of strikes with minimum
 * services) and the operators' notice pages (fact pack:
 * research_notes/x10/strike-11n-factpack.md). On that day no minimum services
 * had been published for 11 November anywhere.
 *
 * Re-checked on 30 Oct 2026: the Departament d'Empresa i Treball's list of
 * strikes with minimum services (e-Tauler) had no 11N order; Rodalies, TMB and
 * FGC had no 11N notice; 11n.cat still gave no demonstration time or place.
 * Added that day: SEMAF's Renfe drivers' strikes on 10 Nov (full stoppage)
 * and 12 Nov (partial stoppages), from SEMAF's notice nº 2026-51, and the
 * doctors' indefinite strike since 28 Oct (Metges de Catalunya), from the
 * Generalitat's order of 22 Oct; both also sit in the strikes hub.
 *
 * Re-checked on the evening of 30 Oct 2026: still no 11N order in the DOGC
 * (up to núm. 9784, 30 Oct) or on Treball's e-Tauler list (newest 23 Oct), no
 * 11N resolution on the Ministry of Transport's rail or air lists, no notice at
 * Rodalies, Renfe, TMB or FGC, and neither 11n.cat nor ugt.cat gives a
 * demonstration time or place. The doctors' order is now cited by its DOGC
 * number (Ordre EMT/209/2026), and Ouigo's minimum services by the Ministry's
 * own resolution of 27 Oct.
 *
 * Re-checked on the evening of 2 Nov 2026: still no 11N order in the DOGC
 * (núm. 9785, 2 Nov) or on Treball's list (newest entry 2 Nov, a hospital
 * A&E strike at Parc de Salut Mar), no 11N resolution on the Ministry of
 * Transport's rail or air lists, no notice at Rodalies, TMB or FGC; 11n.cat,
 * ugt.cat and cgtcatalunya.cat give no demonstration time or place (CGT's
 * central rally of 30 Oct was a pre-strike event). SEMAF's notice nº 2026-52
 * of 2 Nov keeps the Renfe strikes of 10 and 12 Nov, still without hours.
 * Metges de Catalunya has announced no end to the doctors' strike.
 *
 * Re-checked on the afternoon of 3 Nov 2026 (research_notes/x10/strikes-hub-factpack-2026-11-03.md):
 * still no 11N order in the DOGC (núm. 9786, 3 Nov: only Ordre EMT/215/2026,
 * Parc de Salut Mar) or on Treball's list (newest entry 2 Nov), no 11N
 * resolution on the Ministry of Transport's rail or air lists, no notice at
 * Rodalies, TMB or FGC; SEMAF's newest notice is still nº 2026-52 (2 Nov).
 * 11n.cat, ugt.cat, ccoo.cat and cgtcatalunya.cat give no demonstration time
 * or place. Added: the central Barcelona demonstration, 17.30 h from the
 * Jardinets de Gràcia, from the Sindicat de Llogateres de Catalunya's own
 * notice of 20 Oct (announced with the unitary campaign Viure Ens Costa la
 * Vida and the Taula Sindical de Catalunya). The tenants' union is one of
 * the organisers: the Sindicato de Inquilinas presented the strike with CCOO
 * and UGT (CCOO, 19 Oct), and the Sindicat de Llogateres' spokesperson spoke
 * at the unitary 11N assembly in Cornellà with CCOO and UGT (CCOO, 2 Nov).
 * It is printed as theirs, beside CCOO's and UGT's own lines, which still
 * name no time or place. The CA title now carries the searched words
 * ("vaga general 11 novembre", "vaga 11 novembre 2026"); the descriptions
 * name the services; a language line follows the key facts.
 *
 * Left out on purpose: any demonstration time or place that only the press
 * gives (CCOO's or UGT's joining the Jardinets march, other towns), any
 * minimum-service figure for 11N, anything about taxis beyond what the 2024
 * orders say (nothing), press reports of TMB, FGC or bus works councils
 * backing the strike, and health or school advice that no official body has
 * published.
 *
 * Updated 5 Nov 2026 (evening): the Generalitat's order is out, signed and
 * posted on e-Tauler on 5 Nov (notice 657102, not yet in the DOGC): public
 * transport 25% from 06:30 to 09:30 and 16:30 to 21:00 (Rodalies and
 * regionals, metro, TMB buses, FGC, tram, all other urban and interurban),
 * the airport bus 50%; schools one management member per school plus one
 * teacher per 6 classes in infant/primary (nurseries 33%); health A&E and
 * special units normal, primary care 25%, duty pharmacies open. Long distance:
 * Renfe's notice of 9 Nov. Flights: the Ministry of Transport's resolution of
 * 6 Nov (read on 10 Nov), one percentage per airport and kind of route.
 * Swap the e-Tauler link for the
 * DOGC/ELI one once the order has its number.
 *
 * HOW TO UPDATE (the lead):
 *  - Minimum services out (DOGC order, Treball's list, or an operator's
 *    notice): for each sector in MINIMUM_SERVICES_11N set `status:
 *    "published"`, write `text` in ca/es/en with the figure and the link inline
 *    (e.g. `85% del servei, segons [l'Ordre EMT/xx/2026](https://...)`), and set
 *    `source` to the order or notice. Move STRIKE_11N_AS_OF to the day you
 *    checked. In `strikes.ts`, set the 11N entry's minimumServices to
 *    "published" too (a test keeps the two pages in step). Run the tests,
 *    deploy, publish `?only=strike-11n` (it republishes this page and the hub).
 *  - The day after the strike (12 Nov): move STRIKE_11N_AS_OF (the test
 *    "the page is brought up to date after the strike" fails until you do) so
 *    the lead speaks in the past, record every sector (none may stay
 *    "pending"), and publish `?only=strike-11n` again.
 */

/** The strike day (Wednesday). */
export const STRIKE_11N_DATE = "2026-11-11";

/**
 * The day the page was last brought up to date. What the lead says (before,
 * on or after the day) is decided against this date, never the clock: the
 * HTML is the same whichever day it is rendered.
 */
export const STRIKE_11N_AS_OF = "2026-11-12";

/** The facts were re-read on the sources on the as-of day: one constant to move. */
export const STRIKE_11N_VERIFIED = "2026-11-10";

export type StrikePhase = "upcoming" | "today" | "past";

export function strikePhase(asOf: string): StrikePhase {
  if (asOf < STRIKE_11N_DATE) return "upcoming";
  return asOf === STRIKE_11N_DATE ? "today" : "past";
}

/** True once `today` is after the strike but the page still speaks from before (or on) the day. */
export function isStale(today: string, asOf: string = STRIKE_11N_AS_OF): boolean {
  return today > STRIKE_11N_DATE && asOf <= STRIKE_11N_DATE;
}

/* -------------------------------------------------------------------------- */
/* Minimum services, one slot per sector                                      */
/* -------------------------------------------------------------------------- */

export type SectorKey = "rodalies" | "tmb" | "fgcTram" | "longDistance" | "airports" | "schools" | "health";

/** pending: nothing published yet. published: `text` says what the order or notice sets. */
export type SectorStatus = "pending" | "published";

export interface SectorMinimumServices {
  key: SectorKey;
  status: SectorStatus;
  /** Only when published: what is set, with the figure and the link to the order or notice inline. */
  text: Record<Locale, string> | null;
  /** Only when published: the order or the operator's notice (added to the article's sources). */
  source: B2Source | null;
}

/**
 * Fill these in when the order or the notices come out (see HOW TO UPDATE).
 * Rodalies to health: the Generalitat's order in the DOGC. Long distance: the
 * Spanish government. Airports: the Ministry of Transport's resolution.
 */
/** The Generalitat's order of 5 Nov 2026 (e-Tauler notice; swap for the DOGC/ELI link once numbered). */
const ORDRE_11N = "https://tauler.seu-e.cat/detall?idEns=1&idEdicte=657102";

/** The Ministry of Transport's resolution of 6 Nov 2026 on air transport (PDF). */
const ORDRE_VOLS_11N = "https://www.transportes.gob.es/recursos_mfom/paginabasica/recursos/53_26-11-11-resolucion_huelga_general_vi.pdf";

export const MINIMUM_SERVICES_11N: SectorMinimumServices[] = [
  {
    key: "rodalies",
    status: "published",
    text: { ca: `El 25% del servei habitual de 6.30 a 9.30 h i de 16.30 a 21 h, segons [l'ordre del Departament d'Empresa i Treball del 5 de novembre](${ORDRE_11N}). Fora d'aquestes franges l'ordre no hi garanteix servei.`, es: `El 25% del servicio habitual de 6.30 a 9.30 h y de 16.30 a 21 h, según [la orden del Departament d'Empresa i Treball del 5 de noviembre](${ORDRE_11N}). Fuera de esas franjas la orden no garantiza servicio.`, en: `25% of the usual service from 06:30 to 09:30 and from 16:30 to 21:00, according to [the Department of Business and Labour's order of 5 November](${ORDRE_11N}). Outside those slots the order guarantees no service.` },
    source: { name: "Ordre EMT/ /2026, de 5 de novembre, serveis essencials durant la vaga general de l'11 de novembre de 2026 (e-Tauler; al DOGC quan es publiqui)", url: ORDRE_11N, publisher: "Departament d'Empresa i Treball" },
  },
  {
    key: "tmb",
    status: "published",
    text: { ca: `Metro i autobusos de TMB: el 25% del servei habitual de 6.30 a 9.30 h i de 16.30 a 21 h, segons [l'ordre del Departament d'Empresa i Treball del 5 de novembre](${ORDRE_11N}). L'autobús entre Barcelona i l'aeroport, el 50%.`, es: `Metro y autobuses de TMB: el 25% del servicio habitual de 6.30 a 9.30 h y de 16.30 a 21 h, según [la orden del Departament d'Empresa i Treball del 5 de noviembre](${ORDRE_11N}). El autobús entre Barcelona y el aeropuerto, el 50%.`, en: `Metro and TMB buses: 25% of the usual service from 06:30 to 09:30 and from 16:30 to 21:00, according to [the Department of Business and Labour's order of 5 November](${ORDRE_11N}). The bus between Barcelona and the airport, 50%.` },
    source: { name: "Ordre EMT/ /2026, de 5 de novembre, serveis essencials durant la vaga general de l'11 de novembre de 2026 (e-Tauler; al DOGC quan es publiqui)", url: ORDRE_11N, publisher: "Departament d'Empresa i Treball" },
  },
  {
    key: "fgcTram",
    status: "published",
    text: { ca: `FGC i tramvia: el 25% del servei habitual de 6.30 a 9.30 h i de 16.30 a 21 h, segons [l'ordre del Departament d'Empresa i Treball del 5 de novembre](${ORDRE_11N}).`, es: `FGC y tranvía: el 25% del servicio habitual de 6.30 a 9.30 h y de 16.30 a 21 h, según [la orden del Departament d'Empresa i Treball del 5 de noviembre](${ORDRE_11N}).`, en: `FGC and tram: 25% of the usual service from 06:30 to 09:30 and from 16:30 to 21:00, according to [the Department of Business and Labour's order of 5 November](${ORDRE_11N}).` },
    source: { name: "Ordre EMT/ /2026, de 5 de novembre, serveis essencials durant la vaga general de l'11 de novembre de 2026 (e-Tauler; al DOGC quan es publiqui)", url: ORDRE_11N, publisher: "Departament d'Empresa i Treball" },
  },
  {
    key: "longDistance",
    status: "published",
    text: { ca: `Alta velocitat i llarga distància de Renfe: el 73% dels serveis habituals; Mitja Distància, una mitjana del 65%, segons els serveis mínims que ha fixat el Ministeri de Transports ([comunicat de Renfe del 9 de novembre](https://grupo.renfe.com/es/es/sala-de-prensa/noticias/2026/11/establecidos-los-servicios-minimos-para-la-huelga-general-convocada-el-11n)).`, es: `Alta velocidad y larga distancia de Renfe: el 73% de los servicios habituales; Media Distancia, una media del 65%, según los servicios mínimos que ha fijado el Ministerio de Transportes ([comunicado de Renfe del 9 de noviembre](https://grupo.renfe.com/es/es/sala-de-prensa/noticias/2026/11/establecidos-los-servicios-minimos-para-la-huelga-general-convocada-el-11n)).`, en: `Renfe high-speed and long-distance trains: 73% of the usual services; Media Distancia, 65% on average, under the minimum services set by the Ministry of Transport ([Renfe's notice of 9 November](https://grupo.renfe.com/es/es/sala-de-prensa/noticias/2026/11/establecidos-los-servicios-minimos-para-la-huelga-general-convocada-el-11n)).` },
    source: { name: "Establecidos los servicios mínimos para la huelga general convocada el 11N (09/11/2026)", url: "https://grupo.renfe.com/es/es/sala-de-prensa/noticias/2026/11/establecidos-los-servicios-minimos-para-la-huelga-general-convocada-el-11n", publisher: "Renfe" },
  },
  {
    key: "airports",
    status: "published",
    text: {
      ca: `Al Prat, el 79% dels vols amb les Balears, les Canàries, Ceuta i Melilla i de les rutes amb obligació de servei públic; el 56% dels internacionals i dels peninsulars amb una alternativa en transport públic de 5 hores o més, i el 34% dels peninsulars amb una alternativa de menys de 5 hores. A Girona, el 71%, el 47% i el 32%; a Reus, el 71%, el 42% i el 32%. Són percentatges per a cada ruta i companyia, segons [la resolució del Ministeri de Transports del 6 de novembre](${ORDRE_VOLS_11N}).`,
      es: `En El Prat, el 79% de los vuelos con Baleares, Canarias, Ceuta y Melilla y de las rutas con obligación de servicio público; el 56% de los internacionales y de los peninsulares cuya alternativa en transporte público tarda 5 horas o más, y el 34% de los peninsulares con alternativa de menos de 5 horas. En Girona, el 71%, el 47% y el 32%; en Reus, el 71%, el 42% y el 32%. Son porcentajes para cada ruta y compañía, según [la resolución del Ministerio de Transportes del 6 de noviembre](${ORDRE_VOLS_11N}).`,
      en: `At Barcelona-El Prat, 79% of flights to and from the Balearics, the Canaries, Ceuta and Melilla and on public service obligation routes; 56% of international flights and of mainland flights whose public transport alternative takes 5 hours or more; and 34% of mainland flights with an alternative under 5 hours. At Girona, 71%, 47% and 32%; at Reus, 71%, 42% and 32%. The percentages apply to each route and airline, under [the Ministry of Transport's resolution of 6 November](${ORDRE_VOLS_11N}).`,
    },
    source: { name: "Resolución del secretario de Estado de Transportes y Movilidad Sostenible: servicios mínimos del transporte aéreo en la huelga general del 11 de noviembre de 2026 (firmada el 6 de noviembre de 2026)", url: ORDRE_VOLS_11N, publisher: "Ministerio de Transportes y Movilidad Sostenible" },
  },
  {
    key: "schools",
    status: "published",
    text: { ca: `Una persona de l'equip directiu per centre i, a infantil i primària, un docent per cada 6 grups; a educació especial, el 50% de la plantilla; a les llars d'infants i al menjador, el 33%, segons [l'ordre del Departament d'Empresa i Treball del 5 de novembre](${ORDRE_11N}).`, es: `Una persona del equipo directivo por centro y, en infantil y primaria, un docente por cada 6 grupos; en educación especial, el 50% de la plantilla; en las guarderías y el comedor, el 33%, según [la orden del Departament d'Empresa i Treball del 5 de noviembre](${ORDRE_11N}).`, en: `One member of the management team per school and, in infant and primary, one teacher for every 6 classes; special education 50% of staff; nurseries and school lunch 33%, according to [the Department of Business and Labour's order of 5 November](${ORDRE_11N}).` },
    source: { name: "Ordre EMT/ /2026, de 5 de novembre, serveis essencials durant la vaga general de l'11 de novembre de 2026 (e-Tauler; al DOGC quan es publiqui)", url: ORDRE_11N, publisher: "Departament d'Empresa i Treball" },
  },
  {
    key: "health",
    status: "published",
    text: { ca: `Urgències i unitats especials amb normalitat; atenció primària amb el 25% de la plantilla (els CUAP i les urgències d'atenció primària, amb normalitat); farmàcies de guàrdia obertes, segons [l'ordre del Departament d'Empresa i Treball del 5 de novembre](${ORDRE_11N}).`, es: `Urgencias y unidades especiales con normalidad; atención primaria con el 25% de la plantilla (los CUAP y las urgencias de atención primaria, con normalidad); farmacias de guardia abiertas, según [la orden del Departament d'Empresa i Treball del 5 de noviembre](${ORDRE_11N}).`, en: `A&E and special units as normal; primary care with 25% of staff (urgent primary care centres, CUAP, as normal); duty pharmacies open, according to [the Department of Business and Labour's order of 5 November](${ORDRE_11N}).` },
    source: { name: "Ordre EMT/ /2026, de 5 de novembre, serveis essencials durant la vaga general de l'11 de novembre de 2026 (e-Tauler; al DOGC quan es publiqui)", url: ORDRE_11N, publisher: "Departament d'Empresa i Treball" },
  },
];

/** Who sets each sector's minimum services. */
export const SET_BY: Record<SectorKey, "generalitat" | "state"> = {
  rodalies: "generalitat",
  tmb: "generalitat",
  fgcTram: "generalitat",
  longDistance: "state",
  airports: "state",
  schools: "generalitat",
  health: "generalitat",
};

export type MsState = "pending" | "partial" | "published";

export function msState(slots: SectorMinimumServices[] = MINIMUM_SERVICES_11N): MsState {
  const published = slots.filter((slot) => slot.status === "published").length;
  if (published === 0) return "pending";
  return published === slots.length ? "published" : "partial";
}

/** Whether the Generalitat's order is out: any of its sectors is published. */
export function generalitatOrderPublished(slots: SectorMinimumServices[] = MINIMUM_SERVICES_11N): boolean {
  return slots.some((slot) => SET_BY[slot.key] === "generalitat" && slot.status === "published");
}

function slot(slots: SectorMinimumServices[], key: SectorKey): SectorMinimumServices {
  return slots.find((s) => s.key === key) ?? { key, status: "pending", text: null, source: null };
}

/* -------------------------------------------------------------------------- */
/* Sources                                                                    */
/* -------------------------------------------------------------------------- */

const U = {
  ...STRIKE_URLS,
  treballMs: "https://treball.gencat.cat/ca/ambits/relacions_laborals/vagues/serveis-minims/",
  treballFaq: "https://treball.gencat.cat/ca/ambits/relacions_laborals/acces_directe/preguntes_mes_frequents/vagues/",
  schoolOrder: SCHOOL_SOURCE.url,
  // Sindicat de Llogateres de Catalunya, 20 Oct 2026: the central Barcelona demonstration, 17.30 h, Jardinets de Gràcia.
  llogateres: "https://sindicatdellogateres.org/el-moviment-per-lhabitatge-i-els-sindicats-de-la-taula-laboral-presenten-el-pla-de-lluita-per-la-vaga-de-l11n/",
} as const;

export const STRIKE_11N_URLS = U;

/**
 * 4 Nov 2026: the two strikes either side of this one that have guides of
 * their own (strike-guides.ts), read from their entries in strikes.ts so this
 * page follows the strike watch: whether Renfe's minimum services are out,
 * and the education strike's day.
 */
const RENFE_NOV = STRIKES.find((s) => s.id === "vaga-renfe-2026-11-10");
const RENFE_NOV_MS = RENFE_NOV?.minimumServices.status ?? "pending";
const EDUCATION_NOV = STRIKES.find((s) => s.id === "vaga-educacio-2026-11-26");

const link = (href: string, label: string) => `[${label}](${href})`;

const BASE_SOURCES: B2Source[] = [
  { name: "Registro de la huelga general del 11N (19/10/2026)", url: U.ccooRegistered, publisher: "CCOO" },
  { name: "Convocamos huelga general para el 11 de noviembre (07/10/2026)", url: U.ccooCall, publisher: "CCOO" },
  { name: "Huelga general de 24 horas este 11 de noviembre", url: U.ugt, publisher: "UGT" },
  { name: "11N. Vaga general: preguntes freqüents", url: U.ccooCatalunya, publisher: "CCOO de Catalunya" },
  { name: "11N. Vaga general. Salaris, habitatge i preus", url: U.ugtCatalunya, publisher: "UGT de Catalunya" },
  { name: "L'11-N: vaga general per uns salaris dignes, un habitatge assequible i una vida millor (13/10/2026)", url: U.ugtCatalunyaCall, publisher: "UGT de Catalunya" },
  { name: "11N: CGT convoca Vaga General per l'habitatge i els salaris dignes (09/10/2026)", url: U.cgtCatalunya, publisher: "CGT Catalunya" },
  { name: "Ratifiquem la vaga general de l'11 de novembre (09/10/2026)", url: U.ustec, publisher: "USTEC·STEs" },
  {
    name: "El moviment per l'habitatge i els sindicats de la taula laboral presenten el pla de lluita per la vaga de l'11N (20/10/2026)",
    url: U.llogateres,
    publisher: "Sindicat de Llogateres de Catalunya",
  },
  { name: "Constitución Española, artículo 28.2", url: U.constitution, publisher: "BOE" },
  { name: "Real Decreto-ley 17/1977, de 4 de marzo, sobre relaciones de trabajo (artículos 3, 4, 6 y 10)", url: U.rdl17, publisher: "BOE" },
  { name: "Informació de vagues amb serveis mínims (e-Tauler)", url: U.treballMs, publisher: "Departament d'Empresa i Treball" },
  { name: "Preguntes més freqüents: vagues", url: U.treballFaq, publisher: "Departament d'Empresa i Treball" },
  { name: "Ordre EMT/201/2024, de 25 de setembre (serveis essencials, vaga general del 27 de setembre de 2024)", url: U.emt201, publisher: "DOGC" },
  { name: "Ordre EMT/38/2024, de 5 de març (serveis essencials, vaga general del 8 de març de 2024)", url: U.emt38, publisher: "DOGC" },
  { name: SCHOOL_SOURCE.name, url: SCHOOL_SOURCE.url, publisher: "DOGC" },
  { name: "Diari Oficial de la Generalitat de Catalunya", url: U.dogc, publisher: "DOGC" },
  { name: "Alteracions del servei", url: U.rodaliesStatus, publisher: "Rodalies de Catalunya" },
  { name: "Avisos de servei", url: U.tmb, publisher: "TMB" },
  { name: "Ferrocarrils de la Generalitat de Catalunya", url: U.fgc, publisher: "FGC" },
  { name: "Renfe", url: U.renfe, publisher: "Renfe" },
  { name: "OUIGO España", url: U.ouigo, publisher: "OUIGO España" },
  { name: "Trenes afectados por huelga de maquinistas (servicios mínimos aprobados por el Ministerio de Transportes)", url: U.ouigoStrike, publisher: "OUIGO España" },
  { name: "Resolución de 27 de octubre de 2026: servicios mínimos durante la huelga convocada por SEMAF en OUIGO España", url: U.ouigoResolution, publisher: "Ministerio de Transportes y Movilidad Sostenible" },
  { name: "Infovuelos", url: U.aena, publisher: "Aena" },
  { name: "SEMAF continúa convocando huelgas los días 10 y 12 de noviembre en el Grupo Renfe (nº 2026-51, 29/10/2026)", url: U.semaf1012, publisher: "SEMAF" },
  { name: "Primer Real Decreto-ley aprobado: SEMAF mueve el paro del 12 al 23 de noviembre (10/11/2026)", url: U.semaf23, publisher: "SEMAF" },
  { name: "Ordre EMT/209/2026, de 22 d'octubre: servei essencial d'assistència sanitària dels centres del SISCAT (vaga indefinida de Metges de Catalunya, DOGC núm. 9780)", url: U.ordreMetges, publisher: "DOGC" },
];

/** Every source the page cites: the fixed ones plus each published sector's order or notice, once. */
export function strike11nSources(slots: SectorMinimumServices[] = MINIMUM_SERVICES_11N): B2Source[] {
  const seen = new Set<string>();
  const all: B2Source[] = [];
  const published = slots.flatMap((s) => (s.status === "published" && s.source ? [s.source] : []));
  for (const source of [...published, ...BASE_SOURCES]) {
    if (seen.has(source.url)) continue;
    seen.add(source.url);
    all.push({ name: source.name, url: source.url, publisher: source.publisher });
  }
  return all;
}

/* -------------------------------------------------------------------------- */
/* Metadata                                                                   */
/* -------------------------------------------------------------------------- */

type Meta = { path: string; title: string; seoTitle: string; excerpt: string };

export const STRIKE_11N_META: Record<Locale, Meta> = {
  ca: {
    path: "guies/vaga-general-11-novembre",
    title: "Vaga general de l'11 de novembre de 2026: serveis mínims i què funciona a Catalunya",
    // 3 Nov 2026: the searched words ("vaga general 11 novembre", 377 impr.;
    // "vaga 11 novembre 2026"), not the written date; the H1 keeps "de l'11 de".
    // 8 Nov 2026: "manifestació 11 novembre barcelona" is the top query the
    // page shows for (3.5k impr. ES at pos 6.6, CTR 1.6 %); the title now says
    // the page has it. Revert if clicks fall by 15 Nov (docs/SEO_EXPERIMENTS.md).
    seoTitle: "Vaga general 11 novembre: serveis mínims i manifestació",
    excerpt:
      "La vaga general de l'11 de novembre de 2026 a Catalunya: horari, qui la convoca i per què, serveis mínims de transport, escoles i sanitat, i els drets de qui fa vaga.",
  },
  es: {
    path: "guias/huelga-general-11-noviembre",
    title: "Huelga general del 11 de noviembre de 2026: servicios mínimos y qué funciona en Cataluña",
    seoTitle: "Huelga 11 noviembre: servicios mínimos y manifestación",
    excerpt:
      "La huelga general del 11 de noviembre de 2026 en Cataluña: horario, quién la convoca y por qué, servicios mínimos de transporte, colegios y sanidad, y los derechos de quien hace huelga.",
  },
  en: {
    path: "guides/general-strike-11-november-spain",
    title: "General strike on 11 November 2026 in Spain: what runs in Barcelona and Catalonia",
    seoTitle: "General strike 11 November 2026 in Spain: what runs",
    excerpt:
      "The 11 November 2026 general strike in Barcelona and Catalonia: hours, who called it and why, minimum services for transport, schools and health, and strikers' rights.",
  },
};

const DESCRIPTION: Record<Locale, { pending: string; published: string; past: string }> = {
  ca: {
    pending: "Vaga general el dimecres 11 de novembre de 2026, 24 hores des de les 0 h. Serveis mínims encara no publicats: Rodalies, metro, bus, escoles i sanitat.",
    published: "Dimecres 11 de novembre, 24 h des de les 0 h. Manifestació a Barcelona: 17.30 h, Jardinets de Gràcia. Serveis mínims publicats: Rodalies, metro i bus.",
    past: "La vaga general de l'11 de novembre de 2026: qui la va convocar, els serveis mínims de Rodalies, metro, bus, escoles i sanitat, i què diu la llei.",
  },
  es: {
    pending: "Huelga general el miércoles 11 de noviembre de 2026, 24 horas desde las 0 h. Servicios mínimos aún no publicados: metro, Rodalies, bus, colegios y sanidad.",
    published: "Miércoles 11 de noviembre, 24 h desde las 0 h. Manifestación en Barcelona: 17.30 h, Jardinets de Gràcia. Mínimos publicados: Rodalies, metro y bus.",
    past: "La huelga general del 11 de noviembre de 2026: quién la convocó, los servicios mínimos de Rodalies, metro, bus, colegios y sanidad, y qué dice la ley.",
  },
  en: {
    pending: "24-hour general strike across Spain on Wednesday 11 November 2026. Minimum services not out yet: Barcelona metro, Rodalies, buses, schools, hospitals.",
    published: "24-hour general strike in Spain on Wednesday 11 November. Barcelona march: 5.30pm, Jardinets de Gràcia. Minimum services out: Rodalies, metro, buses.",
    past: "The 11 November 2026 general strike in Spain: who called it, the minimum services set for Barcelona and Catalonia, and what the law says.",
  },
};

/** Answer-first meta description: the date, the hours, and where minimum services stand. */
export function strike11nDescription(
  locale: Locale,
  asOf: string = STRIKE_11N_AS_OF,
  slots: SectorMinimumServices[] = MINIMUM_SERVICES_11N,
): string {
  const d = DESCRIPTION[locale];
  if (strikePhase(asOf) === "past") return d.past;
  return generalitatOrderPublished(slots) ? d.published : d.pending;
}

/* -------------------------------------------------------------------------- */
/* Copy                                                                       */
/* -------------------------------------------------------------------------- */

const SCHOOL_YEAR = SCHOOL_YEARS.find((year) => STRIKE_11N_DATE >= year.start && STRIKE_11N_DATE <= year.end) ?? SCHOOL_YEARS[0]!;

const strip = (text: string) => text.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

interface Ctx {
  locale: Locale;
  /** The page's as-of date (STRIKE_11N_AS_OF unless a test passes another). */
  asOf: string;
  /** "dimecres 11 de novembre de 2026" */
  day: string;
  /** "29 d'octubre de 2026" */
  checked: string;
  phase: StrikePhase;
  state: MsState;
  slots: SectorMinimumServices[];
}

interface SectorCopy {
  name: string;
  /** Short, for the table. */
  setBy: string;
  /** Long, for the pending line: "the Generalitat, in the order...". */
  setter: string;
  where: string;
}

interface Copy {
  lead: (c: Ctx) => string;
  keyFactsTitle: string;
  keyFacts: (c: Ctx) => { label: string; value: string }[];
  data: (c: Ctx) => string;
  msHeading: string;
  msIntro: (c: Ctx) => string[];
  willListTitle: string;
  willList: string;
  tableCaption: string;
  tableHeaders: string[];
  notPublished: string;
  tableNote: (c: Ctx) => string;
  refHeading: string;
  ref: string;
  refWarningTitle: string;
  refWarning: string;
  sectors: Record<SectorKey, SectorCopy>;
  msLine: (c: Ctx, key: SectorKey) => string;
  transportHeading: string;
  transportIntro: string;
  more: Record<"rodalies" | "tmb" | "fgcTram" | "longDistance" | "airports", string>;
  taxiHeading: string;
  taxi: string;
  schoolsHeading: string;
  schools: (c: Ctx) => string[];
  healthHeading: string;
  health: (c: Ctx) => string[];
  callHeading: string;
  callIntro: string;
  demands: string[];
  callAfter: (c: Ctx) => string[];
  hoursHeading: string;
  hours: string[];
  rightsHeading: string;
  rightsIntro: string;
  rights: string[];
  faq: (c: Ctx) => { question: string; answer: string }[];
}

const schoolSpan = (locale: Locale) => ({
  start: dateYear(SCHOOL_YEAR.start, locale),
  end: dateYear(SCHOOL_YEAR.end, locale),
  christmas: dateYear(SCHOOL_YEAR.christmas[0], locale),
});

/** The minimum-services answer for one sector, as plain text, for the FAQ. */
function sectorAnswer(c: Ctx, key: SectorKey, pending: string): string {
  const s = slot(c.slots, key);
  return s.status === "published" && s.text ? strip(s.text[c.locale]) : pending;
}

/**
 * "And on Thursday 26 November: education strike ...": the education strike's day and
 * short line from its entry, linked to its guide, while that strike is still
 * to come on this page's as-of date.
 */
function educationLine(c: Ctx): string[] {
  if (!EDUCATION_NOV || !isUpcoming(EDUCATION_NOV, c.asOf)) return [];
  const day = andDays(EDUCATION_NOV.dates, c.locale);
  return [
    {
      ca: `**I el ${day}:** ${EDUCATION_NOV.short.ca}. Què se'n sap i què han de saber les famílies, a ${b2link("strikeEducation", "ca", "la guia de la vaga a l'educació")}.`,
      es: `**Y el ${day}:** ${EDUCATION_NOV.short.es}. Lo que se sabe y lo que deben saber las familias, en ${b2link("strikeEducation", "es", "la guía de la huelga en la educación")}.`,
      en: `**And on ${day}:** ${EDUCATION_NOV.short.en}. What is known and what parents need to know, in ${b2link("strikeEducation", "en", "our guide to the education strike")}.`,
    }[c.locale],
  ];
}

/** "dijous 26 de novembre de 2026"; several days, each with its weekday, the year once at the end. */
function andDays(dates: string[], locale: Locale): string {
  const last = dates.length - 1;
  const items = dates.map((iso, i) => dayDate(iso, locale, i === last));
  const and = { ca: " i ", es: " y ", en: " and " }[locale];
  return items.length <= 2 ? items.join(and) : `${items.slice(0, -1).join(", ")}${and}${items[last]}`;
}

/**
 * 11 Nov 2026: SEMAF called off the 12 Nov stoppages on 10 Nov (semaf23) and
 * the entry in strikes.ts lost that day. The lead and the key facts follow the
 * entry: the old wording while the 12th is in its dates, the new one after.
 */
const RENFE_12 = RENFE_NOV?.dates.includes("2026-11-12") ?? false;

function renfeLeadLine(locale: Locale): string {
  if (RENFE_12) {
    return {
      ca: " **Compte també amb el 10 i el 12 de novembre:** el sindicat de maquinistes SEMAF hi ha convocat vaga al Grup Renfe (aturada total el 10, aturades parcials el 12), que afecta Rodalies.",
      es: " **Ojo también al 10 y al 12 de noviembre:** el sindicato de maquinistas SEMAF ha convocado huelga en el Grupo Renfe (paro total el 10, paros parciales el 12), que afecta a Rodalies.",
      en: " **Watch 10 and 12 November too:** the train drivers' union SEMAF has called strikes at the Renfe Group (a full stoppage on the 10th, partial stoppages on the 12th), which affect Rodalies.",
    }[locale];
  }
  return {
    ca: " **El dijous 12 de novembre no hi ha vaga a Renfe:** el sindicat de maquinistes SEMAF va desconvocar les aturades parcials d'aquell dia i les ha substituïdes per una nova vaga el dilluns 23 de novembre, que SEMAF també va desconvocar el 20 de novembre.",
    es: " **El jueves 12 de noviembre no hay huelga en Renfe:** el sindicato de maquinistas SEMAF desconvocó los paros parciales de ese día y los ha sustituido por una nueva huelga el lunes 23 de noviembre, que SEMAF también desconvocó el 20 de noviembre.",
    en: " **No Renfe strike on Thursday 12 November:** the train drivers' union SEMAF withdrew that day's partial stoppages and replaced them with a new strike on Monday 23 November, which SEMAF also withdrew on 20 November.",
  }[locale];
}

function renfeKeyFact(locale: Locale): { label: string; value: string } {
  if (RENFE_12) {
    return {
      ca: { label: "10 i 12 de novembre", value: "Vaga de maquinistes del Grup Renfe (SEMAF), que afecta Rodalies: aturada total el 10 i aturades parcials el 12" },
      es: { label: "10 y 12 de noviembre", value: "Huelga de maquinistas del Grupo Renfe (SEMAF), que afecta a Rodalies: paro total el 10 y paros parciales el 12" },
      en: { label: "10 and 12 November", value: "Renfe Group train drivers' strike (SEMAF), which affects Rodalies: a full stoppage on the 10th, partial stoppages on the 12th" },
    }[locale];
  }
  return {
    ca: { label: "Renfe (SEMAF)", value: "Aturada total el dimarts 10 de novembre, que afecta Rodalies. Les aturades del 12 es van desconvocar: SEMAF les va traslladar al 23 de novembre i el 20 de novembre també va desconvocar aquesta vaga" },
    es: { label: "Renfe (SEMAF)", value: "Paro total el martes 10 de noviembre, que afecta a Rodalies. Los paros del 12 se desconvocaron: SEMAF los trasladó al 23 de noviembre y el 20 de noviembre desconvocó también esa huelga" },
    en: { label: "Renfe (SEMAF)", value: "A full stoppage on Tuesday 10 November, which affects Rodalies. The 12th's stoppages were withdrawn: SEMAF moved them to 23 November, then withdrew that strike too on 20 November" },
  }[locale];
}

/**
 * 11 Nov 2026: "Properes vagues i dates", under the answer of the 11N pages
 * (this one, the 13 city pages and the Spain page): the sitewide strip's lines
 * about what comes after 11N (news-alerts.ts), each while its day is still to
 * come on the page's own as-of date, then the strikes hub of the page's
 * audience. Wording names the days, so it reads the same before, on and
 * after 11 November. Logged in docs/SEO_EXPERIMENTS.md (11 Nov 2026).
 */
export const NEXT_DATES_HEADING: Record<Locale, string> = {
  ca: "Properes vagues i dates",
  es: "Próximas huelgas y fechas",
  en: "Upcoming strikes and dates",
};
export const NEXT_DATES_ID: Record<Locale, string> = { ca: "properes-vagues", es: "proximas-huelgas", en: "upcoming-strikes" };

const NEXT_DATES_HUB: Record<"strikes" | "strikesSpain", Record<Locale, string>> = {
  strikes: {
    ca: "Totes les vagues convocades a Catalunya, dia a dia",
    es: "Todas las huelgas convocadas en Cataluña, día a día",
    en: "Every strike called in Catalonia, day by day",
  },
  strikesSpain: {
    ca: "Calendari de vagues a Espanya, dia a dia",
    es: "Calendario de huelgas en España, día a día",
    en: "Strike calendar for Spain, day by day",
  },
};

/**
 * 13 Nov 2026: on the pages for the rest of Spain (the 11N Spain and city
 * pages, hub "strikesSpain"), the 17 Nov rail line links the Spain-wide rail
 * page instead of the Rodalies guide; the strip and the Catalan pages keep
 * the Rodalies guide. Logged in docs/SEO_EXPERIMENTS.md (13 Nov 2026).
 */
export const SPAIN_NEXT_TARGETS: Readonly<Record<string, B2Key>> = { "strike-rail-17n": "railStrike17n" };

export function nextDatesBlocks(locale: Locale, asOf: string, hub: "strikes" | "strikesSpain"): Block[] {
  const alerts = hub === "strikesSpain" ? NEWS_ALERTS.map((alert) => ({ ...alert, target: SPAIN_NEXT_TARGETS[alert.id] ?? alert.target })) : NEWS_ALERTS;
  return [
    heading(2, NEXT_DATES_HEADING[locale], NEXT_DATES_ID[locale]),
    list(...nextDateLinks(locale, asOf, alerts), b2link(hub, locale, NEXT_DATES_HUB[hub][locale])),
  ];
}

/** The Rodalies live-notices line in `more.rodalies`: dropped once the strike is past (27 Nov 2026: "today's notices" for a past day). */
const RODALIES_LIVE_11N: Record<Locale, string> = {
  ca: ` El mateix dia de la vaga, mira [els avisos de la teva línia avui](${rodaliesHub("ca")}), llegits en directe de Rodalies de Catalunya.`,
  es: ` El mismo día de la huelga, mira [los avisos de tu línea hoy](${rodaliesHub("es")}), leídos en directo de Rodalies de Catalunya.`,
  en: ` On the strike day, check [today's notices for your line](${rodaliesHub("en")}), read live from Rodalies de Catalunya.`,
};

/** The closing "before you travel" advice of `more.longDistance` and `more.airports`: cut from here on once the strike is past. */
const PAST_CUT_11N: Record<Locale, string[]> = {
  ca: [" Si tens bitllet per a l'11,", " Abans d'anar a l'aeroport,"],
  es: [" Si tienes billete para el 11,", " Antes de ir al aeropuerto,"],
  en: [" If you have a ticket for the 11th,", " Before you leave for the airport,"],
};

function pastMore11n(text: string, locale: Locale): string {
  let out = text.replace(RODALIES_LIVE_11N[locale], "");
  for (const cut of PAST_CUT_11N[locale]) {
    const at = out.indexOf(cut);
    if (at >= 0) out = out.slice(0, at);
  }
  return out;
}

/**
 * 27 Nov 2026: the sections that still spoke from before the day once it is past, in the past tense, as the lead and pastFaq11n
 * already were: the schools heading ("¿Hubo colegio…?"), its key fact and the transport intro's "check them the evening before".
 * Same facts; titles, descriptions and the H1 untouched.
 */
const PAST_11N: Record<Locale, { schoolsHeading: string; schoolsLabel: string; schoolsFact: string; transportIntro: string }> = {
  ca: {
    schoolsHeading: "Hi va haver escola l'11 de novembre?",
    schoolsLabel: "Escoles",
    schoolsFact: "Va ser dia lectiu: les escoles van obrir amb el personal mínim que fixava l'ordre de serveis mínims",
    transportIntro: "Una vaga general pot afectar tots els operadors alhora, i cadascun va publicar els seus horaris de serveis mínims quan va sortir l'ordre. Les ordres permetien repartir el percentatge de manera desigual al llarg del dia.",
  },
  es: {
    schoolsHeading: "¿Hubo colegio el 11 de noviembre?",
    schoolsLabel: "Colegios",
    schoolsFact: "Fue día lectivo: los colegios abrieron con el personal mínimo que fijaba la orden de servicios mínimos",
    transportIntro: "Una huelga general puede afectar a todos los operadores a la vez, y cada uno publicó sus horarios de servicios mínimos cuando salió la orden. Las órdenes permitían repartir el porcentaje de forma desigual a lo largo del día.",
  },
  en: {
    schoolsHeading: "Was there school on 11 November?",
    schoolsLabel: "Schools",
    schoolsFact: "A school day: schools opened with the minimum staff the minimum-services order set",
    transportIntro: "A general strike can hit every operator at once, and each published its minimum-service timetables once the order was out. The orders let operators spread the percentage unevenly over the day.",
  },
};

const COPY: Record<Locale, Copy> = {
  ca: {
    lead: (c) => {
      const who = "la convoquen CCOO i UGT, amb CGT, CNT i altres organitzacions, per a totes les activitats, públiques i privades";
      if (c.phase === "past") {
        return `**El ${c.day} hi va haver vaga general de 24 hores a tot l'Estat, també a Catalunya,** convocada per CCOO i UGT amb CGT, CNT i altres organitzacions. A la taula de més avall hi ha els serveis mínims que es van fixar per a cada sector.`;
      }
      const first =
        c.phase === "today"
          ? `**Avui, ${c.day}, hi ha vaga general de 24 hores a tot l'Estat, també a Catalunya:** ha començat a les 0 h i ${who}.`
          : `**El ${c.day} hi ha vaga general de 24 hores a tot l'Estat, també a Catalunya:** comença a les 0 h i ${who}.`;
      const ms = {
        pending: ` **Els serveis mínims de Rodalies, metro, autobusos, escoles i sanitat encara no s'han publicat** (consultat ${caEl(c.checked)}): la Generalitat els fixa per ordre al DOGC pocs dies abans, i els posarem aquí, sector per sector, tan bon punt surtin.`,
        partial: ` **Serveis mínims de la Generalitat ja publicats:** Rodalies i regionals, metro, autobusos, FGC i tramvia funcionen al 25% de 6.30 a 9.30 h i de 16.30 a 21 h; escoles i sanitat, a la taula de més avall. Els trens d'alta velocitat i llarga distància i els vols encara no en tenen (consultat ${caEl(c.checked)}).`,
        published: " **Els serveis mínims ja s'han publicat:** Rodalies i regionals, metro, autobusos, FGC i tramvia funcionen al 25% de 6.30 a 9.30 h i de 16.30 a 21 h. Els trens de llarga distància, els vols, les escoles i la sanitat són a la taula de més avall, sector per sector, amb l'enllaç a l'ordre o a l'avís oficial.",
      }[c.state];
      return `${first}${ms}${renfeLeadLine("ca")}`;
    },
    keyFactsTitle: "La vaga general de l'11 de novembre, d'un cop d'ull",
    keyFacts: (c) => [
      { label: "Dia", value: cap(c.day) },
      { label: "Horari", value: "24 hores des de les 0 h. On es treballa per torns, des del primer torn fins a l'últim" },
      {
        label: "Serveis mínims",
        value: {
          pending: `Encara no publicats per a Rodalies, metro, autobusos, FGC, escoles ni sanitat (consultat ${caEl(c.checked)}). Els fixa la Generalitat per ordre al DOGC; els trens de llarga distància, el Govern espanyol`,
          partial: `Publicats en part (consultat ${caEl(c.checked)}): mira la taula per sectors`,
          published: "Publicats: mira la taula per sectors",
        }[c.state],
      },
      { label: "Escoles", value: "És dia lectiu: les escoles obren amb el personal mínim que fixi l'ordre de serveis mínims" },
      { label: "Manifestació a Barcelona", value: `A les 17.30 h, des dels Jardinets de Gràcia, segons el Sindicat de Llogateres. CCOO i UGT no n'havien publicat hora ni lloc el ${c.checked}` },
      renfeKeyFact("ca"),
      { label: "Convocatòria", value: "CCOO i UGT, amb CGT, CNT i altres organitzacions. A Catalunya, CCOO de Catalunya, UGT de Catalunya i CGT Catalunya; a l'educació, també USTEC·STEs" },
      { label: "Qui hi està cridat", value: "Totes les persones treballadores, assalariades o per compte propi, del sector públic i del privat" },
    ],
    data: (c) =>
      `Només hi posem el que publiquen els sindicats convocants, el BOE, el DOGC, el Departament d'Empresa i Treball i els operadors de transport, i no el que avança la premsa.${c.state === "published" ? "" : c.state === "partial" ? " Els serveis mínims que encara falten, els afegirem a la taula quan surtin, amb l'enllaç a la font." : " Quan surtin els serveis mínims, els afegirem a la taula, sector per sector, amb l'enllaç a l'ordre."}`,
    msHeading: "Serveis mínims de l'11 de novembre: què funciona",
    msIntro: (c) =>
      c.state === "pending"
        ? [
            `**Encara no s'han publicat.** El ${c.checked}, la ${link(U.treballMs, "llista de vagues amb serveis mínims del Departament d'Empresa i Treball")} no tenia cap ordre per a l'11 de novembre, i Rodalies, TMB i FGC no hi tenien cap avís. Quan surti, l'ordre també es publicarà al ${link(U.dogc, "DOGC")}.`,
            `Els dels serveis que depenen de la Generalitat (Rodalies i regionals, metro, autobusos, tramvia, FGC, escoles, sanitat pública i la mateixa Administració) els fixarà el Departament d'Empresa i Treball amb una ordre que es publica al DOGC. Els dels serveis de l'Estat, com l'alta velocitat i la llarga distància, els fixa el Govern espanyol.`,
            `**Quan surten:** a les vagues generals del 2024, l'ordre es va signar dos o tres dies abans. L'${link(U.emt38, "Ordre EMT/38/2024")} es va signar el 5 de març per a la vaga del 8, i el DOGC la va publicar el 6; l'${link(U.emt201, "Ordre EMT/201/2024")} es va signar el 25 de setembre per a la del 27, i el DOGC la va publicar el mateix dia 27. Si es repeteix aquest calendari, l'ordre de l'11 de novembre es signaria cap al 8 o el 9 de novembre, però no hi ha cap data oficial.`,
          ]
        : [
            `Aquí tens el que fixen l'ordre de la Generalitat i els avisos dels operadors, sector per sector, tal com eren el ${c.checked}. En cas de dubte, compta el text oficial enllaçat a cada fila.`,
          ],
    willListTitle: "Aquesta pàgina els hi posarà quan surtin",
    willList: "Quan es publiquin, hi afegirem el que fixi l'ordre per a cada servei, amb l'enllaç al DOGC o a l'avís de l'operador. Fins llavors, les fonts oficials són les de la columna de la dreta de la taula.",
    tableCaption: "Serveis mínims de l'11 de novembre: qui els fixa i on es consulten",
    tableHeaders: ["Servei", "Qui els fixa", "Serveis mínims", "On es consulten"],
    notPublished: "Encara no publicats",
    tableNote: (c) => `Consultat ${caEl(c.checked)}. Les ordres de la Generalitat també cobreixen la resta d'autobusos urbans i interurbans, inclòs el que va a l'aeroport.`,
    refHeading: "Què va fixar l'última vaga general (2024), només com a referència",
    ref: "Per a la vaga general del 27 de setembre de 2024, l'Ordre EMT/201/2024 va fixar el **85% del servei** a Rodalies i regionals, al metro, als autobusos de TMB, a FGC, al tramvia i a la resta del transport urbà i interurbà, inclòs l'autobús entre Barcelona i l'aeroport, i va permetre repartir aquell percentatge de manera irregular al llarg del dia.",
    refWarningTitle: "No és una previsió per a l'11 de novembre",
    refWarning: "Aquella vaga la convocaven CGT i Solidaridad Obrera, i l'ordre justificava els percentatges, entre altres raons, perquè no l'havien convocada «altres associacions sindicals que disposen de més àmplia representativitat en el teixit laboral català». La de l'11 de novembre la convoquen CCOO i UGT, i l'ordre pot fixar percentatges diferents.",
    sectors: {
      rodalies: {
        name: "Rodalies i regionals",
        setBy: "Generalitat (ordre al DOGC)",
        setter: "Els fixarà l'ordre de la Generalitat al DOGC.",
        where: `${link(U.rodaliesStatus, "rodalies.gencat.cat")}, amb l'horari de cada línia; el mateix dia, [els avisos de la teva línia](${rodaliesHub("ca")})`,
      },
      tmb: {
        name: "Metro i autobusos de TMB",
        setBy: "Generalitat (ordre al DOGC)",
        setter: "Els fixarà l'ordre de la Generalitat al DOGC.",
        where: `${link(U.tmb, "tmb.cat")}, avisos de servei`,
      },
      fgcTram: {
        name: "FGC i tramvia",
        setBy: "Generalitat (ordre al DOGC)",
        setter: "Els fixarà l'ordre de la Generalitat al DOGC.",
        where: link(U.fgc, "fgc.cat"),
      },
      longDistance: {
        name: "Alta velocitat i llarga distància (Renfe, Ouigo)",
        setBy: "Govern espanyol",
        setter: "Els fixa el Govern espanyol, no la Generalitat.",
        where: `${link(U.renfe, "renfe.com")} i ${link(U.ouigo, "ouigo.com")}`,
      },
      airports: {
        name: "Vols del Prat, Girona i Reus",
        setBy: "Govern espanyol (Ministeri de Transports)",
        setter: "Els fixa el Ministeri de Transports, no la Generalitat.",
        where: `${link(U.aena, "Infovuelos d'Aena")} i la teva companyia aèria`,
      },
      schools: {
        name: "Escoles, instituts i llars d'infants",
        setBy: "Generalitat (ordre al DOGC)",
        setter: "Els fixarà l'ordre de la Generalitat al DOGC.",
        where: "L'escola informa les famílies",
      },
      health: {
        name: "Hospitals, CAP i farmàcies de guàrdia",
        setBy: "Generalitat (ordre al DOGC)",
        setter: "Els fixarà l'ordre de la Generalitat al DOGC.",
        where: "El teu centre de salut o hospital",
      },
    },
    msLine: (c, key) => {
      const s = slot(c.slots, key);
      return s.status === "published" && s.text
        ? `**Serveis mínims:** ${s.text.ca}`
        : `**Serveis mínims:** encara no publicats (consultat ${caEl(c.checked)}). ${COPY.ca.sectors[key].setter}`;
    },
    transportHeading: "Transport: Rodalies, metro, bus, FGC, trens i avions",
    transportIntro: "Una vaga general pot afectar tots els operadors alhora, i cadascun publica els seus horaris de serveis mínims quan surt l'ordre. Mira'ls el vespre abans i el mateix matí: les ordres permeten repartir el percentatge de manera desigual al llarg del dia, així que no tots els trens o autobusos de la teva hora hi seran.",
    more: {
      rodalies: `Rodalies publica l'horari de serveis mínims de cada línia al seu ${link(U.rodaliesStatus, "web d'alteracions del servei")}: per a la vaga de Renfe del 29 d'octubre de 2026, l'avís amb els percentatges ja era actualitzat el dia 26.${RODALIES_LIVE_11N.ca} **El dia abans, vaga a Renfe:** el sindicat de maquinistes SEMAF va convocar una aturada total el dimarts 10 de novembre, segons ${link(U.semaf1012, "el seu comunicat del 29 d'octubre")}, ${{ pending: "sense hores ni serveis mínims publicats encara", published: "amb serveis mínims ja publicats", none: "sense serveis mínims publicats" }[RENFE_NOV_MS]}. Les aturades parcials que també havia convocat el dijous 12 les va desconvocar el 10 de novembre i les va substituir per una nova vaga el dilluns 23, segons ${link(U.semaf23, "un altre comunicat")}. Tot el que se'n sap, a ${b2link("strikeRenfe", "ca", "la guia de la vaga de Renfe")}.`,
      tmb: `TMB els publica als seus ${link(U.tmb, "avisos de servei")}. L'horari d'un dia normal és a ${b2link("hours", "ca", "l'horari del metro i del NitBus")}.`,
      fgcTram: `FGC informa de l'estat del servei a ${link(U.fgc, "fgc.cat")}. Les ordres de les vagues generals del 2024 també hi incloïen el tramvia i la resta d'autobusos urbans i interurbans.`,
      longDistance: `Els trens d'alta velocitat i de llarga distància són serveis de l'Estat, i per això no són a l'ordre de la Generalitat: per a la vaga d'Ouigo d'aquesta tardor, els serveis mínims els va fixar el Ministeri de Transports, amb ${link(U.ouigoResolution, "una resolució del 27 d'octubre")}. Si tens bitllet per a l'11, mira ${link(U.renfe, "renfe.com")} o el web del teu operador; la vaga de maquinistes de SEMAF del 10 de novembre també afectava els trens de Renfe (la del 12 es va desconvocar).`,
      airports: `Els vols del Prat, Girona i Reus, que són aeroports d'Aena, tenen els serveis mínims que fixa el Ministeri de Transports; les ordres de la Generalitat només fixen l'operativa dels aeroports que gestiona ella, Lleida-Alguaire i Andorra-la Seu d'Urgell. Abans d'anar a l'aeroport, mira l'estat del vol a la teva companyia o a ${link(U.aena, "Infovuelos d'Aena")}, i les maneres d'arribar-hi a ${b2link("airport", "ca", "la guia de l'aeroport al centre de Barcelona")}.`,
    },
    taxiHeading: "Taxi",
    taxi: "Les ordres de serveis mínims de les vagues generals del 2024 (EMT/38/2024 i EMT/201/2024) no esmentaven el taxi.",
    schoolsHeading: "Hi ha escola l'11 de novembre?",
    schools: (c) => {
      const s = schoolSpan("ca");
      return [
        c.phase === "past"
          ? `**Sí, va ser dia lectiu.** El curs 2026-2027 va ${caDel(s.start)} ${caAl(s.end)} i les vacances de Nadal comencen el ${s.christmas}, segons l'${link(U.schoolOrder, "Ordre EDF/66/2026")}, i l'11 de novembre no era cap dels festius de tot Catalunya. Una vaga no canvia el calendari escolar: les escoles van obrir, amb el personal mínim que fixava l'ordre de serveis mínims, i cada escola deia a les famílies què podia garantir aquell dia. El calendari complet: ${link(`/ca/${TOOL_PATHS.school.ca}/`, "calendari escolar 2026-2027")}.`
          : `**Sí, és dia lectiu.** El curs 2026-2027 va ${caDel(s.start)} ${caAl(s.end)} i les vacances de Nadal comencen el ${s.christmas}, segons l'${link(U.schoolOrder, "Ordre EDF/66/2026")}, i l'11 de novembre no és cap dels festius de tot Catalunya. Una vaga no canvia el calendari escolar: les escoles obren, amb el personal mínim que fixi l'ordre de serveis mínims, i és cada escola qui diu a les famílies què pot garantir aquell dia. Compta també els dies de lliure disposició de la teva escola i la festa local, si n'hi ha: ${link(`/ca/${TOOL_PATHS.school.ca}/`, "calendari escolar 2026-2027")}.`,
        `**Qui fa vaga a l'educació:** el sindicat docent USTEC·STEs ha ratificat la vaga general i diu: «Cridem tot el personal educatiu a fer vaga». ${c.phase === "past" ? "" : "Per tant, alguns docents i altres treballadors de l'escola poden no ser-hi."}`.trim(),
        ...educationLine(c),
        slot(c.slots, "schools").status === "published" && slot(c.slots, "schools").text
          ? `**Serveis mínims a les escoles:** ${slot(c.slots, "schools").text!.ca}`
          : "**Què va fixar l'última vaga general, només com a referència:** per a la del 27 de setembre de 2024, l'Ordre EMT/201/2024 va fixar a cada escola una persona de l'equip directiu i, a més, dos docents per cada quatre grups a infantil i primària i un per cada tres a secundària; el 2024 també fixava el 50% de la plantilla a l'educació especial, a les llars d'infants i al menjador, i el transport escolar es mantenia cap a les escoles d'infantil i primària sense transport públic alternatiu. En paraules d'aquella ordre, cal garantir «un servei de vigilància i atenció» als alumnes. L'ordre de l'11 de novembre pot fixar-ne uns altres.",
      ];
    },
    healthHeading: "Sanitat: hospitals, CAP i farmàcies",
    health: (c) => {
      const s = slot(c.slots, "health");
      return [
        s.status === "published" && s.text
          ? `**Serveis mínims:** ${s.text.ca}`
          : `**Serveis mínims:** encara no publicats (consultat ${caEl(c.checked)}). Els fixarà la mateixa ordre de la Generalitat, que a la vaga general del 2024 cobria tant els centres sanitaris públics com els privats.`,
        "**Què va fixar l'última vaga general, només com a referència:** per a la del 27 de setembre de 2024, l'Ordre EMT/201/2024 va mantenir el funcionament normal de les urgències dels hospitals i de les unitats especials (cures intensives, diàlisi, parts, radioteràpia i quimioteràpia), l'atenció urgent als centres fora de l'hospital durant el seu horari habitual, el transport sanitari urgent i les farmàcies de guàrdia.",
        ...(c.phase === "past"
          ? []
          : [
              `**A més, els metges ja són en vaga:** Metges de Catalunya fa des del 28 d'octubre de 2026 una vaga indefinida del personal facultatiu, que continuava el ${c.checked}. ${link(U.ordreMetges, "L'ordre del Departament d'Empresa i Treball del 22 d'octubre")} hi manté amb normalitat les urgències i les unitats especials. Els detalls, a ${b2link("strikes", "ca", "la guia de vagues a Catalunya")}.`,
            ]),
      ];
    },
    callHeading: "Qui convoca la vaga general i per què",
    callIntro: `És una vaga general de tot l'Estat. CCOO va informar el 19 d'octubre de 2026 que «ya está registrada» i la va presentar als mitjans aquell dia a la seu del Ministeri de Treball, amb UGT, CGT, CNT, la Confederación Intersindical, CO.BAS, el Sindicato de Inquilinas i la Unión de Actores y Actrices. A Catalunya la convoquen CCOO de Catalunya, la UGT de Catalunya i CGT Catalunya. Les reivindicacions, amb les paraules de cada organització:`,
    demands: [
      `**UGT i CCOO** (${link(U.ugtCatalunyaCall, "crida del 13 d'octubre")}, publicada per la UGT de Catalunya): convoquen la vaga «per desbloquejar la negociació col·lectiva» i per apujar els salaris, reduir la jornada laboral, millorar la salut de les persones treballadores i eradicar la precarietat, i exigeixen a les administracions que actuïn «contra l'especulació immobiliària».`,
      `**CCOO de Catalunya** (${link(U.ccooCatalunya, "11n.cat")}): una vaga «per garantir un habitatge assequible», «per millorar els salaris», «perquè viure millor costi menys», «per garantir uns serveis públics de qualitat», per la salut de les persones treballadores i per defensar el sistema públic de pensions.`,
      `**UGT de Catalunya** (${link(U.ugtCatalunya, "ugt.cat")}): «Que l'habitatge no es mengi el teu salari». Vol «recuperar poder adquisitiu, apujar els salaris i desbloquejar la negociació col·lectiva», i diu que «l'habitatge és un dret, no un negoci».`,
      `**UGT** (${link(U.ugt, "ugt.es")}): reclama una pujada del salari mínim interprofessional (SMI) d'almenys el 7% el 2027.`,
      `**CGT Catalunya** (${link(U.cgtCatalunya, "9 d'octubre")}): set reivindicacions, entre les quals la reducció del preu de l'habitatge, la «reducció de la jornada laboral a 35 hores setmanals» sense reducció salarial i un salari mínim i una pensió mínima de 1.500 €.`,
      `**USTEC·STEs** (${link(U.ustec, "9 d'octubre")}): ha ratificat la vaga a l'educació amb el lema «sense casa, no hi ha educació».`,
    ],
    callAfter: (c) => [
      `**Manifestació a Barcelona:** la manifestació central ${c.phase === "past" ? "es va convocar" : "està convocada"} a les 17.30 h als Jardinets de Gràcia, segons ${link(U.llogateres, "el Sindicat de Llogateres de Catalunya")}, que la va anunciar el 20 d'octubre amb la campanya unitària Viure Ens Costa la Vida i la Taula Sindical de Catalunya.`,
      `**Les altres manifestacions:** CCOO de Catalunya anuncia manifestacions l'11 de novembre «en les principals capitals de província» i diu que les anirà anunciant als seus canals; la UGT de Catalunya resumeix el pla així: «L'11N al matí buidarem les empreses, a la tarda omplirem els carrers». El ${c.checked} ni CCOO de Catalunya ni la UGT de Catalunya no n'havien publicat l'hora ni el lloc.`,
    ],
    hoursHeading: "Horari: a quina hora comença i acaba",
    hours: [
      `La vaga comença a les 0 h de l'11 de novembre i dura 24 hores. Segons ${link(U.ccooCatalunya, "CCOO de Catalunya")}, «es convoca per a tot el dia, a totes les activitats».`,
      "On es treballa per torns, «la vaga comença amb el primer torn, encara que aquest comenci abans de les 0 hores, i acaba amb el darrer torn, malgrat que aquest acabi després de les 0h».",
      "Segons CCOO de Catalunya, només les administracions i les empreses que fan «activitats essencials per a la comunitat» poden tenir serveis mínims.",
    ],
    rightsHeading: "Drets de qui fa vaga (i de qui no): què diu la llei",
    rightsIntro: `El dret de vaga el reconeix ${link(U.constitution, "l'article 28.2 de la Constitució")}: «Se reconoce el derecho a la huelga de los trabajadores para la defensa de sus intereses». L'article 6 del ${link(U.rdl17, "Reial decret llei 17/1977")} en fixa els efectes:`,
    rights: [
      "**No et poden acomiadar ni sancionar per fer vaga** (article 6.1), llevat que durant la vaga cometis una falta laboral.",
      `**Aquell dia no cobres:** «Durante la huelga se entenderá suspendido el contrato de trabajo y el trabajador no tendrá derecho al salario» (article 6.2). Segons el ${link(U.treballFaq, "Departament d'Empresa i Treball")}, l'empresa ho descompta de la nòmina següent, amb el salari base, els complements salarials i les parts proporcionals de les pagues extraordinàries.`,
      "**Seguretat Social:** quedes en situació d'alta especial, i ni tu ni l'empresa no cotitzeu aquell dia (article 6.3).",
      "**Qui no vol fer vaga pot treballar:** la llei respecta la llibertat de treball de qui no s'hi vol sumar (article 6.4).",
      "**L'empresa no et pot substituir** per persones que no hi treballaven quan es va comunicar la vaga (article 6.5).",
      "**No cal avisar l'empresa:** «La normativa reguladora del dret de vaga no contempla l'obligació de preavís per part de la persona treballadora», segons el Departament d'Empresa i Treball. El preavís el fan els sindicats que convoquen: cinc dies naturals, o deu si la vaga afecta serveis públics (articles 3 i 4 del Reial decret llei 17/1977).",
      `**Si l'empresa et designa per als serveis mínims, hi has d'anar,** recorda CCOO de Catalunya. A l'última vaga general, l'article 2 de l'${link(U.emt201, "Ordre EMT/201/2024")} deia que l'empresa designa aquestes persones després d'escoltar el comitè de vaga, preferentment entre les que no fan vaga, i que els ho ha de comunicar de manera formal.`,
    ],
    faq: (c) => {
      const pendingCheck = `encara no s'han publicat (consultat ${caEl(c.checked)})`;
      return [
        {
          question: "Què funciona l'11 de novembre?",
          answer:
            c.state === "pending"
              ? `Els serveis essencials funcionen amb serveis mínims: transport públic, escoles, hospitals, farmàcies de guàrdia i serveis d'emergència. Els percentatges ${pendingCheck}: els fixarà la Generalitat per ordre al DOGC, i el Govern espanyol per a l'alta velocitat i la llarga distància. Els posarem en aquesta pàgina quan surtin.`
              : "Els serveis essencials funcionen amb els serveis mínims publicats, que són a la taula d'aquesta pàgina sector per sector: Rodalies, metro i bus, FGC i tramvia, trens de llarga distància, vols, escoles i sanitat.",
        },
        {
          question: "Hi ha escola l'11N?",
          answer: "Sí. L'11 de novembre és dia lectiu al calendari escolar 2026-2027 i una vaga no el canvia: les escoles obren amb el personal mínim que fixa l'ordre de serveis mínims, i cada escola informa les famílies del que pot garantir. Alguns docents poden fer vaga: USTEC·STEs crida tot el personal educatiu a fer-ne.",
        },
        {
          question: "Hi ha metro l'11 de novembre?",
          answer: sectorAnswer(c, "tmb", `Sí, amb serveis mínims, que fixarà la Generalitat i que ${pendingCheck}. A la vaga general del 27 de setembre de 2024 van ser el 85% del servei, però l'ordre de l'11 de novembre pot fixar-ne uns altres.`),
        },
        {
          question: "Hi ha Rodalies l'11 de novembre?",
          answer: `${sectorAnswer(c, "rodalies", `Sí, amb serveis mínims, que fixarà la Generalitat i que ${pendingCheck}. Rodalies publica l'horari de serveis mínims de cada línia al seu web quan surt l'ordre.`)} A més, el 10 i el 12 de novembre hi ha vaga de maquinistes del Grup Renfe convocada per SEMAF.`,
        },
        {
          question: "A quina hora comença la vaga general?",
          answer: "A les 0 h de l'11 de novembre, i dura 24 hores. On es treballa per torns, comença amb el primer torn encara que comenci abans de mitjanit i acaba amb l'últim encara que acabi després, segons CCOO de Catalunya.",
        },
        {
          question: "On i a quina hora és la manifestació de l'11N a Barcelona?",
          answer: `La manifestació central surt a les 17.30 h dels Jardinets de Gràcia, segons el Sindicat de Llogateres de Catalunya, que la va anunciar el 20 d'octubre amb la campanya Viure Ens Costa la Vida i la Taula Sindical de Catalunya. CCOO de Catalunya diu que hi haurà manifestacions a les principals capitals de província i que n'anunciarà els detalls als seus canals; el ${c.checked} encara no n'havia publicat l'hora ni el lloc.`,
        },
        {
          question: "He d'avisar l'empresa si faig vaga?",
          answer: "No. Segons el Departament d'Empresa i Treball, la normativa no obliga la persona treballadora a avisar abans. Si l'empresa et designa formalment per als serveis mínims, sí que has d'anar a treballar.",
        },
        {
          question: "Em descompten el sou si faig vaga?",
          answer: "Sí. Durant la vaga el contracte queda suspès i no tens dret al salari (article 6.2 del Reial decret llei 17/1977). L'empresa descompta les hores no treballades de la nòmina següent, amb la part proporcional de les pagues extraordinàries, i aquell dia ni tu ni l'empresa no cotitzeu a la Seguretat Social.",
        },
        {
          question: "Quan es publiquen els serveis mínims de l'11N?",
          answer:
            c.state === "pending"
              ? `Pocs dies abans: a les vagues generals del 2024, l'ordre de la Generalitat es va signar dos o tres dies abans i el DOGC la va publicar entre dos dies abans i el mateix dia de la vaga. El ${c.checked} encara no hi era.`
              : "Ja s'han publicat: són a la taula d'aquesta pàgina, amb l'enllaç a l'ordre o a l'avís oficial de cada sector.",
        },
      ];
    },
  },
  es: {
    lead: (c) => {
      const who = "la convocan CCOO y UGT, con CGT, CNT y otras organizaciones, para todas las actividades, públicas y privadas";
      if (c.phase === "past") {
        return `**El ${c.day} hubo huelga general de 24 horas en toda España, también en Cataluña,** convocada por CCOO y UGT con CGT, CNT y otras organizaciones. En la tabla de más abajo están los servicios mínimos que se fijaron para cada sector.`;
      }
      const first =
        c.phase === "today"
          ? `**Hoy, ${c.day}, hay huelga general de 24 horas en toda España, también en Cataluña:** ha empezado a las 0 h y ${who}.`
          : `**El ${c.day} hay huelga general de 24 horas en toda España, también en Cataluña:** empieza a las 0 h y ${who}.`;
      const ms = {
        pending: ` **Los servicios mínimos de Rodalies, metro, autobuses, colegios y sanidad aún no se han publicado** (consultado el ${c.checked}): la Generalitat los fija por orden en el DOGC pocos días antes, y los pondremos aquí, sector por sector, en cuanto salgan.`,
        partial: ` **Servicios mínimos de la Generalitat ya publicados:** Rodalies y regionales, metro, autobuses, FGC y tranvía funcionan al 25% de 6.30 a 9.30 h y de 16.30 a 21 h; escuelas y sanidad, en la tabla de más abajo. Los trenes de alta velocidad y larga distancia y los vuelos aún no los tienen (consultado el ${c.checked}).`,
        published: " **Los servicios mínimos ya se han publicado:** Rodalies y regionales, metro, autobuses, FGC y tranvía funcionan al 25% de 6.30 a 9.30 h y de 16.30 a 21 h. Los trenes de larga distancia, los vuelos, las escuelas y la sanidad están en la tabla de más abajo, sector por sector, con el enlace a la orden o al aviso oficial.",
      }[c.state];
      return `${first}${ms}${renfeLeadLine("es")}`;
    },
    keyFactsTitle: "La huelga general del 11 de noviembre, de un vistazo",
    keyFacts: (c) => [
      { label: "Día", value: cap(c.day) },
      { label: "Horario", value: "24 horas desde las 0 h. Donde se trabaja por turnos, desde el primer turno hasta el último" },
      {
        label: "Servicios mínimos",
        value: {
          pending: `Aún no publicados para Rodalies, metro, autobuses, FGC, colegios ni sanidad (consultado el ${c.checked}). Los fija la Generalitat por orden en el DOGC; los trenes de larga distancia, el Gobierno de España`,
          partial: `Publicados en parte (consultado el ${c.checked}): mira la tabla por sectores`,
          published: "Publicados: mira la tabla por sectores",
        }[c.state],
      },
      { label: "Colegios", value: "Es día lectivo: los colegios abren con el personal mínimo que fije la orden de servicios mínimos" },
      { label: "Manifestación en Barcelona", value: `A las 17.30 h, desde los Jardinets de Gràcia, según el Sindicat de Llogateres. CCOO y UGT no habían publicado hora ni lugar el ${c.checked}` },
      renfeKeyFact("es"),
      { label: "Convocatoria", value: "CCOO y UGT, con CGT, CNT y otras organizaciones. En Cataluña, CCOO de Catalunya, UGT de Catalunya y CGT Catalunya; en educación, también USTEC·STEs" },
      { label: "A quién llama", value: "A todas las personas trabajadoras, asalariadas o por cuenta propia, del sector público y del privado" },
    ],
    data: (c) =>
      `Solo ponemos lo que publican los sindicatos convocantes, el BOE, el DOGC, el Departament d'Empresa i Treball y los operadores de transporte, no lo que adelanta la prensa.${c.state === "published" ? "" : c.state === "partial" ? " Los servicios mínimos que aún faltan, los añadiremos a la tabla cuando salgan, con el enlace a la fuente." : " Cuando salgan los servicios mínimos, los añadiremos a la tabla, sector por sector, con el enlace a la orden."}`,
    msHeading: "Servicios mínimos del 11 de noviembre: qué funciona",
    msIntro: (c) =>
      c.state === "pending"
        ? [
            `**Aún no se han publicado.** El ${c.checked}, la ${link(U.treballMs, "lista de huelgas con servicios mínimos del Departament d'Empresa i Treball")} no tenía ninguna orden para el 11 de noviembre, y Rodalies, TMB y FGC no tenían ningún aviso. Cuando salga, la orden también se publicará en el ${link(U.dogc, "DOGC")}.`,
            `Los de los servicios que dependen de la Generalitat (Rodalies y regionales, metro, autobuses, tranvía, FGC, escuelas, sanidad pública y la propia Administración) los fijará el Departament d'Empresa i Treball con una orden que se publica en el DOGC. Los de los servicios del Estado, como la alta velocidad y la larga distancia, los fija el Gobierno de España.`,
            `**Cuándo salen:** en las huelgas generales de 2024, la orden se firmó dos o tres días antes. La ${link(U.emt38, "Ordre EMT/38/2024")} se firmó el 5 de marzo para la huelga del 8, y el DOGC la publicó el 6; la ${link(U.emt201, "Ordre EMT/201/2024")} se firmó el 25 de septiembre para la del 27, y el DOGC la publicó el mismo día 27. Si se repite ese calendario, la orden del 11 de noviembre se firmaría hacia el 8 o el 9 de noviembre, pero no hay ninguna fecha oficial.`,
          ]
        : [
            `Aquí tienes lo que fijan la orden de la Generalitat y los avisos de los operadores, sector por sector, tal como estaban el ${c.checked}. En caso de duda, cuenta el texto oficial enlazado en cada fila.`,
          ],
    willListTitle: "Esta página los pondrá en cuanto salgan",
    willList: "Cuando se publiquen, añadiremos lo que fije la orden para cada servicio, con el enlace al DOGC o al aviso del operador. Hasta entonces, las fuentes oficiales son las de la columna de la derecha de la tabla.",
    tableCaption: "Servicios mínimos del 11 de noviembre: quién los fija y dónde se consultan",
    tableHeaders: ["Servicio", "Quién los fija", "Servicios mínimos", "Dónde se consultan"],
    notPublished: "Aún no publicados",
    tableNote: (c) => `Consultado el ${c.checked}. Las órdenes de la Generalitat también cubren el resto de autobuses urbanos e interurbanos, incluido el que va al aeropuerto.`,
    refHeading: "Qué fijó la última huelga general (2024), solo como referencia",
    ref: "Para la huelga general del 27 de septiembre de 2024, la Ordre EMT/201/2024 fijó el **85% del servicio** en Rodalies y regionales, el metro, los autobuses de TMB, FGC, el tranvía y el resto del transporte urbano e interurbano, incluido el autobús entre Barcelona y el aeropuerto, y permitió repartir ese porcentaje de forma irregular a lo largo del día.",
    refWarningTitle: "No es una previsión para el 11 de noviembre",
    refWarning: "Aquella huelga la convocaban CGT y Solidaridad Obrera, y la orden justificaba los porcentajes, entre otras razones, porque no la habían convocado «altres associacions sindicals que disposen de més àmplia representativitat en el teixit laboral català» (otros sindicatos con más representatividad en Cataluña). La del 11 de noviembre la convocan CCOO y UGT, y la orden puede fijar porcentajes distintos.",
    sectors: {
      rodalies: {
        name: "Rodalies y regionales",
        setBy: "Generalitat (orden en el DOGC)",
        setter: "Los fijará la orden de la Generalitat en el DOGC.",
        where: `${link(U.rodaliesStatus, "rodalies.gencat.cat")}, con el horario de cada línea; el mismo día, [los avisos de tu línea](${rodaliesHub("es")})`,
      },
      tmb: {
        name: "Metro y autobuses de TMB",
        setBy: "Generalitat (orden en el DOGC)",
        setter: "Los fijará la orden de la Generalitat en el DOGC.",
        where: `${link(U.tmb, "tmb.cat")}, avisos de servicio`,
      },
      fgcTram: {
        name: "FGC y tranvía",
        setBy: "Generalitat (orden en el DOGC)",
        setter: "Los fijará la orden de la Generalitat en el DOGC.",
        where: link(U.fgc, "fgc.cat"),
      },
      longDistance: {
        name: "Alta velocidad y larga distancia (Renfe, Ouigo)",
        setBy: "Gobierno de España",
        setter: "Los fija el Gobierno de España, no la Generalitat.",
        where: `${link(U.renfe, "renfe.com")} y ${link(U.ouigo, "ouigo.com")}`,
      },
      airports: {
        name: "Vuelos de El Prat, Girona y Reus",
        setBy: "Gobierno de España (Ministerio de Transportes)",
        setter: "Los fija el Ministerio de Transportes, no la Generalitat.",
        where: `${link(U.aena, "Infovuelos de Aena")} y tu compañía aérea`,
      },
      schools: {
        name: "Colegios, institutos y guarderías",
        setBy: "Generalitat (orden en el DOGC)",
        setter: "Los fijará la orden de la Generalitat en el DOGC.",
        where: "El colegio informa a las familias",
      },
      health: {
        name: "Hospitales, CAP y farmacias de guardia",
        setBy: "Generalitat (orden en el DOGC)",
        setter: "Los fijará la orden de la Generalitat en el DOGC.",
        where: "Tu centro de salud u hospital",
      },
    },
    msLine: (c, key) => {
      const s = slot(c.slots, key);
      return s.status === "published" && s.text
        ? `**Servicios mínimos:** ${s.text.es}`
        : `**Servicios mínimos:** aún no publicados (consultado el ${c.checked}). ${COPY.es.sectors[key].setter}`;
    },
    transportHeading: "Transporte: Rodalies, metro, bus, FGC, trenes y aviones",
    transportIntro: "Una huelga general puede afectar a todos los operadores a la vez, y cada uno publica sus horarios de servicios mínimos cuando sale la orden. Míralos la noche antes y la misma mañana: las órdenes permiten repartir el porcentaje de forma desigual a lo largo del día, así que no todos los trenes o autobuses de tu hora estarán.",
    more: {
      rodalies: `Rodalies publica el horario de servicios mínimos de cada línea en su ${link(U.rodaliesStatus, "web de alteraciones del servicio")}: para la huelga de Renfe del 29 de octubre de 2026, el aviso con los porcentajes ya estaba actualizado el día 26.${RODALIES_LIVE_11N.es} **El día antes, huelga en Renfe:** el sindicato de maquinistas SEMAF convocó un paro total el martes 10 de noviembre, según ${link(U.semaf1012, "su comunicado del 29 de octubre")}, ${{ pending: "sin horas ni servicios mínimos publicados todavía", published: "con servicios mínimos ya publicados", none: "sin servicios mínimos publicados" }[RENFE_NOV_MS]}. Los paros parciales que también había convocado el jueves 12 los desconvocó el 10 de noviembre y los sustituyó por una nueva huelga el lunes 23, según ${link(U.semaf23, "otro comunicado")}. Todo lo que se sabe, en ${b2link("strikeRenfe", "es", "la guía de la huelga de Renfe")}.`,
      tmb: `TMB los publica en sus ${link(U.tmb, "avisos de servicio")}. El horario de un día normal está en ${b2link("hours", "es", "el horario del metro y del NitBus")}.`,
      fgcTram: `FGC informa del estado del servicio en ${link(U.fgc, "fgc.cat")}. Las órdenes de las huelgas generales de 2024 también incluían el tranvía y el resto de autobuses urbanos e interurbanos.`,
      longDistance: `Los trenes de alta velocidad y de larga distancia son servicios del Estado, y por eso no están en la orden de la Generalitat: para la huelga de Ouigo de este otoño, los servicios mínimos los fijó el Ministerio de Transportes, con ${link(U.ouigoResolution, "una resolución del 27 de octubre")}. Si tienes billete para el 11, mira ${link(U.renfe, "renfe.com")} o la web de tu operador; la huelga de maquinistas de SEMAF del 10 de noviembre también afectaba a los trenes de Renfe (la del 12 se desconvocó).`,
      airports: `Los vuelos de El Prat, Girona y Reus, que son aeropuertos de Aena, tienen los servicios mínimos que fija el Ministerio de Transportes; las órdenes de la Generalitat solo fijan la operativa de los aeropuertos que gestiona ella, Lleida-Alguaire y Andorra-La Seu d'Urgell. Antes de ir al aeropuerto, mira el estado del vuelo en tu compañía o en ${link(U.aena, "Infovuelos de Aena")}, y las formas de llegar en ${b2link("airport", "es", "la guía del aeropuerto al centro de Barcelona")}.`,
    },
    taxiHeading: "Taxi",
    taxi: "Las órdenes de servicios mínimos de las huelgas generales de 2024 (EMT/38/2024 y EMT/201/2024) no mencionaban el taxi.",
    schoolsHeading: "¿Hay colegio el 11 de noviembre?",
    schools: (c) => {
      const s = schoolSpan("es");
      return [
        c.phase === "past"
          ? `**Sí, fue día lectivo.** El curso 2026-2027 va del ${s.start} al ${s.end} y las vacaciones de Navidad empiezan el ${s.christmas}, según la ${link(U.schoolOrder, "Ordre EDF/66/2026")}, y el 11 de noviembre no era ninguno de los festivos de toda Cataluña. Una huelga no cambia el calendario escolar: los colegios abrieron, con el personal mínimo que fijaba la orden de servicios mínimos, y cada colegio decía a las familias qué podía garantizar ese día. El calendario completo: ${link(`/es/${TOOL_PATHS.school.es}/`, "calendario escolar 2026-2027")}.`
          : `**Sí, es día lectivo.** El curso 2026-2027 va del ${s.start} al ${s.end} y las vacaciones de Navidad empiezan el ${s.christmas}, según la ${link(U.schoolOrder, "Ordre EDF/66/2026")}, y el 11 de noviembre no es ninguno de los festivos de toda Cataluña. Una huelga no cambia el calendario escolar: los colegios abren, con el personal mínimo que fije la orden de servicios mínimos, y es cada colegio quien dice a las familias qué puede garantizar ese día. Cuenta también los días de libre disposición de tu colegio y la fiesta local, si la hay: ${link(`/es/${TOOL_PATHS.school.es}/`, "calendario escolar 2026-2027")}.`,
        `**Quién hace huelga en la educación:** el sindicato docente USTEC·STEs ha ratificado la huelga general y llama a todo el personal educativo a la huelga («Cridem tot el personal educatiu a fer vaga»). ${c.phase === "past" ? "" : "Por tanto, algunos docentes y otros trabajadores del colegio pueden no estar."}`.trim(),
        ...educationLine(c),
        slot(c.slots, "schools").status === "published" && slot(c.slots, "schools").text
          ? `**Servicios mínimos en los colegios:** ${slot(c.slots, "schools").text!.es}`
          : "**Qué fijó la última huelga general, solo como referencia:** para la del 27 de septiembre de 2024, la Ordre EMT/201/2024 fijó en cada escuela una persona del equipo directivo y, además, dos docentes por cada cuatro grupos en infantil y primaria y uno por cada tres en secundaria; en 2024 también fijaba el 50% de la plantilla en educación especial, en las guarderías y en el comedor, y el transporte escolar se mantenía hacia las escuelas de infantil y primaria sin transporte público alternativo. En palabras de aquella orden, hay que garantizar «un servei de vigilància i atenció» a los alumnos. La orden del 11 de noviembre puede fijar otros.",
      ];
    },
    healthHeading: "Sanidad: hospitales, CAP y farmacias",
    health: (c) => {
      const s = slot(c.slots, "health");
      return [
        s.status === "published" && s.text
          ? `**Servicios mínimos:** ${s.text.es}`
          : `**Servicios mínimos:** aún no publicados (consultado el ${c.checked}). Los fijará la misma orden de la Generalitat, que en la huelga general de 2024 cubría tanto los centros sanitarios públicos como los privados.`,
        "**Qué fijó la última huelga general, solo como referencia:** para la del 27 de septiembre de 2024, la Ordre EMT/201/2024 mantuvo el funcionamiento normal de las urgencias de los hospitales y de las unidades especiales (cuidados intensivos, diálisis, partos, radioterapia y quimioterapia), la atención urgente en los centros fuera del hospital durante su horario habitual, el transporte sanitario urgente y las farmacias de guardia.",
        ...(c.phase === "past"
          ? []
          : [
              `**Además, los médicos ya están en huelga:** Metges de Catalunya mantiene desde el 28 de octubre de 2026 una huelga indefinida del personal facultativo, que seguía el ${c.checked}. ${link(U.ordreMetges, "La orden del Departament d'Empresa i Treball del 22 de octubre")} mantiene con normalidad las urgencias y las unidades especiales. Los detalles, en ${b2link("strikes", "es", "la guía de huelgas en Cataluña")}.`,
            ]),
      ];
    },
    callHeading: "Quién convoca la huelga general y por qué",
    callIntro: `Es una huelga general de toda España. CCOO informó el 19 de octubre de 2026 de que «ya está registrada» y la presentó a los medios ese día en la sede del Ministerio de Trabajo, con UGT, CGT, CNT, la Confederación Intersindical, CO.BAS, el Sindicato de Inquilinas y la Unión de Actores y Actrices. En Cataluña la convocan CCOO de Catalunya, la UGT de Catalunya y CGT Catalunya. Las reivindicaciones, con las palabras de cada organización:`,
    demands: [
      `**CCOO y UGT** (${link(U.ccooCall, "convocatoria del 7 de octubre")}): llaman a la huelga «para desbloquear la negociación colectiva», para «subir salarios», «reducir la jornada», «mejorar la salud de las personas trabajadoras» y «erradicar la precariedad», y para que las administraciones impulsen políticas «que acaben con la especulación de la vivienda».`,
      `**UGT** (${link(U.ugt, "ugt.es")}): «Reclamamos una subida del SMI de, al menos, un 7% en 2027».`,
      `**CCOO de Catalunya** (${link(U.ccooCatalunya, "11n.cat")}): una huelga para garantizar una vivienda asequible, mejorar los salarios, que vivir mejor cueste menos, garantizar unos servicios públicos de calidad, por la salud de las personas trabajadoras y por el sistema público de pensiones.`,
      `**UGT de Catalunya** (${link(U.ugtCatalunya, "ugt.cat")}): «Que l'habitatge no es mengi el teu salari» (que la vivienda no se coma tu salario); quiere recuperar poder adquisitivo, subir los salarios y desbloquear la negociación colectiva.`,
      `**CGT Catalunya** (${link(U.cgtCatalunya, "9 de octubre")}): siete reivindicaciones, entre ellas bajar el precio de la vivienda, la reducción de la jornada laboral a 35 horas semanales sin reducción salarial y un salario mínimo y una pensión mínima de 1.500 €.`,
      `**USTEC·STEs** (${link(U.ustec, "9 de octubre")}): ha ratificado la huelga en la educación con el lema «sense casa, no hi ha educació» (sin casa no hay educación).`,
    ],
    callAfter: (c) => [
      `**Manifestación en Barcelona:** la manifestación central ${c.phase === "past" ? "se convocó" : "está convocada"} a las 17.30 h en los Jardinets de Gràcia, según ${link(U.llogateres, "el Sindicat de Llogateres de Catalunya")} (el sindicato de inquilinas de Cataluña), que la anunció el 20 de octubre con la campaña unitaria Viure Ens Costa la Vida y la Taula Sindical de Catalunya.`,
      `**Las demás manifestaciones:** CCOO de Catalunya anuncia manifestaciones el 11 de noviembre «en les principals capitals de província» (en las principales capitales de provincia) y dice que las irá anunciando en sus canales; la UGT de Catalunya resume el plan así: por la mañana, vaciar las empresas, y por la tarde, llenar las calles. El ${c.checked} ni CCOO de Catalunya ni la UGT de Catalunya habían publicado la hora ni el lugar.`,
    ],
    hoursHeading: "Horario: a qué hora empieza y acaba",
    hours: [
      `La huelga empieza a las 0 h del 11 de noviembre y dura 24 horas. Según ${link(U.ccooCatalunya, "CCOO de Catalunya")}, se convoca para todo el día y en todas las actividades.`,
      "Donde se trabaja por turnos, la huelga empieza con el primer turno, aunque comience antes de las 0 h, y acaba con el último, aunque termine después.",
      "Según CCOO de Catalunya, solo las administraciones y las empresas que realizan actividades esenciales para la comunidad pueden tener servicios mínimos.",
    ],
    rightsHeading: "Derechos de quien hace huelga (y de quien no): qué dice la ley",
    rightsIntro: `El derecho de huelga lo reconoce ${link(U.constitution, "el artículo 28.2 de la Constitución")}: «Se reconoce el derecho a la huelga de los trabajadores para la defensa de sus intereses». El artículo 6 del ${link(U.rdl17, "Real Decreto-ley 17/1977")} fija sus efectos:`,
    rights: [
      "**No te pueden despedir ni sancionar por hacer huelga** (artículo 6.1), salvo que durante la huelga cometas una falta laboral.",
      `**Ese día no cobras:** «Durante la huelga se entenderá suspendido el contrato de trabajo y el trabajador no tendrá derecho al salario» (artículo 6.2). Según el ${link(U.treballFaq, "Departament d'Empresa i Treball")}, la empresa lo descuenta de la nómina siguiente, con el salario base, los complementos salariales y las partes proporcionales de las pagas extraordinarias.`,
      "**Seguridad Social:** quedas en situación de alta especial, y ni tú ni la empresa cotizáis ese día (artículo 6.3).",
      "**Quien no quiera hacer huelga puede trabajar:** la ley respeta «la libertad de trabajo» de quien no quiera sumarse (artículo 6.4).",
      "**La empresa no te puede sustituir** por personas que no trabajaban en ella cuando se comunicó la huelga (artículo 6.5).",
      "**No hace falta avisar a la empresa:** la normativa del derecho de huelga no obliga a la persona trabajadora a avisar antes, según el Departament d'Empresa i Treball, y UGT lo dice así: «No tienes obligación de comunicar previamente a tu empresa que vas a secundar una huelga legal». El preaviso lo dan los sindicatos que convocan: cinco días naturales, o diez si la huelga afecta a servicios públicos (artículos 3 y 4 del Real Decreto-ley 17/1977).",
      `**Si la empresa te designa para los servicios mínimos, tienes que ir,** recuerda CCOO de Catalunya. En la última huelga general, el artículo 2 de la ${link(U.emt201, "Ordre EMT/201/2024")} decía que la empresa designa a esas personas tras escuchar al comité de huelga, preferentemente entre las que no hacen huelga, y que se lo debe comunicar de forma formal.`,
    ],
    faq: (c) => {
      const pendingCheck = `aún no se han publicado (consultado el ${c.checked})`;
      return [
        {
          question: "¿Qué funciona el 11 de noviembre?",
          answer:
            c.state === "pending"
              ? `Los servicios esenciales funcionan con servicios mínimos: transporte público, colegios, hospitales, farmacias de guardia y servicios de emergencia. Los porcentajes ${pendingCheck}: los fijará la Generalitat por orden en el DOGC, y el Gobierno de España para la alta velocidad y la larga distancia. Los pondremos en esta página en cuanto salgan.`
              : "Los servicios esenciales funcionan con los servicios mínimos publicados, que están en la tabla de esta página sector por sector: Rodalies, metro y bus, FGC y tranvía, trenes de larga distancia, vuelos, colegios y sanidad.",
        },
        {
          question: "¿Hay colegio el 11N?",
          answer: "Sí. El 11 de noviembre es día lectivo en el calendario escolar 2026-2027 y una huelga no lo cambia: los colegios abren con el personal mínimo que fija la orden de servicios mínimos, y cada colegio informa a las familias de lo que puede garantizar. Algunos docentes pueden hacer huelga: USTEC·STEs llama a todo el personal educativo a hacerla.",
        },
        {
          question: "¿Hay metro el 11 de noviembre?",
          answer: sectorAnswer(c, "tmb", `Sí, con servicios mínimos, que fijará la Generalitat y que ${pendingCheck}. En la huelga general del 27 de septiembre de 2024 fueron el 85% del servicio, pero la orden del 11 de noviembre puede fijar otros.`),
        },
        {
          question: "¿Hay Rodalies el 11 de noviembre?",
          answer: `${sectorAnswer(c, "rodalies", `Sí, con servicios mínimos, que fijará la Generalitat y que ${pendingCheck}. Rodalies publica el horario de servicios mínimos de cada línea en su web cuando sale la orden.`)} Además, el 10 y el 12 de noviembre hay huelga de maquinistas del Grupo Renfe convocada por SEMAF.`,
        },
        {
          question: "¿A qué hora empieza la huelga general?",
          answer: "A las 0 h del 11 de noviembre, y dura 24 horas. Donde se trabaja por turnos, empieza con el primer turno aunque comience antes de medianoche y acaba con el último aunque termine después, según CCOO de Catalunya.",
        },
        {
          question: "¿Dónde y a qué hora es la manifestación del 11 de noviembre en Barcelona?",
          answer: `La manifestación central sale a las 17.30 h de los Jardinets de Gràcia, según el Sindicat de Llogateres de Catalunya, que la anunció el 20 de octubre con la campaña Viure Ens Costa la Vida y la Taula Sindical de Catalunya. CCOO de Catalunya dice que habrá manifestaciones en las principales capitales de provincia y que anunciará los detalles en sus canales; el ${c.checked} aún no había publicado la hora ni el lugar.`,
        },
        {
          question: "¿Tengo que avisar a la empresa si hago huelga?",
          answer: "No. Según el Departament d'Empresa i Treball, la normativa no obliga a la persona trabajadora a avisar antes. Si la empresa te designa formalmente para los servicios mínimos, sí tienes que ir a trabajar.",
        },
        {
          question: "¿Me descuentan el sueldo si hago huelga?",
          answer: "Sí. Durante la huelga el contrato queda suspendido y no tienes derecho al salario (artículo 6.2 del Real Decreto-ley 17/1977). La empresa descuenta las horas no trabajadas de la nómina siguiente, con la parte proporcional de las pagas extraordinarias, y ese día ni tú ni la empresa cotizáis a la Seguridad Social.",
        },
        {
          question: "¿Cuándo se publican los servicios mínimos del 11N?",
          answer:
            c.state === "pending"
              ? `Pocos días antes: en las huelgas generales de 2024, la orden de la Generalitat se firmó dos o tres días antes y el DOGC la publicó entre dos días antes y el mismo día de la huelga. El ${c.checked} aún no estaba.`
              : "Ya se han publicado: están en la tabla de esta página, con el enlace a la orden o al aviso oficial de cada sector.",
        },
      ];
    },
  },
  en: {
    lead: (c) => {
      const who = "it was called by the CCOO and UGT unions, with CGT, CNT and other organisations, and covers every activity, public and private";
      if (c.phase === "past") {
        return `**There was a 24-hour general strike across Spain, Catalonia included, on ${c.day},** called by CCOO and UGT with CGT, CNT and other organisations. The table below shows the minimum services set for each sector.`;
      }
      const first =
        c.phase === "today"
          ? `**Today, ${c.day}, there is a 24-hour general strike across Spain, Barcelona and Catalonia included:** it began at midnight; ${who}.`
          : `**On ${c.day} there is a 24-hour general strike across Spain, Barcelona and Catalonia included:** it starts at midnight (00:00); ${who}.`;
      const ms = {
        pending: ` **Minimum services for Rodalies, the metro, buses, schools and health have not been published yet** (checked on ${c.checked}): the Generalitat sets them in an order in the DOGC, its official gazette, a few days before, and we will add them here, sector by sector, as soon as they are out.`,
        partial: ` **The Generalitat's minimum services are out:** Rodalies and regional trains, metro, buses, FGC and tram run at 25% from 06:30 to 09:30 and from 16:30 to 21:00; schools and health are in the table below. High-speed and long-distance trains and flights have none yet (checked on ${c.checked}).`,
        published: " **Minimum services have been published:** Rodalies and regional trains, metro, buses, FGC and tram run at 25% from 06:30 to 09:30 and from 16:30 to 21:00. Long-distance trains, flights, schools and health are in the table below, sector by sector, with a link to the official order or notice.",
      }[c.state];
      return `${first}${ms}${renfeLeadLine("en")}`;
    },
    keyFactsTitle: "The 11 November general strike at a glance",
    keyFacts: (c) => [
      { label: "Day", value: c.day },
      { label: "Hours", value: "24 hours from 00:00. Where people work shifts, from the first shift to the last" },
      {
        label: "Minimum services",
        value: {
          pending: `Not published yet for Rodalies, the metro, buses, FGC, schools or health (checked on ${c.checked}). The Generalitat sets them in the DOGC; the Spanish government for long-distance trains`,
          partial: `Partly published (checked on ${c.checked}): see the table by sector`,
          published: "Published: see the table by sector",
        }[c.state],
      },
      { label: "Schools", value: "A school day: schools open with the minimum staff the minimum-services order sets" },
      { label: "Barcelona demonstration", value: `17:30, from the Jardinets de Gràcia, according to the tenants' union Sindicat de Llogateres. CCOO and UGT had published no time or place by ${c.checked}` },
      renfeKeyFact("en"),
      { label: "Called by", value: "CCOO and UGT, with CGT, CNT and other organisations. In Catalonia, CCOO de Catalunya, UGT de Catalunya and CGT Catalunya; in education, the teachers' union USTEC·STEs too" },
      { label: "Who is called out", value: "All workers, employed or self-employed, public and private" },
    ],
    data: (c) =>
      `We only print what the unions calling the strike, the BOE and DOGC gazettes, the Generalitat's Department of Business and Labour and the transport operators publish, never what the press reports ahead of them.${c.state === "published" ? "" : c.state === "partial" ? " The minimum services still missing will be added to the table when they are out, with a link to the source." : " When minimum services come out, we will add them to the table, sector by sector, with a link to the order."}`,
    msHeading: "Minimum services on 11 November: what runs",
    msIntro: (c) =>
      c.state === "pending"
        ? [
            `**Not published yet.** On ${c.checked}, the ${link(U.treballMs, "Department of Business and Labour's list of strikes with minimum services")} had no order for 11 November, and Rodalies, TMB and FGC had no notice about it. Once out, the order will also be published in the ${link(U.dogc, "DOGC")}.`,
            `For services that answer to the Generalitat (Rodalies and regional trains, metro, buses, tram, FGC, schools, public healthcare and the Catalan administration itself), the Department of Business and Labour will set them in an order published in the DOGC. For State services such as high-speed and long-distance trains, the Spanish government sets them.`,
            `**When they come out:** in the 2024 general strikes the order was signed two or three days before. ${link(U.emt38, "Order EMT/38/2024")} was signed on 5 March for the strike on the 8th and published in the DOGC on the 6th; ${link(U.emt201, "Order EMT/201/2024")} was signed on 25 September for the strike on the 27th and published in the DOGC on the 27th itself. If that timing repeats, the 11 November order would be signed around 8 or 9 November, but there is no official date.`,
          ]
        : [
            `Here is what the Generalitat's order and the operators' notices set, sector by sector, as they stood on ${c.checked}. If in doubt, the official text linked in each row is what counts.`,
          ],
    willListTitle: "This page will list them as soon as they are out",
    willList: "Once they are published, we will add what the order sets for each service, with a link to the DOGC or to the operator's notice. Until then, the official sources are in the right-hand column of the table.",
    tableCaption: "Minimum services on 11 November: who sets them and where to check",
    tableHeaders: ["Service", "Who sets them", "Minimum services", "Where to check"],
    notPublished: "Not published yet",
    tableNote: (c) => `Checked on ${c.checked}. The Generalitat's orders also cover all other urban and interurban buses, including the airport bus.`,
    refHeading: "What the last general strike's order set (2024), for reference only",
    ref: "For the general strike of 27 September 2024, Order EMT/201/2024 set **85% of normal service** on Rodalies and regional trains, the metro, TMB buses, FGC, the tram and all other urban and interurban transport, including the bus between Barcelona and the airport, and let operators spread that percentage unevenly over the day.",
    refWarningTitle: "This is not a forecast for 11 November",
    refWarning: "That strike was called by CGT and Solidaridad Obrera, and the order justified its percentages partly because it had not been called by \"altres associacions sindicals que disposen de més àmplia representativitat en el teixit laboral català\" (other unions with wider representation among Catalan workers). The 11 November strike is called by CCOO and UGT, so the order may set different percentages.",
    sectors: {
      rodalies: {
        name: "Rodalies and regional trains",
        setBy: "Generalitat (order in the DOGC)",
        setter: "The Generalitat's order in the DOGC will set them.",
        where: `${link(U.rodaliesStatus, "rodalies.gencat.cat")}, with a timetable per line; on the day, [your line's notices](${rodaliesHub("en")})`,
      },
      tmb: {
        name: "TMB metro and buses",
        setBy: "Generalitat (order in the DOGC)",
        setter: "The Generalitat's order in the DOGC will set them.",
        where: `${link(U.tmb, "tmb.cat")}, service notices`,
      },
      fgcTram: {
        name: "FGC and tram",
        setBy: "Generalitat (order in the DOGC)",
        setter: "The Generalitat's order in the DOGC will set them.",
        where: link(U.fgc, "fgc.cat"),
      },
      longDistance: {
        name: "High-speed and long-distance trains (Renfe, Ouigo)",
        setBy: "Spanish government",
        setter: "The Spanish government sets them, not the Generalitat.",
        where: `${link(U.renfe, "renfe.com")} and ${link(U.ouigo, "ouigo.com")}`,
      },
      airports: {
        name: "Flights at Barcelona-El Prat, Girona and Reus",
        setBy: "Spanish government (Ministry of Transport)",
        setter: "The Spanish Ministry of Transport sets them, not the Generalitat.",
        where: `${link(U.aena, "Aena's Infovuelos")} and your airline`,
      },
      schools: {
        name: "Schools and nurseries",
        setBy: "Generalitat (order in the DOGC)",
        setter: "The Generalitat's order in the DOGC will set them.",
        where: "Your school tells families",
      },
      health: {
        name: "Hospitals, health centres and duty pharmacies",
        setBy: "Generalitat (order in the DOGC)",
        setter: "The Generalitat's order in the DOGC will set them.",
        where: "Your health centre or hospital",
      },
    },
    msLine: (c, key) => {
      const s = slot(c.slots, key);
      return s.status === "published" && s.text
        ? `**Minimum services:** ${s.text.en}`
        : `**Minimum services:** not published yet (checked on ${c.checked}). ${COPY.en.sectors[key].setter}`;
    },
    transportHeading: "Transport: Rodalies, metro, buses, FGC, trains and flights",
    transportIntro: "A general strike can hit every operator at once, and each publishes its minimum-service timetables once the order is out. Check them the evening before and that morning: the orders let operators spread the percentage unevenly over the day, so not every train or bus at your usual time will run.",
    more: {
      rodalies: `Rodalies publishes a minimum-service timetable for every line on its ${link(U.rodaliesStatus, "service changes page")}: for the Renfe strike of 29 October 2026, the notice with the percentages had been updated by the 26th.${RODALIES_LIVE_11N.en} **A Renfe strike the day before:** the train drivers' union SEMAF called a full stoppage on Tuesday 10 November, according to ${link(U.semaf1012, "its notice of 29 October")}, ${{ pending: "with no hours or minimum services published yet", published: "and its minimum services are out", none: "with no minimum services published" }[RENFE_NOV_MS]}. The partial stoppages it had also called for Thursday 12 November were withdrawn on 10 November and replaced with a new strike on Monday 23 November, according to ${link(U.semaf23, "a later notice")}. Everything known about it is in ${b2link("strikeRenfe", "en", "our Renfe strike guide")}.`,
      tmb: `TMB publishes them in its ${link(U.tmb, "service notices")}. Normal-day hours are in ${b2link("hours", "en", "Barcelona metro and night bus hours")}.`,
      fgcTram: `FGC posts its service status on ${link(U.fgc, "fgc.cat")}. The 2024 general-strike orders also covered the tram and all other urban and interurban buses.`,
      longDistance: `High-speed and long-distance trains are State services, so they are not in the Generalitat's order: for Ouigo's strike this autumn, the Ministry of Transport set the minimum services in ${link(U.ouigoResolution, "a resolution of 27 October")}. If you have a ticket for the 11th, check ${link(U.renfe, "renfe.com")} or your operator's website; SEMAF's drivers' strike on 10 November also affected Renfe trains (the 12th's was withdrawn).`,
      airports: `Flights at Barcelona-El Prat, Girona and Reus, which are Aena airports, have the minimum services set by the Spanish Ministry of Transport; the Generalitat's orders only set the operations of the two airports it runs, Lleida-Alguaire and Andorra-La Seu d'Urgell. Before you leave for the airport, check your flight with your airline or on ${link(U.aena, "Aena's Infovuelos")}, and the ways to get there in ${b2link("airport", "en", "our airport to city centre guide")}.`,
    },
    taxiHeading: "Taxis",
    taxi: "The minimum-services orders for the 2024 general strikes (EMT/38/2024 and EMT/201/2024) did not mention taxis.",
    schoolsHeading: "Is there school on 11 November?",
    schools: (c) => {
      const s = schoolSpan("en");
      return [
        c.phase === "past"
          ? `**Yes, it was a school day.** The 2026-2027 school year runs from ${s.start} to ${s.end}, with the Christmas holidays starting on ${s.christmas}, under ${link(U.schoolOrder, "Order EDF/66/2026")}, and 11 November was not one of Catalonia's public holidays. A strike does not change the school calendar: schools opened with the minimum staff the minimum-services order set, and each school told families what it could provide that day. The full calendar: ${link(`/en/${TOOL_PATHS.school.en}/`, "Catalonia school calendar 2026-2027")}.`
          : `**Yes, it is a school day.** The 2026-2027 school year runs from ${s.start} to ${s.end}, with the Christmas holidays starting on ${s.christmas}, under ${link(U.schoolOrder, "Order EDF/66/2026")}, and 11 November is not one of Catalonia's public holidays. A strike does not change the school calendar: schools open with the minimum staff the minimum-services order sets, and each school tells families what it can provide that day. Also check your school's own free days and any local holiday: ${link(`/en/${TOOL_PATHS.school.en}/`, "Catalonia school calendar 2026-2027")}.`,
        `**Who strikes in education:** the teachers' union USTEC·STEs has ratified the general strike and calls all education staff out ("Cridem tot el personal educatiu a fer vaga"). ${c.phase === "past" ? "" : "So some teachers and other school staff may be absent."}`.trim(),
        ...educationLine(c),
        slot(c.slots, "schools").status === "published" && slot(c.slots, "schools").text
          ? `**Minimum services in schools:** ${slot(c.slots, "schools").text!.en}`
          : "**What the last general strike's order set, for reference only:** for the strike of 27 September 2024, Order EMT/201/2024 required one member of each school's management team plus two teachers for every four classes in nursery and primary and one for every three in secondary; in 2024 it also set 50% of staff in special education, nurseries and lunchtime cover, and kept school buses running to nursery and primary schools with no public transport alternative. In that order's words, pupils must get \"un servei de vigilància i atenció\" (supervision and care). The 11 November order may set different levels.",
      ];
    },
    healthHeading: "Health: hospitals, health centres and pharmacies",
    health: (c) => {
      const s = slot(c.slots, "health");
      return [
        s.status === "published" && s.text
          ? `**Minimum services:** ${s.text.en}`
          : `**Minimum services:** not published yet (checked on ${c.checked}). The same Generalitat order will set them; in the 2024 general strike it covered both public and private health centres.`,
        "**What the last general strike's order set, for reference only:** for the strike of 27 September 2024, Order EMT/201/2024 kept hospital A&E and the special units (intensive care, dialysis, maternity, radiotherapy and chemotherapy) running normally, urgent care at health centres outside hospitals during their usual hours, urgent patient transport and the duty pharmacies.",
        ...(c.phase === "past"
          ? []
          : [
              `**Doctors are already on strike:** since 28 October 2026 the doctors' union Metges de Catalunya has held an indefinite strike of medical staff, still on as of ${c.checked}. ${link(U.ordreMetges, "The Department of Business and Labour's order of 22 October")} keeps A&E and the special units running normally. Details in ${b2link("strikes", "en", "our guide to strikes in Barcelona and Catalonia")}.`,
            ]),
      ];
    },
    callHeading: "Who called the general strike and why",
    callIntro: `It is a nationwide general strike. CCOO said on 19 October 2026 that it "ya está registrada" (has been registered) and presented it to the press that day at the Ministry of Labour, with UGT, CGT, CNT, Confederación Intersindical, CO.BAS, the Sindicato de Inquilinas tenants' union and the actors' union Unión de Actores y Actrices. In Catalonia it is called by CCOO de Catalunya, UGT de Catalunya and CGT Catalunya. Their demands, in each organisation's words:`,
    demands: [
      `**CCOO and UGT** (${link(U.ccooCall, "call of 7 October")}): they call the strike "para desbloquear la negociación colectiva" (to unblock collective bargaining), to raise wages, cut working hours, improve workers' health and end job precariousness, and to push all administrations towards policies that end housing speculation.`,
      `**UGT** (${link(U.ugt, "ugt.es")}): "Reclamamos una subida del SMI de, al menos, un 7% en 2027" (a rise in the minimum wage of at least 7% in 2027).`,
      `**CCOO de Catalunya** (${link(U.ccooCatalunya, "11n.cat")}): a strike for affordable housing, higher wages, a cheaper cost of living, quality public services, workers' health and the public pension system.`,
      `**UGT de Catalunya** (${link(U.ugtCatalunya, "ugt.cat")}): "Que l'habitatge no es mengi el teu salari" (don't let housing eat your wages); it wants to recover purchasing power, raise wages and unblock collective bargaining.`,
      `**CGT Catalunya** (${link(U.cgtCatalunya, "9 October")}): seven demands, including lower housing prices, a 35-hour working week with no loss of pay, and a minimum wage and minimum pension of €1,500.`,
      `**USTEC·STEs** (${link(U.ustec, "9 October")}): ratified the strike in education under the slogan "sense casa, no hi ha educació" (no home, no education).`,
    ],
    callAfter: (c) => [
      `**Barcelona demonstration:** the central march ${c.phase === "past" ? "was called" : "is called"} for 17:30 at the Jardinets de Gràcia, according to ${link(U.llogateres, "the Catalan tenants' union Sindicat de Llogateres")}, which announced it on 20 October with the joint campaign Viure Ens Costa la Vida and the Taula Sindical de Catalunya.`,
      `**Other demonstrations:** CCOO de Catalunya says there will be demonstrations on 11 November "en les principals capitals de província" (in the main provincial capitals) and that it will announce them on its channels; UGT de Catalunya sums up the plan as emptying workplaces in the morning and filling the streets in the afternoon. On ${c.checked} neither CCOO de Catalunya nor UGT de Catalunya had published a time or place.`,
    ],
    hoursHeading: "Hours: when it starts and ends",
    hours: [
      `The strike starts at 00:00 on 11 November and lasts 24 hours. According to ${link(U.ccooCatalunya, "CCOO de Catalunya")}, it is called for the whole day and every activity.`,
      "Where people work shifts, the strike starts with the first shift, even if that begins before midnight, and ends with the last one, even if that ends after midnight.",
      "According to CCOO de Catalunya, only public administrations and companies carrying out activities essential to the community can have minimum services.",
    ],
    rightsHeading: "Rights of those who strike (and those who don't): what the law says",
    rightsIntro: `The right to strike is recognised by ${link(U.constitution, "Article 28.2 of the Spanish Constitution")}: "Se reconoce el derecho a la huelga de los trabajadores para la defensa de sus intereses" (workers' right to strike in defence of their interests is recognised). Article 6 of ${link(U.rdl17, "Royal Decree-Law 17/1977")} sets out its effects:`,
    rights: [
      "**You cannot be dismissed or disciplined for striking** (Article 6.1), unless you commit a disciplinary offence during the strike.",
      `**You are not paid for the day:** "Durante la huelga se entenderá suspendido el contrato de trabajo y el trabajador no tendrá derecho al salario" (during the strike the employment contract is suspended and the worker is not entitled to pay; Article 6.2). According to the ${link(U.treballFaq, "Generalitat's Department of Business and Labour")}, the employer deducts it from the next payslip: base pay, pay supplements and the proportional part of the extra payments.`,
      "**Social Security:** you stay registered under a special status, and neither you nor your employer pays contributions for that day (Article 6.3).",
      "**Those who do not want to strike can work:** the law protects the freedom to work of anyone who does not join (Article 6.4).",
      "**Your employer cannot replace you** with people who were not working there when the strike was notified (Article 6.5).",
      "**You do not have to tell your employer:** according to the Department of Business and Labour, the rules on strikes do not require individual workers to give notice. Notice is given by the unions calling the strike: five calendar days, or ten if public services are affected (Articles 3 and 4 of Royal Decree-Law 17/1977).",
      `**If your employer formally assigns you to minimum services, you have to work,** as CCOO de Catalunya reminds members. In the last general strike, Article 2 of ${link(U.emt201, "Order EMT/201/2024")} said employers name those staff after hearing the strike committee, preferably among people who are not striking, and must notify them formally.`,
    ],
    faq: (c) => {
      const pendingCheck = `have not been published yet (checked on ${c.checked})`;
      return [
        {
          question: "What runs on 11 November?",
          answer:
            c.state === "pending"
              ? `Essential services run on minimum services: public transport, schools, hospitals, duty pharmacies and emergency services. The percentages ${pendingCheck}: the Generalitat will set them in an order in the DOGC, and the Spanish government for high-speed and long-distance trains. We will add them to this page as soon as they are out.`
              : "Essential services run on the published minimum services, listed sector by sector in the table on this page: Rodalies, metro and buses, FGC and tram, long-distance trains, flights, schools and health.",
        },
        {
          question: "Is there school on 11 November?",
          answer: "Yes. 11 November is a school day in the 2026-2027 calendar and a strike does not change that: schools open with the minimum staff the minimum-services order sets, and each school tells families what it can provide. Some teachers may strike: the teachers' union USTEC·STEs is calling all education staff out.",
        },
        {
          question: "Is the Barcelona metro running on 11 November?",
          answer: sectorAnswer(c, "tmb", `Yes, on minimum services, which the Generalitat will set and which ${pendingCheck}. In the general strike of 27 September 2024 they were 85% of normal service, but the 11 November order may set a different level.`),
        },
        {
          question: "Are Rodalies trains running on 11 November?",
          answer: `${sectorAnswer(c, "rodalies", `Yes, on minimum services, which the Generalitat will set and which ${pendingCheck}. Rodalies publishes a minimum-service timetable for each line on its website once the order is out.`)} On top of that, SEMAF has called a Renfe Group drivers' strike on 10 and 12 November.`,
        },
        {
          question: "What time does the general strike start?",
          answer: "At 00:00 on 11 November, for 24 hours. Where people work shifts, it starts with the first shift even if that begins before midnight, and ends with the last one even if that ends after, according to CCOO de Catalunya.",
        },
        {
          question: "Where and when is the 11 November demonstration in Barcelona?",
          answer: `The central march sets off at 17:30 from the Jardinets de Gràcia, according to the Catalan tenants' union Sindicat de Llogateres, which announced it on 20 October with the joint campaign Viure Ens Costa la Vida and the Taula Sindical de Catalunya. CCOO de Catalunya says there will be demonstrations in the main provincial capitals and that it will announce the details on its channels; on ${c.checked} it had not yet published a time or place.`,
        },
        {
          question: "Do I have to tell my employer if I strike?",
          answer: "No. According to the Generalitat's Department of Business and Labour, the rules do not require individual workers to give notice. If your employer formally assigns you to minimum services, you do have to work.",
        },
        {
          question: "Will my pay be docked if I strike?",
          answer: "Yes. During the strike the contract is suspended and you are not entitled to pay (Article 6.2 of Royal Decree-Law 17/1977). The employer deducts the hours not worked from the next payslip, including the proportional part of the extra payments, and neither you nor your employer pays Social Security contributions for that day.",
        },
        {
          question: "When will the 11 November minimum services be published?",
          answer:
            c.state === "pending"
              ? `A few days before: in the 2024 general strikes the Generalitat's order was signed two or three days before, and the DOGC published it between two days before and the day of the strike itself. On ${c.checked} it was not out yet.`
              : "They are out: see the table on this page, with a link to the official order or notice for each sector.",
        },
      ];
    },
  },
};

/* -------------------------------------------------------------------------- */
/* Body                                                                       */
/* -------------------------------------------------------------------------- */

function heading(level: 2 | 3, text: string, id?: string): Block {
  return { type: "heading", level, text, ...(id ? { id } : {}) } as Block;
}

const RELATED = ["strikes", "hours", "airport", "transport", "strikeRenfe", "strikeEducation"] as const;

/** The Spanish edition's link line to the city pages (strike-11n-cities.ts), Spanish only. */
export const OTHER_CITIES_TITLE = "En otras ciudades";

export function otherCitiesLine(): string {
  return `¿Estás fuera de Cataluña? Servicios mínimos y qué funciona el 11 de noviembre en ${strike11nCityLinks()}. Las demás huelgas convocadas en España, por fecha, en el ${b2link("strikesSpain", "es", "calendario de huelgas en España")}.`;
}
const SECTOR_ORDER: SectorKey[] = ["rodalies", "tmb", "fgcTram", "longDistance", "airports", "schools", "health"];
const TRANSPORT: ("rodalies" | "tmb" | "fgcTram" | "longDistance" | "airports")[] = ["rodalies", "tmb", "fgcTram", "longDistance", "airports"];

/**
 * 25 Nov 2026: the FAQ once the strike is past (phase "past"), in the past tense. The present-tense one still said "¿Hay metro el 11?",
 * "la manifestación sale a las 17.30" and "el 12 de noviembre aún no había publicado la hora" two weeks later, and its Rodalies answer
 * added a SEMAF strike "on 10 and 12 November" that SEMAF had moved to the 23rd and then called off (strikes.ts); that sentence is
 * not repeated. The sector answers are the published minimum-services texts of the table (`sectorAnswer`), the rest the same facts as before;
 * the two questions about notice and pay are standing rules and stay as they were.
 */
function pastFaq11n(c: Ctx): { question: string; answer: string }[] {
  const tmb = sectorAnswer(c, "tmb", "");
  const rodalies = sectorAnswer(c, "rodalies", "");
  if (c.locale === "ca") {
    return [
      { question: "Va haver-hi vaga general l'11 de novembre de 2026?", answer: "Sí: va ser una vaga general de 24 hores a tot Espanya, també a Catalunya, convocada per CCOO i UGT amb CGT, CNT i altres organitzacions. La taula d'aquesta pàgina recull els serveis mínims que es van fixar per a cada sector." },
      { question: "Què va funcionar l'11 de novembre?", answer: "Els serveis essencials van funcionar amb els serveis mínims publicats, que són a la taula d'aquesta pàgina sector per sector: Rodalies, metro i bus, FGC i tramvia, trens de llarga distància, vols, escoles i sanitat." },
      { question: "Va haver-hi escola l'11N?", answer: "Sí. L'11 de novembre va ser dia lectiu al calendari escolar 2026-2027 i una vaga no el canvia: les escoles van obrir amb el personal mínim que fixa l'ordre de serveis mínims. Alguns docents van poder fer vaga: USTEC·STEs va cridar tot el personal educatiu a fer-ne." },
      { question: "Va haver-hi metro l'11 de novembre?", answer: tmb || "Sí, amb serveis mínims: són a la taula d'aquesta pàgina, amb l'enllaç a l'ordre oficial." },
      { question: "Va haver-hi Rodalies l'11 de novembre?", answer: rodalies || "Sí, amb serveis mínims: són a la taula d'aquesta pàgina, amb l'enllaç a l'ordre oficial." },
      { question: "A quina hora va començar la vaga general?", answer: "A les 0 h de l'11 de novembre, i va durar 24 hores. On es treballa per torns, començava amb el primer torn encara que comencés abans de mitjanit i acabava amb l'últim encara que acabés després, segons CCOO de Catalunya." },
      { question: "On i a quina hora va ser la manifestació de l'11N a Barcelona?", answer: "La manifestació central estava convocada a les 17.30 h als Jardinets de Gràcia, segons el Sindicat de Llogateres de Catalunya, que la va anunciar el 20 d'octubre amb la campanya Viure Ens Costa la Vida i la Taula Sindical de Catalunya." },
      { question: "He d'avisar l'empresa si faig vaga?", answer: "No. Segons el Departament d'Empresa i Treball, la normativa no obliga la persona treballadora a avisar abans. Si l'empresa et designa formalment per als serveis mínims, sí que has d'anar a treballar." },
      { question: "Em descompten el sou si faig vaga?", answer: "Sí. Durant la vaga el contracte queda suspès i no tens dret al salari (article 6.2 del Reial decret llei 17/1977). L'empresa descompta les hores no treballades de la nòmina següent, amb la part proporcional de les pagues extraordinàries, i aquell dia ni tu ni l'empresa no cotitzeu a la Seguretat Social." },
      { question: "Quan es van publicar els serveis mínims de l'11N?", answer: "Abans de la vaga: l'ordre del Departament d'Empresa i Treball amb els de Catalunya és del 5 de novembre de 2026; els altres són a la taula d'aquesta pàgina, amb l'enllaç a l'ordre o a l'avís oficial de cada sector." },
    ];
  }
  if (c.locale === "en") {
    return [
      { question: "Was there a general strike on 11 November 2026?", answer: "Yes: a 24-hour general strike across Spain, Catalonia included, called by CCOO and UGT with CGT, CNT and other organisations. The table on this page shows the minimum services that were set for each sector." },
      { question: "What ran on 11 November?", answer: "Essential services ran on the published minimum services, listed sector by sector in the table on this page: Rodalies, metro and buses, FGC and tram, long-distance trains, flights, schools and health." },
      { question: "Was there school on 11 November?", answer: "Yes. 11 November was a school day in the 2026-2027 calendar and a strike does not change that: schools opened with the minimum staff the minimum-services order sets. Some teachers could strike: the teachers' union USTEC·STEs called all education staff out." },
      { question: "Was the Barcelona metro running on 11 November?", answer: tmb || "Yes, on minimum services: they are in the table on this page, with a link to the official order." },
      { question: "Were Rodalies trains running on 11 November?", answer: rodalies || "Yes, on minimum services: they are in the table on this page, with a link to the official order." },
      { question: "What time did the general strike start?", answer: "At 00:00 on 11 November, for 24 hours. Where people work shifts, it started with the first shift even if that began before midnight, and ended with the last one even if that ended after, according to CCOO de Catalunya." },
      { question: "Where and when was the 11 November demonstration in Barcelona?", answer: "The central march was called for 17:30 at the Jardinets de Gràcia, according to the Catalan tenants' union Sindicat de Llogateres, which announced it on 20 October with the joint campaign Viure Ens Costa la Vida and the Taula Sindical de Catalunya." },
      { question: "Do I have to tell my employer if I strike?", answer: "No. According to the Generalitat's Department of Business and Labour, the rules do not require individual workers to give notice. If your employer formally assigns you to minimum services, you do have to work." },
      { question: "Will my pay be docked if I strike?", answer: "Yes. During the strike the contract is suspended and you are not entitled to pay (Article 6.2 of Royal Decree-Law 17/1977). The employer deducts the hours not worked from the next payslip, including the proportional part of the extra payments, and neither you nor your employer pays Social Security contributions for that day." },
      { question: "When were the 11 November minimum services published?", answer: "Before the strike: the Department of Business and Labour's order with Catalonia's is dated 5 November 2026; the others are in the table on this page, with a link to the official order or notice for each sector." },
    ];
  }
  return [
    { question: "¿Hubo huelga general el 11 de noviembre de 2026?", answer: "Sí: fue una huelga general de 24 horas en toda España, también en Cataluña, convocada por CCOO y UGT con CGT, CNT y otras organizaciones. La tabla de esta página recoge los servicios mínimos que se fijaron para cada sector." },
    { question: "¿Qué funcionó el 11 de noviembre?", answer: "Los servicios esenciales funcionaron con los servicios mínimos publicados, que están en la tabla de esta página sector por sector: Rodalies, metro y bus, FGC y tranvía, trenes de larga distancia, vuelos, colegios y sanidad." },
    { question: "¿Hubo colegio el 11N?", answer: "Sí. El 11 de noviembre fue día lectivo en el calendario escolar 2026-2027 y una huelga no lo cambia: los colegios abrieron con el personal mínimo que fija la orden de servicios mínimos. Algunos docentes pudieron hacer huelga: USTEC·STEs llamó a todo el personal educativo a hacerla." },
    { question: "¿Hubo metro el 11 de noviembre?", answer: tmb || "Sí, con servicios mínimos: están en la tabla de esta página, con el enlace a la orden oficial." },
    { question: "¿Hubo Rodalies el 11 de noviembre?", answer: rodalies || "Sí, con servicios mínimos: están en la tabla de esta página, con el enlace a la orden oficial." },
    { question: "¿A qué hora empezó la huelga general?", answer: "A las 0 h del 11 de noviembre, y duró 24 horas. Donde se trabajaba por turnos, empezaba con el primer turno aunque comenzara antes de medianoche y acababa con el último aunque terminara después, según CCOO de Catalunya." },
    { question: "¿Dónde y a qué hora fue la manifestación del 11 de noviembre en Barcelona?", answer: "La manifestación central estaba convocada a las 17.30 h en los Jardinets de Gràcia, según el Sindicat de Llogateres de Catalunya, que la anunció el 20 de octubre con la campaña Viure Ens Costa la Vida y la Taula Sindical de Catalunya." },
    { question: "¿Tengo que avisar a la empresa si hago huelga?", answer: "No. Según el Departament d'Empresa i Treball, la normativa no obliga a la persona trabajadora a avisar antes. Si la empresa te designa formalmente para los servicios mínimos, sí tienes que ir a trabajar." },
    { question: "¿Me descuentan el sueldo si hago huelga?", answer: "Sí. Durante la huelga el contrato queda suspendido y no tienes derecho al salario (artículo 6.2 del Real Decreto-ley 17/1977). La empresa descuenta las horas no trabajadas de la nómina siguiente, con la parte proporcional de las pagas extraordinarias, y ese día ni tú ni la empresa cotizáis a la Seguridad Social." },
    { question: "¿Cuándo se publicaron los servicios mínimos del 11N?", answer: "Antes de la huelga: la orden del Departament d'Empresa i Treball con los de Cataluña es del 5 de noviembre de 2026; los demás están en la tabla de esta página, con el enlace a la orden o al aviso oficial de cada sector." },
  ];
}

export function buildStrike11nBody(
  locale: Locale,
  asOf: string = STRIKE_11N_AS_OF,
  slots: SectorMinimumServices[] = MINIMUM_SERVICES_11N,
): Block[] {
  const t = COPY[locale];
  const c: Ctx = {
    locale,
    asOf,
    day: dayDate(STRIKE_11N_DATE, locale),
    checked: dateYear(asOf, locale),
    phase: strikePhase(asOf),
    state: msState(slots),
    slots,
  };

  const blocks: Block[] = [];
  blocks.push(lead(t.lead(c)));
  // 25 Nov 2026: the sources the page stands on, with the day they were re-read, right under the answer (strike-citable.ts).
  blocks.push(sourcesCheckedLine(locale, checkedOn(asOf, STRIKE_11N_VERIFIED), "strike11n"));
  const past = c.phase === "past" ? PAST_11N[locale] : undefined;
  const facts = t.keyFacts(c).map((fact) => (past && fact.label === past.schoolsLabel ? { ...fact, value: past.schoolsFact } : fact));
  blocks.push(keyFacts(t.keyFactsTitle, facts));
  // 3 Nov 2026: "En català · En castellano · In English", under the answer.
  // Catalan queries land on the Spanish edition (hreflang follows the Google
  // interface language); this line takes the reader to theirs.
  blocks.push(languageLinks());
  // 25 Nov 2026: the callout's date is the page's VERIFIED day (it printed the as-of day, 12 Nov, above a "10 Nov" line at the bottom and the
  // new "sources checked" line under the answer).
  blocks.push(callout("official", verifiedLine(locale, checkedOn(asOf, STRIKE_11N_VERIFIED)), t.data(c)));
  // 6 Nov 2026: Spanish readers from the rest of Spain (about five times the
  // demand for Catalonia) get their city's page under the answer. The title
  // and the lead stay as they are: this page is the winner of the 11N cluster.
  if (locale === "es") blocks.push(callout("info", OTHER_CITIES_TITLE, otherCitiesLine()));
  // 11 Nov 2026: what comes next, for the readers who arrive after the day.
  blocks.push(...nextDatesBlocks(locale, asOf, "strikes"));

  // Minimum services: the answer most readers came for, first.
  blocks.push(heading(2, t.msHeading, "serveis-minims"));
  blocks.push(...paras(...t.msIntro(c)));
  if (c.state === "pending") blocks.push(callout("info", t.willListTitle, t.willList));
  blocks.push(
    table(
      t.tableCaption,
      t.tableHeaders,
      SECTOR_ORDER.map((key) => {
        const s = slot(slots, key);
        const sector = t.sectors[key];
        return [sector.name, sector.setBy, s.status === "published" && s.text ? s.text[locale] : t.notPublished, sector.where];
      }),
      t.tableNote(c),
    ),
  );
  if (!generalitatOrderPublished(slots)) {
    blocks.push(...h3(t.refHeading, t.ref));
    blocks.push(callout("warning", t.refWarningTitle, t.refWarning));
  }

  // Transport, sector by sector.
  blocks.push(...h2(t.transportHeading, past?.transportIntro ?? t.transportIntro));
  for (const key of TRANSPORT) {
    blocks.push(heading(3, t.sectors[key].name));
    blocks.push(...paras(t.msLine(c, key), past ? pastMore11n(t.more[key], locale) : t.more[key]));
  }
  blocks.push(...h3(t.taxiHeading, t.taxi));

  blocks.push(heading(2, past?.schoolsHeading ?? t.schoolsHeading, "escoles"));
  blocks.push(...paras(...t.schools(c)));
  // The 2024 reference is dropped once this year's figures are in.
  const health = t.health(c);
  // Published: the order replaces the 2024 reference (second paragraph); the doctors' own strike line stays.
  blocks.push(...h2(t.healthHeading, ...(slot(slots, "health").status === "published" ? [...health.slice(0, 1), ...health.slice(2)] : health)));

  blocks.push(...h2(t.callHeading, t.callIntro));
  blocks.push(list(...t.demands));
  blocks.push(...paras(...t.callAfter(c)));

  blocks.push(...h2(t.hoursHeading, ...t.hours));

  blocks.push(...h2(t.rightsHeading, t.rightsIntro));
  blocks.push(list(...t.rights));

  // 25 Nov 2026: past the strike day, the FAQ in the past tense (pastFaq11n).
  blocks.push(faq((c.phase === "past" ? pastFaq11n(c) : t.faq(c)).map((item) => ({ question: item.question, answer: strip(item.answer) }))));
  blocks.push(...paras(verifiedLine(locale, STRIKE_11N_VERIFIED)));
  blocks.push(...b2Related([...RELATED], locale));
  return blocks;
}

/* -------------------------------------------------------------------------- */
/* Article                                                                    */
/* -------------------------------------------------------------------------- */

export const STRIKE_11N: B2Article = {
  key: "strike11n",
  entryKey: "guide-general-strike-11-november-2026",
  categoryKey: "public-services",
  sources: strike11nSources(),
  // No new photograph: the Rodalies trains of the trains feature (also the
  // strikes hub's hero), with that feature's exact alt text and caption, since
  // media rows are keyed by file and other wording would overwrite them.
  heroKey: TRAINS.heroKey,
  heroAlt: TRAINS.heroAlt,
  heroCaption: TRAINS.heroCaption,
  verifiedAt: STRIKE_11N_VERIFIED,
  publishedAt: "2026-10-29T20:00:00+01:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [
      locale,
      { ...STRIKE_11N_META[locale], seoDescription: strike11nDescription(locale), blocks: buildStrike11nBody(locale) },
    ]),
  ) as B2Article["editions"],
};

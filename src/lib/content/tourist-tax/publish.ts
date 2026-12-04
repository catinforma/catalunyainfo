import "server-only";

import type { Block } from "@/lib/content/blocks";
import { LOCALES, type Locale } from "@/lib/i18n/config";
import {
  publishArticle,
  upsertImages,
  type ArticleSpec,
  type ImageSpec,
  type PublishResult,
} from "@/lib/content/publish-article";
import { link } from "@/lib/content/features/shared";
import { b2link } from "@/lib/content/batch02/shared";
import { IMAGES } from "@/lib/content/images";
import { caAl, dayMonthYear } from "@/lib/programmatic/holidays/format";
import {
  ACCOMMODATION_LABEL,
  ACCOMMODATION_ORDER,
  EXEMPT_AGE_AT_OR_BELOW,
  LAST_VERIFIED,
  MAX_STAY_UNITS,
  MUNICIPAL_COLUMNS,
  MUNICIPAL_SURCHARGES,
  MUNICIPAL_SURCHARGE_FROM,
  RATE_PERIODS,
  SOURCES,
  SPECIAL_RATE,
  calculateTax,
  municipalAmounts2027,
  periodFor,
  round,
  type AccommodationType,
  type RatePeriod,
  type Scope,
} from "./rates";
import { COPY, type TaxCopy } from "./copy";

/**
 * The tourist tax guide.
 *
 * Every euro on the page — the tables, the worked examples, the one-line
 * answer at the top — is computed here from `rates.ts`. The prose in `copy.ts`
 * contains no figures at all. That is deliberate: a rate rise is then a
 * one-line edit that propagates to three languages, and it is impossible for
 * the table and the sentence above it to disagree.
 *
 * The calculator is placed as a bare `{ type: "touristTax" }` block, so the
 * page and the widget cannot drift apart either.
 */

export const ENTRY_KEY = "guide-tourist-tax-catalonia";

const PUBLISHED = new Date("2026-09-25T10:00:00+02:00");
const VERIFIED = new Date(`${LAST_VERIFIED}T12:00:00+02:00`);

/** A date inside the current verified period, used for the worked examples. */
const EXAMPLE_DATE = "2026-10-15";

const HERO_KEY = "taxa-turistica-barcelona-skyline";
const SECOND_KEY = "taxa-turistica-catalunya-costa";

const IMAGE_BY_KEY = new Map(IMAGES.map((image) => [image.key, image]));

/* -------------------------------------------------------------------------- */
/* Formatting                                                                 */
/* -------------------------------------------------------------------------- */

function money(value: number, locale: Locale): string {
  return value.toLocaleString(locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  });
}

/** The period a table renders, chosen by scope and start date. */
function periodAt(scope: Scope, from: string): RatePeriod {
  const period = RATE_PERIODS.find((item) => item.scope === scope && item.from === from);
  if (!period) throw new Error(`no rate period for ${scope} from ${from}`);
  return period;
}

const BCN_NOW = periodAt("barcelona", "2026-04-01");
const BCN_2027 = periodAt("barcelona", "2027-04-01");
const REST_NOW = periodAt("rest-of-catalonia", "2026-04-01");
const REST_2027 = periodAt("rest-of-catalonia", "2027-04-01");

/* -------------------------------------------------------------------------- */
/* Figures for the prose and the search snippet                               */
/* -------------------------------------------------------------------------- */

/** Barcelona's total per person per night now, by accommodation type. */
function bcnTotal(type: AccommodationType): number {
  return round(BCN_NOW.regional[type] + (BCN_NOW.surcharge ?? 0));
}

const BCN_TOTALS = ACCOMMODATION_ORDER.map(bcnTotal);

/** "6" for a whole number, "8,40"/"8.40" otherwise: the search title's form. */
function plain(value: number, locale: Locale): string {
  return Number.isInteger(value) ? String(value) : value.toLocaleString(locale, { minimumFractionDigits: 2 });
}

const HOSPITALET = MUNICIPAL_SURCHARGES.find((m) => m.municipality === "L'Hospitalet de Llobregat");
const CASTELLDEFELS = MUNICIPAL_SURCHARGES.find((m) => m.municipality === "Castelldefels");

/** Barcelona's total (regional + surcharge) for a type in a period. */
function totalIn(period: RatePeriod, type: AccommodationType): number {
  return round(period.regional[type] + (period.surcharge ?? 0));
}

/**
 * Fills every `{placeholder}` the copy may carry (see copy.ts) from the rate
 * table, so no euro amount is ever typed in the prose, the FAQ or the
 * search title.
 */
export function fillFigures(text: string, locale: Locale): string {
  const hosp4 = HOSPITALET?.amounts["hotel-4"] ?? 0;
  const hosp4next = HOSPITALET ? (municipalAmounts2027(HOSPITALET)["hotel-4"] ?? 0) : 0;
  const cruise = CASTELLDEFELS?.cruise;
  const values: Record<string, string> = {
    bcn4next: money(totalIn(BCN_2027, "hotel-4"), locale),
    hosp4next: money(hosp4next, locale),
    bcnCruiseOver: money(totalIn(BCN_NOW, "cruise-over-12h"), locale),
    bcnCruiseUnder: money(totalIn(BCN_NOW, "cruise-under-12h"), locale),
    cdfOver: money(cruise?.now.over12h ?? 0, locale),
    cdfUnder: money(cruise?.now.upTo12h ?? 0, locale),
    cdfOver27: money(cruise?.from2027.over12h ?? 0, locale),
    cdfUnder27: money(cruise?.from2027.upTo12h ?? 0, locale),
    bcnMin: money(Math.min(...BCN_TOTALS), locale),
    bcnMax: money(Math.max(...BCN_TOTALS), locale),
    bcnSur: money(BCN_NOW.surcharge ?? 0, locale),
    bcn4: money(bcnTotal("hotel-4"), locale),
    bcn5: money(bcnTotal("hotel-5"), locale),
    bcnFlat: money(bcnTotal("tourist-dwelling"), locale),
    bcnHostel: money(bcnTotal("hostel"), locale),
    rest4: money(REST_NOW.regional["hotel-4"], locale),
    rest5: money(REST_NOW.regional["hotel-5"], locale),
    restHostel: money(REST_NOW.regional.hostel, locale),
    rest4next: money(REST_2027.regional["hotel-4"], locale),
    s0: money(BCN_NOW.surcharge ?? 0, locale),
    s1: money(BCN_2027.surcharge ?? 0, locale),
    hosp4: money(hosp4, locale),
    hosp4total: money(round(hosp4 + REST_NOW.regional["hotel-4"]), locale),
    te1: money(SPECIAL_RATE["hotel-5"], locale),
    te2: money(SPECIAL_RATE["hotel-4"], locale),
    te3: money(SPECIAL_RATE.other, locale),
    minInt: plain(Math.min(...BCN_TOTALS), locale),
    maxInt: plain(Math.max(...BCN_TOTALS), locale),
    surInt: plain(BCN_NOW.surcharge ?? 0, locale),
    age: String(EXEMPT_AGE_AT_OR_BELOW),
    max: String(MAX_STAY_UNITS),
  };
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}

/** The search title and description with their figures filled in. */
export function seoFor(locale: Locale): { seoTitle: string; seoDescription: string } {
  const copy = COPY[locale];
  return { seoTitle: fillFigures(copy.seoTitle, locale), seoDescription: fillFigures(copy.seoDescription, locale) };
}

/** One row per municipality with a surcharge; "—" where the ATC lists none. */
function municipalRows(locale: Locale, from2027 = false): string[][] {
  return MUNICIPAL_SURCHARGES.map((m) => {
    const amounts = from2027 ? municipalAmounts2027(m) : m.amounts;
    return [
      m.municipality,
      ...MUNICIPAL_COLUMNS.map((type) => {
        const amount = amounts[type];
        return amount === null || amount === undefined ? "—" : money(amount, locale);
      }),
    ];
  });
}

/** Cruise rows: Barcelona total and the regional rate elsewhere, now and from 1 April 2027. */
function cruiseRows(copy: TaxCopy, locale: Locale): string[][] {
  const rows: [string, AccommodationType][] = [
    [copy.cruiseRows.over12h, "cruise-over-12h"],
    [copy.cruiseRows.upTo12h, "cruise-under-12h"],
  ];
  return rows.map(([label, type]) => [
    label,
    money(totalIn(BCN_NOW, type), locale),
    money(totalIn(BCN_2027, type), locale),
    money(REST_NOW.regional[type], locale),
    money(REST_2027.regional[type], locale),
  ]);
}

/* -------------------------------------------------------------------------- */
/* Tables                                                                     */
/* -------------------------------------------------------------------------- */

/** Regional / surcharge / total, one row per accommodation type. */
function combinedRows(period: RatePeriod, copy: TaxCopy, locale: Locale): string[][] {
  return ACCOMMODATION_ORDER.map((type) => {
    const regional = period.regional[type];
    const surcharge = period.surcharge;
    return [
      ACCOMMODATION_LABEL[type][locale],
      money(regional, locale),
      surcharge === null ? copy.noSurcharge : money(surcharge, locale),
      surcharge === null ? money(regional, locale) : money(round(regional + surcharge), locale),
    ];
  });
}

/** Two columns, for a period with no verified surcharge to show. */
function regionalRows(period: RatePeriod, locale: Locale): string[][] {
  return ACCOMMODATION_ORDER.map((type) => [
    ACCOMMODATION_LABEL[type][locale],
    money(period.regional[type], locale),
  ]);
}

/* -------------------------------------------------------------------------- */
/* Worked examples                                                            */
/* -------------------------------------------------------------------------- */

interface Example {
  scope: Scope;
  accommodation: AccommodationType;
  liableGuests: number;
  nights: number;
}

/**
 * The four cases in the same order as `copy.examples`.
 *
 * They are computed, not written down, so the table can never show a total
 * that the calculator on the same page would contradict.
 */
export const EXAMPLES: Example[] = [
  { scope: "barcelona", accommodation: "hotel-4", liableGuests: 2, nights: 4 },
  { scope: "barcelona", accommodation: "tourist-dwelling", liableGuests: 2, nights: 4 },
  { scope: "barcelona", accommodation: "hotel-5", liableGuests: 2, nights: 10 },
  { scope: "rest-of-catalonia", accommodation: "hotel-4", liableGuests: 2, nights: 4 },
];

export function exampleResult(example: Example) {
  return calculateTax({ ...example, date: EXAMPLE_DATE });
}

function exampleRows(copy: TaxCopy, locale: Locale): string[][] {
  return EXAMPLES.map((example, index) => {
    const result = exampleResult(example);
    const text = copy.examples[index];
    const scenario = text?.note
      ? `${text.scenario} — ${text.note}`
      : (text?.scenario ?? "");
    return [
      scenario,
      `${money(result.perPersonPerUnit ?? 0, locale)} × ${result.liableGuests} × ${result.taxableUnits}`,
      money(result.total ?? 0, locale),
    ];
  });
}

/* -------------------------------------------------------------------------- */
/* Body                                                                       */
/* -------------------------------------------------------------------------- */

function directAnswer(copy: TaxCopy, locale: Locale): string {
  const bcn4 = calculateTax({
    scope: "barcelona",
    date: EXAMPLE_DATE,
    accommodation: "hotel-4",
    liableGuests: 2,
    nights: 4,
  });
  const rest4 = REST_NOW.regional["hotel-4"];

  return copy.directAnswer
    .replace("{bcn4}", money(bcn4.perPersonPerUnit ?? 0, locale))
    .replace("{bcn4reg}", money(bcn4.regional ?? 0, locale))
    .replace("{bcn4sur}", money(bcn4.surcharge ?? 0, locale))
    .replace("{couple4}", money(bcn4.total ?? 0, locale))
    .replace("{rest4}", money(rest4, locale))
    .replace("{max}", String(MAX_STAY_UNITS))
    .replace("{age}", String(EXEMPT_AGE_AT_OR_BELOW));
}

/**
 * Barcelona's surcharge steps, filled from the rate table so the prose can
 * never drift from what the calculator charges.
 */
function barcelonaFuture(text: string, locale: Locale): string {
  const steps = RATE_PERIODS.filter((period) => period.scope === "barcelona")
    .sort((x, y) => x.from.localeCompare(y.from))
    .map((period) => period.surcharge ?? 0);
  const [s0 = 0, s1 = 0, s2 = 0, s3 = 0] = steps;
  return text
    .replace("{s0}", money(s0, locale))
    .replace("{s1}", money(s1, locale))
    .replace("{s2}", money(s2, locale))
    .replace("{s3}", money(s3, locale))
    .replace("{step}", money(s1 - s0, locale));
}

/**
 * 25 Nov 2026 (GSC 28 d, EN page: "barcelona city tax" 186 impressions at 8.5,
 * "city tax barcelona" 142 at 9.2, "how much is city tax in barcelona" 21 at 4.5,
 * "city tax barcelona 2027" 4 at 8.0): the per-night total by accommodation, now
 * and from 1 April 2027, on the first screen. Figures come from RATE_PERIODS;
 * the headers' dates come from the periods, so the page-rollover guard in
 * tests/tourist-tax.test.ts covers them. Nothing changes on 1 January 2027:
 * the ATC tariff page (read 25 Nov 2026) dates the next change "a partir de
 * l'01.04.2027" and Barcelona's ordinance 2.2 has no 2027 version.
 */
const GLANCE_COPY: Record<
  Locale,
  {
    caption: string;
    headers: (until: string, from: string) => string[];
    note: (s1: string, s2: string) => string;
    /** Where the "from 1 April 2027" Catalan part comes from: the law, read 25 Nov 2026 (rates.ts). */
    law: string;
    /** What the "rest of Catalonia" column means (4 Dec 2026, worker 45C: "cuánto es la tasa turística en Cataluña"). */
    rest: string;
  }
> = {
  ca: {
    law: `**D'on surt la part de la Generalitat el 2027.** La Llei 2/2026 (DOGC 9621) fixa la tarifa de Barcelona ciutat «a partir de l'1 d'abril de 2026», sense data de fi ni cap segon tram (en té la resta de Catalunya): per això no canvia. El que puja és el recàrrec de l'Ajuntament, segons l'Ordenança fiscal 2.2 (consultades el 25 de novembre de 2026).`,
    caption: "Taxa turística per persona i nit: Barcelona (tarifa de la Generalitat més recàrrec de l'Ajuntament) i la resta de Catalunya",
    headers: (until, from) => ["Allotjament", `Barcelona, fins ${caAl(until)}`, `Barcelona, des de l'${from}`, `Resta de Catalunya*, fins ${caAl(until)}`],
    rest: "*Resta de Catalunya: la tarifa de la Generalitat en un municipi sense recàrrec propi. Als set municipis amb recàrrec propi s'hi suma el recàrrec municipal (taula més avall).",
    note: (s1, s2) =>
      `Cap canvi no està datat l'1 de gener de 2027: l'Agència Tributària de Catalunya data el pròxim canvi l'1 d'abril de 2027, quan el recàrrec de Barcelona puja a ${s1} (i a ${s2} el 2028). Fins a ${MAX_STAY_UNITS} nits per persona; els hostes de ${EXEMPT_AGE_AT_OR_BELOW} anys o menys no paguen (consultat l'1 de desembre de 2026).`,
  },
  es: {
    law: `**De dónde sale la parte de la Generalitat en 2027.** La Ley 2/2026 (DOGC 9621) fija la tarifa de Barcelona ciudad «a partir del 1 de abril de 2026», sin fecha de fin ni segundo tramo (lo tiene el resto de Cataluña): por eso no cambia. Lo que sube es el recargo del Ayuntamiento, según la Ordenanza fiscal 2.2 (consultadas el 25 de noviembre de 2026).`,
    caption: "Tasa turística por persona y noche: Barcelona (tarifa de la Generalitat más recargo del Ayuntamiento) y resto de Cataluña",
    headers: (until, from) => ["Alojamiento", `Barcelona, hasta el ${until}`, `Barcelona, desde el ${from}`, `Resto de Cataluña*, hasta el ${until}`],
    rest: "*Resto de Cataluña: la tarifa de la Generalitat en un municipio sin recargo propio. En los siete municipios con recargo propio se suma el recargo municipal (tabla más abajo).",
    note: (s1, s2) =>
      `Ningún cambio está fechado el 1 de enero de 2027: la Agència Tributària de Catalunya fecha el próximo cambio el 1 de abril de 2027, cuando el recargo de Barcelona sube a ${s1} (y a ${s2} en 2028). Hasta ${MAX_STAY_UNITS} noches por persona; los huéspedes de ${EXEMPT_AGE_AT_OR_BELOW} años o menos no pagan (consultado el 1 de diciembre de 2026).`,
  },
  en: {
    law: `**Where the Catalan part comes from in 2027.** Law 2/2026 (DOGC 9621) sets Barcelona's rate "a partir de l'1 d'abril de 2026" (from 1 April 2026), with no end date and no second step (the rest of Catalonia has one), so it does not change. What rises is the City Council's surcharge, under Fiscal Ordinance 2.2 (both read on 25 November 2026).`,
    caption: "Tourist tax per person per night: Barcelona (Catalan rate plus the city council's surcharge) and the rest of Catalonia",
    headers: (until, from) => ["Where you stay", `Barcelona, until ${until}`, `Barcelona, from ${from}`, `Rest of Catalonia*, until ${until}`],
    rest: "*Rest of Catalonia: the Catalan rate in a town with no surcharge of its own. The seven towns with a surcharge of their own add it on top (table further down).",
    note: (s1, s2) =>
      `No change is dated 1 January 2027: the Catalan Tax Agency dates the next change 1 April 2027, when Barcelona's surcharge rises to ${s1} (${s2} in 2028). Up to ${MAX_STAY_UNITS} nights per person; guests aged ${EXEMPT_AGE_AT_OR_BELOW} or younger pay nothing (read 1 December 2026).`,
  },
};

/** Compact answer table: Barcelona total per person per night now and from 1 April 2027, and the rest of Catalonia now (45C, 4 Dec 2026). */
function glanceBlocks(locale: Locale): Block[] {
  const t = GLANCE_COPY[locale];
  const untilIso = BCN_NOW.until ?? BCN_2027.from;
  const rows = (["hostel", "other", "hotel-4", "tourist-dwelling", "hotel-5"] as AccommodationType[]).map((type) => [
    ACCOMMODATION_LABEL[type][locale],
    money(totalIn(BCN_NOW, type), locale),
    money(totalIn(BCN_2027, type), locale),
    // Regional rate only (surcharge null = a town without one); same validity as BCN_NOW.
    money(REST_NOW.regional[type], locale),
  ]);
  const s2028 = RATE_PERIODS.find((p) => p.scope === "barcelona" && p.from === "2028-04-01")?.surcharge ?? 0;
  return [
    {
      type: "table",
      caption: t.caption,
      headers: t.headers(dayMonthYear(untilIso, locale), dayMonthYear(BCN_2027.from, locale)),
      rows,
      note: t.note(money(BCN_2027.surcharge ?? 0, locale), money(s2028, locale)),
      stickyColumn: 0,
    },
    { type: "paragraph", text: t.law },
    { type: "paragraph", text: t.rest },
  ];
}

export function buildBody(locale: Locale, inlineMediaId?: string): Block[] {
  const copy = COPY[locale];
  const blocks: Block[] = [];

  copy.lead.forEach((text, index) => {
    blocks.push({ type: "paragraph", text: fillFigures(text, locale), ...(index === 0 ? { lead: true } : {}) });
  });

  blocks.push({
    type: "callout",
    tone: "info",
    title: copy.directAnswerTitle,
    text: directAnswer(copy, locale),
  });

  blocks.push({
    type: "keyFacts",
    title: copy.keyFactsTitle,
    items: [
      {
        label: copy.keyFactLabels.surcharge,
        value: money(BCN_NOW.surcharge ?? 0, locale),
      },
      { label: copy.keyFactLabels.maxUnits, value: String(MAX_STAY_UNITS) },
      { label: copy.keyFactLabels.exemption, value: copy.keyFactValues.exemption },
      { label: copy.keyFactLabels.scope, value: copy.keyFactValues.scope },
      { label: copy.keyFactLabels.verified, value: copy.keyFactValues.verified },
      { label: copy.keyFactLabels.review, value: copy.keyFactValues.review },
    ],
  });

  /* ---- Barcelona at a glance, before the calculator ------------------------ */
  blocks.push(...glanceBlocks(locale));

  /* ---- The calculator, high on the page ---------------------------------- */
  blocks.push({ type: "touristTax" });

  /* ---- Barcelona now ------------------------------------------------------ */
  blocks.push({ type: "heading", level: 2, text: copy.barcelonaTitle });
  for (const text of copy.barcelona) blocks.push({ type: "paragraph", text });
  blocks.push({
    type: "table",
    caption: copy.barcelonaCaption,
    headers: [
      copy.tableHeaders.type,
      copy.tableHeaders.regional,
      copy.tableHeaders.surcharge,
      copy.tableHeaders.total,
    ],
    rows: combinedRows(BCN_NOW, copy, locale),
    note: copy.tableNote,
    stickyColumn: 0,
  });

  if (inlineMediaId) {
    blocks.push({ type: "image", mediaId: inlineMediaId, size: "wide" });
  }

  /* ---- Rest of Catalonia now ---------------------------------------------- */
  blocks.push({ type: "heading", level: 2, text: copy.restTitle });
  for (const text of copy.rest) blocks.push({ type: "paragraph", text });
  blocks.push({
    type: "table",
    caption: copy.restCaption,
    headers: [copy.futureHeaders.type, copy.futureHeaders.rate],
    rows: regionalRows(REST_NOW, locale),
    note: copy.tableNote,
    stickyColumn: 0,
  });

  /* ---- The seven municipal surcharges (ATC) -------------------------------- */
  blocks.push({ type: "heading", level: 2, text: copy.muniTitle });
  for (const text of copy.muni) blocks.push({ type: "paragraph", text: fillFigures(text, locale) });
  blocks.push({
    type: "table",
    caption: copy.muniCaption,
    headers: [
      copy.muniHeaders.municipality,
      copy.muniHeaders.hotel5,
      copy.muniHeaders.hotel4,
      copy.muniHeaders.flat,
      copy.muniHeaders.hostel,
      copy.muniHeaders.other,
    ],
    rows: municipalRows(locale),
    note: copy.muniNote,
    stickyColumn: 0,
  });
  blocks.push({ type: "paragraph", text: fillFigures(copy.special, locale) });

  /* ---- 1 April 2027: every figure already fixed by law and ordinance -------- */
  blocks.push({ type: "heading", level: 2, text: copy.futureTitle });
  for (const text of copy.future) blocks.push({ type: "paragraph", text });
  blocks.push({
    type: "table",
    caption: copy.futureBarcelonaCaption,
    headers: [
      copy.tableHeaders.type,
      copy.tableHeaders.regional,
      copy.tableHeaders.surcharge,
      copy.tableHeaders.total,
    ],
    rows: combinedRows(BCN_2027, copy, locale),
    note: copy.tableNote,
    stickyColumn: 0,
  });
  blocks.push({
    type: "table",
    caption: copy.futureCaption,
    headers: [copy.futureHeaders.type, copy.futureHeaders.rate],
    rows: regionalRows(REST_2027, locale),
    note: copy.tableNote,
    stickyColumn: 0,
  });

  blocks.push({ type: "heading", level: 3, text: copy.barcelonaFutureTitle });
  for (const text of copy.barcelonaFuture) blocks.push({ type: "paragraph", text: barcelonaFuture(text, locale) });

  blocks.push({ type: "heading", level: 3, text: copy.muniFutureTitle });
  for (const text of copy.muniFuture) blocks.push({ type: "paragraph", text });
  blocks.push({
    type: "table",
    caption: copy.muniFutureCaption,
    headers: [
      copy.muniHeaders.municipality,
      copy.muniHeaders.hotel5,
      copy.muniHeaders.hotel4,
      copy.muniHeaders.flat,
      copy.muniHeaders.hostel,
      copy.muniHeaders.other,
    ],
    rows: municipalRows(locale, true),
    note: copy.muniFutureNote,
    stickyColumn: 0,
  });

  /* ---- Cruise passengers ------------------------------------------------------ */
  blocks.push({ type: "heading", level: 2, text: copy.cruiseTitle });
  for (const text of copy.cruise) blocks.push({ type: "paragraph", text });
  blocks.push({
    type: "table",
    caption: copy.cruiseCaption,
    headers: [
      copy.cruiseHeaders.call,
      copy.cruiseHeaders.bcnNow,
      copy.cruiseHeaders.bcnNext,
      copy.cruiseHeaders.restNow,
      copy.cruiseHeaders.restNext,
    ],
    rows: cruiseRows(copy, locale),
    note: fillFigures(copy.cruiseNote, locale),
    stickyColumn: 0,
  });

  /* ---- Exemptions and the cap ---------------------------------------------- */
  blocks.push({ type: "heading", level: 2, text: copy.childrenTitle });
  for (const text of copy.children) blocks.push({ type: "paragraph", text });

  blocks.push({ type: "heading", level: 2, text: copy.nightsTitle });
  for (const text of copy.nights) blocks.push({ type: "paragraph", text });

  /* ---- Worked examples ------------------------------------------------------ */
  blocks.push({ type: "heading", level: 2, text: copy.examplesTitle });
  blocks.push({ type: "paragraph", text: copy.examplesIntro });
  blocks.push({
    type: "table",
    headers: [
      copy.exampleLabels.scenario,
      copy.exampleLabels.calculation,
      copy.exampleLabels.total,
    ],
    rows: exampleRows(copy, locale),
    note: copy.tableNote,
    stickyColumn: 0,
  });

  /* ---- Booking, collection, purpose ----------------------------------------- */
  blocks.push({ type: "heading", level: 2, text: copy.bookingTitle });
  for (const text of copy.booking) blocks.push({ type: "paragraph", text });

  blocks.push({ type: "heading", level: 2, text: copy.whoTitle });
  for (const text of copy.who) blocks.push({ type: "paragraph", text });

  blocks.push({ type: "heading", level: 2, text: copy.whyTitle });
  for (const text of copy.why) blocks.push({ type: "paragraph", text });

  /* ---- The questions in the searchers' words ---------------------------------- */
  blocks.push({
    type: "faq",
    title: copy.faqTitle,
    items: copy.faq.map((item) => ({ question: item.question, answer: fillFigures(item.answer, locale) })),
  });

  /* ---- Closing --------------------------------------------------------------- */
  blocks.push({ type: "heading", level: 2, text: copy.closingTitle });
  for (const text of copy.closing) blocks.push({ type: "paragraph", text });

  // 20 Nov 2026: the guide linked out only to two features; the practical
  // guides a visitor needs next (transport pass, airport, Sitges) now follow.
  const related: Record<Locale, string> = {
    ca: `Mentre planifiques: ${b2link("transport", "ca", "quina targeta de transport comprar a Barcelona")}, ${b2link("airport", "ca", "com anar de l'aeroport al centre")}, ${b2link("sitges", "ca", "el tren de Barcelona a Sitges")}, ${link("traps", "ca", "Barcelona sense trampes per a turistes")} i ${link("trains", "ca", "dotze escapades en tren")}.`,
    es: `Mientras planificas: ${b2link("transport", "es", "qué tarjeta de transporte comprar en Barcelona")}, ${b2link("airport", "es", "cómo ir del aeropuerto al centro")}, ${b2link("sitges", "es", "el tren de Barcelona a Sitges")}, ${link("traps", "es", "Barcelona sin trampas para turistas")} y ${link("trains", "es", "doce escapadas en tren")}.`,
    en: `While you plan: ${b2link("transport", "en", "which Barcelona transport pass to buy")}, ${b2link("airport", "en", "getting from the airport to the city centre")}, ${b2link("sitges", "en", "the Barcelona to Sitges train")}, ${link("traps", "en", "Barcelona without the tourist traps")} and ${link("trains", "en", "twelve day trips by train")}.`,
  };
  blocks.push({ type: "paragraph", text: related[locale] });

  return blocks;
}

/* -------------------------------------------------------------------------- */
/* Publish                                                                    */
/* -------------------------------------------------------------------------- */

const HERO_ALT: Record<Locale, string> = {
  ca: "Panoràmica de Barcelona des del Park Güell, amb la Sagrada Família i el mar al fons",
  es: "Panorámica de Barcelona desde el Park Güell, con la Sagrada Família y el mar al fondo",
  en: "Barcelona seen from Park Güell, with the Sagrada Família and the sea beyond",
};

const HERO_CAPTION: Record<Locale, string> = {
  ca: "A Barcelona l'impost suma la tarifa de la Generalitat i el recàrrec de l'Ajuntament.",
  es: "En Barcelona el impuesto suma la tarifa autonómica y el recargo del Ayuntamiento.",
  en: "In Barcelona the tax is the regional rate plus the city council's surcharge.",
};

const SECOND_ALT: Record<Locale, string> = {
  ca: "Passeig del Mar i platja Gran de Tossa de Mar, amb hotels i restaurants arran de sorra",
  es: "Passeig del Mar y playa Gran de Tossa de Mar, con hoteles y restaurantes junto a la arena",
  en: "The seafront promenade and main beach at Tossa de Mar, lined with hotels and restaurants",
};

const SECOND_CAPTION: Record<Locale, string> = {
  ca: "Fora de Barcelona la tarifa és més baixa, però des de l'1 d'octubre de 2026 set municipis hi afegeixen recàrrec propi.",
  es: "Fuera de Barcelona la tarifa es más baja, pero desde el 1 de octubre de 2026 siete municipios añaden recargo propio.",
  en: "Rates are lower outside Barcelona, but since 1 October 2026 seven municipalities have added their own surcharge.",
};

function imageSpecs(): ImageSpec[] {
  const specs: ImageSpec[] = [];
  const add = (
    key: string,
    alt: Record<Locale, string>,
    caption: Record<Locale, string>,
  ) => {
    const file = IMAGE_BY_KEY.get(key);
    if (!file) return;
    specs.push({
      key,
      url: file.url,
      width: file.width,
      height: file.height,
      blurDataUrl: file.blurDataUrl,
      credit: file.credit ?? "CatalunyaInfo",
      creditUrl: file.creditUrl ?? null,
      license: file.license ?? null,
      alt,
      caption,
    });
  };
  add(HERO_KEY, HERO_ALT, HERO_CAPTION);
  add(SECOND_KEY, SECOND_ALT, SECOND_CAPTION);
  return specs;
}

export async function publishTouristTaxGuide(): Promise<PublishResult> {
  const images = imageSpecs();
  const mediaIds = images.length > 0 ? await upsertImages(images) : new Map<string, string>();
  const secondMediaId = mediaIds.get(SECOND_KEY);

  const spec: ArticleSpec = {
    entryKey: ENTRY_KEY,
    type: "guide",
    categoryKey: "public-services",
    isFeatured: false,
    heroKey: IMAGE_BY_KEY.has(HERO_KEY) ? HERO_KEY : undefined,
    images,
    sources: SOURCES.map((source) => ({
      name: source.name,
      url: source.url,
      publisher: source.publisher,
      type: "official" as const,
    })),
    publishedAt: PUBLISHED,
    lastVerifiedAt: VERIFIED,
    editions: LOCALES.map((locale) => {
      const copy = COPY[locale];
      return {
        locale,
        path: copy.path,
        title: copy.title,
        excerpt: copy.excerpt,
        ...seoFor(locale),
        body: buildBody(locale, secondMediaId),
      };
    }),
  };

  return publishArticle(spec);
}

export { EXAMPLE_DATE, MUNICIPAL_SURCHARGE_FROM, periodFor };

/**
 * December 2026 (and early January 2027) closures and short days that each
 * operator publishes on its own station page, read on 2 Dec 2026 (curl, HTTP
 * 200). The operator is the authority on its station's opening days (head
 * review of 31A, 2 Dec 2026): these win over the Generalitat register for the
 * dates they name, so a page never says "open" on a day the operator says it
 * is closed. Where the operator lists the month's special hours and the
 * register names a day the operator does not (Applus "22, 23 desembre" in the
 * register vs "7, 28, 29 i 30 de desembre" on the station page), the page gives
 * no answer for that day (schedule.ts, `covers`).
 *
 * Only December 2026 and the January 2027 dates a page states with its year
 * are taken: the pages give no year for the rest of their calendars (their
 * other dates match 2026: Good Friday 3 Apr, Saturdays 1-29 Aug).
 *
 * Not read: TÜV SÜD (Sant Celoni, les Borges Blanques, Amposta), tuvsud.com
 * answers 403 to the server and to the fetch tool; their pages keep the note
 * and a "confirm on the operator's site" line. Itevelesa's three station pages
 * list no exception (their only holiday line, "En fiestas, las estaciones
 * siguen operando en el horario habitual", is inside an HTML comment, so not
 * published): nothing taken.
 *
 * Re-read with the snapshot (ITV_AS_OF) and before 24 Dec 2026.
 */

import { t, type Interval, type OperatorExceptions } from "./schedule";

export const OPERATOR_PAGES_READ = "2026-12-02";

const dec = (days: number[]) => days.map((d) => `2026-12-${String(d).padStart(2, "0")}`);

function ops(url: string, quote: string, closed: string[], open: { hours: string; days: string[] }[] = [], covers: string[] = []): OperatorExceptions {
  const days: { date: string; hours: readonly Interval[] }[] = [
    ...closed.map((date) => ({ date, hours: [] as Interval[] })),
    ...open.flatMap((o) => o.days.map((date) => ({ date, hours: t(o.hours) }))),
  ].sort((a, b) => a.date.localeCompare(b.date));
  return { url, read: OPERATOR_PAGES_READ, quote, days, covers };
}

/* ---------------------------------------------------------- TÜV Rheinland */

const TUVR = "https://www.itv-tuvrheinland.es/itv-";
const TUVR_CITY_QUOTE = "Horarios especiales 7:00 - 14:15 […] Diciembre: 7, 28, 29, 30 · Festivos […] Diciembre: 8, 24, 25, 26, 31";
const tuvrCity = (slug: string) => ops(TUVR + slug, TUVR_CITY_QUOTE, dec([8, 24, 25, 26, 31]), [{ hours: "7-14:15", days: dec([7, 28, 29, 30]) }], ["2026-12"]);
const TUVR_MOUNTAIN_QUOTE = "Festivos […] Diciembre: 7, 8, 24, 25, 28, 29, 30, 31";
const tuvrMountain = (slug: string) => ops(TUVR + slug, TUVR_MOUNTAIN_QUOTE, dec([7, 8, 24, 25, 28, 29, 30, 31]), [], ["2026-12"]);

/* ----------------------------------------------------------------- Applus */

const APPLUS = "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/";
const applus = (path: string, quote: string, closed: number[], open: { hours: string; days: number[] }[], extra: { closed?: string[]; open?: { hours: string; days: string[] }[] } = {}) =>
  ops(
    `${APPLUS}${path}/`,
    quote,
    [...dec(closed), ...(extra.closed ?? [])],
    [...open.map((o) => ({ hours: o.hours, days: dec(o.days) })), ...(extra.open ?? [])],
    ["2026-12"],
  );
const APPLUS_BCN_QUOTE = "Tancat per festiu local, regional o nacional: […] DESEMBRE 8 24 25 26 31 · Horaris especials: […] Els dies 7, 28, 29 i 30 de desembre estarà obert de 7 a 14 h.";
const applusBcn = (path: string) => applus(path, APPLUS_BCN_QUOTE, [8, 24, 25, 26, 31], [{ hours: "7-14", days: [7, 28, 29, 30] }]);
const APPLUS_PIRINEU_QUOTE = "Tancat per festiu local, regional o nacional: […] DESEMBRE 8 24 25 26 31 · Horaris especials: De l'1 al 31 d'agost […] Els dies 23 de juny i 10 de setembre estarà obert de 7 a 14 h.";

/* ------------------------------------------------------------ Controlauto */

const CONTROLAUTO = "https://www.controlautoitv.com/itv/";
const CA_QUOTE = "Calendari de festius […] 8 de desembre | 24 de desembre | 25 de desembre | 26 de desembre | 31 de desembre";
const CA_SAT_QUOTE = `${CA_QUOTE} · Els següents dissabtes l'estació romandrà tancada: […] 2 de gener de 2027`;
const controlauto = (slug: string, saturdays: boolean) =>
  ops(CONTROLAUTO + slug, saturdays ? CA_SAT_QUOTE : CA_QUOTE, [...dec([8, 24, 25, 26, 31]), ...(saturdays ? ["2027-01-02"] : [])]);

/** By station code (`estaci`). */
export const OPERATOR_EXCEPTIONS: Readonly<Record<string, OperatorExceptions>> = {
  // TÜV Rheinland (Spanish pages; the Catalan URLs 404).
  B03: tuvrCity("terrassa-viladecavalls"),
  B06: tuvrCity("manresa"),
  B16: tuvrCity("barcelona-corsega"),
  B19: tuvrCity("barcelona-avila"),
  B20: tuvrCity("cim-valles"),
  B22: tuvrCity("sant-cugat"),
  // "ITV Barcelona La Maquinista - Caracas".
  B23: tuvrCity("barcelona-la-maquinista"),
  B13: tuvrMountain("berga"),
  L04: tuvrMountain("la-seu-urgell-montferrer"),
  L06: tuvrMountain("solsona"),

  // Applus (Catalan pages). B09 Olèrdola is Applus's "ITV Vilafranca del Penedès" (Av. Hostal Nou, Sant Miquel d'Olèrdola).
  B02: applusBcn("itv-barcelona/itv-badalona"),
  B05: applusBcn("itv-barcelona/itv-sant-just-desvern"),
  B07: applusBcn("itv-barcelona/itv-viladecans"),
  B08: applusBcn("itv-barcelona/itv-argentona"),
  B09: applusBcn("itv-barcelona/itv-vilafranca-del-penedes"),
  B10: applus(
    "itv-barcelona/itv-bcn-puigmadrona",
    `${APPLUS_BCN_QUOTE} El 2 de gener del 2027 estarà tancada. El 5 de gener del 2027 estarà obert de 7 a 14h.`,
    [8, 24, 25, 26, 31],
    [{ hours: "7-14", days: [7, 28, 29, 30] }],
    { closed: ["2027-01-02"], open: [{ hours: "7-14", days: ["2027-01-05"] }] },
  ),
  B11: applusBcn("itv-barcelona/itv-cornella-de-llobregat"),
  B12: applusBcn("itv-barcelona/itv-igualada"),
  B14: applusBcn("itv-barcelona/itv-bcn-diputacio"),
  B15: applusBcn("itv-barcelona/itv-bcn-motors"),
  B17: applusBcn("itv-barcelona/itv-vilanova-i-la-geltru"),
  B18: applusBcn("itv-barcelona/itv-granollers"),
  B21: applusBcn("itv-barcelona/itv-sant-andreu-de-la-barca"),
  B24: applusBcn("itv-barcelona/itv-sabadell"),
  G05: applus("itv-girona/itv-puigcerda", "Tancat per festiu local, regional o nacional: […] DESEMBRE 8 22 23 24 25 26 29 30 31", [8, 22, 23, 24, 25, 26, 29, 30, 31], []),
  L02: applus(
    "itv-lleida/itv-lleida",
    "Tancat per festiu local, regional o nacional: […] DESEMBRE 8 24 25 26 31 · Horaris especials: […] Els dies 7, 22, 23, 29 i 30 de desembre estarà obert de 7 a 14 h.",
    [8, 24, 25, 26, 31],
    [{ hours: "7-14", days: [7, 22, 23, 29, 30] }],
  ),
  L05: applus(
    "itv-lleida/itv-granyanella",
    "Tancat per festiu local, regional o nacional: […] DESEMBRE 8 24 25 26 31 · Horaris especials: […] Els dies 7, 22, 23, 29 i 30 de desembre estarà obert de 7 a 14 h.",
    [8, 24, 25, 26, 31],
    [{ hours: "7-14", days: [7, 22, 23, 29, 30] }],
  ),
  // Tremp's page is in Spanish.
  L03: applus(
    "itv-lleida/itv-tremp",
    "Cerrado por festivo local, regional o nacional: […] DICIEMBRE 8 24 25 26 31 · Los días 22, 23, 29 y 30 de diciembre estará abierto de 8 a 15h. Los días 24 y 31 de diciembre estará cerrado.",
    [8, 24, 25, 26, 31],
    [{ hours: "8-15", days: [22, 23, 29, 30] }],
  ),
  L07: applus("itv-lleida/itv-artesa", APPLUS_PIRINEU_QUOTE, [8, 24, 25, 26, 31], []),
  L08: applus("itv-lleida/itv-vielha", APPLUS_PIRINEU_QUOTE, [8, 24, 25, 26, 31], []),
  L09: applus(
    "itv-lleida/itv-sort",
    "Tancat per festiu local, regional o nacional: […] DESEMBRE 7 8 24 25 26 31 · Horaris especials: De l'1 al 31 d'agost […] Els dies 23 de juny i 10 de setembre estarà obert de 7 a 14 h.",
    [7, 8, 24, 25, 26, 31],
    [],
  ),
  T02: applus(
    "itv-tarragona/itv-reus",
    "Tancat per festiu local, regional o nacional: […] DESEMBRE 5 8 24 25 26 31 · Horaris especials: […] Els dies 4, 7, 21, 22, 23, 28, 29 i 30 de desembre estarà obert de 7 a 14 h.",
    [5, 8, 24, 25, 26, 31],
    [{ hours: "7-14", days: [4, 7, 21, 22, 23, 28, 29, 30] }],
  ),
  T03: applus(
    "itv-tarragona/itv-tortosa",
    "Tancat per festiu local, regional o nacional: […] DESEMBRE 8 24 25 26 31 · Horaris especials: […] Els dies 7, 28, 29 i 30 de desembre estarà obert de 7 a 14 h.",
    [8, 24, 25, 26, 31],
    [{ hours: "7-14", days: [7, 28, 29, 30] }],
  ),
  T04: applus(
    "itv-tarragona/itv-mora-la-nova",
    "Tancat per festiu local, regional o nacional: […] DESEMBRE 8 24 25 26 28 29 31 · Horaris especials: […] Els dies 7, 9, 10, 11 i 23 de desembre estarà obert de 7 a 15 h.",
    [8, 24, 25, 26, 28, 29, 31],
    [{ hours: "7-15", days: [7, 9, 10, 11, 23] }],
  ),
  T05: applus(
    "itv-tarragona/itv-montblanc",
    "Tancat per festiu local, regional o nacional: […] DESEMBRE 8 24 25 26 31 · Horaris especials: […] Els dies 7, 21, 22, 23, 28, 29 i 30 de desembre estarà obert de 7 a 14 h.",
    [8, 24, 25, 26, 31],
    [{ hours: "7-14", days: [7, 21, 22, 23, 28, 29, 30] }],
  ),
  T06: applus(
    "itv-tarragona/itv-tarragona",
    "Tancat per festiu local, regional o nacional: […] DESEMBRE 8 12 24 25 26 31 · Horaris especials: […] Els dies 7, 9, 10, 11, 28, 29 i 30 de desembre estarà obert de 7 a 14 h.",
    [8, 12, 24, 25, 26, 31],
    [{ hours: "7-14", days: [7, 9, 10, 11, 28, 29, 30] }],
  ),

  // Controlauto (Catalan pages): closures only; the page lists no special hours, so the register's stay.
  B04: controlauto("vic", true),
  G02: controlauto("celra", false),
  G03: controlauto("vilamalla", true),
  G04: controlauto("olot", false),
  G06: controlauto("palamos", true),
  G07: controlauto("blanes", true),
  G08: controlauto("ripoll", false),
  G09: controlauto("girona", true),
};

/** Stations whose operator page could not be read: their pages add "confirm on the operator's site". */
export const OPERATOR_PAGE_UNREAD: readonly string[] = ["B26", "L11", "T08"];

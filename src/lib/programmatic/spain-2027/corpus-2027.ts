import type { DateLocale } from "@/lib/programmatic/holidays/format";

/**
 * 4 Dec 2026 (worker 39C): "corpus christi 2027" (723 impressions in 28 days at 9.9,
 * no click) and "cuando es corpus christi 2027" land on /es/festivos/2027/dia/27-mayo/,
 * whose "¿Qué se celebra…?" section only gave the BOE's name. Google's top 3 for the
 * query (diainternacionalde.com, officeholidays.com, calendarr.com / icalendario.net,
 * read 4 Dec 2026) explain that the date moves with Easter and compare years; none
 * cites the BOE for the year before. This sentence does both from the BOE tables:
 *
 *  - 2027: BOE-A-2026-21254 lists Jueves Santo 25 March, Viernes Santo 26 March and
 *    Lunes de Pascua 29 March 2027 (BOE_2027_ROWS), so Easter Sunday is 28 March;
 *    the Thursday 60 days later is 27 May, the date the same BOE gives "Corpus Christi".
 *  - 2026: BOE-A-2025-21667, re-read 4 Dec 2026 with curl: "Junio 4 Corpus Christi."
 *    with one "***" mark, in the Castilla-La Mancha column
 *    (tests/fixtures/holidays/boe-a-2025-21667.txt, line 28). Easter Sunday 2026 was
 *    5 April; plus 60 days is 4 June.
 *
 * Not printed: the Sunday (30 May) celebration in other dioceses (no civil source).
 */
export const CORPUS_2027 = { iso: "2027-05-27", easter: "2027-03-28", previous: "2026-06-04" } as const;

const LINE: Record<DateLocale, string> = {
  es: "El Corpus Christi se mueve con la Pascua: es el jueves que cae 60 días después del Domingo de Resurrección, que en 2027 es el 28 de marzo (el BOE marca el Jueves Santo el 25 y el Viernes Santo el 26). En 2026 fue el 4 de junio, también jueves, festivo solo en Castilla-La Mancha (BOE-A-2025-21667).",
  ca: "El Corpus es mou amb la Pasqua: és el dijous que cau 60 dies després del diumenge de Pasqua, que el 2027 és el 28 de març (el BOE marca el Dijous Sant el 25 i el Divendres Sant el 26). El 2026 va ser el 4 de juny, també dijous, festiu només a Castella-la Manxa (BOE-A-2025-21667).",
  en: "Corpus Christi moves with Easter: it is the Thursday 60 days after Easter Sunday, which in 2027 is 28 March (the BOE lists Maundy Thursday on the 25th and Good Friday on the 26th). In 2026 it was 4 June, also a Thursday, a holiday only in Castile-La Mancha (BOE-A-2025-21667).",
};

/** The sentence for the 27 May 2027 page's "what is celebrated" section; null on any other day. */
export function corpusLine(iso: string, locale: DateLocale): string | null {
  return iso === CORPUS_2027.iso ? LINE[locale] : null;
}

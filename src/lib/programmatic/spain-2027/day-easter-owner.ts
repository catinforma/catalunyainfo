import { datePath, isDatePage } from "@/lib/programmatic/holidays/paths";
import { caEl, dayMonth, type DateLocale } from "@/lib/programmatic/holidays/format";
import { isLowDemandPath } from "@/lib/seo/low-demand";

/**
 * 4 Dec 2026 (worker 42D, cannibalisation): "pasqua 2027" lands on two Catalan URLs.
 * GSC 7 Nov-4 Dec: /ca/festius/dia/29-marc-2027/ 631 impressions at 9.2 (plus
 * "pasqua 2027 catalunya" 59 at 7.4, "dilluns de pasqua 2027" 43 at 7.8) and
 * /ca/festius/2027/dia/29-marc/ 240 at 9.2 ("dilluns de pasqua 2027" 68 at 8.9); the
 * Easter guide only 19. Google already prefers the Catalonia date page, the Easter
 * guide names it as the page that answers "pasqua 2027" (easter-2027.ts, 24 Nov) and
 * 41A put the three Easter dates in its first line (dates-2027.ts, `easterDateLine`).
 * So the Catalonia Easter Monday date page owns "pasqua 2027"; the Spain-wide day
 * pages of the three days that move with Easter keep their own question (where in
 * Spain) and point their "Pasqua 2027 a Catalunya" readers to the owner on the first
 * screen, with the query's words in the anchor. No redirect, no canonical change.
 *
 * Every link goes to the Easter Monday page of the same language, from each of the
 * three days, so one anchor phrase has one target. Nothing here is a fact beyond
 * the date, which is the page's own ISO.
 */
export const EASTER_MONDAY_2027 = "2027-03-29";
export const EASTER_OWNER_FROM: readonly string[] = ["2027-03-25", "2027-03-26", "2027-03-29"];

export type EasterOwnerLine = { before: string; label: string; href: string };

export function easterOwnerLine(iso: string, locale: DateLocale): EasterOwnerLine | null {
  if (!EASTER_OWNER_FROM.includes(iso) || !isDatePage(EASTER_MONDAY_2027)) return null;
  const href = datePath(locale, EASTER_MONDAY_2027);
  if (isLowDemandPath(href)) return null;
  const dm = dayMonth(EASTER_MONDAY_2027, locale);
  return {
    ca: { before: "Per a Catalunya, amb les botigues i les escoles: ", label: `Pasqua 2027 a Catalunya: és festiu ${caEl(dm)}?`, href },
    es: { before: "Para Cataluña, con las tiendas y los colegios: ", label: `Pascua 2027 en Cataluña: ¿es festivo el ${dm}?`, href },
    en: { before: "For Catalonia, with shops and schools: ", label: `Easter 2027 in Catalonia: is ${dm} a public holiday?`, href },
  }[locale];
}

import { STRIKE_TOMORROW_SHORT, strikeTomorrowHref } from "@/lib/content/batch02/strike-tomorrow-link";
import { WEEKDAY_NAMES, addDays, holidayOn, isCovered, shortDate, weekdayIndex } from "@/lib/content/holidays/calendar";
import { PATHS } from "@/lib/content/home-tools";
import type { Locale } from "@/lib/i18n/config";
import { datePath, isDatePage } from "@/lib/programmatic/holidays/paths";
import { todayPath } from "@/lib/programmatic/today/paths";
import { isNoindexPath } from "@/lib/seo/low-demand";

/**
 * 1 Dec 2026 (PLA-10K 9.3; docs/SEO_EXPERIMENTS.md): the homepage's "today /
 * tomorrow" row, under the four top tiles. GA4, 17-30 Nov 2026: most visitors
 * who come from ChatGPT land on the homepage, and home landings read 2.74
 * pages a session on /es/ against 1.12 for the site. The row gives them the
 * day's answer and one click to the page that has the rest:
 *
 *  - today: "Avui, dimarts 1 de desembre: no és festiu" -> that day's own
 *    "És festiu el …?" page when it has one and it is indexable, otherwise
 *    the daily page "Avui a Catalunya" (holidays, strikes, Rodalies…);
 *  - tomorrow: the same sentence -> tomorrow's date page, otherwise the
 *    "is today a holiday?" guide, which answers tomorrow in its first screen;
 *  - "Vaga demà?" -> the strikes hub's "tomorrow" section (as on the tile);
 *  - "Botigues obertes?" -> the shops guide's "today and this Sunday"
 *    section, only when today or tomorrow is a Sunday or a Catalonia-wide
 *    holiday and only up to Reis, the last day that section answers
 *    (shops-today.ts SHOPS_TODAY_TO).
 *
 * The only facts are the Catalonia-wide holidays of the Generalitat's orders
 * (holidays/calendar.ts); every other anchor is the target's own wording.
 *
 * The homepage is static HTML, rebuilt hourly and just after midnight by the
 * daily cron, so a copy can be read up to an hour after the day it was built
 * for. Each sentence therefore names its date, like the holiday guide's
 * answer (holidays/today-answer.ts): at worst it is visibly about yesterday,
 * never wrong about an unnamed "today". Nothing counts days.
 *
 * Kept out of lib/content/home-tools.ts for the reason home-holiday-link.ts
 * gives: that module is read by other families' body dates.
 */

export type HomeTodayKey = "today" | "tomorrow" | "strikes" | "shops";

export interface HomeTodayLink {
  key: HomeTodayKey;
  href: string;
  /** "Avui, dimarts 1 de desembre:" — printed in bold; empty for the plain links. */
  lead: string;
  /** "no és festiu" / "festiu (la Immaculada)" / the target's own words. */
  text: string;
}

/** The row's accessible name. */
export const HOME_TODAY_LABEL: Record<Locale, string> = {
  ca: "Avui i demà a Catalunya",
  es: "Hoy y mañana en Cataluña",
  en: "Today and tomorrow in Catalonia",
};

const WORDS: Record<Locale, { today: string; tomorrow: string; yes: (name: string) => string; no: string; shops: string }> = {
  ca: { today: "Avui", tomorrow: "Demà", yes: (name) => `festiu (${name})`, no: "no és festiu", shops: "Botigues obertes?" },
  es: { today: "Hoy", tomorrow: "Mañana", yes: (name) => `festivo (${name})`, no: "no es festivo", shops: "¿Tiendas abiertas?" },
  en: { today: "Today", tomorrow: "Tomorrow", yes: (name) => `public holiday (${name})`, no: "not a public holiday", shops: "Shops open?" },
};

/**
 * The shops guide's "Obren avui les botigues a Barcelona? Avui i aquest
 * diumenge" heading id (`headingId` of `todayTitle` in batch02/shops.ts; a
 * test reads it from the guide's body).
 */
export const SHOPS_TODAY_ANCHOR: Record<Locale, string> = {
  ca: "obren-avui-les-botigues-a-barcelona-avui-i-aquest-diumenge",
  es: "abren-hoy-las-tiendas-en-barcelona-hoy-y-este-domingo",
  en: "are-shops-open-today-in-barcelona-today-and-this-sunday",
};
/** The shops guide's path (batch02/shared.ts B2_PATHS.shops; a test holds it to that). */
export const SHOPS_GUIDE_PATH: Record<Locale, string> = {
  ca: "/ca/guies/botigues-obertes-festius-catalunya/",
  es: "/es/guias/tiendas-abiertas-festivos-cataluna/",
  en: "/en/guides/shops-open-sundays-holidays-catalonia/",
};
/** Last day the shops section answers (shops-today.ts SHOPS_TODAY_TO, held to it by a test). */
export const HOME_TODAY_SHOPS_UNTIL = "2027-01-06";

/** "dimarts 1 de desembre"; tomorrow in the same month is just "dimecres 2". */
function dayLabel(iso: string, locale: Locale, sameMonthAs?: string): string {
  const weekday = WEEKDAY_NAMES[locale][weekdayIndex(iso)] ?? "";
  if (sameMonthAs && sameMonthAs.slice(0, 7) === iso.slice(0, 7)) return `${weekday} ${Number(iso.slice(8, 10))}`;
  return `${weekday} ${shortDate(iso, locale)}`;
}

/** The day's date page, when the site builds one and it is in the index. */
function indexableDatePage(locale: Locale, iso: string, today: string): string | null {
  if (!isDatePage(iso)) return null;
  const path = datePath(locale, iso);
  return isNoindexPath(path, today) ? null : path;
}

function holidayGuidePath(locale: Locale): string {
  return `/${locale}/${PATHS.holiday[locale]}/`;
}

function festive(iso: string): boolean {
  return weekdayIndex(iso) === 0 || holidayOn(iso) !== null;
}

/** The row for the day `today` (a Europe/Madrid ISO date: todayInCatalonia()). */
export function homeTodayLinks(locale: Locale, today: string): HomeTodayLink[] {
  const w = WORDS[locale];
  const tomorrow = addDays(today, 1);
  const fact = (iso: string) => {
    const holiday = holidayOn(iso);
    return holiday ? w.yes(holiday.name[locale]) : w.no;
  };
  const links: HomeTodayLink[] = [];
  // A year with no published order gets no sentence: never "not a holiday" without data.
  if (isCovered(today)) {
    links.push({
      key: "today",
      href: indexableDatePage(locale, today, today) ?? todayPath(locale),
      lead: `${w.today}, ${dayLabel(today, locale)}:`,
      text: fact(today),
    });
  }
  if (isCovered(tomorrow)) {
    links.push({
      key: "tomorrow",
      href: indexableDatePage(locale, tomorrow, today) ?? holidayGuidePath(locale),
      lead: `${w.tomorrow}, ${dayLabel(tomorrow, locale, today)}:`,
      text: fact(tomorrow),
    });
  }
  links.push({ key: "strikes", href: strikeTomorrowHref(locale), lead: "", text: STRIKE_TOMORROW_SHORT[locale] });
  if (today <= HOME_TODAY_SHOPS_UNTIL && (festive(today) || festive(tomorrow))) {
    links.push({ key: "shops", href: `${SHOPS_GUIDE_PATH[locale]}#${SHOPS_TODAY_ANCHOR[locale]}`, lead: "", text: w.shops });
  }
  return links;
}

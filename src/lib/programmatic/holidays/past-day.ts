import { addDays, allHolidays, isAranOnly, longDate } from "@/lib/content/holidays/calendar";
import { DAY_PAGES } from "@/lib/programmatic/spain-2027/days";
import { spainDayPath } from "@/lib/programmatic/spain-2027/paths";

import type { DateLocale } from "./format";
import { DATE_LOCALES, DATE_PAGES, datePath, isDatePage } from "./paths";

/**
 * Plan item 2.4 (1 Dec 2026): once a day page's date has gone by, the page
 * says so at the top and links the next holiday, so a reader who lands on
 * "¿Es festivo el 8 de diciembre?" on the 9th is one click from the next one.
 *
 *  - Catalonia date pages (/ca/festius/dia/<d>/, es, en): the next
 *    Catalonia-wide holiday from the calendar (Generalitat orders, 2026 and
 *    2027; Aran's swapped days left out), its date linked to its own date
 *    page when it has one.
 *  - Spain 2027 day pages (/es/festivos/2027/dia/<d>/, ca, en): the next day
 *    page, i.e. the next date that is a holiday in at least one community.
 *
 * Both templates are static: the nightly cron rebuilds every past day page
 * of both families on the night after a date that can move "the next
 * holiday" (`pastDayRefreshPaths`), so the notice never names a day that has
 * itself gone by for more than a few hours.
 */

export interface NextAfterPast {
  /** The next holiday's ISO date. */
  iso: string;
  /** The sentence before the link. */
  before: string;
  /** The link's text (the date, or the day page's question). */
  label: string;
  /** Null when the date has no page in this language. */
  href: string | null;
  /** After the link: the holiday's name and the full stop. */
  after: string;
}

const PASSED: Record<DateLocale, string> = {
  ca: "Aquesta data ja ha passat.",
  es: "Esta fecha ya ha pasado.",
  en: "This date has passed.",
};

/** Catalonia date page: null until the day after its date, or when no later holiday is published. */
export function cataloniaNextAfterPast(iso: string, today: string, locale: DateLocale): NextAfterPast | null {
  if (iso >= today) return null;
  const next = allHolidays().find((h) => h.date >= today && !isAranOnly(h.date));
  if (!next) return null;
  const before = {
    ca: `${PASSED.ca} El pròxim festiu a tot Catalunya és el`,
    es: `${PASSED.es} El próximo festivo en toda Cataluña es el`,
    en: `${PASSED.en} The next Catalonia-wide public holiday is`,
  }[locale];
  return {
    iso: next.date,
    before,
    label: longDate(next.date, locale),
    href: isDatePage(next.date) ? datePath(locale, next.date) : null,
    after: ` (${next.name[locale]}).`,
  };
}

/** Spain 2027 day page: null until the day after its date, or after the last day page. */
export function spainNextAfterPast(iso: string, today: string, locale: DateLocale, question: (iso: string) => string): NextAfterPast | null {
  if (iso >= today) return null;
  const next = DAY_PAGES.find((d) => d >= today);
  if (!next) return null;
  const before = {
    ca: `${PASSED.ca} El festiu següent en alguna comunitat:`,
    es: `${PASSED.es} El siguiente festivo en alguna comunidad:`,
    en: `${PASSED.en} The next holiday somewhere in Spain:`,
  }[locale];
  return { iso: next, before, label: question(next), href: spainDayPath(next, locale), after: "" };
}

/**
 * Paths for the nightly cron (`revalidatePath`): on the night after a date
 * that is a Catalonia-wide holiday, a Catalonia date page or a Spain day
 * page, every page of both families whose date is already past, in the
 * three languages (their notice names the next holiday). Empty otherwise.
 * `today` is the Madrid date the cron runs on.
 */
export function pastDayRefreshPaths(today: string): string[] {
  const yesterday = addDays(today, -1);
  const moves = isDatePage(yesterday) || DAY_PAGES.includes(yesterday) || allHolidays().some((h) => h.date === yesterday);
  if (!moves) return [];
  const strip = (p: string) => p.replace(/\/$/, "");
  return DATE_LOCALES.flatMap((locale) => [
    ...DATE_PAGES.filter((d) => d < today).map((d) => strip(datePath(locale, d))),
    ...DAY_PAGES.filter((d) => d < today).map((d) => strip(spainDayPath(d, locale))),
  ]);
}

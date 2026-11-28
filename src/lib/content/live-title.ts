import type { Body } from "@/lib/content/blocks";
import type { Locale } from "@/lib/i18n/config";
import { liveReservoirTitle, loadReservoirs } from "@/lib/content/reservoirs/levels";
import { weekendWindow, type WeekendWindow } from "@/lib/content/weekend/agenda";
import { EVERGREEN } from "@/lib/content/weekend/evergreen";
import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { liveSchoolDescription, liveSchoolTitle } from "@/lib/content/school/snippet";
import { liveTodayDescription, liveTodayTitle } from "@/lib/content/holidays/today-snippet";
import { liveSpainSchoolDescription, liveSpainSchoolTitle, spainSchoolRegionOf } from "@/lib/content/school-spain/live";
import { liveShopsDescription, liveShopsTitle } from "@/lib/content/batch02/shops-snippet";
import { livePostalDescription, livePostalTitle } from "@/lib/content/batch02/postal-snippet";
import { liveStrikesDescription } from "@/lib/content/batch02/strikes";

/**
 * A page title computed at render time, for pages whose answer is a live
 * figure or a date. Null means "use the stored seoTitle".
 *
 * Both cases are pages the nightly cron already revalidates (their blocks are
 * in DAY_DEPENDENT_BLOCKS), so the title changes exactly when the content
 * does and costs no extra ISR write. The reservoir fetch is the same one the
 * block makes in the same render, which Next memoises.
 */
export async function liveEntryTitle(body: Body, locale: Locale, key?: string | null): Promise<string | null> {
  if (body.some((block) => block.type === "reservoirLevels")) {
    return liveReservoirTitle(locale, await loadReservoirs());
  }
  if (body.some((block) => block.type === "weekendAgenda")) {
    return weekendTitle(locale, weekendWindow());
  }
  if (body.some((block) => block.type === "schoolCalendar")) {
    return liveSchoolTitle(locale, todayInCatalonia());
  }
  if (body.some((block) => block.type === "holidayToday")) {
    return liveTodayTitle(locale, todayInCatalonia());
  }
  const spain = spainSchoolRegionOf(body);
  if (spain) return liveSpainSchoolTitle(spain, todayInCatalonia(), locale);
  // 27 Nov 2026: the shops guide (the only page with `shopsToday`) drops polling day from its CA title from 30 Nov.
  if (body.some((block) => block.type === "shopsToday")) return liveShopsTitle(locale);
  // 27 Nov 2026: the postal-vote guide (by entry key) says the hand-in has ended from 26 Nov 14:00 (batch02/postal-snippet.ts).
  return livePostalTitle(body, locale, key);
}

/**
 * A search description computed at render time, for the same reason as the
 * title: the school calendar's snippet names the next day without school and
 * "is today a holiday" the next holiday, which a stored description cannot do
 * for more than a few weeks. Null means "use the stored seoDescription".
 */
export function liveEntryDescription(body: Body, locale: Locale, key?: string | null): string | null {
  if (body.some((block) => block.type === "schoolCalendar")) {
    return liveSchoolDescription(locale, todayInCatalonia());
  }
  if (body.some((block) => block.type === "holidayToday")) {
    return liveTodayDescription(locale, todayInCatalonia());
  }
  const spain = spainSchoolRegionOf(body);
  if (spain) return liveSpainSchoolDescription(spain, todayInCatalonia(), locale);
  // 27 Nov 2026: the shops guide's descriptions drop polling day from 30 Nov (batch02/shops-snippet.ts).
  if (body.some((block) => block.type === "shopsToday")) return liveShopsDescription(locale);
  // 28 Nov 2026 (audit action 3): the strikes hub's description is read from the render day, so a strike drops
  // out of it the day after its last day without waiting for a re-read (it said "SMU del 16 al 27" on the 28th).
  if (body.some((block) => block.type === "strikeTomorrow")) return liveStrikesDescription(locale, todayInCatalonia());
  return livePostalDescription(body, locale, key);
}

const SHORT_MONTHS: Record<Locale, string[]> = {
  ca: ["gen", "febr", "març", "abr", "maig", "juny", "jul", "ag", "set", "oct", "nov", "des"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

/**
 * "Què fer aquest cap de setmana a Catalunya (30 oct–1 nov)".
 *
 * The pages that rank for the weekend queries put the dates in the title
 * (research_notes/x10, A14), and the one failure this page exists to avoid is
 * a title naming a weekend that is over: the window comes from the same
 * function the agenda block uses, on the same render.
 */
export function weekendTitle(locale: Locale, window: WeekendWindow): string {
  return `${EVERGREEN[locale].seoTitle} (${weekendRange(locale, window)})`;
}

/**
 * The window as the weekend titles write it: "30 oct–1 nov", "6–8 nov". Also
 * used by the weekend zone pages (`programmatic/weekend`), so every weekend
 * title on the site names its dates the same way.
 */
export function weekendRange(locale: Locale, window: Pick<WeekendWindow, "from" | "to">): string {
  const day = (iso: string) => Number(iso.slice(8, 10));
  const month = (iso: string) => SHORT_MONTHS[locale][Number(iso.slice(5, 7)) - 1] ?? "";
  return month(window.from) === month(window.to)
    ? `${day(window.from)}–${day(window.to)} ${month(window.to)}`
    : `${day(window.from)} ${month(window.from)}–${day(window.to)} ${month(window.to)}`;
}

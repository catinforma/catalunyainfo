import type { ReturnFamily, ReturnTarget } from "@/lib/analytics/events";
import { addDays } from "@/lib/content/holidays/calendar";
import type { Locale } from "@/lib/i18n/config";
import { NEXT, YEAR, yearRows } from "@/lib/programmatic/holidays/data";
import { caA } from "@/lib/programmatic/holidays/names";
import { DATE_PAGES, datePath, isDatePage } from "@/lib/programmatic/holidays/paths";
import { dateQuestion } from "@/lib/programmatic/holidays/question";
import type { SnapshotMunicipality } from "@/lib/programmatic/holidays/types";
import { pvpcTitle } from "@/lib/programmatic/pvpc/copy";
import { pvpcPath } from "@/lib/programmatic/pvpc/paths";
import { citiesOf, cityCalendar, type City } from "@/lib/programmatic/spain-2027/cities";
import { caOf } from "@/lib/programmatic/spain-2027/city-copy-intl";
import { dayH1 } from "@/lib/programmatic/spain-2027/day-copy";
import { dayH1Intl } from "@/lib/programmatic/spain-2027/day-copy-intl";
import { DAY_PAGES } from "@/lib/programmatic/spain-2027/days";
import { editionCityName, editionCityPath } from "@/lib/programmatic/spain-2027/editions";
import { cityPath, spainDayPath } from "@/lib/programmatic/spain-2027/paths";
import { isLowDemandPath } from "@/lib/seo/low-demand";

import { DECEMBER_BRIDGE_DATE_PAGES, DECEMBER_BRIDGE_LAST_DAY, nextStrikePages, strikePageStep, workingDaysStep } from "./next-step";
import { NEXT_STEP_MAX_LINKS, b2Step, nextStep, type NextStep, type NextStepFamily, type NextStepLink } from "./next-step-core";
import { leavePlaceStep } from "./next-step-towns";

/**
 * The rebuilt "next useful step" box (plan PLA-10K 9.1, 1 Dec 2026), on three
 * templates only: the Catalan town holiday page (ca/es/en), the "is <date> a
 * holiday?" page and the Spain 2027 city page (the three holiday templates
 * with most GA4 landings, 17-30 Nov 2026: 635, 260 and 270 sessions; the
 * election town pages, ahead of them, carry the "keep it" block and its own
 * test to 9 Dec, so they are left alone).
 *
 * Why: the old box (next-step.ts) got 0.4 clicks per 100 sessions site-wide;
 * on these templates 1.43 (town) and 4.27 (date) per 100 page views, 0 on the
 * city pages (no box). What was clicked was the dated, next-thing link (the
 * December bridge, a strike day, the leave planner on the town pages), so the
 * box now follows one path, town -> holidays -> strikes -> calculator ->
 * electricity price, picked from the page's own town, city or date, and shows
 * the first three steps that exist:
 *
 *  - Town: the town's next holiday that has a date page (its question as the
 *    anchor, the day's name and "a holiday in <town>" under it); a Catalan
 *    strike page dated in the next 14 days, if any; the 2027 leave planner
 *    with the town picked; the electricity price.
 *  - Date: the December bridge guide while it is ahead (a December 2026
 *    date), else the next date page; a strike page dated that same day, else
 *    the shops guide on the 6-8 December pages while the bridge is ahead; the
 *    working-days calculator; the electricity price.
 *  - City: the city's next 2027 holiday that has a Spain day page; a
 *    Spain-wide strike page dated in the next 14 days, if any; the largest
 *    other city of the same community; the electricity price. (The leave
 *    planner and the working-days tool are linked just above the box.)
 *
 * Rules: every anchor is the target page's own title (or the sentence that
 * already links it elsewhere); no fact of its own beyond the official
 * calendar the page already prints; never a noindex page (isLowDemandPath);
 * never the page itself; at most three links. Each link carries its
 * `target` and the box its `measure`, so it sends `next_step_view` and
 * `next_step_click` (components/NextStep.tsx, lib/analytics/clicks.ts).
 * Test plan and decision date: docs/SEO_EXPERIMENTS.md, 1 Dec 2026 entry.
 */

/** Days ahead in which a dated strike page counts as "coming up". */
export const STRIKE_WINDOW_DAYS = 14;

/** The short word before each link. */
export const PATH_KIND: Record<ReturnTarget, Record<Locale, string>> = {
  holiday_day: { ca: "Festius", es: "Festivos", en: "Holidays" },
  holiday_guide: { ca: "Festius", es: "Festivos", en: "Holidays" },
  holiday_today: { ca: "Festius", es: "Festivos", en: "Holidays" },
  spain_holidays: { ca: "Festius", es: "Festivos", en: "Holidays" },
  town_calendar: { ca: "Calendari", es: "Calendario", en: "Calendar" },
  strike_day: { ca: "Vagues", es: "Huelgas", en: "Strikes" },
  strikes_hub: { ca: "Vagues", es: "Huelgas", en: "Strikes" },
  strikes_spain_hub: { ca: "Vagues", es: "Huelgas", en: "Strikes" },
  shops: { ca: "Botigues", es: "Tiendas", en: "Shops" },
  calculator: { ca: "Calculadora", es: "Calculadora", en: "Calculator" },
  electricity_price: { ca: "Llum", es: "Luz", en: "Electricity" },
  neighbour_town: { ca: "A la comunitat", es: "En la comunidad", en: "Same region" },
  whatsapp_channel: { ca: "WhatsApp", es: "WhatsApp", en: "WhatsApp" },
};

const tagged = (link: NextStepLink | null | undefined, target: ReturnTarget, locale: Locale): NextStepLink | null =>
  link ? { ...link, target, kind: PATH_KIND[target][locale] } : null;

/** The box with its test family; null when nothing is left. */
export function pathStep(family: NextStepFamily, testFamily: ReturnFamily, links: (NextStepLink | null | undefined)[], self: string): NextStep | null {
  const step = nextStep(family, links, self, NEXT_STEP_MAX_LINKS);
  return step ? { ...step, measure: { position: "after_answer", family: testFamily } } : null;
}

/** The electricity price page (today and tomorrow, by hour), under its own undated title. */
export function electricityStep(locale: Locale): NextStepLink {
  return { href: pvpcPath(locale), label: pvpcTitle(locale, "today", null) };
}

/** The first dated strike page from `today` to `today` + STRIKE_WINDOW_DAYS (one day when `sameDay`); null when none. */
export function strikeAheadStep(scope: "catalonia" | "spain", locale: Locale, today: string, opts: { sameDay?: string; asOf?: string; spainAsOf?: string } = {}): NextStepLink | null {
  const pages = nextStrikePages(scope, opts.asOf, opts.spainAsOf);
  const last = addDays(today, STRIKE_WINDOW_DAYS);
  const page = opts.sameDay ? pages.find((p) => p.date === opts.sameDay) : pages.find((p) => p.date >= today && p.date <= last);
  return page ? strikePageStep(page, locale) : null;
}

/* -------------------------------------------------------------------------- */
/* Town holiday page                                                          */
/* -------------------------------------------------------------------------- */

const IN_PLACE: Record<Locale, (place: string) => string> = {
  ca: (place) => `festiu ${caA(place)}`,
  es: (place) => `festivo en ${place}`,
  en: (place) => `a public holiday in ${place}`,
};

/** The town's next holiday (this year or the next, published days only) that has an indexable date page. */
export function townHolidayDayStep(m: SnapshotMunicipality, place: string, locale: Locale, today: string): NextStepLink | null {
  const row = [YEAR, NEXT]
    .flatMap((year) => yearRows(m, year, locale))
    .find((r) => r.date >= today && isDatePage(r.date) && !isLowDemandPath(datePath(locale, r.date), today));
  if (!row) return null;
  const name = row.name.charAt(0).toUpperCase() + row.name.slice(1);
  return { href: datePath(locale, row.date), label: dateQuestion(row.date, locale), note: `${name}: ${IN_PLACE[locale](place)}` };
}

/** Town -> its next holiday's date page -> a strike coming up -> the 2027 leave planner for the town -> electricity. */
export function townNextPath(m: SnapshotMunicipality, place: string, locale: Locale, self: string, today: string): NextStep | null {
  return pathStep(
    "holidays",
    "holidays_town",
    [
      tagged(townHolidayDayStep(m, place, locale, today), "holiday_day", locale),
      tagged(strikeAheadStep("catalonia", locale, today), "strike_day", locale),
      tagged(leavePlaceStep(locale, m.slug, place), "calculator", locale),
      tagged(electricityStep(locale), "electricity_price", locale),
    ],
    self,
  );
}

/* -------------------------------------------------------------------------- */
/* "Is <date> a holiday?" page                                                */
/* -------------------------------------------------------------------------- */

/** The date page after `iso` (day to day), skipping noindex ones; null on the last. */
export function nextDatePage(iso: string, locale: Locale, today: string): string | null {
  return DATE_PAGES.find((d) => d > iso && !isLowDemandPath(datePath(locale, d), today)) ?? null;
}

/** The date page before `iso`, skipping noindex ones; null on the first. */
export function previousDatePage(iso: string, locale: Locale, today: string): string | null {
  return [...DATE_PAGES].reverse().find((d) => d < iso && !isLowDemandPath(datePath(locale, d), today)) ?? null;
}

/** Date -> the December bridge (or the next date page) -> a strike that day (or the shops) -> working days -> electricity. */
export function dateNextPath(iso: string, locale: Locale, self: string, today: string, strikes: { asOf?: string; spainAsOf?: string } = {}): NextStep | null {
  const bridgeAhead = today <= DECEMBER_BRIDGE_LAST_DAY;
  const bridge = bridgeAhead && iso.startsWith("2026-12-") ? tagged(b2Step("decemberBridge", locale), "holiday_guide", locale) : null;
  // Never a past day as the next step (head, 1 Dec 2026): on a page whose date has gone by, the first date page from today on.
  const next = nextDatePage(iso < today ? addDays(today, -1) : iso, locale, today);
  const nextDay = next ? tagged({ href: datePath(locale, next), label: dateQuestion(next, locale) }, "holiday_day", locale) : null;
  const strike = tagged(strikeAheadStep("catalonia", locale, today, { sameDay: iso, ...strikes }), "strike_day", locale);
  const shops = bridgeAhead && DECEMBER_BRIDGE_DATE_PAGES.includes(iso) ? tagged(b2Step("shops", locale), "shops", locale) : null;
  return pathStep(
    "holidays",
    "holidays_day",
    [bridge ?? nextDay, strike ?? shops, tagged(workingDaysStep(locale), "calculator", locale), tagged(electricityStep(locale), "electricity_price", locale)],
    self,
  );
}

/* -------------------------------------------------------------------------- */
/* Spain 2027 city page                                                       */
/* -------------------------------------------------------------------------- */

const cityName = (c: City, locale: Locale): string => (locale === "es" ? c.name : editionCityName(c, locale));
const cityHref = (c: City, locale: Locale): string => (locale === "es" ? cityPath(c) : editionCityPath(locale, c));

/** The city's next 2027 holiday that has an indexable Spain day page. */
export function cityHolidayDayStep(c: City, locale: Locale, today: string): NextStepLink | null {
  const off = new Map(cityCalendar(c).map((d) => [d.date, d] as const));
  const iso = DAY_PAGES.find((d) => d >= today && off.has(d) && !isLowDemandPath(spainDayPath(d, locale), today));
  if (!iso) return null;
  const name = cityName(c, locale);
  const label = locale === "es" ? dayH1(iso) : dayH1Intl(iso, locale);
  const note = { ca: `Festiu ${name.startsWith("el ") ? `al ${name.slice(3)}` : `a ${name}`}`, es: `Festivo en ${name}`, en: `A public holiday in ${name}` }[locale];
  return { href: spainDayPath(iso, locale), label, note };
}

/** The largest other city of the same community whose page is indexable, with the words of the page's own list. */
export function neighbourCityStep(c: City, locale: Locale, today: string): NextStepLink | null {
  const other = citiesOf(c.region).find((x) => x.slug !== c.slug && !isLowDemandPath(cityHref(x, locale), today));
  if (!other) return null;
  const name = cityName(other, locale);
  const label = { ca: `Festius locals ${caOf(name)}`, es: `Festivos locales de ${name}`, en: `${name} local holidays` }[locale];
  return { href: cityHref(other, locale), label };
}

/**
 * City -> its next 2027 holiday's day page -> a Spain-wide strike coming up -> another city of the community ->
 * electricity. No box when neither the day page nor another city is left (most Catalan and English city pages, whose
 * day pages and neighbours are noindex): the path has to start from the page's own city.
 */
export function cityNextPath(c: City, locale: Locale, self: string, today: string): NextStep | null {
  const day = tagged(cityHolidayDayStep(c, locale, today), "holiday_day", locale);
  const neighbour = tagged(neighbourCityStep(c, locale, today), "neighbour_town", locale);
  if (!day && !neighbour) return null;
  return pathStep(
    "holidays",
    "holidays_city",
    [day, tagged(strikeAheadStep("spain", locale, today), "strike_day", locale), neighbour, tagged(electricityStep(locale), "electricity_price", locale)],
    self,
  );
}

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { classifyLinkClick, classifyReturnStepClick } from "../src/lib/analytics/clicks.ts";
import { RETURN_FAMILIES, RETURN_TARGETS } from "../src/lib/analytics/events.ts";
import { b2href } from "../src/lib/content/batch02/shared.ts";
import {
  PATH_KIND,
  STRIKE_WINDOW_DAYS,
  cityNextPath,
  dateNextPath,
  electricityStep,
  nextDatePage,
  previousDatePage,
  strikeAheadStep,
  townNextPath,
} from "../src/lib/engagement/next-path.ts";
import { pathOnly, type NextStep } from "../src/lib/engagement/next-step.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";
import { municipalities, municipalityBySlug } from "../src/lib/programmatic/holidays/data.ts";
import { DATE_PAGES, datePath } from "../src/lib/programmatic/holidays/paths.ts";
import { dateQuestion } from "../src/lib/programmatic/holidays/question.ts";
import { pvpcPath } from "../src/lib/programmatic/pvpc/paths.ts";
import { CITIES } from "../src/lib/programmatic/spain-2027/cities.ts";
import { DAY_PAGES } from "../src/lib/programmatic/spain-2027/days.ts";
import { editionCityPath } from "../src/lib/programmatic/spain-2027/editions.ts";
import { cityPath, spainDayPath } from "../src/lib/programmatic/spain-2027/paths.ts";
import { isLowDemandPath } from "../src/lib/seo/low-demand.ts";

/**
 * The rebuilt "next useful step" box (plan 9.1, 1 Dec 2026, lib/engagement/next-path.ts):
 * links picked from the page's own town, date or city; never the page itself, never a noindex page;
 * 1 to 3 links, each with a target on the closed list; the box measured as next_step_view / next_step_click.
 */

const read = (rel: string) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const TODAY = "2026-12-01";

function assertSane(step: NextStep | null, self: string, what: string, today = TODAY): NextStep {
  assert.ok(step, `${what}: a box`);
  assert.ok(step.measure, `${what}: measured`);
  assert.equal(step.measure.position, "after_answer");
  assert.ok(RETURN_FAMILIES.includes(step.measure.family), what);
  assert.ok(step.links.length >= 1 && step.links.length <= 3, `${what}: 1-3 links`);
  const paths = step.links.map((l) => pathOnly(l.href));
  assert.equal(new Set(paths).size, paths.length, `${what}: no repeat`);
  for (const link of step.links) {
    assert.notEqual(pathOnly(link.href), pathOnly(self), `${what}: never itself`);
    assert.ok(link.target && RETURN_TARGETS.includes(link.target), `${what}: target ${link.target}`);
    assert.ok(link.kind && link.kind.length > 0, `${what}: kind`);
    assert.ok(link.label.length > 0, `${what}: label`);
    assert.doesNotMatch(link.href, /\?/, `${what}: no query string`);
    assert.equal(isLowDemandPath(link.href, today), false, `${what}: ${link.href} is indexable`);
  }
  return step;
}

test("every step word exists in the three languages", () => {
  for (const target of RETURN_TARGETS) for (const locale of LOCALES) assert.ok(PATH_KIND[target][locale].length > 0, `${target} ${locale}`);
  for (const locale of LOCALES) assert.equal(electricityStep(locale).href, pvpcPath(locale));
});

test("town page: next holiday date page of the town, the leave planner for the town, then electricity", () => {
  const m = municipalityBySlug("mataro")!;
  for (const locale of LOCALES) {
    const self = `/${locale}/x/mataro/`;
    const step = assertSane(townNextPath(m, "Mataró", locale, self, TODAY), self, `mataro ${locale}`);
    assert.equal(step.measure!.family, "holidays_town");
    // 1 Dec 2026: the next holiday of Mataró with a date page is 8 December (Catalonia-wide).
    assert.equal(step.links[0]!.href, datePath(locale, "2026-12-08"));
    assert.equal(step.links[0]!.label, dateQuestion("2026-12-08", locale));
    assert.equal(step.links[0]!.target, "holiday_day");
    assert.match(step.links[0]!.note ?? "", /Mataró/);
    // No dated Catalan strike page ahead in the data of 1 Dec 2026: the calculator, then electricity.
    if (!strikeAheadStep("catalonia", locale, TODAY)) assert.deepEqual(step.links.slice(1).map((l) => l.target), ["calculator", "electricity_price"]);
    assert.match(step.links.find((l) => l.target === "calculator")!.href, /#p=mataro$/);
  }
});

test("town page: every town gets a sane box, and the date link never points back in time", () => {
  for (const m of municipalities().slice(0, 120)) {
    for (const locale of ["ca", "es"] as const) {
      const self = `/${locale}/festius/${m.slug}/`;
      const step = assertSane(townNextPath(m, m.name, locale, self, TODAY), self, `${m.slug} ${locale}`);
      const day = step.links.find((l) => l.target === "holiday_day");
      if (day) {
        const iso = DATE_PAGES.find((d) => datePath(locale, d) === day.href);
        assert.ok(iso && iso >= TODAY, `${m.slug}: ${day.href}`);
      }
    }
  }
  // After the last date page: no date link, the path starts at the calculator.
  const m = municipalityBySlug("mataro")!;
  const late = townNextPath(m, "Mataró", "ca", "/ca/x/", "2028-01-02")!;
  assert.equal(late.links.some((l) => l.target === "holiday_day"), false);
});

test("a dated strike page counts only within the window, or on the same day for a date page", () => {
  // Data of strikes.ts: the Renfe guide's next day of action was 17 Nov 2026 when read on 15 Nov.
  const asOf = "2026-11-15";
  const ahead = strikeAheadStep("catalonia", "es", asOf, { asOf, spainAsOf: asOf });
  assert.ok(ahead);
  assert.equal(pathOnly(ahead.href), b2href("strikeRenfe", "es"));
  // Seen from more than STRIKE_WINDOW_DAYS before: nothing.
  assert.equal(strikeAheadStep("catalonia", "es", "2026-10-01", { asOf, spainAsOf: asOf }), null);
  assert.ok(STRIKE_WINDOW_DAYS >= 7 && STRIKE_WINDOW_DAYS <= 21);
  // A date page: only a strike of that very day.
  assert.equal(strikeAheadStep("catalonia", "es", asOf, { asOf, spainAsOf: asOf, sameDay: "2026-11-16" }), null);
  assert.ok(strikeAheadStep("catalonia", "es", asOf, { asOf, spainAsOf: asOf, sameDay: "2026-11-17" }));
});

test("date page: the December bridge and the shops while the bridge is ahead, then day to day", () => {
  for (const locale of LOCALES) {
    const self = datePath(locale, "2026-12-07");
    const before = assertSane(dateNextPath("2026-12-07", locale, self, TODAY), self, `7 Dec ${locale}`);
    assert.equal(before.measure!.family, "holidays_day");
    assert.deepEqual(before.links.map((l) => l.target), ["holiday_guide", "shops", "calculator"]);
    assert.equal(pathOnly(before.links[0]!.href), b2href("decemberBridge", locale));
    // After 8 Dec: the next date page, the working-days calculator, electricity.
    const after = assertSane(dateNextPath("2026-12-07", locale, self, "2026-12-09"), self, `7 Dec ${locale} later`, "2026-12-09");
    assert.deepEqual(after.links.map((l) => l.target), ["holiday_day", "calculator", "electricity_price"]);
    // Seen on 9 Dec, 8 Dec has gone by: the first date page from today on (24 Dec), never a past day.
    assert.equal(after.links[0]!.href, datePath(locale, DATE_PAGES.find((d) => d >= "2026-12-09")!));
    // A 2027 page never gets the 2026 bridge.
    const y2027 = assertSane(dateNextPath("2027-04-23", locale, datePath(locale, "2027-04-23"), TODAY), "/x/", `23 Apr ${locale}`);
    assert.equal(y2027.links[0]!.href, datePath(locale, "2027-05-01"));
  }
});

test("no box ever offers a past day: date, town and city links are from today on", () => {
  for (const today of ["2026-12-01", "2026-12-09", "2027-02-01"]) {
    for (const locale of LOCALES) {
      for (const iso of DATE_PAGES) {
        const step = dateNextPath(iso, locale, datePath(locale, iso), today);
        for (const link of step?.links ?? []) {
          const target = DATE_PAGES.find((d) => datePath(locale, d) === link.href);
          if (target) assert.ok(target >= today, `${iso} ${locale} ${today}: ${link.href}`);
          // The December bridge guide only while the bridge is ahead.
          if (link.target === "holiday_guide") assert.ok(today <= "2026-12-08", `${iso} ${today}`);
        }
      }
    }
  }
  // A November 2026 page read on 1 Dec: the next date page is 7 Dec, not a November day.
  const nov = dateNextPath("2026-11-01", "es", datePath("es", "2026-11-01"), TODAY)!;
  const day = nov.links.find((l) => l.target === "holiday_day");
  if (day) assert.ok(DATE_PAGES.find((d) => datePath("es", d) === day.href)! >= TODAY);
});

test("day to day: previous and next date pages, in order, skipping noindex pages", () => {
  const first = DATE_PAGES[0]!;
  const last = DATE_PAGES.at(-1)!;
  for (const locale of LOCALES) {
    assert.equal(previousDatePage(first, locale, TODAY), null);
    assert.equal(nextDatePage(last, locale, TODAY), null);
    for (const iso of DATE_PAGES) {
      const prev = previousDatePage(iso, locale, TODAY);
      const next = nextDatePage(iso, locale, TODAY);
      if (prev) assert.ok(prev < iso && !isLowDemandPath(datePath(locale, prev), TODAY));
      if (next) assert.ok(next > iso && !isLowDemandPath(datePath(locale, next), TODAY));
    }
  }
  // 11 Nov 2026 is noindex (low-demand.ts): the page after it links back past it.
  const i = DATE_PAGES.indexOf("2026-11-11");
  if (i > 0 && i < DATE_PAGES.length - 1 && isLowDemandPath(datePath("es", "2026-11-11"), TODAY)) {
    assert.notEqual(previousDatePage(DATE_PAGES[i + 1]!, "es", TODAY), "2026-11-11");
  }
});

test("Spain 2027 city page: the city's next day page, another city of its community, electricity", () => {
  const sevilla = CITIES.find((c) => c.slug === "sevilla")!;
  const es = assertSane(cityNextPath(sevilla, "es", cityPath(sevilla), TODAY), cityPath(sevilla), "sevilla es");
  assert.equal(es.measure!.family, "holidays_city");
  assert.equal(es.links[0]!.target, "holiday_day");
  assert.ok(DAY_PAGES.some((d) => spainDayPath(d, "es") === es.links[0]!.href));
  const neighbour = es.links.find((l) => l.target === "neighbour_town")!;
  assert.ok(CITIES.some((c) => c.region === sevilla.region && c.slug !== sevilla.slug && cityPath(c) === neighbour.href));
  for (const c of CITIES) {
    for (const locale of LOCALES) {
      const self = locale === "es" ? cityPath(c) : editionCityPath(locale, c);
      const step = cityNextPath(c, locale, self, TODAY);
      // No box at all rather than a box with nothing from the city itself.
      if (!step) continue;
      assertSane(step, self, `${c.slug} ${locale}`);
      assert.ok(step.links.some((l) => l.target === "holiday_day" || l.target === "neighbour_town"), `${c.slug} ${locale}`);
    }
  }
});

test("a click in the rebuilt box sends next_step_click; the old box (no position) does not", () => {
  const base = { siteHost: "www.catalunyainfo.com", locale: "ca" };
  assert.deepEqual(
    classifyReturnStepClick({ ...base, href: "https://www.catalunyainfo.com/ca/festius/dia/8-desembre-2026/", placement: "next_step", position: "after_answer", family: "holidays_town", target: "holiday_day" }),
    { name: "next_step_click", params: { block_position: "after_answer", target_type: "holiday_day", step_family: "holidays_town", link_url: "/ca/festius/dia/8-desembre-2026/", locale: "ca" } },
  );
  assert.equal(classifyReturnStepClick({ ...base, href: "https://www.catalunyainfo.com/ca/x/", placement: "next_step", family: "holidays" }), null);
  assert.equal(classifyReturnStepClick({ ...base, href: "https://www.catalunyainfo.com/ca/x/", placement: "next_step", position: "after_answer", family: "holidays_town", target: "<x>" }), null);
  // The same click still sends related_content_click with link_context next_step (the old box's metric, for comparison).
  assert.equal(
    classifyLinkClick({ ...base, channelUrl: "https://whatsapp.com/channel/x", inSources: false, inCalculator: false, href: "https://www.catalunyainfo.com/ca/preu-llum/", placement: "next_step" })?.name,
    "related_content_click",
  );
});

test("the box is server-rendered; only the rebuilt one carries the view marker, the position and the targets", () => {
  const box = read("src/components/NextStep.tsx");
  assert.doesNotMatch(box, /"use client"/);
  assert.match(box, /\{measure \? <NextStepView locale=\{locale\} \/> : null\}/);
  assert.match(box, /data-ci-position=\{measure\?\.position\}/);
  assert.match(box, /data-ci-target=\{measure \? link\.target : undefined\}/);
  // Exactly three templates use it: the town page (ca/es and en), the date page, the Spain 2027 city page (es and ca/en).
  const users = [
    ["src/components/programmatic/holidays/MunicipalityPage.tsx", /townNextPath\(/],
    ["src/components/programmatic/holidays/EnglishTownPage.tsx", /townNextPath\(/],
    ["src/components/programmatic/holidays/DatePage.tsx", /dateNextPath\(/],
    ["src/components/programmatic/spain-2027/city-page.tsx", /cityNextPath\(/],
    ["src/components/programmatic/spain-2027/city-page-intl.tsx", /cityNextPath\(/],
  ] as const;
  for (const [file, re] of users) assert.match(read(file), re, file);
  // The city box sits after the facts list, never next to the top ad.
  for (const file of ["src/components/programmatic/spain-2027/city-page.tsx", "src/components/programmatic/spain-2027/city-page-intl.tsx"]) {
    const src = read(file);
    const box = src.indexOf("<NextStep step={cityNextPath(");
    assert.ok(box > src.indexOf('<dl className="ci-facts">') && box > src.indexOf("<AdSlot kind=\"top\""), file);
    const between = src.slice(src.indexOf("<AdSlot kind=\"top\""), box);
    assert.match(between, /<table/, `${file}: the calendar table stands between the ad and the box`);
  }
});


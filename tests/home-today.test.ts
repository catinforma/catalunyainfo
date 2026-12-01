import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { RELATED_LINK_CONTEXTS } from "../src/lib/analytics/events.ts";
import { STRIKE_TOMORROW_ID } from "../src/lib/content/batch02/strike-tomorrow-link.ts";
import { B2_PATHS, b2href } from "../src/lib/content/batch02/shared.ts";
import { SHOPS } from "../src/lib/content/batch02/shops.ts";
import { SHOPS_TODAY_TO } from "../src/lib/content/batch02/shops-today.ts";
import { headingId, type Block } from "../src/lib/content/blocks.ts";
import { COPY as HOLIDAY_TODAY_COPY } from "../src/lib/content/holidays/today-publish.ts";
import { HOME_TODAY_LABEL, HOME_TODAY_SHOPS_UNTIL, SHOPS_GUIDE_PATH, SHOPS_TODAY_ANCHOR, homeTodayLinks, type HomeTodayLink } from "../src/lib/content/home-today.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";
import { MENU_PATHS } from "../src/lib/nav/menu.ts";
import { DATE_PAGES, datePath } from "../src/lib/programmatic/holidays/paths.ts";
import { todayPath } from "../src/lib/programmatic/today/paths.ts";
import { isNoindexPath } from "../src/lib/seo/low-demand.ts";

/**
 * 1 Dec 2026 (PLA-10K 9.3; docs/SEO_EXPERIMENTS.md): the homepage's "today /
 * tomorrow" row (lib/content/home-today.ts, components/HomeTools.tsx HomeToday).
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const byKey = (links: HomeTodayLink[]) => Object.fromEntries(links.map((l) => [l.key, l]));

test("a working Tuesday: today -> the daily page, tomorrow -> the holiday guide, strike tomorrow, no shops link", () => {
  const ca = byKey(homeTodayLinks("ca", "2026-12-01"));
  assert.deepEqual(Object.keys(ca), ["today", "tomorrow", "strikes"]);
  assert.equal(ca.today!.lead, "Avui, dimarts 1 de desembre:");
  assert.equal(ca.today!.text, "no és festiu");
  assert.equal(ca.today!.href, "/ca/avui/");
  assert.equal(ca.tomorrow!.lead, "Demà, dimecres 2:");
  assert.equal(ca.tomorrow!.text, "no és festiu");
  assert.equal(ca.tomorrow!.href, "/ca/guies/es-festiu-avui-catalunya/");
  assert.equal(ca.strikes!.href, "/ca/guies/vaga-avui-catalunya/#vaga-dema");
  assert.equal(ca.strikes!.text, "Vaga demà?");

  const es = byKey(homeTodayLinks("es", "2026-12-01"));
  assert.equal(es.today!.lead, "Hoy, martes 1 de diciembre:");
  assert.equal(es.today!.text, "no es festivo");
  assert.equal(es.tomorrow!.lead, "Mañana, miércoles 2:");
  const en = byKey(homeTodayLinks("en", "2026-12-01"));
  assert.equal(en.today!.lead, "Today, Tuesday 1 December:");
  assert.equal(en.today!.text, "not a public holiday");
  assert.equal(en.tomorrow!.lead, "Tomorrow, Wednesday 2:");
});

test("the day before the Immaculada: tomorrow names the holiday and links its date page; shops link appears", () => {
  for (const locale of LOCALES) {
    const links = byKey(homeTodayLinks(locale, "2026-12-07"));
    // 7 December has its own page (local holiday in 43 towns), so today goes there.
    assert.equal(links.today!.href, datePath(locale, "2026-12-07"));
    assert.equal(links.tomorrow!.href, datePath(locale, "2026-12-08"));
    assert.ok(links.shops, locale);
  }
  const es = byKey(homeTodayLinks("es", "2026-12-07"));
  assert.equal(es.tomorrow!.text, "festivo (la Inmaculada)");
  assert.equal(es.tomorrow!.href, "/es/festivos/dia/8-diciembre-2026/");
  assert.equal(es.shops!.href, "/es/guias/tiendas-abiertas-festivos-cataluna/#abren-hoy-las-tiendas-en-barcelona-hoy-y-este-domingo");
  assert.equal(byKey(homeTodayLinks("ca", "2026-12-08")).today!.text, "festiu (la Immaculada)");
  assert.equal(byKey(homeTodayLinks("en", "2026-12-25")).today!.text, "public holiday (Christmas Day)");
});

test("across a month and a year the tomorrow label keeps its month; outside the published years no sentence", () => {
  const ca = byKey(homeTodayLinks("ca", "2026-12-31"));
  assert.equal(ca.tomorrow!.lead, "Demà, divendres 1 de gener:");
  assert.equal(ca.tomorrow!.text, "festiu (Cap d'Any)");
  assert.equal(ca.tomorrow!.href, datePath("ca", "2027-01-01"));
  assert.equal(byKey(homeTodayLinks("en", "2026-11-30")).tomorrow!.lead, "Tomorrow, Tuesday 1 December:");
  // 31 Dec 2027: tomorrow is in 2028, which has no published order.
  const late = homeTodayLinks("es", "2027-12-31").map((l) => l.key);
  assert.deepEqual(late, ["today", "strikes"]);
  assert.deepEqual(homeTodayLinks("es", "2031-05-01").map((l) => l.key), ["strikes"]);
});

test("shops: only when today or tomorrow is a Sunday or holiday, and only up to the last day the guide's section answers", () => {
  assert.equal(HOME_TODAY_SHOPS_UNTIL, SHOPS_TODAY_TO);
  assert.ok(byKey(homeTodayLinks("ca", "2026-12-05")).shops); // Saturday: tomorrow is Sunday
  assert.ok(byKey(homeTodayLinks("ca", "2026-12-06")).shops); // Sunday
  assert.equal(byKey(homeTodayLinks("ca", "2026-12-09")).shops, undefined); // Wednesday
  assert.ok(byKey(homeTodayLinks("ca", "2027-01-06")).shops); // Reis
  assert.equal(byKey(homeTodayLinks("ca", "2027-01-10")).shops, undefined); // a Sunday after the window
  for (const locale of LOCALES) {
    assert.equal(SHOPS_GUIDE_PATH[locale], b2href("shops", locale));
    assert.equal(SHOPS_GUIDE_PATH[locale], `/${locale}/${B2_PATHS.shops[locale]}/`);
    // The anchor is the heading right before the guide's `shopsToday` block.
    const blocks = SHOPS.editions[locale].blocks as Block[];
    const at = blocks.findIndex((b) => b.type === "shopsToday");
    assert.ok(at > 0, locale);
    const heading = blocks[at - 1] as Block & { type: "heading" };
    assert.equal(heading.type, "heading");
    assert.equal(headingId(heading), SHOPS_TODAY_ANCHOR[locale], locale);
  }
});

test("every target is a page the site builds, and never a noindex date page", () => {
  const days: string[] = [];
  for (let d = new Date("2026-11-01T12:00:00Z"); d <= new Date("2027-12-31T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) days.push(d.toISOString().slice(0, 10));
  const datePaths = (locale: Locale) => new Set(DATE_PAGES.map((iso) => datePath(locale, iso)));
  for (const locale of LOCALES) {
    const dates = datePaths(locale);
    const allowed = new Set([
      todayPath(locale),
      `/${locale}/${HOLIDAY_TODAY_COPY[locale].path}/`,
      `${MENU_PATHS.strikes[locale]}#${STRIKE_TOMORROW_ID[locale]}`,
      `${SHOPS_GUIDE_PATH[locale]}#${SHOPS_TODAY_ANCHOR[locale]}`,
    ]);
    for (const today of days) {
      for (const link of homeTodayLinks(locale, today)) {
        if (dates.has(link.href)) {
          assert.equal(isNoindexPath(link.href, today), false, `${today} ${link.href}`);
          continue;
        }
        assert.ok(allowed.has(link.href), `${locale} ${today} ${link.href}`);
      }
    }
  }
});

test("short enough for a 360px phone: a working day's sentence one line or two (54 characters), a holiday's two (72)", () => {
  for (const locale of LOCALES) {
    for (let d = new Date("2026-11-01T12:00:00Z"); d <= new Date("2027-12-30T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
      const today = d.toISOString().slice(0, 10);
      const links = homeTodayLinks(locale, today);
      assert.ok(links.length <= 4);
      for (const link of links) {
        const text = `${link.lead} ${link.text}`.trim();
        const holiday = /\(/.test(link.text);
        assert.ok(text.length <= (holiday ? 72 : 54), `${locale} ${today} "${text}" (${text.length})`);
      }
    }
  }
});

test("rendering: server component in the hero above the search, measured as home_today, away from the ad", () => {
  assert.ok(RELATED_LINK_CONTEXTS.includes("home_today"));
  assert.match(read("docs/ANALYTICS.md"), /`home_today`/);
  const component = read("src/components/HomeTools.tsx");
  assert.match(component, /data-ci-placement="home_today"/);
  assert.match(component, /homeTodayLinks\(locale, todayInCatalonia\(\)\)/);
  assert.match(component, /aria-label=\{HOME_TODAY_LABEL\[locale\]\}/);
  assert.doesNotMatch(component, /useEffect/);
  for (const locale of LOCALES) assert.ok(HOME_TODAY_LABEL[locale].length > 0);

  const page = read("src/app/(public)/[locale]/page.tsx");
  const row = page.indexOf("<HomeToday locale={locale} />");
  assert.ok(row > page.indexOf("<HomeTopTools locale={locale} />"), "under the tiles");
  assert.ok(row < page.indexOf('<SearchBox locale={locale} size="hero" />'), "above the search");
  assert.ok(row < page.indexOf("</section>"), "inside the hero");
  assert.ok(row < page.indexOf('<AdSlot kind="home-top"'), "before the ad, which sits after the hero");

  const css = read("src/app/globals.css");
  assert.match(css, /\.ci-home-today a \{[^}]*min-height: 1\.75rem/);
});

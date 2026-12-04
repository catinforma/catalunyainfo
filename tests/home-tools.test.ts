import assert from "node:assert/strict";
import { test } from "node:test";

import { B2_PATHS } from "../src/lib/content/batch02/shared.ts";
import { COPY as LOCAL_COPY } from "../src/lib/content/holidays/local-publish.ts";
import { COPY as TODAY_COPY } from "../src/lib/content/holidays/today-publish.ts";
import { DUPLICATES_TOP, ORDER, PATHS, SEASONAL, TOP_TOOLS, toolsFor, type ToolKey } from "../src/lib/content/home-tools.ts";
import { MENU_LABELS, MENU_PATHS } from "../src/lib/nav/menu.ts";
import { COPY as MUSHROOM_COPY } from "../src/lib/content/mushrooms/payload.ts";
import { COPY as AUTUMN_COPY } from "../src/lib/content/autumn/payload.ts";
import { ARTICLE_PATHS as FEATURE_PATHS } from "../src/lib/content/features/shared.ts";
import { COPY as RESERVOIR_COPY } from "../src/lib/content/reservoirs/publish.ts";
import { AIRPORT_META } from "../src/lib/content/batch02/airport.ts";
import { CARDS_META } from "../src/lib/content/batch02/cards.ts";
import { MONUMENTS_META } from "../src/lib/content/batch02/monuments.ts";
import { MUSEUMS_META } from "../src/lib/content/batch02/museums.ts";
import { VOTING_META } from "../src/lib/content/batch02/voting.ts";
import { BARCELONA_HUB_META } from "../src/lib/content/batch02/barcelona-hub.ts";
import { CLOCK_CHANGE_META } from "../src/lib/content/batch02/clock-change.ts";
import { BEACHES_META } from "../src/lib/content/batch02/beaches.ts";
import { COPY as SCHOOL_COPY } from "../src/lib/content/school/publish.ts";
import { COPY as TAX_COPY } from "../src/lib/content/tourist-tax/copy.ts";
import { weekendHubHref } from "../src/lib/content/weekend/merged.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";
import { TODAY_SEGMENT } from "../src/lib/programmatic/today/paths.ts";

// The homepage links are hand-written; the pages' own publishers own the slugs.
const OWNER: Record<ToolKey, (locale: (typeof LOCALES)[number]) => string> = {
  today: (l) => TODAY_SEGMENT[l],
  holiday: (l) => TODAY_COPY[l].path,
  // 4 Dec 2026: the weekend hub (the evergreen guide merged into it and redirects there).
  weekend: (l) => weekendHubHref(l).slice(l.length + 2, -1),
  localHolidays: (l) => LOCAL_COPY[l].path,
  transport: (l) => B2_PATHS.transport[l],
  tax: (l) => TAX_COPY[l].path,
  mushrooms: (l) => MUSHROOM_COPY[l].path,
  reservoirs: (l) => RESERVOIR_COPY[l].path,
  school: (l) => SCHOOL_COPY[l].path,
  airport: (l) => AIRPORT_META[l].path,
  museums: (l) => MUSEUMS_META[l].path,
  monuments: (l) => MONUMENTS_META[l].path,
  cards: (l) => CARDS_META[l].path,
  voting: (l) => VOTING_META[l].path,
  barcelonaHub: (l) => BARCELONA_HUB_META[l].path,
  clockChange: (l) => CLOCK_CHANGE_META[l].path,
  beaches: (l) => BEACHES_META[l].path,
  castanyada: (l) => FEATURE_PATHS.castanyada[l],
  shops: (l) => B2_PATHS.shops[l],
  christmas: (l) => B2_PATHS.christmas[l],
  autumn: (l) => AUTUMN_COPY[l].path,
  ski: (l) => B2_PATHS.ski[l],
  snowNow: (l) => B2_PATHS.snowNow[l],
};

test("every homepage tool links to the path its publisher uses", () => {
  for (const key of Object.keys(PATHS) as ToolKey[]) {
    for (const locale of LOCALES) {
      assert.equal(PATHS[key][locale], OWNER[key](locale), `${key} (${locale})`);
    }
  }
});

test("every edition lists every year-round tool exactly once, and seasonal ones only in season", () => {
  const seasonal = new Set(SEASONAL.map((s) => s.key));
  const all = (Object.keys(PATHS) as ToolKey[]).filter((k) => !seasonal.has(k)).sort();
  for (const locale of LOCALES) {
    assert.deepEqual([...ORDER[locale]].sort(), all, locale);
  }
});

test("seasonal tools open and close on their dates, across New Year too", () => {
  const strip = (day: string) => toolsFor("ca", day);
  assert.equal(strip("2026-10-31")[0], "castanyada");
  assert.ok(!strip("2026-11-02").includes("castanyada"));
  assert.ok(strip("2026-11-02").includes("christmas"));
  assert.ok(strip("2027-01-06").includes("christmas"));
  assert.ok(!strip("2027-01-07").includes("christmas"));
  assert.ok(strip("2027-02-01").includes("ski"));
  assert.ok(!strip("2027-06-01").includes("ski"));
  assert.ok(!strip("2027-06-01").some((k) => SEASONAL.some((s) => s.key === k)));
  for (const day of ["2026-10-23", "2026-12-24", "2027-03-01", "2027-07-15"]) {
    const keys = strip(day);
    assert.equal(new Set(keys).size, keys.length, `duplicate tool on ${day}`);
  }
});

test("the top tiles are the menu hubs plus the school calendar, labelled in every edition, and no strip card repeats one", () => {
  for (const locale of LOCALES) {
    const top = TOP_TOOLS[locale];
    assert.deepEqual([...top].sort(), ["elections", "holidays", "school", "strikes"], locale);
    const topPaths = new Set(top.map((key) => MENU_PATHS[key][locale]));
    for (const key of top) assert.ok(MENU_LABELS[key][locale].trim(), `${key} ${locale}`);
    const strip = toolsFor(locale, "2026-11-12").filter((key) => !DUPLICATES_TOP.includes(key));
    for (const key of strip) {
      assert.ok(!topPaths.has(`/${locale}/${PATHS[key][locale]}/`), `${key} repeats a top tile (${locale})`);
    }
    // Every excluded tool really is a duplicate.
    for (const key of DUPLICATES_TOP) assert.ok(topPaths.has(`/${locale}/${PATHS[key][locale]}/`), `${key} (${locale})`);
  }
});

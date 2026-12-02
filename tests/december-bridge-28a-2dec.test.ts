import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { todayInCatalonia } from "../src/lib/content/holidays/calendar.ts";
import { resolveDateWindows } from "../src/lib/content/date-window.ts";
import { blockSchema, type Block } from "../src/lib/content/blocks.ts";
import { DECEMBER_BRIDGE } from "../src/lib/content/batch02/december-bridge.ts";
import {
  AEMET_LINKS,
  DAY_BY_DAY_TITLE,
  DAY_BY_DAY_WINDOW,
  DECEMBER_BRIDGE_SPAIN,
  MONDAY_7,
  MONDAY_7_WORKING,
  dayByDayItems,
  shortName,
} from "../src/lib/content/batch02/december-bridge-spain.ts";
import { FAIRS_BRIDGE, FAIRS_BRIDGE_ANCHOR, FAIRS_BRIDGE_WEATHER, bridgeFairs, bridgeHeading } from "../src/lib/programmatic/christmas-fairs/bridge.ts";
import { FAIRS } from "../src/lib/programmatic/christmas-fairs/data.ts";
import { UNCONFIRMED_FAIRS } from "../src/lib/programmatic/christmas-fairs/organisers.ts";
import { fairsHubPath } from "../src/lib/programmatic/christmas-fairs/paths.ts";
import { REGION_NAME, type Region } from "../src/lib/programmatic/holidays/boe-2027.ts";
import { datePath } from "../src/lib/programmatic/holidays/paths.ts";

/*
 * Worker 28A, 2 Dec 2026 (docs/SEO_EXPERIMENTS.md): the December long weekend
 * day by day on the Spain bridge page (a dateWindow), "this long weekend" on
 * the Christmas fairs hub, the Catalan bridge page linking both and the
 * official forecast.
 */

const LOCALES = ["ca", "es", "en"] as const;
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const text = (blocks: readonly unknown[]) => JSON.stringify(blocks);

/* ------------------------------------------------ fairs over the bridge ----- */

test("fairs hub, this long weekend: confirmed dates only, open on one of 5-8 Dec", () => {
  const list = bridgeFairs(FAIRS);
  assert.ok(list.length >= 15, `${list.length} fairs`);
  for (const f of list) {
    assert.ok(!f.toConfirm && !f.unconfirmed, `${f.id}: unconfirmed dates`);
    assert.ok(f.start <= FAIRS_BRIDGE.to && f.end >= FAIRS_BRIDGE.from, `${f.id}: outside the window`);
  }
  const ids = list.map((f) => f.id);
  // Caldes de Montbui ("fira nadal caldes de montbui 2026"): visiteucaldes.cat re-read 2 Dec, "5, 6, 7 i 8 de desembre de 10 a 20h".
  assert.ok(ids.includes("vm32:24032937"), "Caldes de Montbui");
  // Sant Feliu de Guíxols: guixols.cat/nadal now shows "Nadal 2026-2027 ... Fira de Nadal 5, 6 i 7 de desembre" (read 2 Dec).
  assert.ok(ids.includes("vm32:24033508"), "Sant Feliu de Guíxols");
  const guixols = FAIRS.find((f) => f.id === "vm32:24033508")!;
  assert.equal(guixols.checked?.readOn, "2026-12-02");
  assert.equal(guixols.unconfirmed, null);
  assert.ok(!UNCONFIRMED_FAIRS.some((u) => u.fairId === "vm32:24033508"));
  // Still showing an older edition on 2 Dec: Sant Celoni (2025 page) and la Pobla de Segur (2016 page): left out.
  assert.ok(!ids.includes("vm32:24033611"), "Sant Celoni stays out");
  assert.ok(!ids.includes("vm32:24032332"), "la Pobla de Segur stays out");
});

test("fairs hub: the section, its anchor and the weather links are in the page", () => {
  const hub = read("src/components/programmatic/christmas-fairs/HubPage.tsx");
  assert.match(hub, /bridgeFairs\(FAIRS\)/);
  assert.match(hub, /id=\{FAIRS_BRIDGE_ANCHOR\}/);
  assert.equal(FAIRS_BRIDGE_ANCHOR, "pont");
  for (const locale of LOCALES) assert.match(bridgeHeading(locale), /2026/, `${locale}: the heading carries its year`);
  assert.match(FAIRS_BRIDGE_WEATHER.meteocat, /^https:\/\/www\.meteo\.cat\//);
  for (const locale of LOCALES) assert.match(FAIRS_BRIDGE_WEATHER.aemetWarnings[locale], /^https:\/\/www\.aemet\.es\/.+avisos\?k=cat$/);
});

test("Catalan bridge page: markets line sends to the fairs open this long weekend; weather links Meteocat and AEMET", () => {
  for (const locale of LOCALES) {
    const body = text(DECEMBER_BRIDGE.editions[locale].blocks);
    // No #fragment in body links (tests/december-pages: every internal link ends in a slash): the hub's bridge section opens it.
    assert.ok(body.includes(`](${fairsHubPath(locale)})`), `${locale}: fairs hub link`);
    assert.match(body, /aquest pont|este puente|this long weekend/, locale);
    assert.ok(body.includes(FAIRS_BRIDGE_WEATHER.meteocat), `${locale}: Meteocat`);
    assert.ok(body.includes(FAIRS_BRIDGE_WEATHER.aemetWarnings[locale]), `${locale}: AEMET`);
  }
});

test("DATE GUARD: the fairs hub's bridge section and the 'open this long weekend' lines go after 8 Dec 2026", () => {
  assert.ok(
    todayInCatalonia() < FAIRS_BRIDGE.removeBy,
    "The December long weekend is over: remove the bridge section from christmas-fairs/HubPage.tsx (static page), point bridgeMarkets in batch02/december-bridge.ts back to the plain hub link, drop the weather links of the bridge's 'what to do' list, then this test.",
  );
});

/* ---------------------------------------------------- Spain, day by day ----- */

function windowBlocks(locale: (typeof LOCALES)[number]) {
  const blocks = DECEMBER_BRIDGE_SPAIN.editions[locale].blocks as Block[];
  return blocks.filter((b) => b.type === "dateWindow");
}

test("Spain bridge page: one day-by-day window per edition, valid, right after the holiday table", () => {
  for (const locale of LOCALES) {
    const blocks = DECEMBER_BRIDGE_SPAIN.editions[locale].blocks as Block[];
    const windows = windowBlocks(locale);
    assert.equal(windows.length, 1, locale);
    const w = windows[0]!;
    assert.ok(blockSchema.safeParse(w).success, locale);
    if (w.type !== "dateWindow") continue;
    assert.equal(w.from, DAY_BY_DAY_WINDOW.from);
    assert.equal(w.until, "2026-12-09T00:00:00+01:00", "gone after Tuesday 8 December");
    const at = blocks.indexOf(w);
    assert.equal(blocks[at - 1]?.type, "table", `${locale}: after the region table`);
  }
});

test("Spain bridge page: the window shows on 7 Dec and is gone on 9 Dec", () => {
  for (const locale of LOCALES) {
    const blocks = DECEMBER_BRIDGE_SPAIN.editions[locale].blocks as Block[];
    const on = resolveDateWindows(blocks, new Date("2026-12-07T10:00:00+01:00"));
    const off = resolveDateWindows(blocks, new Date("2026-12-09T00:05:00+01:00"));
    assert.ok(text(on).includes(DAY_BY_DAY_TITLE[locale]), locale);
    assert.ok(!text(off).includes(DAY_BY_DAY_TITLE[locale]), locale);
    assert.equal(on.length, blocks.length - 1 + 3, `${locale}: heading, list and paragraph`);
  }
});

test("Spain day by day: places from the BOE rows, links to the day pages, shops and AEMET", () => {
  for (const locale of LOCALES) {
    const items = dayByDayItems(locale);
    assert.equal(items.length, 4, locale);
    const monday = items[2]!;
    const named = (r: Region) => (locale === "en" ? REGION_NAME[r].en : locale === "ca" && r === "RI" ? "la Rioja" : shortName(r, locale));
    for (const r of [...MONDAY_7, ...MONDAY_7_WORKING]) assert.ok(monday.includes(named(r)), `${locale}: ${r}`);
    assert.ok(monday.includes(datePath(locale, "2026-12-07")), locale);
    assert.ok(items[3]!.includes(datePath(locale, "2026-12-08")), locale);
    assert.match(items[0]!, /Navarra|Navarre/);
    const all = text(windowBlocks(locale));
    assert.ok(all.includes(AEMET_LINKS[locale].forecast) && all.includes(AEMET_LINKS[locale].warnings), locale);
    assert.match(all, /tiendas-abiertas-diciembre-espana|botigues-obertes-desembre-espanya|shops-open-december-spain/, locale);
    assert.doesNotMatch(all, /undefined|NaN/);
  }
  assert.match(dayByDayItems("es")[2]!, /^\*\*Lunes 7 de diciembre:\*\*/);
});

import assert from "node:assert/strict";
import { test } from "node:test";

import { bodySchema } from "../src/lib/content/blocks.ts";
import { SHOPS } from "../src/lib/content/batch02/shops.ts";
import { CANARY_ISLANDS, DECEMBER_2026, SPAIN_SUNDAYS_TABLE_CHECKED, spainSundaysTable } from "../src/lib/content/batch02/shops-spain-december.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";

/**
 * Lot 34B (3 Dec 2026, docs/SEO_EXPERIMENTS.md): striking-distance push.
 * The Catalan shops guide answers "cuando abren las tiendas los domingos" for
 * the rest of Spain with a table built from the Ministry calendar rows.
 */

const today = new Date().toISOString().slice(0, 10);

type TableBlock = { type: "table"; caption: string; headers: string[]; rows: string[][]; note?: string };

test("date guard: the rest-of-Spain table is about December 2026", () => {
  assert.equal(SPAIN_SUNDAYS_TABLE_CHECKED, "2026-12-03");
  assert.ok(
    today <= "2026-12-31",
    "From 1 Jan 2027 the rest-of-Spain table of the shops guide (shops-spain-december.ts spainSundaysTable, shown in shops.ts body) lists past days: replace it with the 2027 Ministry calendar or take it out of the guide.",
  );
});

test("shops guide: the rest-of-Spain table sits right after the Spain paragraph, in every language", () => {
  for (const locale of LOCALES) {
    const blocks = SHOPS.editions[locale].blocks as unknown as { type: string; scope?: string; caption?: string }[];
    assert.ok(bodySchema.safeParse(blocks).success, locale);
    const i = blocks.findIndex((b) => b.type === "shopsSundays" && b.scope === "spainRest");
    assert.ok(i > 0, locale);
    const next = blocks[i + 1] as unknown as TableBlock;
    assert.equal(next.type, "table", locale);
    assert.equal(next.caption, (spainSundaysTable(locale)[0] as unknown as TableBlock).caption, locale);
  }
});

test("rest-of-Spain table: every region but Catalonia, its days from the Ministry rows, no link next to an ad", () => {
  for (const locale of LOCALES) {
    const t = spainSundaysTable(locale)[0] as unknown as TableBlock;
    assert.equal(t.rows.length, DECEMBER_2026.length - 1, locale);
    assert.equal(t.headers.length, 3, locale);
    for (const row of t.rows) {
      assert.equal(row.length, 3, `${locale}: ${row[0]}`);
      assert.doesNotMatch(row.join(" "), /\]\(/, `${locale}: no links inside the table`);
    }
    assert.ok(!t.rows.some((r) => /Catalu|Catalonia/.test(r[0]!)), `${locale}: Catalonia is answered town by town above`);
    const exempt = spainSundaysTable(locale)[1] as unknown as { type: string; text: string };
    assert.equal(exempt.type, "paragraph", locale);
    assert.match(exempt.text, /1\/2004/, `${locale}: exempt shops cite the state law`);
    assert.doesNotMatch(exempt.text, /\]\(/, `${locale}: no link in the paragraph either`);
  }
  const es = (spainSundaysTable("es")[0] as unknown as TableBlock).rows;
  const row = (name: string) => es.find((r) => r[0] === name)!;
  assert.deepEqual(row("Andalucía"), ["Andalucía", "Sí", "lunes 7, domingo 13, domingo 20 y domingo 27"]);
  assert.deepEqual(row("Castilla y León"), ["Castilla y León", "No", "martes 8, domingo 13, domingo 20 y domingo 27"]);
  assert.equal(row("Navarra")[1], "No");
  assert.equal(row("Madrid")[1], "Cada comercio decide");
  // Canarias: the shared days, then each other day with its islands; every island appears.
  const canary = row("Canarias")[2]!;
  assert.match(canary, /^Según la isla: domingo 13, domingo 20 y domingo 27 en todas; /);
  for (const island of CANARY_ISLANDS) assert.ok(canary.includes(island.name), island.name);
  assert.equal(row("Canarias")[1], "Sí: Gran Canaria y Tenerife");
});

test("home: the most-searched answers line, indexable targets, in the searchers' words, seasonal links leave on their dates", async () => {
  const { HOME_SEARCHES, HOME_SEARCHES_REVIEW_BY, homeSearchLinks } = await import("../src/lib/content/home-searches.ts");
  const { isNoindexPath } = await import("../src/lib/seo/low-demand.ts");
  const { townBySlug } = await import("../src/lib/programmatic/christmas-fairs/data.ts");
  const { B2_PATHS } = await import("../src/lib/content/batch02/shared.ts");
  const { HUB_PATHS } = await import("../src/lib/content/school-spain/regions.ts");
  assert.ok(today <= HOME_SEARCHES_REVIEW_BY, "From 1 Jan 2027 re-read home-searches.ts against GSC (28-day read of lot 34B) and replace the links that left or no longer sit at 4-10.");
  for (const locale of LOCALES) {
    const all = HOME_SEARCHES[locale];
    assert.ok(all.length >= 4 && all.length <= 6, locale);
    assert.equal(new Set(all.map((l) => l.href)).size, all.length, `${locale}: no repeated target`);
    for (const l of all) {
      assert.ok(l.href.startsWith(`/${locale}/`) && l.href.endsWith("/"), l.href);
      assert.equal(isNoindexPath(l.href, "2026-12-03"), false, `${l.href}: noindex`);
      const fair = l.href.match(/^\/(?:ca|es|en)\/(?:fires-de-nadal|mercados-navidad|christmas-markets)\/([^/]+)\/$/);
      if (fair) assert.ok(townBySlug(fair[1]!), `${l.href}: no such fair town`);
    }
    // Seasonal links are gone after their window; the year-round ones stay.
    assert.deepEqual(homeSearchLinks(locale, "2027-02-01"), all.filter((l) => !l.to));
  }
  assert.ok(HOME_SEARCHES.es.some((l) => l.href === `/es/${B2_PATHS.shops.es}/` && /cuándo abren las tiendas los domingos/i.test(l.label)));
  assert.ok(HOME_SEARCHES.es.some((l) => l.href === `/es/${HUB_PATHS.es}/` && /vacaciones de navidad 2026/i.test(l.label)), "the Spain hub owns the national Christmas-holidays query");
  assert.ok(HOME_SEARCHES.en.some((l) => l.href === `/en/${B2_PATHS.climate.en}/`));
  assert.ok(homeSearchLinks("ca", "2026-12-08").some((l) => /Espinelves/.test(l.label)));
  assert.ok(!homeSearchLinks("ca", "2026-12-09").some((l) => /Espinelves/.test(l.label)), "the Fira de l'Avet ends on 8 Dec");
});

test("home: the searches line sits under the today row, above the search, away from the ad; measured", async () => {
  const { readFileSync } = await import("node:fs");
  const page = readFileSync("src/app/(public)/[locale]/page.tsx", "utf8");
  const today = page.indexOf("<HomeToday");
  const line = page.indexOf("<HomeSearches");
  const search = page.indexOf("<SearchBox");
  const calcs = page.indexOf("<HomeCalculators");
  assert.ok(today > 0 && today < line && line < search && search < calcs, "order: today row, searches line, search, calculators (the hero's last line, before the ad)");
  const tools = readFileSync("src/components/HomeTools.tsx", "utf8");
  assert.match(tools, /data-ci-placement="home_searches"/);
  const { RELATED_LINK_CONTEXTS } = await import("../src/lib/analytics/events.ts");
  assert.ok(RELATED_LINK_CONTEXTS.includes("home_searches"));
});

test("hubs: shops shortcut on the guides hub; Christmas fairs on the events hub only in season", async () => {
  const { hubShortcuts } = await import("../src/lib/content/hub-shortcuts.ts");
  const { b2href } = await import("../src/lib/content/batch02/shared.ts");
  const { fairsHubPath } = await import("../src/lib/programmatic/christmas-fairs/paths.ts");
  for (const locale of LOCALES) {
    assert.ok(hubShortcuts("guides", locale, "2026-12-03").some((s) => s.href === b2href("shops", locale)), locale);
    assert.ok(hubShortcuts("events", locale, "2026-12-03").some((s) => s.href === fairsHubPath(locale)), locale);
    assert.ok(!hubShortcuts("events", locale, "2027-01-07").some((s) => s.href === fairsHubPath(locale)), `${locale}: out of season`);
  }
});

import assert from "node:assert/strict";
import test from "node:test";

import type { Block } from "@/lib/content/blocks";
import { buildStrikesSpainBody, listedSpainStrikes, spainIndexItems } from "@/lib/content/batch02/strikes-spain";
import { SPAIN_OPEN_STRIKES, SPAIN_STRIKES, SPAIN_STRIKES_DRAFTS, STRIKES_SPAIN_AS_OF } from "@/lib/content/batch02/strikes-spain-data";
import { SECTOR_ORDER, indexCopy, regionAnchor, regionLabel, regionRows, sectorRows } from "@/lib/content/batch02/strikes-spain-index";
import type { SpainStrike } from "@/lib/content/batch02/strikes-spain-model";

/**
 * 1 Dec 2026 (plan 4.4): the Spain strikes hub, by sector and by community.
 * One line of anchor links with counts near the top, two tables whose rows are
 * the anchors' targets, every strike linked to a section of the same page.
 */

const LOCALES = ["ca", "es", "en"] as const;

const ids = (blocks: Block[]): Set<string> => {
  const out = new Set<string>();
  for (const block of blocks as Array<Record<string, unknown>>) {
    if (block.type === "heading" && typeof block.id === "string") out.add(block.id);
    if (block.type === "table" && Array.isArray(block.rowIds)) for (const id of block.rowIds as string[]) out.add(id);
  }
  return out;
};

const anchors = (text: string): string[] => [...text.matchAll(/\]\(#([a-z0-9-]+)\)/g)].map((m) => m[1] ?? "");

test("every strike still to come, every draft and every open airport strike says where it applies (regions)", () => {
  const listed = listedSpainStrikes(STRIKES_SPAIN_AS_OF, SPAIN_STRIKES);
  for (const strike of [...listed, ...SPAIN_STRIKES_DRAFTS]) {
    assert.ok(strike.regions === "all" || (Array.isArray(strike.regions) && strike.regions.length > 0), `${strike.id}: set regions ("all" or the communities)`);
  }
  for (const strike of SPAIN_OPEN_STRIKES) {
    assert.ok(strike.regions === "all" || (Array.isArray(strike.regions) && strike.regions.length > 0), `${strike.id}: set regions`);
  }
});

test("the index line and both tables: every link lands on an id of the same page, in three languages", () => {
  for (const locale of LOCALES) {
    const blocks = buildStrikesSpainBody(locale, STRIKES_SPAIN_AS_OF);
    const pageIds = ids(blocks);
    const c = indexCopy(locale);
    const paragraphs = (blocks as Array<Record<string, unknown>>).filter((b) => b.type === "paragraph").map((b) => String(b.text));
    const line = paragraphs.find((text) => text.startsWith(`**${c.bySector}:**`));
    assert.ok(line, `${locale}: the index line is on the page`);
    assert.ok(line.includes(`**${c.byRegion}:**`), `${locale}: the line has the communities too`);
    // Near the top: before the first table.
    const lineAt = (blocks as Array<Record<string, unknown>>).findIndex((b) => b.type === "paragraph" && b.text === line);
    const firstTable = (blocks as Array<Record<string, unknown>>).findIndex((b) => b.type === "table");
    assert.ok(lineAt >= 0 && lineAt < firstTable, `${locale}: the index line comes before the first table`);
    for (const id of anchors(line)) assert.ok(pageIds.has(id), `${locale}: #${id} from the line is an id on the page`);

    const tables = (blocks as Array<Record<string, unknown>>).filter((b) => b.type === "table" && Array.isArray(b.rowIds));
    assert.equal(tables.length, 2, `${locale}: two index tables`);
    assert.ok(pageIds.has(c.id), `${locale}: the index section has its id`);
    for (const table of tables) {
      const rows = table.rows as string[][];
      for (const row of rows) {
        const count = Number(/\((\d+)\)$/.exec(row[0] ?? "")?.[1]);
        const links = anchors(row[1] ?? "");
        assert.equal(links.length, count, `${locale}: "${row[0]}" counts what it lists`);
        for (const id of links) assert.ok(pageIds.has(id), `${locale}: #${id} in "${row[0]}" is an id on the page`);
      }
    }
  }
});

test("the three editions group the same strikes the same way", () => {
  const shape = (locale: (typeof LOCALES)[number]) => {
    const items = spainIndexItems(locale, STRIKES_SPAIN_AS_OF);
    return {
      sectors: sectorRows(items, locale).map((row) => row.items.length),
      regions: regionRows(items, locale).map((row) => row.items.map((item) => item.anchor).sort().join()),
    };
  };
  assert.deepEqual(shape("ca").sectors, shape("es").sectors);
  assert.deepEqual(shape("en").sectors, shape("es").sectors);
  assert.equal(shape("ca").regions.length, shape("es").regions.length);
  assert.equal(shape("en").regions.length, shape("es").regions.length);
});

test("grouping rules: sectors in the fixed order, 'all of Spain' first, a strike in two communities in both rows, past days left out", () => {
  const base = SPAIN_STRIKES.find((strike) => strike.id === "huelga-osakidetza-2026-12-09");
  assert.ok(base);
  const make = (over: Partial<SpainStrike>): SpainStrike => ({ ...base, ...over });
  const strikes = [
    make({ id: "a-health", sector: "health", regions: ["PV", "NC"], dates: ["2026-12-01", "2026-12-20"] }),
    make({ id: "b-rail", sector: "rail", regions: "all", dates: ["2026-12-21"] }),
  ];
  const items = spainIndexItems("es", "2026-12-10", { strikes, open: [], catalan: [] });
  assert.deepEqual(
    sectorRows(items, "es").map((row) => row.name),
    ["Trenes", "Sanidad"],
  );
  assert.ok(SECTOR_ORDER.indexOf("rail") < SECTOR_ORDER.indexOf("health"));
  const regions = regionRows(items, "es");
  assert.equal(regions[0]?.name, "Toda España");
  assert.deepEqual(
    regions.slice(1).map((row) => row.name),
    ["Navarra", "País Vasco"],
  );
  assert.match(items.find((item) => item.anchor === "a-health")?.when ?? "", /20 de diciembre/);
  assert.doesNotMatch(items.find((item) => item.anchor === "a-health")?.when ?? "", /\b1\b/);
});

test("community names and anchors read as names, not sentences", () => {
  assert.equal(regionLabel("PV", "ca"), "País Basc");
  assert.equal(regionLabel("MD", "es"), "Comunidad de Madrid");
  assert.equal(regionLabel("RI", "ca"), "La Rioja");
  assert.equal(regionLabel("IB", "en"), "Balearic Islands");
  assert.equal(regionAnchor("MD", "es"), "comunidad-madrid");
  assert.equal(regionAnchor("PV", "en"), "region-basque-country");
  assert.equal(regionAnchor("all", "ca"), "comunitat-tota-espanya");
});

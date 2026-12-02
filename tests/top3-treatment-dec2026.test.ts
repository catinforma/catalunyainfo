import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { calendarBlock, type Block } from "../src/lib/content/blocks.ts";
import { CARNIVAL, CARNIVAL_PREVIOUS, buildCarnivalBody, carnivalCalendarBlocks } from "../src/lib/content/batch02/carnival.ts";
import { EASTER, EASTER_TOP3_HOLIDAYS_2028_RECHECK_BY, buildEasterBody, easterTop3Blocks } from "../src/lib/content/batch02/easter-2027.ts";
import { ANNOUNCED_2027, PARADE_DAY, REIS_DAY, REIS_TOP3_BCN_RECHECK_BY, allTowns, buildReisBody, reisTop3Blocks } from "../src/lib/content/batch02/reis.ts";
import { SCHOOL_YEARS } from "../src/lib/content/school/calendar.ts";
import { TOP3_DAY, top3DayBlock } from "../src/lib/programmatic/holidays/top3-day.ts";
import { CITIES } from "../src/lib/programmatic/spain-2027/cities.ts";
import { TOP3_COMPARE_CITIES, top3Compare, top3CompareCopy } from "../src/lib/programmatic/spain-2027/top3-compare.ts";
import { cityGridDays, yearGrid } from "../src/lib/programmatic/spain-2027/year-grid.ts";

/**
 * Top-3 portfolio treatment of 2 Dec 2026 (config/top3-portfolio.json): six
 * treatment URLs get a body block; their six controls must render as before
 * until the day-28 read (30 Dec 2026, read 2 Jan 2027). These tests hold the
 * scoping: each block exists for its treatment and returns nothing for the
 * control page.
 */

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
const portfolio = JSON.parse(readFileSync(new URL("../config/top3-portfolio.json", import.meta.url), "utf8")) as {
  pairs: { pair: string; treatment: string; control: string }[];
};
const pair = (p: string) => portfolio.pairs.find((x) => x.pair === p)!;
const city = (slug: string) => CITIES.find((c) => c.slug === slug)!;
const json = (blocks: Block[]) => JSON.stringify(blocks);

test("P1/P2: the 2026 vs 2027 block is drawn for Marbella and Torrelavega only", () => {
  assert.deepEqual([...TOP3_COMPARE_CITIES].sort(), ["andalucia/marbella", "cantabria/torrelavega"]);
  assert.ok(pair("P1").treatment.endsWith("/andalucia/marbella/"));
  assert.ok(pair("P2").treatment.endsWith("/cantabria/torrelavega/"));
  for (const c of CITIES) {
    const key = `${c.community.slug}/${c.slug}`;
    assert.equal(top3Compare(c) !== null, TOP3_COMPARE_CITIES.includes(key), key);
  }
  // The controls, by name.
  assert.equal(top3Compare(city("alcobendas")), null);
  assert.equal(top3Compare(city("valdemoro")), null);
});

test("P1/P2: working days agree with the page's own month grid; 2026 from the BOE and the bulletins", () => {
  const marbella = top3Compare(city("marbella"))!;
  const torrelavega = top3Compare(city("torrelavega"))!;
  for (const [slug, x] of [["marbella", marbella], ["torrelavega", torrelavega]] as const) {
    const grid = yearGrid(cityGridDays(city(slug)), "es").map((m) => m.workingDays);
    assert.deepEqual(x.y2027.months, grid, slug);
    assert.equal(x.y2027.holidays, 14, slug);
    assert.equal(x.y2026.holidays, 14, slug);
  }
  assert.equal(marbella.y2026.working, 249);
  assert.equal(marbella.y2027.working, 249);
  assert.deepEqual(marbella.y2026.local, ["2026-06-11", "2026-10-19"]);
  assert.equal(marbella.sameLocalDates, true);
  assert.equal(torrelavega.y2026.working, 248);
  assert.equal(torrelavega.y2027.working, 249);
  assert.deepEqual(torrelavega.y2026.local, ["2026-08-17", "2026-09-16"]);
  assert.equal(torrelavega.sameLocalDates, false);
  const t = top3CompareCopy(city("torrelavega"), torrelavega);
  assert.match(t.answer, /249 días laborables\*\* de lunes a viernes, 1 día más que en 2026 \(248\)/);
  assert.match(t.local, /San Roque.*San Cipriano.*BOC núm\. 238, de 11\.12\.2025/);
});

test("P3: carnival calendar file and the move from 2026, in the three languages", () => {
  assert.deepEqual(CARNIVAL_PREVIOUS, { dijousGras: "2026-02-12", ashWednesday: "2026-02-18" });
  for (const L of ["ca", "es", "en"] as const) {
    const blocks = carnivalCalendarBlocks(L);
    const cal = calendarBlock.parse(blocks.find((b) => b.type === "calendar"));
    for (const e of cal.events) assert.ok(e.date >= CARNIVAL.dijousGras && (e.endDate ?? e.date) <= CARNIVAL.ashWednesday, e.title);
    assert.match(json(blocks), { ca: / 8 dies abans /, es: / 8 días antes /, en: / 8 days earlier / }[L]);
    // Right under the glance box.
    const body = buildCarnivalBody(L);
    const i = body.findIndex((b) => b.type === "keyFacts");
    assert.equal(body[i + 1]!.type, "heading");
    assert.equal(body[i + 3]!.type, "calendar");
  }
  // The control of P3 is a date page in another template: the carnival file never links it.
  for (const L of ["ca", "es", "en"] as const) assert.ok(!json(buildCarnivalBody(L)).includes(pair("P3").control));
});

test("P4: the rest-of-Spain block on 17 May 2027 is Spanish (and English) only; the Catalan control gets nothing", () => {
  assert.equal(TOP3_DAY.iso, "2027-05-17");
  assert.equal(pair("P4").control, "/ca/festius/dia/17-maig-2027/");
  assert.equal(top3DayBlock("2027-05-17", "ca"), null);
  assert.equal(top3DayBlock("2027-05-16", "es"), null);
  assert.equal(top3DayBlock("2027-03-29", "es"), null);
  const es = top3DayBlock("2027-05-17", "es")!;
  assert.deepEqual(
    es.regions.map((r) => r.place),
    ["Galicia", "Ceuta", "Melilla"],
  );
  assert.ok(es.cities.length > 0);
  assert.ok(es.cities.every((r) => r.city.region !== "CT"));
  assert.ok(top3DayBlock("2027-05-17", "en"));
});

test("P5: Easter calendar file and next school breaks in Catalan and English; the Spanish control unchanged", () => {
  assert.deepEqual(easterTop3Blocks("es"), []);
  const es = json(buildEasterBody("es"));
  assert.ok(!es.includes('"type":"calendar"'), "the Spanish page (P5 control) has no calendar block");
  assert.ok(!es.includes("2028-2029"));
  for (const L of ["ca", "en"] as const) {
    const blocks = easterTop3Blocks(L);
    const cal = calendarBlock.parse(blocks.find((b) => b.type === "calendar"));
    assert.deepEqual(cal.events[0], { date: EASTER.schoolFrom, endDate: EASTER.schoolTo, title: cal.events[0]!.title, scope: cal.events[0]!.scope });
    // A list, not a table: the page's first table must stay the day table (easter-regions-28nov.test.ts).
    assert.ok(!blocks.some((b) => b.type === "table"));
    const years = blocks.find((b) => b.type === "list") as Extract<Block, { type: "list" }>;
    assert.deepEqual(
      years.items.map((item) => item.split(":")[0]),
      SCHOOL_YEARS.map((y) => y.label),
    );
    assert.ok(json(buildEasterBody(L)).includes('"type":"calendar"'));
    assert.ok(!json(buildEasterBody(L)).includes(pair("P5").control));
  }
});

test("P6: the 2027 parades with a published time, Spanish and English; the Catalan control unchanged", () => {
  assert.deepEqual(reisTop3Blocks("ca"), []);
  const ca = json(buildReisBody("ca"));
  assert.ok(!ca.includes('"type":"calendar"'), "the Catalan page (P6 control) has no calendar block");
  const confirmed = allTowns().filter((t) => t.slot);
  for (const L of ["es", "en"] as const) {
    const blocks = reisTop3Blocks(L);
    const table = blocks.find((b) => b.type === "table") as Extract<Block, { type: "table" }>;
    assert.equal(table.rows.length, confirmed.length + 1);
    assert.equal(table.rows[0]![0], "Barcelona");
    const cal = calendarBlock.parse(blocks.find((b) => b.type === "calendar"));
    assert.ok(cal.events.every((e) => e.date === PARADE_DAY || e.date === REIS_DAY));
  }
});

test("date guards: Barcelona's 2027 parade looked for again; the 2028 holidays line re-read", () => {
  if (!ANNOUNCED_2027.barcelona) {
    assert.ok(
      today < REIS_TOP3_BCN_RECHECK_BY,
      `reis.ts: Barcelona's 2027 parade is still empty. Look at barcelona.cat (Nadal > Reis) and the council's press room; fill ANNOUNCED_2027.barcelona, or move REIS_TOP3_BCN_CHECKED and REIS_TOP3_BCN_RECHECK_BY a few days on (publish groups reis + reyes).`,
    );
  }
  assert.ok(
    today < EASTER_TOP3_HOLIDAYS_2028_RECHECK_BY,
    "easter-2027.ts: the Easter block says the 2028 public holidays are not published. Read the DOGC for the 2028 work calendar order and update easterTop3Blocks.",
  );
});

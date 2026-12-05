import { test } from "node:test";
import assert from "node:assert/strict";

/*
 * 5 Dec 2026 (worker 47C):
 *  - the Fira de Reis (council hours, stalls, free entry) in the five Barcelona winter guides' boxes;
 *  - "which is the next long weekend?" (January-June 2027) on the two December bridge pages;
 *  - when winter starts in Barcelona, answered in the weather guide's December section.
 * The bridge sections and the Fira de Reis rows go stale on purpose after 6 January 2027 (NEXT_REREAD_BY).
 */

const { DECEMBER_BRIDGE, nextBridges, nextBridgeRows } = await import("../src/lib/content/batch02/december-bridge.ts");
const { DECEMBER_BRIDGE_SPAIN, nextSpainGroups, nextSpainRows, nextRegionalDays } = await import("../src/lib/content/batch02/december-bridge-spain.ts");
const { FIRA_REIS_REREAD, PROGRAMME_2026_27, firaReisAnswer } = await import("../src/lib/content/batch02/festive.ts");
const { CHRISTMAS_BARCELONA } = await import("../src/lib/content/batch02/christmas-barcelona.ts");
const { BARCELONA_DECEMBER } = await import("../src/lib/content/batch02/barcelona-december.ts");
const { NEW_YEAR } = await import("../src/lib/content/batch02/new-year.ts");
const { BARCELONA_WINTER_GUIDE } = await import("../src/lib/content/batch02/barcelona-winter.ts");
const { MARKETS } = await import("../src/lib/content/batch02/family-markets.ts");
const { CLIMATE } = await import("../src/lib/content/batch02/climate.ts");

const LOCALES = ["ca", "es", "en"] as const;
const json = (a: { editions: Record<string, { blocks: unknown }> }, l: string) => JSON.stringify(a.editions[l]!.blocks);

/** After Reyes the January rows and the Fira de Reis are past: drop them (or put them in the past) and republish. */
const NEXT_REREAD_BY = "2027-01-07";

test("date guard: the next-bridges sections and the Fira de Reis rows are re-read after Reyes", () => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  assert.ok(FIRA_REIS_REREAD <= today, "FIRA_REIS_REREAD is in the future");
  assert.ok(
    today < NEXT_REREAD_BY,
    `On ${today}: Reyes 2027 is past. In december-bridge.ts (nextBridgesBlocks) and december-bridge-spain.ts (nextSpainBridgesBlocks) start the rows after today, and drop the Fira de Reis rows (festive.ts firaReisAnswer, family-markets.ts, new-year.ts, christmas-answers.ts); then publish puente-diciembre, puente-diciembre-espana, christmas-bcn, barcelona-december, nye, barcelona-gener-febrer and family-markets.`,
  );
});

test("Fira de Reis: the council's daily hours, stall count and free entry, in all five guides and every language", () => {
  const f = PROGRAMME_2026_27.firaReis;
  for (const l of LOCALES) {
    const v = firaReisAnswer(l).value;
    assert.ok(v.includes(f.hours[l]) && v.includes(String(f.stallsOver)) && v.includes(f.activityUrl), `${l}: ${v}`);
    for (const [name, article] of [["christmas", CHRISTMAS_BARCELONA], ["december", BARCELONA_DECEMBER], ["nye", NEW_YEAR], ["jan-feb", BARCELONA_WINTER_GUIDE], ["boqueria", MARKETS]] as const) {
      assert.ok(json(article, l).includes(f.hours[l]), `${name}/${l}: no Fira de Reis hours`);
    }
  }
});

test("Catalonia: the January-June 2027 bridges from Ordre EMT/52/2026", () => {
  const rows = nextBridges();
  assert.deepEqual(rows.map((r) => r.dates), [["2027-01-01"], ["2027-01-06"], ["2027-03-26", "2027-03-29"], ["2027-05-01"], ["2027-06-24"]]);
  const reyes = rows[1]!.plan!;
  assert.deepEqual([reyes.take, reyes.from, reyes.to, reyes.days], [["2027-01-04", "2027-01-05"], "2027-01-01", "2027-01-06", 6]);
  assert.equal(rows[2]!.plan!.days, 4);
  assert.equal(rows[3]!.plan, null);
  assert.deepEqual(rows[4]!.plan!.take, ["2027-06-25"]);
  for (const l of LOCALES) assert.equal(nextBridgeRows(l).length, 5);
  // P3's control page (config/top3-portfolio.json) gets no new link.
  assert.ok(!json(DECEMBER_BRIDGE, "ca").includes("/ca/festius/dia/29-marc-2027/"));
});

test("Spain: Easter grouped by the run each community's BOE days give; regional long weekends listed", () => {
  const easter = nextSpainGroups("2027-03-26").map((g) => [g.regions.length, g.plan!.from, g.plan!.to]);
  assert.deepEqual(easter, [[13, "2027-03-25", "2027-03-28"], [4, "2027-03-25", "2027-03-29"], [2, "2027-03-26", "2027-03-29"]]);
  assert.equal(nextSpainRows("es").length, 6);
  assert.deepEqual(nextRegionalDays().map((d) => d.date), ["2027-03-01", "2027-03-19", "2027-04-23", "2027-05-17", "2027-05-27", "2027-05-31", "2027-06-24"]);
  for (const l of LOCALES) assert.ok(json(DECEMBER_BRIDGE_SPAIN, l).includes(l === "en" ? "Next long weekends in Spain" : l === "es" ? "Próximos puentes en España" : "Propers ponts a Espanya"), l);
});

test("weather guide: December says when winter starts in Barcelona (IGN) and that day's sunrise and sunset", () => {
  for (const l of LOCALES) {
    const s = json(CLIMATE, l);
    assert.ok(s.includes("21:50") && s.includes("8:14") && s.includes("17:25"), l);
  }
});

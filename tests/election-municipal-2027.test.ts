/**
 * 23 May 2027 on the town election pages (worker 46B, 4 Dec 2026): the council
 * each town elects (LOREG 179.1 on the official population of 1 Jan 2026,
 * Real Decreto 1089/2026) and the 2023 absolute majority.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { LOCALES } from "../src/lib/i18n/config.ts";
import { buildElectionPage, NEXT_MUNICIPAL, NEXT_MUNICIPAL_FACT_LABEL } from "../src/lib/programmatic/elections/model.ts";
import { absoluteMajority, majority2023, nextCouncil } from "../src/lib/programmatic/elections/next-municipal.ts";
import { POPULATION_2026 } from "../src/lib/programmatic/elections/population-2026.ts";
import { councilSize, councilSystem } from "../src/lib/programmatic/elections/results.ts";
import { SNAPSHOT } from "../src/lib/programmatic/elections/snapshot.ts";

const town = (slug: string) => SNAPSHOT.municipalities.find((m) => m.slug === slug)!;

/**
 * The call decree is due on 29 March 2027 and published in the BOE on the 30th (LOREG 42.3). From 31 March the
 * pages' "expected" and "the decree has not been published yet" are stale: re-read the BOE, write the decree in
 * (number, date, campaign 7-21 May per its own article), and move this date on.
 */
const DECREE_REREAD_BY = "2027-03-31";

test("municipal 2027: re-read the BOE for the call decree by 31 March 2027", () => {
  const today = new Date().toISOString().slice(0, 10);
  assert.ok(today < DECREE_REREAD_BY, `re-read the BOE: the call decree for ${NEXT_MUNICIPAL.day} (${NEXT_MUNICIPAL.published}) should be out; update the "expected" copy`);
});

test("population 2026: one official figure per municipality, adding up to RD 1089/2026's provincial annex", () => {
  const codes = SNAPSHOT.municipalities.map((m) => m.code);
  assert.equal(Object.keys(POPULATION_2026).length, 947);
  for (const code of codes) assert.ok(Number.isInteger(POPULATION_2026[code]) && POPULATION_2026[code]! > 0, code);
  const byProvince: Record<string, number> = {};
  for (const [code, value] of Object.entries(POPULATION_2026)) byProvince[code.slice(0, 2)] = (byProvince[code.slice(0, 2)] ?? 0) + value;
  // BOE-A-2026-25458, annex (read 4 Dec 2026): Barcelona 6.029.711, Girona 840.880, Lleida 463.160, Tarragona 889.785.
  assert.deepEqual(byProvince, { "08": 6_029_711, "17": 840_880, "25": 463_160, "43": 889_785 });
  // The annex's capitals: Barcelona 1.729.553.
  assert.equal(POPULATION_2026["08019"], 1_729_553);
});

test("the 2023 councils follow the same scale on their own reference population", () => {
  for (const m of SNAPSHOT.municipalities) {
    if (councilSystem(m.municipal) === "council") continue;
    assert.equal(councilSize(m.municipal.censusPopulation), m.municipal.seats, m.slug);
  }
});

test("next council: size, majority and system for known cases", () => {
  assert.deepEqual(nextCouncil(town("barcelona")), { population: 1_729_553, seats: 43, majority: 22, seats2023: 41, system: "lists", systemChanged: false });
  assert.equal(nextCouncil(town("vic"))!.seats, 25);
  assert.equal(nextCouncil(town("badalona"))!.seats, 27);
  assert.equal(nextCouncil(town("gisclareny")), null, "concejo abierto: no councillors");
  const espinelves = nextCouncil(town("espinelves"))!;
  assert.ok(espinelves.population > 250 && espinelves.seats === 7 && espinelves.system === "lists" && espinelves.systemChanged);
  const gavet = nextCouncil(town("gavet-de-la-conca"))!;
  assert.ok(gavet.population <= 250 && gavet.seats === 5 && gavet.system === "open" && gavet.systemChanged);
  assert.deepEqual([3, 5, 7, 21, 25, 27, 41, 43].map(absoluteMajority), [2, 3, 4, 11, 13, 14, 21, 22]);
});

test("2023 majority: Badalona's PP held it, Barcelona's council had none", () => {
  const bdn = majority2023(town("badalona"))!;
  assert.equal(bdn.majority, 14);
  assert.equal(bdn.holder?.short, "PP");
  assert.equal(bdn.holder?.seats, 18);
  const bcn = majority2023(town("barcelona"))!;
  assert.equal(bcn.majority, 21);
  assert.equal(bcn.holder, null);
  assert.equal(bcn.leaders.length, 1);
});

test("town pages: the fact, the 'next' section and a FAQ carry the 2027 council, in every edition", () => {
  const bcn = town("barcelona");
  const expected = {
    ca: [/: 43 regidors, majoria absoluta de 22$/, /\*\*El 23 de maig de 2027 a Barcelona s'elegiran 43 regidors\*\*/, /en van ser 41: 2 més ara/],
    es: [/: 43 concejales, mayoría absoluta de 22$/, /\*\*El 23 de mayo de 2027 en Barcelona se elegirán 43 concejales\*\*/, /fueron 41: 2 más ahora/],
    en: [/: 43 councillors, absolute majority 22$/, /\*\*On 23 May 2027 Barcelona will elect 43 councillors\*\*/, /there were 41: 2 more now/],
  } as const;
  for (const locale of LOCALES) {
    const page = buildElectionPage(bcn, locale);
    const fact = page.facts.find((f) => f.label === NEXT_MUNICIPAL_FACT_LABEL[locale]);
    assert.ok(fact, `${locale}: fact`);
    assert.match(fact!.value, expected[locale][0], locale);
    assert.match(page.next.md[0]!, /23/, `${locale}: the date paragraph stays first`);
    assert.match(page.next.md[1]!, expected[locale][1], locale);
    assert.match(page.next.md[1]!, expected[locale][2], locale);
    assert.ok(page.next.md.some((p) => p.includes("BOE-A-2026-25458")), `${locale}: RD 1089/2026 linked`);
    assert.ok(page.faq.some((q) => /2027/.test(q.question) && q.answer.startsWith("43,")), `${locale}: FAQ`);
    assert.equal(new Set(page.faq.map((q) => q.question)).size, page.faq.length, `${locale}: unique questions`);
  }
});

test("every town page: Catalan elides before 1 and 11, no poll talk, concejo abierto gets nothing new", () => {
  for (const m of SNAPSHOT.municipalities) {
    const ca = buildElectionPage(m, "ca");
    const text = [...ca.next.md, ...ca.facts.map((f) => f.value), ...ca.faq.map((q) => q.answer)].join("\n");
    assert.doesNotMatch(text, /\bde (1|11)\b(?![.,]\d)/, `${m.slug}: d'1 / d'11`);
    assert.doesNotMatch(text, /enquesta|sondeig|baròmetre/i, m.slug);
    if (councilSystem(m.municipal) === "council") {
      assert.ok(!ca.next.md.some((p) => p.includes("BOE-A-2026-25458")), `${m.slug}: concejo abierto`);
    } else {
      assert.ok(ca.next.md.some((p) => p.includes("BOE-A-2026-25458")), `${m.slug}: 2027 council`);
    }
  }
});

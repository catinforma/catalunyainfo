import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { GROSSA } from "../src/lib/content/batch02/grossa.ts";
import { barcelona2027Line, englishHubCopy, town2027Cell } from "../src/lib/programmatic/holidays/english-copy.ts";
import { englishTowns } from "../src/lib/programmatic/holidays/english.ts";
import { town2027Days } from "../src/lib/programmatic/holidays/town-2027.ts";

/**
 * Worker 40C, 4 Dec 2026 (docs/SEO_EXPERIMENTS.md): striking-distance body
 * changes on the English holidays hub (Barcelona's 2027 days under the 2027
 * table, a 2027 column in the town table) and La Grossa's key facts (odds).
 */

test("EN hub: the Barcelona 2027 line gives the 14 days from the town page's state, and links the town page", () => {
  const line = barcelona2027Line();
  const bcn = englishTowns().find((m) => m.slug === "barcelona")!;
  const state = town2027Days(bcn).state;
  if (state === "pending") {
    assert.equal(line, null);
    return;
  }
  assert.ok(line);
  assert.match(line!, /Barcelona in 2027: 14 public holidays/);
  assert.match(line!, /Monday 17 May \(Whit Monday\) and Friday 24 September \(La Mercè\)/);
  assert.match(line!, /\(\/en\/holidays\/barcelona\/\)/);
  if (state === "council") assert.match(line!, /approved by a mayor's decree of 4 June 2026, pending the DOGC order/);
  else assert.match(line!, /DOGC order of local holidays/);
});

test("EN hub: every town gets a 2027 cell in the town page's state; no date carried over from 2026", () => {
  for (const m of englishTowns()) {
    const cell = town2027Cell(m);
    const t = town2027Days(m);
    assert.equal(cell.state, t.state, m.slug);
    if (t.state === "pending") assert.equal(cell.days, "", m.slug);
    else assert.ok(cell.days.length > 0 || t.nuclei.length > 0, m.slug);
  }
  const copy = englishHubCopy();
  assert.equal(copy.cols.days2027, "Local holidays 2027");
  assert.match(copy.townsTitle, /2026 and 2027/);
});

test("EN hub component renders the 2027 column and the Barcelona line", () => {
  const src = readFileSync(new URL("../src/components/programmatic/holidays/EnglishHubPage.tsx", import.meta.url), "utf8");
  assert.match(src, /cols\.days2027/);
  assert.match(src, /t\.barcelona2027/);
});

test("La Grossa key facts carry the odds of the first prize in all three editions", () => {
  const want = { ca: /1 entre 100\.000 per bitllet/, es: /1 entre 100\.000 por billete/, en: /1 in 100,000 per ticket/ } as const;
  for (const locale of ["ca", "es", "en"] as const) {
    const facts = GROSSA.editions[locale].blocks.find((b) => b.type === "keyFacts") as { items: { label: string; value: string }[] };
    assert.ok(facts.items.some((i) => want[locale].test(i.value)), locale);
  }
});

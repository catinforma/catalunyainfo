import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { PADRO } from "../src/lib/content/batch02/padro.ts";
import { TSI_FIRST_SCREEN_AS_OF, TSI_GUIDE, TSI_REREAD_BY, TSI_URLS } from "../src/lib/content/batch02/tsi.ts";
import { RATE_PERIODS } from "../src/lib/content/tourist-tax/rates.ts";
import { buildBody } from "../src/lib/content/tourist-tax/publish.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";
import { primaryRule } from "../src/lib/programmatic/zona-azul/copy.ts";
import { cityBySlug } from "../src/lib/programmatic/zona-azul/data.ts";
import { freeHolidayTable, holidaysAreFree } from "../src/lib/programmatic/zona-azul/holidays.ts";
import type { PaidRule } from "../src/lib/programmatic/zona-azul/types.ts";

/**
 * Worker 45C, 4 Dec 2026: body changes on the six pages with the largest
 * impressions × gap at positions 8-15 (GSC 21 Nov-4 Dec) that no lot had
 * treated since 2 Dec. Titles, descriptions, H1 and leads untouched (all six
 * are inside 28-day windows). Logged in docs/SEO_EXPERIMENTS.md.
 */

type B = { type: string; text?: string; level?: number; rows?: string[][]; headers?: string[]; caption?: string; note?: string; items?: { label?: string; value?: string; question?: string; answer?: string }[] };

test("tourist tax: the first table also gives the rest of Catalonia, from the rate table, with the same validity", () => {
  const bcnNow = RATE_PERIODS.find((p) => p.scope === "barcelona" && p.from === "2026-04-01")!;
  const restNow = RATE_PERIODS.find((p) => p.scope === "rest-of-catalonia" && p.from === "2026-04-01")!;
  assert.equal(restNow.until, bcnNow.until, "one 'until' date heads both columns");
  assert.equal(restNow.surcharge, null, "the column is the regional rate of a town without a surcharge");
  for (const locale of LOCALES) {
    const body = buildBody(locale) as unknown as B[];
    const at = body.findIndex((b) => b.type === "table");
    const table = body[at]!;
    assert.equal(table.headers?.length, 4, `${locale}: four columns`);
    assert.match(table.headers![3]!, /Catalunya|Cataluña|Catalonia/, `${locale}: rest-of-Catalonia header`);
    const money = (v: number) => v.toLocaleString(locale, { style: "currency", currency: "EUR", minimumFractionDigits: 2 });
    assert.equal(table.rows![2]![3], money(restNow.regional["hotel-4"]), `${locale}: four-star outside Barcelona`);
    assert.equal(table.rows![4]![3], money(restNow.regional["hotel-5"]), `${locale}: five-star outside Barcelona`);
    // The law paragraph stays right under the table (en-guides-25nov); the asterisk comes next.
    assert.match(body[at + 2]!.text ?? "", /^\*/, `${locale}: the asterisk is explained under the table`);
  }
});

test("TSI: where the CIP is and whether the card works across Spain are on the first screen, with an FAQ and the Ministry's page", () => {
  const facts = { ca: [/anvers/, /Sistema Nacional de Salut/], es: [/anverso/, /Sistema Nacional de Salud/], en: [/front of the card/, /National Health System/] } as const;
  const faqQ = { ca: /serveix a tot Espanya/, es: /sirve para toda España/, en: /valid in the rest of Spain/ } as const;
  for (const locale of LOCALES) {
    const blocks = TSI_GUIDE.editions[locale].blocks as unknown as B[];
    const kf = blocks.findIndex((b) => b.type === "keyFacts");
    assert.equal(kf, 1, `${locale}: key facts right after the lead`);
    const values = blocks[kf]!.items!.map((i) => i.value ?? "").join(" | ");
    for (const re of facts[locale]) assert.match(values, re, `${locale}: ${re}`);
    assert.equal(blocks[kf]!.items!.length, 8, `${locale}: eight answers, as the box title says`);
    const faq = blocks.find((b) => b.type === "faq")!;
    assert.ok(faq.items!.some((i) => faqQ[locale].test(i.question ?? "")), `${locale}: FAQ on validity across Spain`);
  }
  assert.ok(TSI_GUIDE.sources.some((s) => s.url === TSI_URLS.sns && s.publisher === "Ministerio de Sanidad"));
  assert.ok(TSI_FIRST_SCREEN_AS_OF <= TSI_REREAD_BY);
});

test("padró: the ID and proof-of-address tables open the page, under their own H2, before the 'why' section", () => {
  const h2 = { ca: /Quins documents cal/, es: /Qué documentos necesitas/, en: /What documents you need/ } as const;
  const above = { ca: /taula de dalt/, es: /tabla de arriba/, en: /table above/ } as const;
  for (const locale of LOCALES) {
    const blocks = PADRO.editions[locale].blocks as unknown as B[];
    const kf = blocks.findIndex((b) => b.type === "keyFacts");
    assert.equal(blocks[kf + 1]!.type, "heading", locale);
    assert.match(blocks[kf + 1]!.text ?? "", h2[locale], locale);
    const firstTables = blocks.slice(kf + 1, kf + 5).filter((b) => b.type === "table");
    assert.equal(firstTables.length, 2, `${locale}: two tables under it`);
    assert.match(JSON.stringify(firstTables[0]), /DNI/, `${locale}: ID table first`);
    assert.match(JSON.stringify(firstTables[1]), /IBI/, `${locale}: proof-of-address table second`);
    const steps = JSON.stringify(blocks.find((b) => b.type === "steps"));
    assert.match(steps, above[locale], `${locale}: the steps point up to the tables`);
  }
});

test("zona azul: the coming free holidays are a dated table, never 'today', and only where holidays are free", () => {
  const valencia = cityBySlug("valencia")!;
  const table = freeHolidayTable(valencia, primaryRule(valencia), "es", "2026-12-04")!;
  assert.equal(table.rows[0]!.date, "2026-12-08", "Valencia: 7 Dec 2026 is not a holiday there, 8 Dec is");
  assert.ok(table.rows.some((r) => r.date === "2027-01-22" && /San Vicente/.test(r.name)), "Valencia's 2027 local feast");
  assert.deepEqual(table.missingLocalYears, [], "2026 local days are behind in December; 2027 ones are in the data");
  assert.ok(table.rows.length <= 8);
  const paidHolidays: PaidRule = { ...primaryRule(valencia), base: { ...primaryRule(valencia).base, holiday: [["09:00", "14:00"]] } };
  assert.equal(holidaysAreFree(paidHolidays), false);
  assert.equal(freeHolidayTable(valencia, paidHolidays, "es", "2026-12-04"), null);
  const page = readFileSync(new URL("../src/components/programmatic/zona-azul/CityPage.tsx", import.meta.url), "utf8");
  const copy = page.slice(page.indexOf("const FREE_DAYS"), page.indexOf("const MORE"));
  assert.doesNotMatch(copy, /\bhoy\b|\bavui\b|\btoday\b|próxim/i, "the static caption states dates, not 'today'");
});

import assert from "node:assert/strict";
import { test } from "node:test";

import { bodySchema, bodyToPlainText, slugifyAnchor, tableOfContents } from "../src/lib/content/blocks.ts";
import { CLIMATE, CLIMATE_META, monthAnchor } from "../src/lib/content/batch02/climate.ts";
import { CLIMATE_MONTHS, monthHeading, weatherMonthLink } from "../src/lib/content/batch02/climate-anchors.ts";
import { CALCOTS } from "../src/lib/content/batch02/calcots.ts";
import { CHRISTMAS_BARCELONA } from "../src/lib/content/batch02/christmas-barcelona.ts";
import { b2href } from "../src/lib/content/batch02/shared.ts";
import { RAINY } from "../src/lib/content/features/rainy.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";

/**
 * Lot 35B, 3 Dec 2026 (weather guide at 8-19 on the month queries, 5,600
 * words): the 12-month table first and compact, the month sections lean with
 * their reference figures folded, and month links from related guides. Title,
 * description, H1, lead and the month H3s (text and ids) are untouched.
 */

type B = { type: string; level?: number; text?: string; id?: string; headers?: string[]; rows?: string[][]; compact?: boolean; summary?: string };
const blocksOf = (locale: (typeof LOCALES)[number]) => CLIMATE.editions[locale].blocks as unknown as B[];

test("weather guide: the first block after the lead and the jump line is the 12-month table, compact, months linked to their sections", () => {
  for (const locale of LOCALES) {
    const blocks = blocksOf(locale);
    assert.doesNotThrow(() => bodySchema.parse(blocks));
    const first = blocks.findIndex((b) => b.type === "table");
    assert.ok(first <= 4, `${locale}: table near the top (block ${first})`);
    const table = blocks[first]!;
    assert.equal(table.compact, true);
    assert.equal(table.headers?.length, 7);
    assert.equal(table.rows?.length, 13);
    table.rows!.slice(0, 12).forEach((row, i) => {
      assert.equal(row[0], `[${CLIMATE_MONTHS[locale][i]}](#${monthAnchor(locale, i)})`);
    });
    // The parsed schema keeps the flag (zod strips unknown keys).
    const parsed = bodySchema.parse(blocks) as unknown as B[];
    assert.equal(parsed[first]!.compact, true);
  }
  const en = blocksOf("en").find((b) => b.type === "table")!;
  assert.deepEqual(en.rows![0], ["[January](#barcelona-in-january)", "13.6 (56)", "4.7 (40)", "9.2 (49)", "3.7", "37", "151"]);
  assert.deepEqual(en.rows![7]!.slice(1), ["28.5 (83)", "20.2 (68)", "24.4 (76)", "4.5", "62", "278"]);
  assert.equal(en.rows![8]![6], "—", "no September sunshine figure");
  const ca = blocksOf("ca").find((b) => b.type === "table")!;
  assert.deepEqual(ca.rows![12], ["Any", "20,3", "11,8", "16,1", "53,3", "588", "—"]);
});

test("weather guide: anchors unchanged, twelve month folds, reference tables folded, index lists no hidden headings", () => {
  assert.equal(monthAnchor("en", 0), "barcelona-in-january");
  assert.equal(monthAnchor("es", 7), "barcelona-en-agosto");
  assert.equal(monthAnchor("ca", 3), "barcelona-a-l-abril");
  for (const locale of LOCALES) {
    const blocks = blocksOf(locale);
    const ids = blocks.filter((b) => b.type === "heading" && b.level === 3).map((b) => b.id);
    assert.deepEqual(ids, CLIMATE_MONTHS[locale].map((_, i) => slugifyAnchor(monthHeading(locale, i))));
    const folds = blocks.filter((b) => b.type === "foldStart");
    assert.equal(folds.length, 14, `${locale}: 12 month folds + the city-centre and sunrise tables`);
    assert.equal(blocks.filter((b) => b.type === "foldEnd").length, 14);
    assert.doesNotMatch(JSON.stringify(folds), /undefined/);
    const toc = tableOfContents(blocks as never);
    assert.equal(toc.filter((h) => h.level === 3).length, 12, `${locale}: the month headings stay in the index`);
  }
  assert.equal(blocksOf("ca").find((b) => b.type === "foldStart")!.summary, "Més dades del gener: centre de la ciutat, rècords i hores de llum");
  assert.ok(blocksOf("ca").some((b) => b.summary === "Més dades de l'agost: centre de la ciutat, rècords i hores de llum"));
});

test("weather guide: every month answer gives rain and sunshine from the AEMET row; no month FAQ repeats a section", () => {
  const en = bodyToPlainText(CLIMATE.editions.en.blocks);
  assert.match(en, /January: 13\.6 °C \(56 °F\) by day and 4\.7 °C \(40 °F\) at night on average, with 3\.7 rainy days\. The coldest month\. Rain: 37 mm; sunshine: 151 hours\./);
  assert.match(en, /Rain: 81 mm \(AEMET gives no sunshine figure for September\)\./);
  const es = bodyToPlainText(CLIMATE.editions.es.blocks);
  assert.match(es, /Es el mes más lluvioso\. Caen 91 mm de lluvia y hay 182 horas de sol\./);
  for (const locale of LOCALES) {
    const faq = blocksOf(locale).find((b) => b.type === "faq") as unknown as { items: { question: string }[] };
    const months = CLIMATE_MONTHS[locale].map((m) => m.toLowerCase());
    const single = faq.items.filter((q) => months.filter((m) => q.question.toLowerCase().includes(m)).length === 1 && /weather like|tiempo hace|clima hace|temps fa/i.test(q.question));
    assert.deepEqual(single.map((q) => q.question), [], `${locale}: no single-month "what is the weather like" FAQ`);
  }
});

test("weather guide: title, description, H1 and lead untouched (windows to 27 Dec)", () => {
  assert.equal(CLIMATE_META.en.seoTitle, "Barcelona weather by month: January 13.6 °C, August 28.5 °C");
  assert.equal(CLIMATE_META.en.title, "Barcelona weather and temperature by month (°C and °F)");
  assert.equal(CLIMATE_META.es.seoTitle, "Temperatura Barcelona por meses: máximas de 13,6 a 28,5 °C");
  assert.equal(CLIMATE_META.ca.seoTitle, "Temperatura Barcelona per mesos: màximes de 13,6 a 28,5 °C");
  assert.match((blocksOf("en")[0] as { text?: string }).text ?? "", /^\*\*January\*\* is Barcelona's coldest month/);
});

test("related guides link the month section, not just the page", () => {
  for (const locale of LOCALES) {
    const href = b2href("climate", locale);
    assert.equal(weatherMonthLink(locale, 11, "x"), `[x](${href}#${monthAnchor(locale, 11)})`);
    assert.ok(JSON.stringify(CHRISTMAS_BARCELONA.editions[locale].blocks).includes(`${href}#${monthAnchor(locale, 11)}`), `${locale}: Christmas in Barcelona -> December`);
    assert.ok(JSON.stringify(CALCOTS.editions[locale].blocks).includes(`${href}#${monthAnchor(locale, 0)}`), `${locale}: calçots -> January`);
    assert.ok(JSON.stringify(RAINY.editions[locale].blocks).includes(`${href}#${monthAnchor(locale, 9)}`), `${locale}: rainy day -> October`);
  }
});

import assert from "node:assert/strict";
import { test } from "node:test";

import { HOLIDAY_ANSWER_TEST_SLUGS, buildRegionBody, holidayAnswerFacts } from "../src/lib/content/school-spain/body.ts";
import { localizeRegion } from "../src/lib/content/school-spain/i18n.ts";
import { SPAIN_REGIONS } from "../src/lib/content/school-spain/regions.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";
import { ANSWER_FIRST_ENTRY_KEYS, answerFirstEnabled, answerFirstLayout } from "../src/lib/layout/answer-first.ts";

/**
 * PLA-10K bet 11.4 (1 Dec 2026, docs/SEO_EXPERIMENTS.md): three community
 * school calendars carry the holidays answer above the photo; the other 15
 * are the control and stay as they were.
 */

const key = (slug: string) => `guide-school-calendar-es-${slug}`;

test("the three test pages are the switched ones; the control pages are not", () => {
  assert.deepEqual([...HOLIDAY_ANSWER_TEST_SLUGS], ["andalucia", "madrid", "comunidad-valenciana"]);
  for (const region of SPAIN_REGIONS) {
    const inTest = HOLIDAY_ANSWER_TEST_SLUGS.includes(region.slug);
    assert.equal(answerFirstEnabled(key(region.slug)), inTest, region.slug);
    for (const locale of LOCALES) {
      const body = buildRegionBody(localizeRegion(region, locale));
      assert.equal(body.some((b) => b.type === "keyFacts"), inTest, `${region.slug} ${locale}: keyFacts only on test pages`);
    }
  }
  const schoolKeys = ANSWER_FIRST_ENTRY_KEYS.filter((k) => k.startsWith("guide-school-calendar-es-"));
  assert.deepEqual(schoolKeys, HOLIDAY_ANSWER_TEST_SLUGS.map(key));
});

test("first screen: Christmas, Easter, end of year and the official source, all four shown; the lead opens the body unchanged", () => {
  for (const slug of HOLIDAY_ANSWER_TEST_SLUGS) {
    const region = SPAIN_REGIONS.find((r) => r.slug === slug)!;
    for (const locale of LOCALES) {
      const r = localizeRegion(region, locale);
      const body = buildRegionBody(r);
      const layout = answerFirstLayout(body, locale);
      assert.equal(layout.summary?.kind, "keyFacts", `${slug} ${locale}`);
      if (layout.summary?.kind !== "keyFacts") continue;
      assert.equal(layout.summary.shown.length, 4, `${slug} ${locale}: nothing collapsed`);
      assert.equal(layout.summary.more.length, 0);
      const [christmas, easter, end, source] = layout.summary.shown;
      assert.ok(source!.value.includes(r.order.url), `${slug} ${locale}: source links the order`);
      assert.ok(christmas!.value.length > 10 && easter!.value.length > 5 && end!.value.length > 5);
      assert.equal(body[1]?.type, "paragraph");
      assert.equal(layout.body[0], body[1], "the stored lead is the first block of the body, untouched");
      assert.equal(layout.body.length + layout.end.length + 1, body.length, "no block dropped");
      const text = JSON.stringify(holidayAnswerFacts(r));
      assert.doesNotMatch(text, /undefined|NaN|null/);
    }
  }
});

test("the facts are the orders' dates (re-read 1 Dec 2026)", () => {
  const es = (slug: string) => holidayAnswerFacts(localizeRegion(SPAIN_REGIONS.find((r) => r.slug === slug)!, "es")).items.map((i) => i.value);
  // BOCM 4 Jun 2026: vacaciones 23 dic-6 ene and 20-28 mar, no lectivos 7-8 ene and 19 and 29 mar; ends 18 jun.
  assert.deepEqual(es("madrid").slice(0, 3), ["del 23 de diciembre al 8 de enero; vuelta a clase el lunes 11 de enero", "del 19 al 29 de marzo", "el viernes 18 de junio de 2027"]);
  // DOGV 18 Jun 2026: "del 22 de diciembre de 2026 al 6 de enero de 2027", Pascua "del 25 de marzo al 5 de abril de 2027", ends 18 jun.
  assert.deepEqual(es("comunidad-valenciana").slice(0, 3), ["del 22 de diciembre al 6 de enero; vuelta a clase el jueves 7 de enero", "del 25 de marzo al 5 de abril", "el viernes 18 de junio de 2027"]);
  // Provincial resolutions (Sevilla 24 dic-7 ene + 8 ene no lectivo; Cádiz 23 dic-8 ene).
  assert.match(es("andalucia")[0]!, /^del 23 de diciembre \(24 en Sevilla\) al 6, 7 u 8 de enero/);
});

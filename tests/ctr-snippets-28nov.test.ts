import assert from "node:assert/strict";
import { test } from "node:test";

import { bodyToPlainText } from "../src/lib/content/blocks.ts";
import { CLIMATE } from "../src/lib/content/batch02/climate.ts";
import { dayDate } from "../src/lib/content/batch02/festive.ts";
import { ANNOUNCED_2027, BARCELONA_2026, PARADE_DAY, REIS, publishedTownsList, reisDescription, reisSeoTitle } from "../src/lib/content/batch02/reis.ts";
import { buildBody, fillFigures, seoFor } from "../src/lib/content/tourist-tax/publish.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";

/**
 * Batch 11D, 28 Nov 2026: search snippets of pages whose 28-day window had
 * closed (Reis 31 Oct 14:13, tourist tax ca/es 30 Oct 13:23, weather ca/es
 * 30 Oct 13:46). Every figure in a title or description must be one the page
 * prints in its body. Review 2026-12-26 (docs/SEO_EXPERIMENTS.md).
 */

test("Reis: the pending title opens with the searched words and the day; the description names only towns with a 2027 time", () => {
  for (const locale of LOCALES) {
    const t = reisSeoTitle(locale, null);
    const d = reisDescription(locale, null);
    assert.ok(t.length <= 60, `${locale} title ${t.length}: ${t}`);
    assert.ok(d.length <= 155, `${locale} description ${d.length}: ${d}`);
    assert.match(t, { ca: /^Cavalcada de Reis 2027: 5 de gener,/, es: /^Cabalgata de Reyes 2027: 5 de enero,/, en: /^Three Kings Parade 2027: 5 January,/ }[locale]);
    assert.doesNotMatch(t, /horari|horario|times and route/, `${locale}: no timetable promised before Barcelona publishes`);
    assert.ok(d.includes(dayDate(PARADE_DAY, locale, false)), `${locale}: the day`);
    assert.equal(REIS.editions[locale].seoTitle, reisSeoTitle(locale, ANNOUNCED_2027.barcelona));
    if (ANNOUNCED_2027.barcelona) continue;
    // While Barcelona is pending, the description gives its 2026 start and the towns the page lists as published.
    assert.ok(d.includes(BARCELONA_2026.time), `${locale}: Barcelona's 2026 start time`);
    const listed = publishedTownsList(locale);
    for (const name of ["Granollers", "Reus", "Sabadell", "Vic"]) {
      if (d.includes(name)) assert.ok(listed.includes(name), `${locale}: ${name} has a 2027 slot`);
    }
    assert.ok(bodyToPlainText(REIS.editions[locale].blocks).includes(BARCELONA_2026.time), `${locale}: 2026 time on the page`);
  }
});

test("tourist tax ca/es: the 2027 four-star figure in the description is the one the FAQ prints", () => {
  for (const locale of ["ca", "es"] as const) {
    const { seoTitle, seoDescription } = seoFor(locale);
    assert.match(seoTitle, /2026: de 6 a 12 € .*2027$/);
    const now = fillFigures("{bcn4}", locale);
    const next = fillFigures("{bcn4next}", locale);
    assert.ok(seoDescription.includes(now) && seoDescription.includes(next), `${locale}: ${seoDescription}`);
    assert.match(seoDescription, locale === "ca" ? /1 d'abril de 2027/ : /1 de abril de 2027/);
    const flat = (s: string) => s.replace(/[  ]/g, " ");
    const text = flat(bodyToPlainText(buildBody(locale)));
    assert.ok(text.includes(flat(next)) && text.includes(flat(now)), `${locale}: both figures on the page`);
  }
});

test("weather ca/es: title starts with 'Temperatura Barcelona' and every figure is in the page's monthly table", () => {
  for (const locale of ["ca", "es"] as const) {
    const { seoTitle, seoDescription, blocks } = CLIMATE.editions[locale];
    assert.ok(seoTitle.length <= 60 && seoDescription.length <= 155, `${seoTitle.length} / ${seoDescription.length}`);
    assert.match(seoTitle, locale === "ca" ? /^Temperatura Barcelona per mesos: màximes de 13,6 a 28,5 °C$/ : /^Temperatura Barcelona por meses: máximas de 13,6 a 28,5 °C$/);
    const text = bodyToPlainText(blocks);
    for (const figure of ["13,6", "4,7", "28,5", "91 mm", "14,3", "5,7"]) {
      assert.ok(seoDescription.includes(figure), `${locale}: ${figure} in the description`);
      assert.ok(text.includes(figure), `${locale}: ${figure} on the page`);
    }
  }
  // EN: 29 Nov 2026 owner exception (audit 28 Nov), the same NORMALS highs as the ca/es titles.
  assert.equal(CLIMATE.editions.en.seoTitle, "Barcelona weather by month: January 13.6 °C, August 28.5 °C");
});

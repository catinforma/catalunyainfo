import assert from "node:assert/strict";
import { test } from "node:test";

import { PARKING } from "../src/lib/content/batch02/barcelona-practical.ts";
import { parkingPriceRanges } from "../src/lib/content/batch02/parking-today.ts";

/**
 * 1 Dec 2026, PLA-10K 5.3 / 5.7 / 5.8 (docs/SEO_EXPERIMENTS.md, "Parking
 * Barcelona ES: title promises the day table and today's answer"). The ES
 * window of 3 Nov closed on 1 Dec; CA stays in its 6 Nov window until 4 Dec.
 */

const euros = (v: number, locale: "es" | "en") => {
  const s = v.toFixed(2);
  return locale === "en" ? `€${s}` : `${s.replace(".", ",")} €`;
};

test("ES title: query words first, 50-60 characters, no brackets, promises the days it is charged", () => {
  const { seoTitle, title } = PARKING.editions.es;
  assert.ok(seoTitle.length >= 50 && seoTitle.length <= 60, `title ${seoTitle.length}`);
  assert.doesNotMatch(seoTitle, /[[\]()]/);
  assert.match(seoTitle, /^Horario zona azul y verde Barcelona/);
  // 5 Dec 2026 (owner's exception): "¿se paga hoy?" became the year and "qué días se paga".
  assert.match(seoTitle, /2026: qué días se paga$/);
  // H1 kept (it carries "cómo funciona" and "precio 2026").
  assert.equal(title, "Cómo funciona la zona verde y la zona azul en Barcelona: horario y precio 2026");
  // The promise holds: the date-driven block is on the page, right after the lead.
  assert.equal(PARKING.editions.es.blocks[2]?.type, "parkingToday");
});

test("ES description sells the detail (days, label price, zone 36) within 155 characters", () => {
  // 5 Dec 2026: unchanged while the title test runs (one variable, skill ci-ctr).
  const d = PARKING.editions.es.seoDescription;
  assert.ok(d.length > 100 && d.length <= 155, `description ${d.length}`);
  assert.match(d, /sábado, domingo y festivos/);
  assert.match(d, /zona 36 de Trinitat Vella/);
  assert.match(d, /AREA/);
});

test("ES and EN excerpt (first screen on a phone) answer with the hours and the computed price range", () => {
  const { blue, green } = parkingPriceRanges();
  const lo = Math.min(blue[0], green[0]);
  const hi = Math.max(blue[1], green[1]);
  const es = PARKING.editions.es.excerpt;
  const en = PARKING.editions.en.excerpt;
  for (const [locale, text] of [["es", es], ["en", en]] as const) {
    assert.ok(text.length > 30 && text.length <= 200, `${locale} excerpt ${text.length}`);
    const span = locale === "en" ? `${euros(lo, "en")} to ${euros(hi, "en")}` : `${lo.toFixed(2).replace(".", ",")} a ${euros(hi, "es")}`;
    assert.ok(text.includes(span), `${locale}: ${span}`);
  }
  assert.match(es, /de lunes a viernes de 9:00 a 20:00 \(el sábado, solo en el centro\)/);
  assert.match(es, /El domingo, fuera de la playa, no se paga/);
  assert.match(en, /Monday to Friday, 9:00 to 20:00 \(Saturdays too in the centre\)/);
  assert.match(en, /Sundays are free away from the beach/);
});

test("windows: CA snippet and excerpt untouched until 4 Dec, EN title and description untouched", () => {
  const ca = PARKING.editions.ca;
  assert.equal(ca.seoTitle, "Zona blava i verda Barcelona 2026: horari, dissabte i preu");
  assert.equal(
    ca.seoDescription,
    "Zona blava: dl-dv 9-20 h (i dissabte al centre), 1,15-3,75 €/h. Zona verda, no residents: 1,40-4,25 €/h, 8-20 o 8-22 h. Diumenge gratis fora de la platja.",
  );
  assert.equal(ca.excerpt, "Els preus de l'aparcament regulat depenen de la zona i del distintiu ambiental del vehicle. Taula completa de 2026.");
  const en = PARKING.editions.en;
  assert.equal(en.seoTitle, "Barcelona blue and green zone parking: hours, prices, rules");
  assert.match(en.seoDescription, /^Blue: Mon–Fri 9:00–20:00/);
});

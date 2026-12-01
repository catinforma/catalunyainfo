import assert from "node:assert/strict";
import { test } from "node:test";

import { HOURS } from "../src/lib/content/batch02/hours.ts";
import { PESSEBRES } from "../src/lib/content/batch02/pessebres.ts";

/**
 * 1 Dec 2026, PLA-10K 5.7 / 5.8 (worker 25B; docs/SEO_EXPERIMENTS.md "Titles whose
 * 28-day window is open"): Barcelona metro hours ES + CA (EN stays in its 6 Nov window
 * to 4 Dec) and the living-nativities guide ca/es/en. 50-60 characters, query words
 * first, no brackets; descriptions at most 155 characters; H1 and excerpt untouched.
 */

const check = (t: string, d: string) => {
  assert.ok(t.length >= 50 && t.length <= 60, `title ${t.length}: ${t}`);
  assert.doesNotMatch(t, /[[\]()]/);
  assert.ok(d.length > 100 && d.length <= 155, `description ${d.length}: ${d}`);
};

test("metro hours: ES and CA titles name today and the closing rule; EN unchanged", () => {
  const { es, ca, en } = HOURS.editions;
  check(es.seoTitle, es.seoDescription);
  check(ca.seoTitle, ca.seoDescription);
  assert.match(es.seoTitle, /^Metro Barcelona hoy: hasta qué hora hay/);
  assert.match(ca.seoTitle, /^Horari metro Barcelona: a quina hora tanca avui/);
  assert.match(es.seoDescription, /2:00 los viernes y vísperas de festivo/);
  assert.match(ca.seoDescription, /2:00 els divendres i vigílies de festiu/);
  assert.equal(en.seoTitle, "Barcelona metro hours today: last train and night buses");
  // H1 and excerpt kept (28-day rule: one thing at a time).
  assert.equal(es.title, "Horario del metro de Barcelona: a qué hora abre y cierra hoy, viernes, sábado y domingo");
  assert.match(es.excerpt, /^A qué hora abre y cierra el metro de Barcelona hoy/);
});

test("living nativities: by-comarca titles in ca/es/en; the named nativities are in the guide's data", () => {
  for (const l of ["ca", "es", "en"] as const) {
    const e = PESSEBRES.editions[l];
    check(e.seoTitle, e.seoDescription);
    assert.match(e.seoTitle, /2026/);
    for (const name of ["Corbera", "Sant Fost", "Tona", "Torres de Fals"]) assert.ok(e.seoDescription.includes(name), `${l} ${name}`);
  }
  assert.match(PESSEBRES.editions.es.seoTitle, /^Belenes vivientes Cataluña 2026: calendario por comarcas$/);
  assert.match(PESSEBRES.editions.ca.seoTitle, /^Pessebres vivents 2026 a Catalunya: calendari per comarques$/);
});

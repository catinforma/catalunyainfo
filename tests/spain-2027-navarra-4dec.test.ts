import assert from "node:assert/strict";
import { test } from "node:test";

import { CITIES, cityBySlug, cityReadOn, localDays } from "../src/lib/programmatic/spain-2027/cities.ts";
import { cityAnswer } from "../src/lib/programmatic/spain-2027/city-copy.ts";
import { cityAnswerIntl } from "../src/lib/programmatic/spain-2027/city-copy-intl.ts";
import { LIST_READ_ON, WAITING_TOWNS } from "../src/lib/programmatic/spain-2027/cities-more.ts";
import { TEN_K_LIST_READ_ON, TEN_K_WAITING } from "../src/lib/programmatic/spain-2027/cities-10k.ts";
import { NAVARRA_CORRECTION_RECHECK_BY, PENDING_CHECKS, SOURCES } from "../src/lib/programmatic/spain-2027/sources.ts";

/**
 * 4 Dec 2026 (worker 39B, docs/SEO_EXPERIMENTS.md): Navarra's 2027 local list came out in BON núm. 243
 * (Resolución 584/2026, de 19 de noviembre), read that day. One day per locality in the annex, plus 3 December,
 * common to all Navarra (Resolución 232/2026). Pamplona switches to 2027; Tudela, Burlada and the seven 10,000+
 * towns get pages; Valle de Egüés is left out (a different day for each locality of the valley).
 */

const NAVARRA_DAY = "2027-12-03";

test("Navarra: the list is out (BON núm. 243, de 4.12.2026) and no longer pending", () => {
  const local = SOURCES.NC.local;
  assert.equal(local.status, "published");
  assert.equal(local.checked, undefined);
  assert.equal(local.y2027?.ref, "BON núm. 243, de 4.12.2026");
  assert.equal(local.y2027?.date, "2026-12-04");
  assert.equal(local.y2027?.url, "https://bon.navarra.es/es/anuncio/-/texto/2026/243/20");
  assert.ok(!("NC" in PENDING_CHECKS));
  assert.equal(LIST_READ_ON.NC, "2026-12-04");
  assert.equal(TEN_K_LIST_READ_ON.NC, "2026-12-04");
  assert.ok(!TEN_K_WAITING.some((t) => t.region === "NC"));
  const egues = WAITING_TOWNS.find((t) => t.slug === "valle-de-egues")!;
  assert.equal(egues.reason, "missing");
  assert.match(egues.note!, /Sarriguren, 11 de junio/);
});

test("Navarra rows, transcribed by hand from the annex: the town's day plus 3 December", () => {
  const expected: [string, string][] = [
    ["pamplona", "2027-11-29"], // «PAMPLONA 29 de noviembre»
    ["tudela", "2027-07-26"], // «TUDELA 26 de julio»
    ["burlada", "2027-06-24"], // «BURLADA 24 de junio»
    ["baranain", "2027-12-27"], // «BARAÑÁIN 27 de diciembre»
    ["zizur-mayor", "2027-11-30"], // «ZIZUR MAYOR 30 de noviembre»
    ["estella-lizarra", "2027-05-25"], // «ESTELLA-LIZARRA 25 de mayo»
    ["aranguren", "2027-06-25"], // «ARANGUREN 25 de junio» (and every other locality of the valley)
    ["berriozar", "2027-12-27"], // «BERRIOZAR 27 de diciembre»
    ["tafalla", "2027-01-20"], // «TAFALLA 20 de enero»
    ["ansoain", "2027-09-17"], // «Viernes anterior al tercer domingo de septiembre»: the third Sunday is 19 Sep 2027
  ];
  for (const [slug, own] of expected) {
    const c = cityBySlug("NC", slug);
    assert.ok(c, slug);
    assert.equal(c.status2027, "published", slug);
    assert.equal(cityReadOn(c), "2026-12-04", slug);
    assert.deepEqual(localDays(c).map((d) => d.date).sort(), [own, NAVARRA_DAY].sort(), slug);
  }
  assert.equal(new Date("2027-09-19T12:00:00Z").getUTCDay(), 0);
  assert.equal(new Date("2027-09-17T12:00:00Z").getUTCDay(), 5);
  assert.equal(CITIES.filter((c) => c.region === "NC").length, expected.length);
});

test("Pamplona's answer gives both days, from the BON (es, ca, en)", () => {
  const p = cityBySlug("NC", "pamplona")!;
  assert.match(cityAnswer(p).strong, /29 de noviembre/);
  assert.match(cityAnswer(p).strong, /3 de diciembre/);
  assert.match(cityAnswer(p).rest, /BON núm\. 243, de 4\.12\.2026/);
  assert.match(cityAnswerIntl(p, "ca").strong, /29 de novembre/);
  assert.match(cityAnswerIntl(p, "en").strong, /29 November/);
});

test("date guard: the BON searched for a correction of Resolución 584/2026 (five working days for councils' errors)", () => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  assert.ok(
    today < NAVARRA_CORRECTION_RECHECK_BY,
    "Search the BON (bon.navarra.es, sumario of every issue since núm. 243) for a resolution correcting Resolución 584/2026; fix the Navarra rows in cities-data.ts, cities-more.ts and cities-10k.ts if one is out, then move NAVARRA_CORRECTION_RECHECK_BY (in 2026 the correction came on 2 Jan).",
  );
});

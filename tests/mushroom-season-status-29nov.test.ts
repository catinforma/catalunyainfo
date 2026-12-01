import assert from "node:assert/strict";
import { test } from "node:test";

import { READ_AT, ZONE_READINGS } from "../src/lib/content/mushrooms/conditions.ts";
import { seasonStatus } from "../src/lib/content/mushrooms/live-summary.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";

/**
 * 29 Nov 2026 (audit 28 Nov, action 10): the mushroom report's dated
 * end-of-autumn status line comes only from the page's own reading.
 */

test("season status: the reading date and the count of top-band zones, from conditions.ts", () => {
  const n = ZONE_READINGS.filter((r) => r.level === "very" || r.level === "favourable").length;
  for (const locale of LOCALES) {
    const line = seasonStatus(locale, "2026-11-21", ZONE_READINGS);
    assert.ok(line, locale);
    assert.match(line!, /21 (de novembre de|de noviembre de|November) 2026/, locale);
    // 1 Dec 2026: with no zone in the top bands the line says so ("ja no situa cap…"), never "0 de les 8".
    if (n > 0) {
      assert.ok(line!.includes(`${n} ${locale === "en" ? "of the" : locale === "es" ? "de las" : "de les"} ${ZONE_READINGS.length}`), `${locale}: ${n} of ${ZONE_READINGS.length}`);
      assert.match(line!, /Bonaigua/);
    } else {
      assert.match(line!, /ja no situa cap de les|ya no sitúa ninguna|no longer puts any|none of the/i, locale);
    }
    // Never a claim the rainfall cannot support.
    assert.doesNotMatch(line!, /no hi ha bolets|no hay setas|no mushrooms|s'ha acabat|ha terminado|is over/i);
  }
  assert.match(seasonStatus("ca", "2026-11-21")!, /^\*\*Estat de la temporada al 21 de novembre de 2026 /);
});

test("season status: no favourable zone gives the 'no longer' wording", () => {
  const dry = ZONE_READINGS.map((r) => ({ ...r, level: "low" as const }));
  assert.match(seasonStatus("ca", "2026-11-28", dry)!, /ja no situa cap de les/);
  assert.match(seasonStatus("es", "2026-11-28", dry)!, /ya no sitúa ninguna/);
  assert.match(seasonStatus("en", "2026-11-28", dry)!, /no longer puts any/);
});

test("season status: only for a 2026 reading from 15 Nov to 21 Dec (the October frost is 2026's)", () => {
  for (const readAt of ["2026-11-14", "2026-12-22", "2027-11-20", "2026-10-30"]) assert.equal(seasonStatus("es", readAt), null, readAt);
  for (const readAt of ["2026-11-15", "2026-12-21"]) assert.ok(seasonStatus("es", readAt), readAt);
  assert.ok(READ_AT >= "2026-11-15" ? seasonStatus("es") : seasonStatus("es") === null);
});

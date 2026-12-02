import assert from "node:assert/strict";
import { test } from "node:test";

import { CITIES, cityBySlug, cityReadOn, pendingCheck } from "../src/lib/programmatic/spain-2027/cities.ts";
import { CITIES_STATUS_READ_ON } from "../src/lib/programmatic/spain-2027/cities-data.ts";
import { WAITING_RECHECK_BY } from "../src/lib/programmatic/spain-2027/cities-more.ts";
import { PENDING_CHECKS, PENDING_READ_ON, SOURCES, STATUS_RECHECK_BY } from "../src/lib/programmatic/spain-2027/sources.ts";

/**
 * Calendario laboral 2027, 2 Dec 2026 (worker 27C, docs/SEO_EXPERIMENTS.md):
 * that day's issues read (BOCM 289, DOCM 231, BON 242; no BON 243), none with
 * the 2027 list; the Junta de Castilla y León's page still links the same nine
 * provincial lists (Burgos stays missing); BOJA 233 and DOG 230-231 carry no
 * correction for Arcos de la Frontera or Cangas. The BOP de Burgos itself did
 * not answer from the server.
 */

test("pending lists read through the issues of 2.12.2026, none with the 2027 list", () => {
  assert.ok(PENDING_READ_ON >= "2026-12-02");
  assert.equal(CITIES_STATUS_READ_ON, PENDING_READ_ON);
  for (const r of Object.keys(PENDING_CHECKS) as (keyof typeof PENDING_CHECKS)[]) {
    assert.equal(SOURCES[r].local.status, "pending", r);
    assert.equal(SOURCES[r].local.checked, PENDING_CHECKS[r], r);
  }
  if (PENDING_READ_ON === "2026-12-02") {
    assert.equal(PENDING_CHECKS.MD.through, "BOCM núm. 289, de 2.12.2026");
    assert.equal(PENDING_CHECKS.CM.through, "DOCM núm. 231, de 2.12.2026");
    assert.equal(PENDING_CHECKS.NC.through, "BON núm. 242, de 2.12.2026");
  }
  assert.ok(STATUS_RECHECK_BY > PENDING_READ_ON && WAITING_RECHECK_BY > PENDING_READ_ON);
  // The BON's precedent (2 Dec) has passed and the BOCM/DOCM's is 12 Dec: no more than five days between readings.
  const gap = (Date.parse(STATUS_RECHECK_BY) - Date.parse(PENDING_READ_ON)) / 86_400_000;
  assert.ok(gap <= 5, `${gap} days`);
});

test("every pending city shows the last issue searched and the day it was read; Burgos still missing", () => {
  for (const c of CITIES.filter((x) => x.region in PENDING_CHECKS && x.status2027 !== "published")) {
    assert.deepEqual(pendingCheck(c), PENDING_CHECKS[c.region as keyof typeof PENDING_CHECKS], c.slug);
    if (c.status2027 === "pending") assert.equal(cityReadOn(c), PENDING_READ_ON, c.slug);
  }
  const burgos = cityBySlug("CL", "burgos")!;
  assert.equal(burgos.status2027, "missing");
  assert.equal(cityReadOn(burgos), CITIES_STATUS_READ_ON);
});

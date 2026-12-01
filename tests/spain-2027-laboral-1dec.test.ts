import assert from "node:assert/strict";
import { test } from "node:test";

import { CITIES, cityBySlug, cityReadOn, pendingCheck } from "../src/lib/programmatic/spain-2027/cities.ts";
import { CITIES_STATUS_READ_ON } from "../src/lib/programmatic/spain-2027/cities-data.ts";
import { WAITING_RECHECK_BY } from "../src/lib/programmatic/spain-2027/cities-more.ts";
import { PENDING_CHECKS, PENDING_READ_ON, SOURCES, STATUS_RECHECK_BY } from "../src/lib/programmatic/spain-2027/sources.ts";

/**
 * Calendario laboral 2027, 1 Dec 2026 (docs/SEO_EXPERIMENTS.md,
 * informes/2026-12-01-festius-locals-pendents.md): the three lists still
 * pending were read again through that day's issues (BOCM 285-288, DOCM
 * 229-230, BON 238-241); none has the 2027 list. Burgos and Valladolid read
 * again on the Junta de Castilla y León's page (same nine provincial lists).
 */

test("pending lists read through the issues of 1.12.2026, none with the 2027 list", () => {
  assert.ok(PENDING_READ_ON >= "2026-12-01");
  assert.equal(CITIES_STATUS_READ_ON, PENDING_READ_ON);
  // The day one of them publishes, its cities leave PENDING_CHECKS (and this fails until they do).
  for (const r of Object.keys(PENDING_CHECKS) as (keyof typeof PENDING_CHECKS)[]) {
    assert.equal(SOURCES[r].local.status, "pending", r);
    assert.equal(SOURCES[r].local.checked, PENDING_CHECKS[r], r);
  }
  assert.ok(STATUS_RECHECK_BY > PENDING_READ_ON && WAITING_RECHECK_BY > PENDING_READ_ON);
  // The next reading is due before the BON's 2026 precedent repeats by more than two days (2 Dec), and long before 12 Dec (BOCM, DOCM).
  assert.ok(STATUS_RECHECK_BY <= "2026-12-04" || PENDING_READ_ON > "2026-12-01");
});

test("every pending or council city of the three communities shows the last issue searched, read that day", () => {
  const waiting = CITIES.filter((c) => c.region in PENDING_CHECKS && c.status2027 !== "published");
  assert.ok(waiting.length >= 29, `${waiting.length}`);
  for (const c of waiting) {
    assert.deepEqual(pendingCheck(c), PENDING_CHECKS[c.region as keyof typeof PENDING_CHECKS], c.slug);
    if (c.status2027 === "pending") assert.equal(cityReadOn(c), PENDING_READ_ON, c.slug);
  }
  assert.equal(pendingCheck(cityBySlug("MD", "madrid")!)?.through, "BOCM núm. 288, de 1.12.2026");
});

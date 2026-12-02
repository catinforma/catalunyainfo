import assert from "node:assert/strict";
import { test } from "node:test";

import { CITIES, cityBySlug, cityReadOn, pendingCheck } from "../src/lib/programmatic/spain-2027/cities.ts";
import { CITIES_STATUS_READ_ON } from "../src/lib/programmatic/spain-2027/cities-data.ts";
import { WAITING_RECHECK_BY } from "../src/lib/programmatic/spain-2027/cities-more.ts";
import { COUNCIL_1DEC_READ_ON } from "../src/lib/programmatic/spain-2027/cities-data.ts";
import { bulletinLocal2027, local2027 } from "../src/lib/programmatic/spain-2027/cities.ts";
import { cityAnswer } from "../src/lib/programmatic/spain-2027/city-copy.ts";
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
  // Read again on 2 Dec 2026: spain-2027-laboral-2dec.test.ts.
});

test("every pending or council city of the three communities shows the last issue searched, read that day", () => {
  const waiting = CITIES.filter((c) => c.region in PENDING_CHECKS && c.status2027 !== "published");
  assert.ok(waiting.length >= 29, `${waiting.length}`);
  for (const c of waiting) {
    assert.deepEqual(pendingCheck(c), PENDING_CHECKS[c.region as keyof typeof PENDING_CHECKS], c.slug);
    if (c.status2027 === "pending") assert.equal(cityReadOn(c), PENDING_READ_ON, c.slug);
  }
  // 1 Dec: "BOCM núm. 288, de 1.12.2026"; it only moves forward (2 Dec: spain-2027-laboral-2dec.test.ts).
  assert.match(pendingCheck(cityBySlug("MD", "madrid")!)?.through ?? "", /^BOCM núm\. (28[89]|29\d|3\d\d), de /);
});


test("Madrid, Toledo, Guadalajara and Ciudad Real: the council's own act, read on 1 Dec 2026, pending the bulletin", () => {
  const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  for (const [region, slug, kind, host, days] of [
    ["MD", "madrid", "pleno", "transparencia.madrid.es", [["2027-05-15", "San Isidro Labrador"], ["2027-11-09", "Nuestra Señora de La Almudena"]]],
    ["CM", "toledo", "junta", "www.toledo.es", [["2027-03-19", "San José"], ["2027-03-29", "Lunes de Pascua"]]],
    ["CM", "guadalajara", "pleno", "www.guadalajara.es", [["2027-09-08", "Virgen de la Antigua"], ["2027-09-17", "Viernes de Ferias"]]],
    ["CM", "ciudad-real", "pleno", "www.ciudadreal.es", [["2027-05-17", "Romería de Santa María de Alarcos"], ["2027-07-31", "Día de la Pandorga"]]],
  ] as const) {
    const c = cityBySlug(region, slug)!;
    assert.equal(c.status2027, "council", slug);
    // The 2026 days stay for the working-days calculator's 2026.
    assert.equal(c.local2026?.year, 2026, slug);
    assert.equal(cityReadOn(c), COUNCIL_1DEC_READ_ON, slug);
    const list = local2027(c)!;
    assert.deepEqual(list.days.map((d) => [d.date, d.name]), days.map((d) => [...d]), slug);
    assert.equal(list.act?.kind, kind, slug);
    assert.equal(list.act?.date, list.source.date, slug);
    assert.ok(list.source.date < COUNCIL_1DEC_READ_ON, slug);
    assert.equal(new URL(list.source.url).hostname, host, slug);
    for (const d of list.days) if (d.printedWeekday) assert.equal(WEEKDAYS[new Date(`${d.date}T12:00:00Z`).getUTCDay()], d.printedWeekday, `${slug} ${d.date}`);
    // Not the bulletin's: the .ics feed, the widget and the working-days calculator leave them out.
    assert.equal(bulletinLocal2027(c), null, slug);
    assert.match(cityAnswer(c).rest, /falta que las publique (el BOCM|el DOCM)/, slug);
  }
  assert.match(cityAnswer(cityBySlug("CM", "toledo")!).rest, /^ Las aprobó la Junta de Gobierno Local el 15 de julio de 2026;/);
  // The acts were read on 1 Dec 2026, the day the bulletins were searched; the bulletin search moves on alone.
  assert.ok(COUNCIL_1DEC_READ_ON === "2026-12-01" && COUNCIL_1DEC_READ_ON <= PENDING_READ_ON);
});

import assert from "node:assert/strict";
import { test } from "node:test";

import { CORPUS_2027 } from "../src/lib/programmatic/spain-2027/corpus-2027.ts";
import { celebrateLine } from "../src/lib/programmatic/spain-2027/day-copy.ts";
import { celebrateLineIntl } from "../src/lib/programmatic/spain-2027/day-copy-intl.ts";
import { SPAIN_DAYS, spainDay, type SpainDay } from "../src/lib/programmatic/spain-2027/days.ts";

/*
 * 4 Dec 2026 (42D, reported by 41A): 39C put `if (corpus) … else if (boeNames.length > 1)` in
 * celebrateLine, so the multi-name BOE sentence hung on the Corpus check. The chain is now
 * names (=== 1 / > 1) then Corpus, as celebrateLineIntl. Rendering of all 33 days was compared
 * before/after the fix: identical. These tests pin it.
 */

const CORPUS_ES =
  "En el BOE, esta fiesta se llama «Corpus Christi». El Corpus Christi se mueve con la Pascua: es el jueves que cae 60 días después del Domingo de Resurrección, que en 2027 es el 28 de marzo (el BOE marca el Jueves Santo el 25 y el Viernes Santo el 26). En 2026 fue el 4 de junio, también jueves, festivo solo en Castilla-La Mancha (BOE-A-2025-21667).";

test("42D: 27 May 2027 renders the BOE name then the Corpus line (es pinned; ca/en contain it once)", () => {
  const day = spainDay(CORPUS_2027.iso)!;
  assert.equal(celebrateLine(day), CORPUS_ES);
  assert.equal((celebrateLineIntl(day, "ca").match(/El Corpus es mou amb la Pasqua/g) ?? []).length, 1);
  assert.equal((celebrateLineIntl(day, "en").match(/Corpus Christi moves with Easter/g) ?? []).length, 1);
});

test("42D: days with several BOE names keep the multi-name sentence (es pinned starts)", () => {
  const want: Record<string, string> = {
    "2027-03-01": "En el BOE se llama «Día de Andalucía» en Andalucía y «Día de les Illes Balears» en las Illes Balears.",
    "2027-04-23": "En el BOE se llama «San Jorge/Día de Aragón» en Aragón y «Fiesta de Castilla y León» en Castilla y León.",
    "2027-05-17": "En el BOE se llama «Día de las Letras Gallegas» en Galicia, «Eidul Adha-Fiesta Sacrificio» en Ceuta y «Fiesta Sacrificio-Aid Al Adha» en Melilla.",
    "2027-06-09": "En el BOE se llama «Día de la Región de Murcia» en la Región de Murcia y «Día de La Rioja» en La Rioja.",
    "2027-09-08": "En el BOE se llama «Día de Asturias» en el Principado de Asturias y «Día de Extremadura» en Extremadura.",
  };
  for (const [iso, start] of Object.entries(want)) assert.ok(celebrateLine(spainDay(iso)!).startsWith(start), iso);
  const multi = SPAIN_DAYS.filter((d) => celebrateLine(d).includes("En el BOE se llama ")).map((d) => d.date);
  assert.deepEqual(multi, Object.keys(want));
});

test("42D: the Corpus check no longer gates the multi-name sentence (synthetic two-name 27 May)", () => {
  const real = spainDay(CORPUS_2027.iso)!;
  const boe = real.holders.find((h) => h.basis === "boe")!;
  const fake: SpainDay = { ...real, holders: [boe, { ...boe, name: "Prueba" }] };
  const line = celebrateLine(fake);
  assert.match(line, /^En el BOE se llama «/);
  assert.match(line, /El Corpus Christi se mueve con la Pascua/);
  assert.ok(line.indexOf("En el BOE se llama") < line.indexOf("El Corpus Christi se mueve"));
});

test("42D: every day has exactly one BOE-name sentence when it has BOE holders, and no Corpus line off 27 May", () => {
  for (const d of SPAIN_DAYS) {
    const es = celebrateLine(d);
    if (d.moved) continue;
    const hasBoe = d.holders.some((h) => h.basis === "boe");
    const count = (es.match(/En el BOE(, esta fiesta)? se llama/g) ?? []).length;
    assert.equal(count, hasBoe ? 1 : 0, d.date);
    if (d.date !== CORPUS_2027.iso) assert.ok(!es.includes("El Corpus Christi se mueve"), d.date);
  }
});

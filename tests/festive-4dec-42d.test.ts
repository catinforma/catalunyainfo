import assert from "node:assert/strict";
import { test } from "node:test";

import { ANNOUNCED_2026, announcementProblems } from "../src/lib/content/batch02/festive.ts";
import { NEW_YEAR, newYearLead } from "../src/lib/content/batch02/new-year.ts";
import { CHRISTMAS_BARCELONA } from "../src/lib/content/batch02/christmas-barcelona.ts";

/*
 * 4 Dec 2026 (42D): barcelona.cat's Christmas programme, read with curl that day:
 * Cap d'Any "Dimecres, 31 de desembre de 2026", "de 23.50 h a 00.10 h", avinguda de la
 * Reina Maria Cristina (the page's weekday is wrong: 31 Dec 2026 is a Thursday);
 * Nadal a Sant Jaume "Des de 26/11/2026 al 05/01/2027".
 */

test("42D: New Year's Eve show and Sant Jaume projection filled from barcelona.cat (4 Dec 2026)", () => {
  const nye = ANNOUNCED_2026.newYearShow!;
  assert.deepEqual([nye.date, nye.time, nye.place?.ca, nye.url], ["2026-12-31", "23:50", "avinguda de la Reina Maria Cristina", "https://www.barcelona.cat/nadal/ca/campanades-de-cap-dany"]);
  const sj = ANNOUNCED_2026.santJaume!;
  assert.deepEqual([sj.date, sj.until], ["2026-11-26", "2027-01-05"]);
  for (const a of [nye, sj]) assert.deepEqual(announcementProblems(a), []);
});

test("42D: the pages say Thursday 31 December at 23:50 and no longer 'not published yet'", () => {
  const thu = { ca: /dijous 31 de desembre de 2026 a les 23:50/, es: /jueves 31 de diciembre de 2026 a las 23:50/, en: /Thursday 31 December 2026 at 23:50/ } as const;
  for (const locale of ["ca", "es", "en"] as const) {
    assert.match(newYearLead(locale), thu[locale]);
    const nyeText = JSON.stringify(NEW_YEAR.editions[locale].blocks);
    assert.doesNotMatch(nyeText, /El programa del 2026-27 encara no|El programa de 2026-27 aún no|2026-27 programme is not out yet/);
    assert.doesNotMatch(nyeText, /[Dd]imecres 31 de desembre|miércoles 31 de diciembre|Wednesday 31 December/);
    const xmas = JSON.stringify(CHRISTMAS_BARCELONA.editions[locale].blocks);
    assert.doesNotMatch(xmas, /El programa del 2026 encara no|El programa de 2026 aún no|2026 programme has not been published/);
  }
});

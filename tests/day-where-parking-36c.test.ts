import assert from "node:assert/strict";
import { test } from "node:test";

import { NEXT_DAYS, parkingNextDays } from "../src/lib/content/batch02/parking-today.ts";
import { reyesEve } from "../src/lib/programmatic/spain-2027/day-reyes.ts";
import { CITIES_NAMED, MAX_NAMED, dayWhereLine, namesDate, regionalHolders } from "../src/lib/programmatic/spain-2027/day-where-line.ts";
import { DAY_PAGES, spainDay } from "../src/lib/programmatic/spain-2027/days.ts";

/**
 * 3 Dec 2026 (worker 36C, docs/SEO_EXPERIMENTS.md): the "where" line under the
 * lead of the Spain 2027 day pages, the eve line on 6 January, and the
 * parking guide's next-14-days rows.
 */

const LOCALES = ["ca", "es", "en"] as const;

test("Corpus Christi 2027: Castilla-La Mancha's decree quoted, Sevilla and Granada named, in the three languages", () => {
  const day = spainDay("2027-05-27")!;
  const es = dayWhereLine(day, "es")!;
  assert.match(es.text, /^Dónde es festivo el jueves 27 de mayo de 2027: en Castilla-La Mancha, como festivo autonómico: «27 de mayo, celebración de la Fiesta del Corpus Christi/);
  assert.match(es.text, /\(Decreto 34\/2026, DOCM núm\. 131, de 13\.7\.2026\)/);
  assert.match(es.text, /fiesta local en \d+ ciudades con sus festivos de 2027 ya publicados: entre ellas, Sevilla, Granada/);
  assert.equal(es.regional.length, 1);
  assert.equal(es.regional[0]!.region, "CM");
  for (const L of LOCALES) {
    const line = dayWhereLine(day, L)!;
    assert.ok(line.text.includes("Decreto 34/2026"), L);
    assert.ok(line.cities.length >= 2, L);
  }
  assert.match(dayWhereLine(day, "ca")!.text, /^On és festiu el dijous 27 de maig de 2027: a Castella-la Manxa, com a festiu autonòmic/);
  assert.match(dayWhereLine(day, "en")!.text, /^Where Thursday 27 May 2027 is a holiday: in Castile-La Mancha, as a regional holiday: «27 de mayo/);
});

test("no line on the national days; at most MAX_NAMED territories named; at most CITIES_NAMED cities", () => {
  for (const iso of DAY_PAGES) {
    const day = spainDay(iso)!;
    for (const L of LOCALES) {
      const line = dayWhereLine(day, L);
      if (day.national || day.moved) {
        assert.equal(line, null, `${iso} ${L}`);
        continue;
      }
      if (!line) continue;
      assert.ok(line.regional.length <= MAX_NAMED, iso);
      // Every quote printed names this very date.
      for (const r of line.regional) if (r.quote) assert.ok(namesDate(r.quote, iso), `${iso}: ${r.quote}`);
      if (line.cities.length > CITIES_NAMED) assert.ok(!line.text.includes(line.cities[CITIES_NAMED]! + ","), `${iso}: too many cities named`);
    }
  }
  assert.equal(dayWhereLine(spainDay("2027-01-06")!, "es"), null);
  assert.equal(regionalHolders(spainDay("2027-03-25")!).length, 0, "Maundy Thursday: the lead lists the communities");
});

test("namesDate matches the day of the month exactly", () => {
  assert.ok(namesDate("27 de mayo, celebración", "2027-05-27"));
  assert.ok(namesDate("el día 7 de octubre", "2027-10-07"));
  assert.ok(!namesDate("el 17 de mayo", "2027-05-07"));
  assert.ok(!namesDate("el 27 de mayo", "2027-05-07"));
});

test("6 January 2027: the eve is Tuesday 5 January, a working day in every community, with the towns that published a 2027 time", () => {
  const es = reyesEve("es");
  assert.equal(es.eve, "2027-01-05");
  assert.equal(es.workingEverywhere, true);
  assert.match(es.text, /^La cabalgata es la víspera, el martes 5 de enero de 2027, que no es festivo en ninguna comunidad/);
  assert.ok(es.towns.some((t) => /^Reus \(\d\d:\d\d\)$/.test(t)), es.towns.join());
  assert.match(reyesEve("ca").text, /^La cavalcada és la vigília, el dimarts 5 de gener de 2027/);
  assert.match(reyesEve("en").text, /^The parade is on the eve, Tuesday 5 January 2027/);
});

test("parking, next 14 days from 3 Dec 2026: Monday 7 is a paying day, Tuesday 8 a holiday where AREA states no rule", () => {
  const rows = parkingNextDays("2026-12-03", "es");
  assert.equal(rows.length, NEXT_DAYS);
  assert.equal(rows[0]!.date, "2026-12-03");
  const d7 = rows.find((r) => r.date === "2026-12-07")!;
  assert.equal(d7.holiday, false);
  assert.equal(d7.blue, "Sí, de 9:00 a 20:00");
  const d8 = rows.find((r) => r.date === "2026-12-08")!;
  assert.equal(d8.holiday, true);
  assert.match(d8.label, /^mar 8 /);
  assert.match(d8.blue, /^Festivo: en la avenida Litoral, sí; en el resto, manda la señal$/);
  assert.equal(d8.green, "Festivo: manda la señal");
  const d6 = rows.find((r) => r.date === "2026-12-06")!;
  assert.equal(d6.free, true);
  assert.equal(d6.green, "No");
});

test("parking, Christmas week: 24 and 31 December pay as any weekday; 25 and 26 are holidays; 27 is Sunday", () => {
  const rows = parkingNextDays("2026-12-21", "es");
  const by = (iso: string) => rows.find((r) => r.date === iso)!;
  for (const iso of ["2026-12-24", "2026-12-31"]) {
    assert.equal(by(iso).holiday, false, iso);
    assert.equal(by(iso).blue, "Sí, de 9:00 a 20:00", iso);
  }
  assert.equal(by("2026-12-25").holiday, true);
  assert.equal(by("2026-12-26").holiday, true, "Sant Esteve, a Saturday");
  assert.equal(by("2026-12-26").green, "Festivo: manda la señal");
  assert.equal(by("2026-12-27").free, true);
  for (const L of LOCALES) assert.equal(parkingNextDays("2026-12-21", L).length, NEXT_DAYS);
});

test("parking rows stop naming the 2026 beach stretch from the re-read date", () => {
  const late = parkingNextDays("2027-03-20", "es");
  const after = late.filter((r) => r.date >= "2027-03-25");
  assert.ok(after.length > 0);
  for (const r of after) assert.ok(!r.blue.includes("avenida Litoral"), r.date);
});

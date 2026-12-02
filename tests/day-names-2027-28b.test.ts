import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

/**
 * 2 Dec 2026 (worker 28B): the Spain-wide 2027 day pages are reached by
 * "corpus christi 2027", "dia de reyes 2027" and "jueves santo 2027" (GSC
 * 4 Nov-1 Dec 2026). The links between them and from the hub carry the
 * everyday name; the 6 January page says "Día de Reyes" and links the parade
 * guide; the Easter guide's day links name the feasts.
 */

const { spainDay, DAY_PAGES } = await import("../src/lib/programmatic/spain-2027/days.ts");
const { dayListName, celebrateLine } = await import("../src/lib/programmatic/spain-2027/day-copy.ts");
const { dayListNameIntl } = await import("../src/lib/programmatic/spain-2027/day-copy-intl.ts");

const day = (iso: string) => spainDay(iso)!;

test("everyday names for the link labels: the feasts and national days, nothing invented for the rest", () => {
  assert.equal(dayListName(day("2027-01-06")), "Reyes");
  assert.equal(dayListName(day("2027-03-25")), "Jueves Santo");
  assert.equal(dayListName(day("2027-03-26")), "Viernes Santo");
  assert.equal(dayListName(day("2027-05-27")), "Corpus Christi");
  assert.equal(dayListName(day("2027-12-25")), "Navidad");
  assert.equal(dayListName(day("2027-03-01")), null, "two regional days on one date: no single name");
  assert.equal(dayListName(day("2027-08-15")), null, "15 August moves: no label");
  assert.equal(dayListNameIntl(day("2027-01-06"), "ca"), "Reis");
  assert.equal(dayListNameIntl(day("2027-01-06"), "en"), "Three Kings' Day");
  assert.equal(dayListNameIntl(day("2027-03-25"), "ca"), "Dijous Sant");
  assert.equal(dayListNameIntl(day("2027-05-27"), "en"), "Corpus Christi");
  for (const iso of DAY_PAGES) {
    const es = dayListName(day(iso));
    if (es === null) continue;
    assert.ok(dayListNameIntl(day(iso), "ca"), `${iso}: no Catalan name for ${es}`);
    assert.ok(dayListNameIntl(day(iso), "en"), `${iso}: no English name for ${es}`);
  }
});

test("6 January: the answer says Día de Reyes next to the BOE's own name", () => {
  const line = celebrateLine(day("2027-01-06"));
  assert.ok(line.startsWith("Es el Día de Reyes."), line);
  assert.ok(line.includes("«Epifanía del Señor»"), line);
  assert.ok(!celebrateLine(day("2027-05-27")).includes("Reyes"));
});

test("day page and hub render the names; 6 January links the parade guide in all three languages", () => {
  const src = readFileSync(join(import.meta.dirname, "../src/components/programmatic/spain-2027/days.tsx"), "utf8");
  assert.match(src, /w\.listName\(spainDay\(d\)!\)/);
  assert.match(src, /const name = dayListName\(d\)/);
  assert.match(src, /b2href\("reis", locale\)/);
  for (const words of ["Cavalcada de Reis 2027 a Barcelona i Catalunya", "Cabalgata de Reyes 2027 en Barcelona y Cataluña", "Three Kings Parade 2027 in Barcelona and Catalonia"]) assert.ok(src.includes(words), words);
});

test("Easter 2027 guide: the day links name Jueves Santo, Viernes Santo and Lunes de Pascua", async () => {
  const { regionBlocks } = await import("../src/lib/content/batch02/easter-2027.ts");
  const text = (l: "ca" | "es" | "en") => JSON.stringify(regionBlocks(l));
  assert.ok(text("es").includes("¿es festivo el Jueves Santo de 2027 (25 de marzo)?](/es/festivos/2027/dia/25-marzo/)"), "es Jueves Santo link");
  assert.ok(text("es").includes("¿y el Lunes de Pascua (29 de marzo)?](/es/festivos/2027/dia/29-marzo/)"), "es Lunes de Pascua link");
  assert.ok(text("ca").includes("Dijous Sant del 2027"), "ca");
  assert.ok(text("en").includes("is Maundy Thursday 2027 (25 March) a holiday?"), "en");
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { CITIES, cityBySlug, cityCalendar, holidayCount, lineCitiesOf, searchedCitiesOf } from "../src/lib/programmatic/spain-2027/cities.ts";
import { communityDays } from "../src/lib/programmatic/spain-2027/calendar.ts";
import { indexableDayPages } from "../src/lib/programmatic/spain-2027/paths.ts";
import { cityGridDays, communityGridDays, yearGrid } from "../src/lib/programmatic/spain-2027/year-grid.ts";
import { cityGridCopy, communityGridCopy } from "../src/lib/programmatic/spain-2027/year-grid-copy.ts";

/**
 * Plan items 1.3-1.7 (1 Dec 2026, docs/SEO_EXPERIMENTS.md): the printable
 * month-by-month grid on the Spain 2027 city and community pages, the links
 * from the city tables to the day pages, the cities of the same province
 * first, and the community's largest city on the line under its calendar.
 */

const read = (p: string) => readFileSync(join(import.meta.dirname, "..", p), "utf8");

test("grid: twelve Monday-first months of 2027, every day once, 1 January a Friday", () => {
  const months = yearGrid([], "es");
  assert.equal(months.length, 12);
  assert.equal(months[0]!.name, "Enero");
  const cells = months.flatMap((m) => m.weeks.flat()).filter((d) => d !== null);
  assert.equal(cells.length, 365);
  assert.equal(new Set(cells.map((d) => d!.date)).size, 365);
  for (const m of months) for (const w of m.weeks) assert.equal(w.length, 7);
  assert.equal(months[0]!.weeks[0]!.findIndex((d) => d?.day === 1), 4, "1 January 2027 is a Friday");
  // With no day off, the working days are the 261 weekdays of 2027.
  assert.equal(months.reduce((n, m) => n + m.workingDays, 0), 261);
  assert.equal(yearGrid([], "en")[11]!.name, "December");
  assert.equal(yearGrid([], "ca")[2]!.name, "Març");
});

test("grid: each city's days off as its table prints them, the council's apart", () => {
  for (const c of CITIES) {
    const days = cityGridDays(c);
    assert.equal(new Set(days.map((d) => d.date)).size, holidayCount(c), c.slug);
    assert.equal(days.length, cityCalendar(c).length, c.slug);
    const kinds = new Set(days.map((d) => d.kind));
    if (c.status2027 === "council") assert.ok(kinds.has("council") && !kinds.has("local"), c.slug);
    if (c.status2027 === "published" && !c.island) assert.ok(kinds.has("local") && !kinds.has("council"), c.slug);
    if (c.island) assert.ok(kinds.has("island"), c.slug);
  }
  const zaragoza = cityBySlug("AR", "zaragoza")!;
  const months = yearGrid(cityGridDays(zaragoza), "es");
  const jan = months[0]!.weeks.flat().filter((d) => d?.holiday);
  assert.deepEqual(jan.map((d) => [d!.date, d!.holiday!.kind]), [["2027-01-01", "boe"], ["2027-01-06", "boe"], ["2027-01-29", "local"]]);
  // 261 weekdays minus Zaragoza's days off on a weekday (1 May, 25 Dec: Saturdays).
  const weekdayOff = cityGridDays(zaragoza).filter((d) => ![0, 6].includes(new Date(`${d.date}T12:00:00Z`).getUTCDay())).length;
  assert.equal(months.reduce((n, m) => n + m.workingDays, 0), 261 - weekdayOff);
  assert.equal(communityGridDays("MD").length, communityDays("MD").length);
});

test("grid copy: working days only where every day off is official; the pending and council status said plainly (es, ca, en)", () => {
  assert.equal(cityGridCopy(cityBySlug("AR", "zaragoza")!, "es").workingDays, true);
  const madrid = cityGridCopy(cityBySlug("MD", "madrid")!, "es");
  assert.equal(madrid.workingDays, false);
  assert.equal(madrid.heading, "Calendario 2027 de Madrid mes a mes");
  assert.match(madrid.intro, /aprobó el Ayuntamiento y que aún tiene que publicar el BOCM/);
  const getafe = cityGridCopy(cityBySlug("MD", "getafe")!, "ca");
  assert.match(getafe.intro, /hi falten les 2 festes locals, que encara no s'han publicat\.$/);
  // Pamplona's own day came out on 4 Dec 2026 (BON núm. 243): every day off is official now.
  assert.equal(cityGridCopy(cityBySlug("NC", "pamplona")!, "en").workingDays, true);
  for (const l of ["es", "ca", "en"] as const) {
    const g = communityGridCopy("MD", l);
    assert.equal(g.workingDays, false, l);
    assert.ok(g.intro.includes("12"), l);
  }
  assert.equal(communityGridCopy("MD", "en").heading, "2027 work calendar in the Community of Madrid, month by month");
});

test("pages: the grid, its link and the print stylesheet are wired in every edition", () => {
  for (const f of ["city-page.tsx", "city-page-intl.tsx", "pages.tsx", "pages-intl.tsx"]) {
    const s = read(`src/components/programmatic/spain-2027/${f}`);
    assert.match(s, /<YearGrid days=\{(city|community)GridDays\(/, f);
    assert.match(s, /<a href=\{`#\$\{YEAR_GRID_ID/, f);
  }
  const css = read("src/app/globals.css");
  assert.match(css, /@media print \{[\s\S]*html\[data-print="grid"\] \[data-print-area\]/);
  assert.match(css, /@media print \{[\s\S]*\.ci-ad,/);
  assert.match(read("src/components/programmatic/spain-2027/PrintButton.tsx"), /^"use client";/);
});

test("day links: the Spanish city table links every day page; ca and en only the ones Google keeps", () => {
  assert.match(read("src/components/programmatic/spain-2027/city-page.tsx"), /<DayDateLink iso=\{d\.date\}>/);
  assert.match(read("src/components/programmatic/spain-2027/city-page-intl.tsx"), /<KeptDayLink iso=\{d\.date\} locale=\{locale\}>/);
  assert.match(read("src/components/programmatic/spain-2027/pages-intl.tsx"), /<KeptDayLink iso=\{d\.date\} locale=\{locale\}>/);
  assert.ok(indexableDayPages("ca").length <= 3 && indexableDayPages("en").length <= 3);
});

test("neighbours: same province first where the community has several", () => {
  for (const f of ["city-page.tsx", "city-page-intl.tsx"]) assert.match(read(`src/components/programmatic/spain-2027/${f}`), /x\.province === c\.province/, f);
});

test("community line: the largest city first when the searched list leaves it out (Madrid capital)", () => {
  assert.equal(lineCitiesOf("MD")[0]!.slug, "madrid");
  assert.deepEqual(lineCitiesOf("MD").slice(1), searchedCitiesOf("MD"));
  assert.equal(lineCitiesOf("VC")[0]!.slug, "valencia");
  assert.deepEqual(lineCitiesOf("AN"), searchedCitiesOf("AN"), "Sevilla is already on it");
  assert.match(read("src/components/programmatic/spain-2027/pages.tsx"), /x\.name === c\.short \? `\$\{x\.name\} capital`/);
});

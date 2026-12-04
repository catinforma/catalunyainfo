import { test } from "node:test";
import assert from "node:assert/strict";

/**
 * 4 Dec 2026 (worker 45A): the tourist answers on the first screen of the
 * Barcelona Christmas, December, New Year's Eve, January-February and La
 * Boqueria guides come from the data modules (christmas-answers.ts), not from
 * retyped text, and they go stale on purpose: CHRISTMAS_ANSWERS_REREAD_BY.
 */

const A = await import("../src/lib/content/batch02/christmas-answers.ts");
const { ANNOUNCED_2026_27 } = await import("../src/lib/content/batch02/christmas-transport.ts");
const { ANNOUNCED_2026, PROGRAMME_2026_27, announcementProblems } = await import("../src/lib/content/batch02/festive.ts");
const { BOQUERIA_HOLIDAY_OPENINGS_2026_27 } = await import("../src/lib/content/batch02/family-markets.ts");
const { CHRISTMAS_BARCELONA } = await import("../src/lib/content/batch02/christmas-barcelona.ts");
const { BARCELONA_DECEMBER } = await import("../src/lib/content/batch02/barcelona-december.ts");
const { NEW_YEAR } = await import("../src/lib/content/batch02/new-year.ts");
const { BARCELONA_WINTER_GUIDE } = await import("../src/lib/content/batch02/barcelona-winter.ts");
const { MARKETS } = await import("../src/lib/content/batch02/family-markets.ts");

const LOCALES = ["ca", "es", "en"] as const;
const ALL = ["metroChristmas", "metroNewYear", "metroReis", "openChristmas", "openNewYear", "openReis", "newYearShow", "parade", "placaNadal", "fairs", "firaReis", "boqueriaHolidays"] as const;

test("every answer row is built in ca/es/en, with no empty value or placeholder", () => {
  for (const l of LOCALES) {
    const rows = A.christmasAnswerRows(l, ALL);
    assert.equal(rows.length, ALL.length, `${l}: a row is missing`);
    for (const r of rows) {
      assert.ok(r.label && r.value.length > 20, `${l}: ${r.label}`);
      assert.doesNotMatch(r.value, /undefined|null|NaN|\$\{/, `${l}: ${r.label}`);
    }
  }
});

test("metro answers read TMB's 2026-27 note", () => {
  const m = ANNOUNCED_2026_27.metro!;
  const en = A.christmasAnswerRows("en", ["metroChristmas"])[0]!.value;
  assert.match(en, /^Yes\. Friday 25 December: 5:00 to 2:00\./);
  assert.ok(en.includes(m.url));
  assert.ok(en.includes(m.short!.christmasEve!.en) && en.includes(m.short!.santEsteve!.en) && en.includes(m.short!.newYearsEve!.en));
  // 6 January is not in TMB's note: the standing timetable, labelled so.
  assert.match(A.christmasAnswerRows("en", ["metroReis"])[0]!.value, /6 January: until midnight \(standing timetable\)/);
  assert.doesNotMatch(A.christmasAnswerText("en", "metroChristmas"), /\]\(|https?:/);
});

test("what opens: shops closed by law, La Boqueria from the IMMB list, date pages linked", () => {
  const en = A.christmasAnswerRows("en", ["openChristmas"])[0]!.value;
  assert.match(en, /must close by law/);
  assert.match(en, /La Boqueria is closed \(this Christmas it opens on 8, 20 and 27 December and 3 January, 8:00 to 20:30\)/);
  assert.ok(en.includes("(/en/holidays/day/25-december-2026/)") && en.includes("(/en/holidays/day/26-december-2026/)"));
  assert.deepEqual([...BOQUERIA_HOLIDAY_OPENINGS_2026_27], ["2026-12-08", "2026-12-20", "2026-12-27", "2027-01-03"]);
  assert.match(A.christmasAnswerRows("ca", ["openNewYear"])[0]!.label, /^Què obre l'1 de gener\?$/);
});

test("programme data: official City Council pages, valid dates, NYE end time", () => {
  assert.deepEqual(announcementProblems(ANNOUNCED_2026.newYearShow!), []);
  assert.equal(ANNOUNCED_2026.newYearShow!.endTime, "00:10");
  for (const item of [PROGRAMME_2026_27.placaNadal, PROGRAMME_2026_27.firaReis]) {
    assert.match(item.url, /^https:\/\/www\.barcelona\.cat\/nadal\//);
    assert.ok(item.from < item.to && item.from >= "2026-12-01" && item.to <= "2027-01-06");
  }
  const nye = A.christmasAnswerRows("en", ["newYearShow"])[0]!.value;
  assert.match(nye, /^Avinguda de la Reina Maria Cristina, Thursday 31 December, 23:50 to 00:10: fireworks and drones, free/);
});

test("the five guides carry the answers on the first screen (first keyFacts box, right after the lead)", () => {
  const want: [unknown, RegExp][] = [
    [CHRISTMAS_BARCELONA, /Is the metro open on Christmas Day\?/],
    [BARCELONA_DECEMBER, /What's open on 25 and 26 December\?/],
    [NEW_YEAR, /Where to watch New Year's Eve\?/],
    [BARCELONA_WINTER_GUIDE, /What's open on 1 and 6 January\?/],
    [MARKETS, /Is it open on Sundays and holidays at Christmas\?/],
  ];
  for (const [article, label] of want) {
    for (const l of LOCALES) {
      const blocks = (article as { editions: Record<string, { blocks: { type: string; items?: { label: string; value: string }[]; lead?: boolean }[] }> }).editions[l]!.blocks;
      const i = blocks.findIndex((b) => b.type === "keyFacts");
      assert.ok(i === 1 && blocks[0]!.lead, `${l}: the box must follow the lead`);
      if (l === "en") assert.ok(blocks[i]!.items!.some((r) => label.test(r.label)), `${label}`);
      for (const r of blocks[i]!.items!) assert.doesNotMatch(r.value, /TMB confirms its Christmas hours|TMB confirma (l'horari|el horario) de Nadal|Navidad en diciembre/);
    }
  }
});

test("date guard: the Christmas answers are re-read on time", () => {
  assert.equal(A.christmasAnswersRereadDue("2026-12-16", "2026-12-04"), null);
  assert.equal(A.christmasAnswersRereadDue("2026-12-17", "2026-12-04"), "2026-12-17");
  assert.equal(A.christmasAnswersRereadDue("2027-01-08", "2026-12-30"), "2027-01-07");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  assert.ok(A.CHRISTMAS_ANSWERS_CHECKED <= today, "CHRISTMAS_ANSWERS_CHECKED is in the future");
  const due = A.christmasAnswersRereadDue(today);
  assert.equal(
    due,
    null,
    `On ${today} the Christmas answers (christmas-answers.ts) were last checked on ${A.CHRISTMAS_ANSWERS_CHECKED}, before the ${due} re-read. Re-read barcelona.cat/nadal (La Plaça de Nadal, Fira de Reis, the New Year's Eve page and its access points) and TMB's press room; update festive.ts PROGRAMME_2026_27 / ANNOUNCED_2026 and christmas-transport.ts, put past items in the past tense or drop their rows, move PROGRAMME_2026_27.read, then publish christmas-bcn, barcelona-december, nye, barcelona-gener-febrer and family-markets.`,
  );
});

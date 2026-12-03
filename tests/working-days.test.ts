import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { BOE_2026_ROWS } from "../src/lib/programmatic/holidays/boe-2026.ts";
import { REGIONS, boeDatesFor, type Region } from "../src/lib/programmatic/holidays/boe-2027.ts";
import { municipalities, municipalityBySlug, regionalDays } from "../src/lib/programmatic/holidays/data.ts";
import { calcEditions } from "../src/lib/programmatic/calculators/paths.ts";
import { hubCards } from "../src/lib/programmatic/calculators/hub.ts";
import { CITIES } from "../src/lib/programmatic/spain-2027/cities.ts";
import { COMMUNITIES } from "../src/lib/programmatic/spain-2027/communities.ts";
import {
  countWorkingDays,
  dayNumber,
  deadline,
  inhabilReason,
  isIsoDate,
  isoFromDayNumber,
  plusDays,
  plusMonths,
  weekday,
  type Calendar,
} from "../src/lib/programmatic/working-days/engine.ts";
import { CALC_COPY, DEFAULT_EXAMPLE, NATIONAL_ID, communityPlaceId, WD_LOCALES, itemHolidays, itemInfo, packDates, unpackDates, workingDaysEditions } from "../src/lib/programmatic/working-days/copy.ts";
import { KEY_PLACES, WD_META, calendarFor, findItem, keyMonthCounts, pageFigures, workingDaysFaq, workingDaysKeyFacts } from "../src/lib/programmatic/working-days/page.ts";
import { paidLeavePath } from "../src/lib/programmatic/paid-leave/copy.ts";
import { nationalDates, region2026, workingDaysData, workingDaysSitemapEntries } from "../src/lib/programmatic/working-days/places.ts";
import {
  AGE_2026_ANNEX,
  AGE_2027_ANNEX,
  AGE_2027,
  AGE_2027_RECHECK_BY,
  COVER_EXTEND_BY,
  COVER_FROM,
  COVER_TO,
  LEGAL_TEXTS,
  RULES_AS_OF,
  RULES_RECHECK_BY,
} from "../src/lib/programmatic/working-days/rules.ts";

/**
 * The working-days calculator (/es/calculadoras/dias-habiles/): the engine on
 * known cases, the data it counts per place, the BOE quotes it shows, and
 * the dates by which someone has to look again.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const today = new Date().toISOString().slice(0, 10);

const DATA = workingDaysData("es");
const cal = (...values: string[]): Calendar => calendarFor(DATA, ...values);
const ADMIN = { rules: "admin" } as const;
const JUDICIAL = { rules: "judicial" } as const;
const WEEK = { rules: "general" } as const;

function ok<T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> {
  assert.ok(r.ok, `expected a result, got ${JSON.stringify(r)}`);
  return r as Extract<T, { ok: true }>;
}

/* ---------------------------------------------------------------- engine --- */

test("engine: day numbers round-trip and weekdays are right, with no Date at all", () => {
  assert.equal(dayNumber("1970-01-01"), 0);
  assert.equal(isoFromDayNumber(dayNumber("2026-02-28") + 1), "2026-03-01");
  assert.equal(isoFromDayNumber(dayNumber("2028-02-28") + 1), "2028-02-29");
  for (let n = dayNumber("2025-12-25"); n <= dayNumber("2028-01-10"); n++) assert.equal(dayNumber(isoFromDayNumber(n)), n);
  assert.equal(weekday("2026-11-30"), 1); // Monday
  assert.equal(weekday("2026-02-28"), 6); // Saturday
  assert.equal(weekday("2027-01-01"), 5); // Friday
  assert.ok(isIsoDate("2028-02-29") && !isIsoDate("2026-02-29") && !isIsoDate("2026-13-01") && !isIsoDate("26-1-1"));
  // Date-only arithmetic: no Date object, no time zone, so DST cannot move a day.
  assert.doesNotMatch(read("src/lib/programmatic/working-days/engine.ts"), /new Date|Date\.|getDay|getTimezoneOffset/);
});

test("engine: daylight-saving changes (29 Mar, 25 Oct 2026; 28 Mar, 31 Oct 2027) do not move any date", () => {
  for (const day of ["2026-03-29", "2026-10-25", "2027-03-28", "2027-10-31"]) {
    assert.equal(plusDays(day, 1), isoFromDayNumber(dayNumber(day) + 1));
    assert.equal(plusDays(plusDays(day, -1), 2), plusDays(day, 1));
  }
  const r = ok(countWorkingDays("2026-03-23", "2026-04-05", { holidays: new Set(), from: COVER_FROM, to: COVER_TO }, ADMIN));
  assert.equal(r.calendar, 14);
  assert.equal(r.working, 10);
  // Same answer whatever the process time zone says.
  const before = process.env.TZ;
  for (const tz of ["Europe/Madrid", "Atlantic/Canary", "Pacific/Kiritimati", "America/Los_Angeles"]) {
    process.env.TZ = tz;
    assert.equal(ok(deadline("2026-10-23", 3, "working", cal("madrid/madrid"), ADMIN)).last, "2026-10-28");
  }
  process.env.TZ = before;
});

test("engine: months run to the same day, or the month's last day (Ley 39/2015 art. 30.4)", () => {
  assert.equal(plusMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(plusMonths("2028-01-31", 1), "2028-02-29");
  assert.equal(plusMonths("2026-03-31", 1), "2026-04-30");
  assert.equal(plusMonths("2026-11-30", 3), "2027-02-28");
  assert.equal(plusMonths("2026-12-15", 1), "2027-01-15");
  // 31 Jan 2026 + 1 month = Saturday 28 Feb, inhábil: moves to Monday 2 March; in the Balearics 2 March is a holiday, so the 3rd.
  const all = ok(deadline("2026-01-31", 1, "months", cal(NATIONAL_ID), ADMIN));
  assert.equal(all.first, "2026-02-01");
  assert.equal(all.nominal, "2026-02-28");
  assert.equal(all.last, "2026-03-02");
  assert.deepEqual(all.movedOver.map((d) => d.reason), ["saturday", "sunday"]);
  assert.equal(ok(deadline("2026-01-31", 1, "months", cal("baleares/all"), ADMIN)).last, "2026-03-03");
  // A month that ends on a working day stays put.
  assert.equal(ok(deadline("2026-03-16", 1, "months", cal("barcelona"), ADMIN)).last, "2026-04-16");
});

test("engine: the default example, 10 días hábiles from Monday 30 November 2026", () => {
  assert.deepEqual(DEFAULT_EXAMPLE, { notified: "2026-11-30", amount: 10, unit: "working", rules: "admin" });
  const madrid = ok(deadline("2026-11-30", 10, "working", cal("madrid/madrid"), ADMIN));
  assert.equal(madrid.first, "2026-12-01");
  assert.equal(madrid.last, "2026-12-16"); // 7 and 8 December are holidays in Madrid
  assert.equal(madrid.working, 10);
  assert.equal(ok(deadline("2026-11-30", 10, "working", cal("barcelona"), ADMIN)).last, "2026-12-15"); // only the 8th in Catalonia
  // Art. 30.6: reader in Barcelona, body in Madrid: inhábil in either place.
  assert.equal(ok(deadline("2026-11-30", 10, "working", cal("barcelona", "madrid/madrid"), ADMIN)).last, "2026-12-16");
  // The page's sentence: the difference is 7 December.
  assert.ok(cal("madrid/madrid").holidays.has("2026-12-07") && !cal("barcelona").holidays.has("2026-12-07"));
});

test("engine: a last day that is inhábil moves on (calendar days), and 'general' never moves it", () => {
  // 15 Dec 2026 + 10 calendar days = Friday 25 December (holiday), then the weekend: Monday 28.
  const r = ok(deadline("2026-12-15", 10, "calendar", cal("madrid/madrid"), ADMIN));
  assert.equal(r.nominal, "2026-12-25");
  assert.equal(r.last, "2026-12-28");
  assert.deepEqual(r.movedOver.map((d) => d.date), ["2026-12-25", "2026-12-26", "2026-12-27"]);
  const g = ok(deadline("2026-12-15", 10, "calendar", cal("madrid/madrid"), WEEK));
  assert.equal(g.last, "2026-12-25");
  assert.equal(g.movedOver.length, 0);
});

test("engine: August is hábil for administrative deadlines and inhábil for court ones", () => {
  assert.equal(ok(deadline("2027-07-30", 3, "working", cal("barcelona"), ADMIN)).last, "2027-08-04");
  const j = ok(deadline("2027-07-28", 5, "working", cal("barcelona"), JUDICIAL));
  assert.equal(j.last, "2027-09-03"); // 29, 30 July, then 1, 2, 3 September
  assert.equal(inhabilReason("2027-08-10", cal("barcelona"), JUDICIAL), "august");
  assert.equal(inhabilReason("2027-08-10", cal("barcelona"), ADMIN), null);
});

test("engine: 24 December to 6 January are inhábiles for court deadlines (LOPJ art. 183), with the LEC 135.5 grace day", () => {
  const a = ok(deadline("2026-12-22", 5, "working", cal("madrid/madrid"), ADMIN));
  assert.equal(a.last, "2026-12-30");
  const j = ok(deadline("2026-12-22", 5, "working", cal("madrid/madrid"), JUDICIAL));
  assert.equal(j.last, "2027-01-12"); // 23 Dec, then 7, 8, 11, 12 Jan
  assert.equal(j.graceDay, "2027-01-13");
  assert.equal(a.graceDay, null);
  for (const day of ["2026-12-24", "2026-12-31", "2027-01-04", "2027-01-06"]) assert.notEqual(inhabilReason(day, cal(NATIONAL_ID), JUDICIAL), null, day);
  assert.equal(inhabilReason("2027-01-07", cal(NATIONAL_ID), JUDICIAL), null);
  assert.equal(inhabilReason("2026-12-23", cal(NATIONAL_ID), JUDICIAL), null);
  // Judicial mode only takes days: months and calendar days are refused, not guessed.
  assert.deepEqual(deadline("2026-12-22", 1, "months", cal(NATIONAL_ID), JUDICIAL), { ok: false, error: "unit" });
});

test("engine: Saturdays count only in the 'general' mode, when the reader works them", () => {
  const dec = (r: { rules: "general" | "admin"; saturdays?: boolean }) => ok(countWorkingDays("2026-12-01", "2026-12-31", cal("madrid/madrid"), r)).working;
  assert.equal(dec(WEEK), 20); // 23 weekdays − 7, 8, 25 December
  assert.equal(dec({ rules: "general", saturdays: true }), 24); // + 4 Saturdays (5, 12, 19, 26)
  assert.equal(dec({ rules: "admin", saturdays: true }), 20); // admin ignores it
  assert.equal(ok(countWorkingDays("2026-12-01", "2026-12-31", cal("barcelona"), WEEK)).working, 21);
  const excl = ok(countWorkingDays("2026-12-01", "2026-12-31", cal("barcelona"), WEEK, false));
  assert.equal(excl.first, "2026-12-02");
  assert.equal(excl.working, 20);
});

test("engine: no answer outside 2026–2027, bad input or reversed dates", () => {
  assert.deepEqual(deadline("2027-12-20", 10, "working", cal(NATIONAL_ID), ADMIN), { ok: false, error: "range" });
  assert.deepEqual(deadline("2025-12-15", 5, "working", cal(NATIONAL_ID), ADMIN), { ok: false, error: "range" });
  assert.equal(ok(deadline("2025-12-31", 1, "working", cal(NATIONAL_ID), ADMIN)).last, "2026-01-02");
  assert.deepEqual(deadline("2026-12-30", 1, "months", cal(NATIONAL_ID), ADMIN).ok, true);
  assert.deepEqual(deadline("2027-12-30", 1, "months", cal(NATIONAL_ID), ADMIN), { ok: false, error: "range" });
  assert.deepEqual(deadline("2026-02-30", 5, "working", cal(NATIONAL_ID), ADMIN), { ok: false, error: "invalid" });
  assert.deepEqual(deadline("2026-02-02", 0, "working", cal(NATIONAL_ID), ADMIN), { ok: false, error: "amount" });
  assert.deepEqual(deadline("2026-02-02", 13, "months", cal(NATIONAL_ID), ADMIN), { ok: false, error: "amount" });
  assert.deepEqual(countWorkingDays("2026-05-10", "2026-05-01", cal(NATIONAL_ID), ADMIN), { ok: false, error: "order" });
  assert.deepEqual(countWorkingDays("2025-12-01", "2026-01-31", cal(NATIONAL_ID), ADMIN), { ok: false, error: "range" });
});

/* ------------------------------------------------------------------ data --- */

test("data: every picker entry has a valid info code and holidays only in 2026–2027; places match the leave planner's", () => {
  for (const locale of WD_LOCALES) {
    const data = workingDaysData(locale);
    const values = new Set<string>();
    for (const g of data.groups) {
      for (const item of g.items) {
        assert.match(item[5], /^[ertc][01][01]p?i?$/, item[0]);
        assert.ok(!values.has(item[0]), `${item[0]} twice`);
        values.add(item[0]);
        const days = itemHolidays(data, item);
        assert.ok(days.length >= 14, `${item[0]}: ${days.length}`);
        for (const d of days) assert.ok(isIsoDate(d) && d >= COVER_FROM && d <= COVER_TO, `${item[0]}: ${d}`);
      }
    }
    assert.equal(values.size, 1 + 1 + municipalities().length + CITIES.length + 18, locale);
  }
  assert.deepEqual(unpackDates(packDates(["2027-01-06", "2026-12-08", "2026-12-08"])), ["2026-12-08", "2027-01-06"]);
});

test("data: all of Spain = the BOE rows marked for every community; Catalonia = the DOGC orders, Aran swaps a day", () => {
  assert.deepEqual(nationalDates(2026), ["2026-01-01", "2026-01-06", "2026-04-03", "2026-05-01", "2026-08-15", "2026-10-12", "2026-12-08", "2026-12-25"]);
  assert.ok(nationalDates(2027).includes("2027-03-26") && nationalDates(2027).includes("2027-12-08"));
  const cat = itemHolidays(DATA, findItem(DATA, "catalunya").item);
  assert.deepEqual(cat, [...regionalDays(2026), ...regionalDays(2027)].map((d) => d.date).sort());
  const vielha = municipalities().find((m) => m.comarca === "Aran")!;
  const aran = itemHolidays(DATA, findItem(DATA, vielha.slug).item);
  assert.ok(aran.includes("2026-06-17") && !aran.includes("2026-12-26"));
});

test("data: local days per place — Catalan towns 2026 from the DOGC, cities from their bulletins, council days not counted", () => {
  const bcn = municipalityBySlug("barcelona")!;
  const b = findItem(DATA, "barcelona").item;
  for (const d of bcn.local) assert.ok(itemHolidays(DATA, b).includes(d), d);
  assert.equal(itemInfo(b).local2026, true);
  // Barcelona's 2026 local day changes the September count: 21 Catalonia-wide, 20 in Barcelona.
  assert.equal(ok(countWorkingDays("2026-09-01", "2026-09-30", cal("catalunya"), WEEK)).working, 21);
  assert.equal(ok(countWorkingDays("2026-09-01", "2026-09-30", cal("barcelona"), WEEK)).working, 20);
  // Until the DOGC 2027 order is parsed, no Catalan town counts 2027 local days, even council-approved ones.
  const council = read("src/lib/programmatic/holidays/local-2027.json").includes('"order": null');
  if (council) {
    for (const g of DATA.groups) for (const item of g.items) if (item[5].startsWith("t")) assert.equal(itemInfo(item).local2027, false, item[0]);
  }
  // Bilbao: 2027 bulletin days (Bizkaia's, Semana Grande).
  const bilbao = itemHolidays(DATA, findItem(DATA, "pais-vasco/bilbao").item);
  assert.ok(bilbao.includes("2027-08-27") && bilbao.includes("2027-07-31"));
  // Madrid: 2026 local days (San Isidro, Almudena) in, 2027 pending.
  const madrid = findItem(DATA, "madrid/madrid").item;
  assert.ok(itemHolidays(DATA, madrid).includes("2026-05-15") && itemHolidays(DATA, madrid).includes("2026-11-09"));
  assert.deepEqual([itemInfo(madrid).local2026, itemInfo(madrid).local2027], [true, false]);
  // Canarias: the 2026 island day from BOE-A-2025-23702 note 1, the 2027 one from Decreto 115/2026.
  const telde = itemHolidays(DATA, findItem(DATA, "canarias/telde").item);
  assert.ok(telde.includes("2026-09-08") && telde.includes("2027-09-08"));
  // Navarra: 3 December both years, community-wide.
  const nav = itemHolidays(DATA, findItem(DATA, "navarra/all").item);
  assert.ok(nav.includes("2026-12-03") && nav.includes("2027-12-03"));
});

test("data: the 2026 BOE list matches the AGE's 2026 calendar of días inhábiles (BOE-A-2025-23702) for every community", () => {
  for (const region of REGIONS.filter((r) => r !== "CT") as Region[]) {
    const weekdays = region2026(region).filter((d) => weekday(d) !== 0 && weekday(d) !== 6);
    const annex = AGE_2026_ANNEX.filter((r) => r.where === "ALL" || r.where.includes(region)).map((r) => r.date);
    assert.deepEqual(weekdays, annex, region);
  }
  const ct = regionalDays(2026).map((d) => d.date).filter((d) => weekday(d) !== 0 && weekday(d) !== 6);
  assert.deepEqual(ct, AGE_2026_ANNEX.filter((r) => r.where === "ALL" || r.where.includes("CT")).map((r) => r.date));
  assert.ok(BOE_2026_ROWS.length > 30);
});

test("data: the 2027 BOE list matches the AGE's 2027 calendar of días inhábiles (BOE-A-2026-23826) for every community", () => {
  assert.equal(AGE_2027?.ref, "BOE-A-2026-23826");
  for (const region of REGIONS.filter((r) => r !== "CT") as Region[]) {
    const weekdays = boeDatesFor(region).filter((d) => weekday(d) !== 0 && weekday(d) !== 6);
    const annex = AGE_2027_ANNEX.filter((r) => r.where === "ALL" || r.where.includes(region)).map((r) => r.date);
    assert.deepEqual(weekdays, annex, region);
  }
  const ct = regionalDays(2027).map((d) => d.date).filter((d) => weekday(d) !== 0 && weekday(d) !== 6);
  assert.deepEqual(ct, AGE_2027_ANNEX.filter((r) => r.where === "ALL" || r.where.includes("CT")).map((r) => r.date));
  // Every annex date is a weekday: the annex lists Saturdays and Sundays apart.
  assert.ok(AGE_2027_ANNEX.every((r) => weekday(r.date) !== 0 && weekday(r.date) !== 6));
});

/* ------------------------------------------------------------ the page --- */

test("page: figures, titles and the registry", () => {
  for (const locale of WD_LOCALES) {
    const f = pageFigures(workingDaysData(locale), locale);
    assert.equal(f.months.last, "2026-03-02");
    assert.equal(f.christmasJudicial.last, "2027-01-12");
    assert.equal(f.christmasAdmin.last, "2026-12-30");
    assert.deepEqual(f.totals, { y2026: 254, y2027: 254 });
    assert.ok(WD_META[locale].title.length <= 60, `${locale} title ${WD_META[locale].title.length}`);
    assert.ok(WD_META[locale].description.length <= 165, `${locale} description ${WD_META[locale].description.length}`);
    assert.ok(CALC_COPY[locale].disclaimer.length > 100);
  }
  assert.equal(pageFigures(DATA, "es").example.last, "2026-12-16");
  assert.equal(pageFigures(workingDaysData("ca"), "ca").example.last, "2026-12-15");
  // 15 días hábiles from Monday 30 Nov 2026, by hand: Madrid skips 7 and 8 Dec (Wed 23 Dec), Barcelona only 8 Dec (Tue 22 Dec); 15 calendar days end Tue 15 Dec.
  const es15 = pageFigures(DATA, "es");
  assert.deepEqual([es15.fifteen.last, es15.fifteenOther.last, es15.fifteenCalendar.last], ["2026-12-23", "2026-12-22", "2026-12-15"]);
  const ca15 = pageFigures(workingDaysData("ca"), "ca");
  assert.deepEqual([ca15.fifteen.last, ca15.fifteenOther.last], ["2026-12-22", "2026-12-23"]);
  assert.deepEqual(workingDaysEditions(), { es: "/es/calculadoras/dias-habiles/", ca: "/ca/calculadores/dies-habils/", en: "/en/calculators/working-days-spain/" });
  assert.deepEqual(calcEditions("working-days"), workingDaysEditions());
  assert.ok(hubCards().some((c) => c.key === "working-days" && c.calculator));
  const entries = workingDaysSitemapEntries();
  assert.equal(entries.length, 3);
  for (const e of entries) assert.deepEqual(Object.keys(e.alternates!.languages!).sort(), ["ca", "en", "es", "x-default"]);
  assert.match(read("src/app/sitemap.ts"), /\.\.\.workingDaysSitemapEntries\(\)/);
  assert.match(read("src/lib/seo/llms.ts"), /hubs: workingDaysEditions\(\)/);
  assert.match(read("src/components/programmatic/working-days/WorkingDaysPage.tsx"), /<MoreCalculators current="working-days" locale=\{locale\} \/>/);
  assert.match(read("src/components/programmatic/working-days/WorkingDaysPage.tsx"), /hubCrumb\(locale\),/);
});

test("page: the 30-day, date-span and month answers come from the engine, and the FAQ repeats them in ca/es/en (25 Nov 2026)", () => {
  // By hand. 30 días hábiles from Monday 30 Nov 2026: Barcelona has 21 in December (23 weekdays, minus 8 and 25 Dec), then 4, 5, 7, 8 Jan and 11-15 Jan make 9: Friday 15 Jan 2027.
  // Madrid has 20 in December (7 Dec too), so the 10th of January is Monday 18 Jan 2027.
  // 10 Feb to 10 Apr 2026: 14 weekdays in February, 22 in March, 8 in April = 44, minus two Easter holidays in each place (Madrid 2 and 3 April, Barcelona 3 and 6 April) = 42.
  const es = pageFigures(DATA, "es");
  assert.deepEqual([es.thirty.last, es.thirtyOther.last], ["2027-01-18", "2027-01-15"]);
  assert.deepEqual([es.span.place.working, es.span.other.working], [42, 42]);
  assert.deepEqual(es.span.place.skipped.filter((s) => s.reason === "holiday").map((s) => s.date), ["2026-04-02", "2026-04-03"]);
  assert.deepEqual(es.span.other.skipped.filter((s) => s.reason === "holiday").map((s) => s.date), ["2026-04-03", "2026-04-06"]);
  // November 2026 has 21 weekdays; Madrid also takes 2 and 9 Nov. December: 23 weekdays, Madrid skips 7, 8 and 25 Dec (20), Barcelona 8 and 25 (21), plus the four Saturdays (24).
  assert.deepEqual(es.months2026, { november: { place: 19, other: 21 }, december: { place: 20, other: 21, placeSaturdays: 24 } });
  const ca = pageFigures(workingDaysData("ca"), "ca");
  assert.deepEqual([ca.thirty.last, ca.thirtyOther.last], ["2027-01-15", "2027-01-18"]);
  for (const locale of WD_LOCALES) {
    const f = pageFigures(workingDaysData(locale), locale);
    const faq = workingDaysFaq(f, locale);
    assert.equal(faq.length, 4);
    const text = faq.map((x) => x.a).join("\n");
    assert.match(text, /39\/2015/);
    assert.match(text, new RegExp(String(f.months2026.december.placeSaturdays)));
    assert.match(text, new RegExp(`\\b${f.months2026.november.place}\\b`));
    for (const x of faq) assert.ok(x.q.endsWith("?") && x.a.length > 80, `${locale} ${x.q}`);
  }
  const page = read("src/components/programmatic/working-days/WorkingDaysPage.tsx");
  assert.match(page, /workingDaysFaq\(f, locale\)/);
  assert.equal((page.match(/"@type": "FAQPage"/g) ?? []).length, 1);
  assert.match(page, /f\.thirty\.last/);
  assert.match(page, /f\.span\.place\.working/);
});

test("page: the most-searched-deadlines table (PLA-10K 6.4, 1 Dec 2026) comes from the engine and agrees with the examples", () => {
  // By hand, notified Monday 30 Nov 2026. Madrid: 1-4 Dec, then 7 and 8 Dec are holidays, so the 5th día hábil is Wednesday 9 Dec;
  // December has 20 días hábiles in Madrid, so the 20th is Thursday 31 Dec. Barcelona: 1-4 and 7 Dec (5th), 21 in December (20th: 30 Dec).
  // 5 calendar days end on Saturday 5 Dec, inhábil: Monday 7 and Tuesday 8 are Madrid holidays, so Wednesday 9 Dec.
  const es = pageFigures(DATA, "es");
  assert.deepEqual(es.cases.map((c) => c.amount), [5, 10, 15, 20, 30]);
  const by = (n: number) => es.cases.find((c) => c.amount === n)!;
  assert.deepEqual([by(5).place, by(5).other, by(5).calendar], ["2026-12-09", "2026-12-07", "2026-12-09"]);
  assert.deepEqual([by(20).place, by(20).other], ["2026-12-31", "2026-12-30"]);
  assert.deepEqual([by(10).place, by(10).other], [es.example.last, es.other.result.last]);
  assert.deepEqual([by(15).place, by(15).other, by(15).calendar], [es.fifteen.last, es.fifteenOther.last, es.fifteenCalendar.last]);
  assert.deepEqual([by(30).place, by(30).other], [es.thirty.last, es.thirtyOther.last]);
  const page = read("src/components/programmatic/working-days/WorkingDaysPage.tsx");
  assert.match(page, /f\.cases\.map/);
  for (const w of ["Los plazos más buscados", "Els terminis més buscats", "The most searched deadlines"]) assert.ok(page.includes(w), w);
});

test("links: the work calendar guide, the Spain 2027 hubs and the leave planner link the calculator", () => {
  assert.match(read("src/lib/content/holidays/publish.ts"), /WORKING_DAYS_LINE\[locale\]/);
  assert.match(read("src/components/programmatic/spain-2027/pages.tsx"), /<WorkingDaysHubLink locale="es" \/>/);
  assert.match(read("src/components/programmatic/spain-2027/pages-intl.tsx"), /<WorkingDaysHubLink locale=\{locale\} \/>/);
  assert.match(read("src/components/programmatic/leave-2027/LeavePage.tsx"), /workingDaysPath\(locale\)/);
});

/* --------------------------------------------------- sources and dates --- */

test("rules: every quote is verbatim in the BOE texts read on RULES_AS_OF (fixture)", () => {
  const norm = (s: string) => s.replace(/\s+/g, " ").trim();
  const fixture = norm(read("tests/fixtures/working-days/boe-articles.txt"));
  assert.match(read("tests/fixtures/working-days/boe-articles.txt"), new RegExp(`read on ${RULES_AS_OF}`));
  for (const t of Object.values(LEGAL_TEXTS)) {
    for (const part of t.quote.split("\n")) {
      for (const piece of part.split("[…]").map(norm).filter((p) => p.length > 3)) {
        assert.ok(fixture.includes(piece.replace(/^\d\. /, "").slice(0, 400)) || fixture.includes(piece), `${t.id}: ${piece.slice(0, 60)}…`);
      }
    }
    assert.match(t.url, /^https:\/\/www\.boe\.es\//);
  }
  // LO 14/2022 is the last wording of LOPJ art. 183 and LEC art. 130.2, as the page says.
  assert.match(fixture, /Artículo 183\..*Ley Orgánica 14\/2022/);
});

test("date guard: the AGE's 2027 calendar of días inhábiles must be looked for again by 31 Dec 2026", () => {
  if (AGE_2027 === null) {
    assert.ok(
      today < AGE_2027_RECHECK_BY,
      `AGE_2027 still null on ${today}: search the BOE for "calendario de días inhábiles ... para el año 2027" (Ministerio para la Transformación Digital y de la Función Pública), fill AGE_2027 and an annex check, or move AGE_2027_CHECKED_ON / AGE_2027_RECHECK_BY after reading the summaries`,
    );
  } else {
    assert.match(AGE_2027.ref, /^BOE-A-202[67]-\d+$/);
  }
});

test("date guard: the legal texts are read again by RULES_RECHECK_BY, and 2028 holidays exist before the tool runs out", () => {
  assert.ok(today < RULES_RECHECK_BY, `re-read Ley 39/2015 art. 30, LOPJ 182-185 and LEC 130-135 on the BOE, refresh the fixture and move RULES_AS_OF (${RULES_AS_OF})`);
  assert.ok(today < COVER_EXTEND_BY, `the calculator only covers ${COVER_FROM}–${COVER_TO}: add the 2028 lists and move COVER_TO`);
});

test("links: town and city pages open the calculator with their place picked (site audit 17 Nov 2026)", async () => {
  const { workingDaysLinkFor } = await import("../src/lib/programmatic/working-days/copy.ts");
  for (const locale of WD_LOCALES) {
    const values = new Set(workingDaysData(locale).groups.flatMap((g) => g.items.map((i) => i[0])));
    const town = municipalities()[0]!;
    assert.ok(values.has(town.slug), `${locale}: ${town.slug} is a picker value`);
    assert.equal(workingDaysLinkFor(locale, town.slug), `${workingDaysEditions()[locale]}#p=${town.slug}`);
    const city = CITIES[0]!;
    const cityId = [...values].find((v) => v.endsWith(`/${city.slug}`));
    assert.ok(cityId, `${locale}: ${city.slug} is a picker value`);
  }
  for (const file of [
    "src/components/programmatic/holidays/MunicipalityPage.tsx",
    "src/components/programmatic/holidays/EnglishTownPage.tsx",
    "src/components/programmatic/spain-2027/city-page.tsx",
    "src/components/programmatic/spain-2027/city-page-intl.tsx",
  ]) {
    assert.match(read(file), /<WorkingDaysPlaceLink locale=/, file);
  }
});

test("links: every Spain 2027 community page opens the calculator on a place it has (19 Nov 2026 community link)", () => {
  for (const locale of WD_LOCALES) {
    const data = workingDaysData(locale);
    for (const c of COMMUNITIES) assert.doesNotThrow(() => findItem(data, communityPlaceId(c.region, c.slug)), `${locale} ${c.slug}`);
  }
  assert.equal(communityPlaceId("CT", "cataluna"), "catalunya");
  assert.equal(communityPlaceId("MD", "madrid"), "madrid/all");
  for (const file of ["src/components/programmatic/spain-2027/pages.tsx", "src/components/programmatic/spain-2027/pages-intl.tsx"]) {
    assert.match(read(file), /<WorkingDaysCommunityLink locale=/, file);
  }
});

/* ------------------------------------------------- key facts (lot 37B) */

test("key facts: this month, next month and the two years, for Spain, Catalonia and Madrid, from the engine (3 Dec 2026)", () => {
  const data = workingDaysData("es");
  const f = pageFigures(data, "es");
  const rows = keyMonthCounts(data, "2026-12-03");
  assert.deepEqual(rows.map((r) => r.span), ["2026-12", "2027-01", "2026", "2027"]);
  const [dec, jan, y26, y27] = rows;
  // All of Spain = the monthly table's column (the same engine and data).
  assert.equal(dec!.counts[0], f.monthly[11]!.y2026);
  assert.equal(jan!.counts[0], f.monthly[0]!.y2027);
  assert.equal(y26!.counts[0], f.totals.y2026);
  assert.equal(y27!.counts[0], f.totals.y2027);
  // A region only adds holidays: never more days than all of Spain.
  for (const r of rows) for (const n of r.counts.slice(1)) assert.ok(n <= r.counts[0]!, `${r.span}: ${r.counts}`);
  // December 2026, Mon-Fri 23 days: 8 and 25 Dec everywhere (BOE-A-2025-21667); Madrid also moves 6 Dec to Monday 7 Dec.
  assert.deepEqual(dec!.counts, [21, 21, 20]);
  // Each count equals the calculator's own count mode for that place and span.
  for (const [i, place] of KEY_PLACES.entries()) {
    const r = countWorkingDays("2027-01-01", "2027-01-31", calendarFor(data, place), { rules: "general" });
    assert.ok(r.ok && r.working === jan!.counts[i], place);
  }
  // Past the covered years a row is left out, never invented.
  assert.deepEqual(keyMonthCounts(data, "2027-12-15").map((r) => r.span), ["2027-12", "2027"]);
  assert.deepEqual(keyMonthCounts(data, "2026-06-30").map((r) => r.span), ["2026-06", "2026-07", "2026", "2027"]);
});

test("key facts: words in ca/es/en, the paid-leave link, and the page renders them above the calculator", () => {
  for (const l of WD_LOCALES) {
    const facts = workingDaysKeyFacts(workingDaysData(l), "2026-12-03", l);
    assert.equal(facts.length, 6, l);
    assert.deepEqual(facts.slice(0, 4).map((x) => x.label), {
      es: ["Diciembre de 2026", "Enero de 2027", "Todo 2026", "Todo 2027"],
      ca: ["Desembre de 2026", "Gener de 2027", "Tot el 2026", "Tot el 2027"],
      en: ["December 2026", "January 2027", "All of 2026", "All of 2027"],
    }[l]);
    const all = facts.map((x) => x.value).join(" ");
    assert.ok(all.includes(`(${paidLeavePath(l)})`), l);
    assert.doesNotMatch(all, /undefined|NaN/, l);
  }
  const page = readFileSync(join(import.meta.dirname, "..", "src/components/programmatic/working-days/WorkingDaysPage.tsx"), "utf8");
  assert.match(page, /<KeyFacts [^]*workingDaysKeyFacts\(data, madridToday\(\), locale\)[^]*<WorkingDaysCalculator/);
});

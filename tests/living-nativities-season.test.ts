import assert from "node:assert/strict";
import { test } from "node:test";

import { KNOWN, PESSEBRES, dayByDay, moreTable, seasonFaq } from "../src/lib/content/batch02/pessebres.ts";
import { bodySchema, parseBody } from "../src/lib/content/blocks.ts";
import { resolveDateWindows } from "../src/lib/content/date-window.ts";
import {
  SEASON,
  SEASON_AS_OF,
  SEASON_FIRST,
  SEASON_LAST,
  SEASON_REREAD_BY,
  dayCell,
  dayWindows,
  formatDays,
  formatPrice,
  formatSchedule,
  formatTimes,
  onDay,
  seasonDays,
} from "../src/lib/content/pessebres/season-2026.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";

/**
 * The 2026-27 living nativity season day by day (4 Dec 2026, worker 42C):
 * the data in src/lib/content/pessebres/season-2026.ts, the day-by-day table
 * cut into date windows, and the folded table of the agenda-only ones.
 */

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const TIMES = /^(\d{2}:\d{2}(,\d{2}:\d{2})*|\d{2}:\d{2}-\d{2}:\d{2}|\d{2}:\d{2}\+)$/;
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());

test("every row is complete, read on or after 4 Dec and inside the season", () => {
  const ids = new Set<string>();
  for (const item of SEASON) {
    assert.ok(!ids.has(item.id), `duplicate ${item.id}`);
    ids.add(item.id);
    assert.match(item.readOn, ISO, item.id);
    assert.ok(item.readOn >= "2026-12-04", `${item.id} read ${item.readOn}`);
    assert.ok(item.quote.length > 10, item.id);
    assert.match(item.url, /^https:\/\//, item.id);
    if (item.tickets) assert.match(item.tickets, /^https:\/\//, item.id);
    if (item.source === "agenda") assert.match(item.url, /^https:\/\/agenda\.cultura\.gencat\.cat\/ca\/activitat\.html\/\d{13}$/, item.id);
    assert.doesNotMatch(`${item.url} ${item.tickets ?? ""}`, /aerobusbcn|pessebres\.net|escapadaambnens|femturisme|surtdecasa/, item.id);
    // Days or a range, never both, never neither.
    assert.equal(item.days.length > 0, !item.range, `${item.id}: days xor range`);
    assert.deepEqual([...item.days].sort(), item.days, `${item.id}: days not sorted`);
    assert.equal(new Set(item.days).size, item.days.length, `${item.id}: repeated day`);
    for (const day of [...item.days, ...(item.range ?? [])]) {
      assert.match(day, ISO, item.id);
      assert.ok(day >= SEASON_FIRST && day <= SEASON_LAST, `${item.id}: ${day} outside the season`);
    }
    if (item.times) assert.match(item.times, TIMES, item.id);
    for (const [day, times] of Object.entries(item.timesOn ?? {})) {
      assert.ok(item.days.includes(day), `${item.id}: timesOn ${day} is not a performance day`);
      assert.match(times, TIMES, `${item.id}/${day}`);
    }
    assert.doesNotMatch(item.quote, /2025/, `${item.id}: a 2025 quote`);
  }
  assert.ok(SEASON.length >= 25 && SEASON.length <= 60, `${SEASON.length} rows`);
  assert.equal(seasonDays().at(-1), SEASON_LAST, "SEASON_LAST no longer matches the last performance");
});

test("the best-known rows are the guide's KNOWN entries, with the same organiser URL", () => {
  const known = SEASON.filter((item) => item.known);
  assert.equal(known.length, KNOWN.length);
  for (const item of known) {
    const entry = KNOWN.find((k) => k.url === item.url);
    assert.ok(entry, `${item.id}: no KNOWN entry with ${item.url}`);
    assert.ok(entry.dates, `${item.id}: dated here but "not confirmed" in the best-known table`);
    assert.equal(item.source, "organiser", item.id);
  }
});

test("els Prats de Rei: only the days the organiser and the agenda both give", () => {
  const organiser = ["2026-12-20", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-03", "2027-01-06"];
  const agenda = ["2026-12-21", "2026-12-26", "2026-12-28", "2027-01-01", "2027-01-04", "2027-01-06"];
  const prats = SEASON.find((item) => item.id === "prats-de-rei")!;
  assert.deepEqual(prats.days, organiser.filter((day) => agenda.includes(day)));
  // While they disagree, the best-known entry stays on the re-read list.
  assert.ok(KNOWN.find((k) => k.url === prats.url)?.recheck);
});

test("formatting: times, days and prices in each language", () => {
  assert.equal(formatTimes("18:00,19:15", "ca"), "18 i 19.15 h");
  assert.equal(formatTimes("18:00,18:45,19:30", "es"), "18, 18.45 y 19.30 h");
  assert.equal(formatTimes("18:00,19:15", "en"), "18:00 and 19:15");
  assert.equal(formatTimes("18:00-20:00", "ca"), "18-20 h");
  assert.equal(formatTimes("18:00-19:30", "en"), "18:00-19:30");
  assert.equal(formatTimes("16:30+", "ca"), "des de les 16.30 h");
  assert.equal(formatTimes("16:30+", "es"), "desde las 16.30 h");
  assert.equal(formatTimes("16:30+", "en"), "from 16:30");
  const days = ["2026-12-20", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-03"];
  assert.equal(formatDays(days, "ca"), "20, 26 i 27 de desembre i 1 i 3 de gener");
  assert.equal(formatDays(days, "es"), "20, 26 y 27 de diciembre y 1 y 3 de enero");
  assert.equal(formatDays(days, "en"), "20, 26 and 27 December and 1 and 3 January");
  assert.equal(formatPrice({ eur: 10 }, "ca"), "10 €");
  assert.equal(formatPrice({ eur: 10 }, "en"), "€10");
  assert.equal(formatPrice({ from: 5, to: 6 }, "es"), "5-6 €");
  assert.equal(formatPrice("free", "ca"), "gratuït");
  assert.equal(formatPrice("donation", "es"), "donativo");
  assert.equal(formatPrice(null, "en"), null);
  const joanetes = SEASON.find((item) => item.id === "joanetes")!;
  assert.equal(formatSchedule(joanetes, "ca"), "25: 19 h; 26 i 27: 18 h");
  const tona = SEASON.find((item) => item.id === "tona")!;
  assert.match(dayCell("2026-12-20", "ca"), /Tona \(18-19\.30 h\)/);
  assert.match(dayCell("2026-12-25", "ca"), /Tona \(18-20 h\)/);
  assert.ok(onDay("2026-12-25").includes(tona));
  // Sant Fost gives no time: the town alone.
  assert.match(dayCell("2026-12-13", "ca"), /Sant Fost de Campsentelles(;|$)/);
});

test("the day windows are back to back, one per performance day, and nothing after the season", () => {
  const windows = dayWindows();
  const days = seasonDays();
  assert.equal(windows.length, days.length);
  for (const [index, window] of windows.entries()) {
    if (index > 0) assert.equal(window.from, windows[index - 1]!.until, `gap before ${days[index]}`);
    assert.equal(window.days[0], days[index]);
    assert.ok(Date.parse(window.from) < Date.parse(window.until));
  }
  assert.equal(windows.at(-1)!.until, "2027-01-11T00:00:00+01:00");
});

/** The day-by-day table as the page reads at `instant`. */
function dayRows(locale: (typeof LOCALES)[number], instant: string): string[][] | null {
  const body = resolveDateWindows(parseBody(PESSEBRES.editions[locale].blocks), new Date(instant));
  const table = body.find((block) => block.type === "table" && block.headers.length === 2) as { rows: string[][] } | undefined;
  return table?.rows ?? null;
}

test("the page shows today and the days after it, and drops each day at midnight", () => {
  for (const locale of LOCALES) {
    assert.match(dayRows(locale, "2026-12-04T12:00:00+01:00")![0]![0]!, /5/);
    const stephen = dayRows(locale, "2026-12-26T20:00:00+01:00")!;
    assert.match(stephen[0]![0]!, /26/);
    assert.match(dayRows(locale, "2026-12-27T00:30:00+01:00")![0]![0]!, /27/);
    assert.equal(dayRows(locale, "2027-01-11T09:00:00+01:00"), null, `${locale}: still shown after the season`);
  }
});

test("the new blocks validate, stay inside the table limits and name every dated nativity", () => {
  for (const locale of LOCALES) {
    const blocks = [...dayByDay(locale), ...moreTable(locale)];
    assert.ok(bodySchema.safeParse(blocks).success, locale);
    const all = dayRows(locale, "2026-11-30T12:00:00+01:00")!;
    for (const row of all) assert.ok(row[1]!.length < 5000, `${locale}: ${row[0]} cell too long`);
    const text = all.map((row) => row[1]).join(" ");
    for (const item of SEASON.filter((i) => i.days.some((d) => d >= "2026-11-30"))) {
      assert.ok(text.includes(item.town), `${locale}: ${item.town} missing from the day table`);
    }
    const more = JSON.stringify(moreTable(locale));
    for (const item of SEASON.filter((i) => !i.known)) assert.ok(more.includes(item.url), `${locale}: ${item.id} missing`);
    // Two FAQ answers from the data: 26 Dec and the free ones.
    const faq = seasonFaq(locale);
    assert.equal(faq.length, 2);
    assert.match(faq[0]!.answer, /Tona/);
    assert.match(faq[1]!.answer, /Celrà/);
  }
});

/**
 * Date guard. Organisers keep posting and changing their days until Christmas
 * week (the agenda carried 38 on 4 Dec; the federation announces 48 towns):
 * re-read the agenda rows and the organiser pages by each SEASON_REREAD_BY day,
 * update the rows, readOn and SEASON_AS_OF, republish `pessebres`.
 */
test("date guard: the season table is re-read by 12 and 22 Dec", () => {
  const now = today();
  for (const by of SEASON_REREAD_BY) {
    if (now >= by) assert.ok(SEASON_AS_OF >= by, `re-read the living nativity season (due ${by}; last ${SEASON_AS_OF})`);
  }
});

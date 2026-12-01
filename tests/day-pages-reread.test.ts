import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

/**
 * Plan items 2.3 and 2.4 (1 Dec 2026, worker 22A).
 *  - 2.3: every day page (Catalonia date pages and Spain 2027 day pages) is
 *    re-read in the four weeks before its date (day-reread.ts).
 *  - 2.4: once the date has gone by, the page links the next holiday, and
 *    the nightly cron rebuilds the past pages (past-day.ts).
 */

const ROOT = join(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const { DATE_PAGES, datePath, datePageDataDate } = await import("../src/lib/programmatic/holidays/paths.ts");
const { DAY_PAGES } = await import("../src/lib/programmatic/spain-2027/days.ts");
const { spainDayPath } = await import("../src/lib/programmatic/spain-2027/paths.ts");
const { DAY_PAGES_REREAD_BY, DAY_REREADS, REREAD_RULE_FROM, dayReadOn, nextRereadBy, rereadFor, rereadOpens, rereadsDue } = await import(
  "../src/lib/programmatic/holidays/day-reread.ts"
);
const { cataloniaNextAfterPast, pastDayRefreshPaths, spainNextAfterPast } = await import("../src/lib/programmatic/holidays/past-day.ts");

const ALL = [...new Set([...DATE_PAGES, ...DAY_PAGES])].sort();
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());

/* ------------------------------------------------------------------ 2.3 --- */

test("2.3: every day page whose four-week window is open has been re-read (day-reread.ts)", () => {
  const due = rereadsDue(ALL, today);
  assert.deepEqual(
    due,
    [],
    `Re-read these day pages (window open since 28 days before each date): ${due.join(", ")}. Read the official texts listed in day-reread.ts, fix the data if one changed, add { on: "${today}", read: "…" } to DAY_REREADS and move DAY_PAGES_REREAD_BY to nextRereadBy().`,
  );
});

test("2.3: DAY_PAGES_REREAD_BY is the next window without a reading (a literal, so date_guards.py lists it)", () => {
  assert.equal(DAY_PAGES_REREAD_BY, nextRereadBy(ALL));
});

test("2.3: readings are only for dates with a page, on real days, and count in the five weeks before", () => {
  for (const [iso, r] of Object.entries(DAY_REREADS)) {
    assert.ok(ALL.includes(iso), `${iso} has no day page`);
    assert.match(r.on, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(r.on >= REREAD_RULE_FROM && r.on <= iso, `${iso}: read on ${r.on}`);
    assert.ok(r.read.length > 40, `${iso}: say what was read`);
    assert.ok(rereadFor(iso), `${iso}: reading of ${r.on} is too early to count`);
  }
  assert.equal(rereadOpens("2027-01-06"), "2026-12-09");
  // Pure: on 3 Dec, 31 Dec 2026 is open and read; 6 Jan 2027 is not open yet.
  assert.deepEqual(rereadsDue(ALL, "2026-12-03"), []);
  assert.deepEqual(rereadsDue(["2027-01-06"], "2026-12-09"), ["2027-01-06"]);
  assert.deepEqual(rereadsDue(["2027-01-06"], "2026-12-08"), []);
});

test("2.3: the pages print the latest reading (byline, sources line, dataset, sitemap)", () => {
  assert.equal(datePageDataDate("2026-12-08"), "2026-12-01");
  assert.equal(dayReadOn("2027-01-01", "2026-11-06"), "2026-12-01");
  assert.equal(dayReadOn("2027-03-19", "2026-11-06"), "2026-11-06");
  const src = read("src/components/programmatic/spain-2027/days.tsx");
  assert.match(src, /const readOn = dayReadOn\(iso, SOURCES_READ_ON\)/);
  assert.match(src, /dateModified: dayReadOn\(iso, SOURCES_READ_ON\)/);
  assert.match(read("src/lib/programmatic/spain-2027/paths.ts"), /dayReadOn\(iso, SOURCES_READ_ON\)/);
});

/* ------------------------------------------------------------------ 2.4 --- */

test("2.4: a Catalonia date page links the next Catalonia-wide holiday once its date has passed", () => {
  assert.equal(cataloniaNextAfterPast("2026-12-08", "2026-12-08", "es"), null, "not on the day itself");
  const n = cataloniaNextAfterPast("2026-12-08", "2026-12-09", "es")!;
  assert.equal(n.iso, "2026-12-25");
  assert.equal(n.href, datePath("es", "2026-12-25"));
  assert.match(n.before, /^Esta fecha ya ha pasado\. El próximo festivo en toda Cataluña es el$/);
  assert.match(n.label, /25 de diciembre de 2026/);
  const ca = cataloniaNextAfterPast("2026-12-26", "2026-12-27", "ca")!;
  assert.equal(ca.iso, "2027-01-01");
  assert.match(ca.before, /^Aquesta data ja ha passat\./);
  const en = cataloniaNextAfterPast("2026-11-01", "2026-12-01", "en")!;
  assert.equal(en.iso, "2026-12-08");
  assert.match(en.after, /^ \(.+\)\.$/);
});

test("2.4: a Spain 2027 day page links the next day page once its date has passed", () => {
  const q = (iso: string) => `Q ${iso}`;
  assert.equal(spainNextAfterPast("2027-03-19", "2027-03-19", "es", q), null);
  const n = spainNextAfterPast("2027-03-19", "2027-03-20", "es", q)!;
  assert.equal(n.iso, "2027-03-25");
  assert.equal(n.href, spainDayPath("2027-03-25", "es"));
  assert.equal(n.label, "Q 2027-03-25");
  assert.equal(spainNextAfterPast("2027-12-25", "2027-12-26", "en", q), null, "nothing after the last 2027 page");
});

test("2.4: the nightly cron rebuilds the past day pages on the night after a holiday or day page", () => {
  assert.deepEqual(pastDayRefreshPaths("2026-12-03"), [], "2 Dec: nothing moved");
  const after8 = pastDayRefreshPaths("2026-12-09");
  assert.ok(after8.includes("/es/festivos/dia/8-diciembre-2026") || after8.some((p) => p.startsWith("/es/festivos/dia/8-diciembre")), after8.slice(0, 5).join(" "));
  assert.ok(after8.every((p) => !p.endsWith("/")));
  assert.ok(!after8.some((p) => p.includes("2027")), "no Spain 2027 page is past yet");
  const after19 = pastDayRefreshPaths("2027-03-20");
  assert.ok(after19.includes(spainDayPath("2027-03-19", "es").replace(/\/$/, "")));
  assert.ok(after19.includes(spainDayPath("2027-03-19", "en").replace(/\/$/, "")));
  const cron = read("src/app/api/cron/publish-scheduled/route.ts");
  assert.match(cron, /for \(const path of pastDayRefreshPaths\(todayInCatalonia\(\)\)\) revalidate\(path\);|const pastDayPaths = pastDayRefreshPaths\(todayInCatalonia\(\)\);\s*for \(const path of pastDayPaths\) revalidate\(path\);/);
});

test("2.4: both templates print the notice right under the answer, before the lead", () => {
  assert.match(read("src/components/programmatic/holidays/DatePage.tsx"), /<\/div>\s*<PastDayNotice next=\{pastNext\} \/>\s*<p className="ci-lead">/);
  assert.match(read("src/components/programmatic/spain-2027/days.tsx"), /<PastDayNotice next=\{spainNextAfterPast\(iso, todayInCatalonia\(\), locale, w\.question\)\} \/>\s*<p className="ci-lead">/);
});

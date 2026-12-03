import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

/**
 * Worker 39C (4 Dec 2026): rising queries at position 6-10 with no click.
 *  - 7 December 2026 date page (ca/es/en): where in Spain it is a holiday, one row
 *    per place of the BOE's 7 December row, each with its own bulletin.
 *  - 27 May 2027 Spain day page: how Corpus Christi's date moves and 2026's, from
 *    the two BOE tables.
 */

const ROOT = join(import.meta.dirname, "..");
const { dec7SpainBlock } = await import("../src/lib/programmatic/holidays/dec7-spain.ts");
const { boeRegionsOn2026 } = await import("../src/lib/programmatic/holidays/boe-2026.ts");
const { spainDay } = await import("../src/lib/programmatic/spain-2027/days.ts");
const { daySections } = await import("../src/lib/programmatic/spain-2027/day-copy.ts");
const { daySectionsIntl } = await import("../src/lib/programmatic/spain-2027/day-copy-intl.ts");
const { printedDayFaq } = await import("../src/lib/programmatic/spain-2027/day-faq.ts");
const { BOE_2027_ROWS } = await import("../src/lib/programmatic/holidays/boe-2027.ts");

type L = "ca" | "es" | "en";
const LOCALES: L[] = ["ca", "es", "en"];

test("7 Dec 2026: one row per place of the BOE row, in every language, nothing on other dates", () => {
  const regions = boeRegionsOn2026("2026-12-07");
  assert.equal(regions.length, 10);
  for (const locale of LOCALES) {
    const b = dec7SpainBlock("2026-12-07", locale);
    assert.ok(b, locale);
    assert.equal(b.rows.length, regions.length, locale);
    for (const r of b.rows) {
      assert.match(r.text.href, /^https:\/\/(www\.)?(boe\.es|cdn\.juntadeandalucia\.es|www\.boa\.aragon\.es|www\.asturias\.es|boc\.cantabria\.es|bocyl\.jcyl\.es|doe\.juntaex\.es|www\.bocm\.es|www\.borm\.es|bomemelilla\.es)\//, `${locale} ${r.place}`);
      assert.ok(r.bulletin.length > 0);
    }
    // Catalonia is a working day: never in the table, always in the working-day line.
    assert.ok(!b.rows.some((r) => /Catal/.test(r.place)), locale);
    assert.match(b.working, /Catalu|Catalo/, locale);
    assert.match(b.intro, /BOE-A-2025-21667/);
    assert.equal(dec7SpainBlock("2026-12-08", locale), null);
    assert.equal(dec7SpainBlock("2027-12-07", locale), null);
  }
  const es = dec7SpainBlock("2026-12-07", "es")!;
  assert.equal(es.heading, "¿Dónde es festivo el lunes 7 de diciembre de 2026?");
  assert.match(es.intro, /^En nueve comunidades autónomas y Melilla: Andalucía, /);
  assert.match(es.working, /^Es laborable en las otras ocho comunidades autónomas y Ceuta: /);
  assert.ok(es.rows.some((r) => r.place === "Madrid" && /BOCM/.test(r.bulletin)));
});

test("7 Dec 2026: the date page renders the block after the answer lines", () => {
  const src = readFileSync(join(ROOT, "src/components/programmatic/holidays/DatePage.tsx"), "utf8");
  const at = src.indexOf("{dec7Spain ? <Dec7Spain b={dec7Spain} /> : null}");
  assert.ok(at > 0);
  assert.ok(at < src.indexOf("<NextStep step={step}"), "before the next-step box");
});

test("27 May 2027: the Corpus sentence is printed (and in the FAQ) in ca/es/en, only on that day", () => {
  // The dates the sentence states are the BOE 2027 table's.
  const has = (date: string, name: string) => BOE_2027_ROWS.some((r) => r.date === date && r.name === name);
  assert.ok(has("2027-03-25", "Jueves Santo"));
  assert.ok(has("2027-03-26", "Viernes Santo"));
  assert.ok(has("2027-05-27", "Corpus Christi"));
  // The 2026 Corpus row as read in the BOE table fixture: 4 June, Castilla-La Mancha (7th column) only.
  const fixture = readFileSync(join(ROOT, "tests/fixtures/holidays/boe-a-2025-21667.txt"), "utf8");
  const row = fixture.split("\n").find((l) => l.startsWith("4 Corpus Christi."));
  assert.ok(row);
  const cells = row.split("|").slice(1).map((c) => c.trim());
  assert.deepEqual(cells.flatMap((c, i) => (c ? [i] : [])), [6]);

  const day = spainDay("2027-05-27")!;
  const es = daySections(day).find((s) => s.id === "que-se-celebra")!;
  assert.match(es.printed, /Domingo de Resurrección, que en 2027 es el 28 de marzo/);
  assert.match(es.printed, /En 2026 fue el 4 de junio, también jueves, festivo solo en Castilla-La Mancha/);
  for (const locale of ["ca", "en"] as const) {
    const s = daySectionsIntl(day, locale).find((x) => x.id === "que-se-celebra")!;
    assert.match(s.printed, /BOE-A-2025-21667/, locale);
  }
  for (const locale of LOCALES) {
    assert.ok(printedDayFaq(day, locale).some((f) => /BOE-A-2025-21667/.test(f.answer)), locale);
  }
  // Not on another day.
  const other = spainDay("2027-01-06")!;
  assert.ok(!daySections(other).some((s) => /Domingo de Resurrección/.test(s.printed)));
});

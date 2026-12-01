import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

/**
 * Plan item 2.1 (1 Dec 2026, worker 22A): every 2027 holiday that is not the
 * same everywhere in Spain says on its day page, in a table, in which
 * communities it is a holiday (from the BOE's 2027 table, BOE-A-2026-21254,
 * and the local days a whole territory shares) and in which loaded cities it
 * is a local holiday (cities-data.ts, with the bulletin or the council's act).
 */

const ROOT = join(import.meta.dirname, "..");
const { DAY_PAGES, spainDay } = await import("../src/lib/programmatic/spain-2027/days.ts");
const { dayWhereRows, dayWhereCaption, dayWhereLines } = await import("../src/lib/programmatic/spain-2027/day-faq.ts");
const { dayCityRows, dayCityLinks, DAY_CITIES_HEAD } = await import("../src/lib/programmatic/spain-2027/day-cities.ts");
const { BOE_2027_ROWS, REGIONS } = await import("../src/lib/programmatic/holidays/boe-2027.ts");
const { localDays } = await import("../src/lib/programmatic/spain-2027/cities.ts");

type L = "ca" | "es" | "en";
const LOCALES: L[] = ["ca", "es", "en"];
const regional = DAY_PAGES.filter((iso) => {
  const d = spainDay(iso)!;
  return !d.national && !d.moved;
});

test("2.1: every regional 2027 day page has the nineteen-row table, holiday rows exactly the BOE's columns", () => {
  assert.ok(regional.length >= 15, `${regional.length}`);
  for (const iso of regional) {
    const day = spainDay(iso)!;
    for (const locale of LOCALES) {
      const rows = dayWhereRows(day, locale);
      assert.equal(rows.length, REGIONS.length, `${iso} ${locale}`);
      assert.deepEqual([...rows.map((r) => r.region)].sort(), [...REGIONS].sort(), `${iso} ${locale}: every territory once`);
      const on = rows.filter((r) => r.on).map((r) => r.region);
      const boe = REGIONS.filter((r) => BOE_2027_ROWS.some((row) => row.date === iso && row.marks[r]));
      for (const r of boe) assert.ok(on.includes(r), `${iso} ${locale}: ${r} is in the BOE column`);
      for (const r of on.filter((x) => !boe.includes(x))) assert.ok(day.holders.some((h) => h.region === r && h.basis === "local"), `${iso}: ${r} only as a shared local day`);
      for (const r of rows) assert.equal(Boolean(r.holiday), r.on, `${iso} ${locale} ${r.region}: a name only on holiday rows`);
      assert.match(dayWhereCaption(day, locale), new RegExp(`: ${on.length} · .+: ${REGIONS.length - on.length}$`));
      // The FAQ answer carries the same table: caption, then one line per row.
      assert.equal(dayWhereLines(day, locale).length, REGIONS.length + 1);
    }
  }
});

test("2.1: 19 March 2027 — Galicia, Madrid, Murcia, Navarra and the Comunitat Valenciana", () => {
  const rows = dayWhereRows(spainDay("2027-03-19")!, "es");
  assert.deepEqual(rows.filter((r) => r.on).map((r) => r.region), ["GA", "MD", "MC", "NC", "VC"]);
  assert.ok(rows.filter((r) => r.on).every((r) => r.holiday === "San José"));
  // 3 December: Navarra's local day common to the whole community, said so in the row.
  const nc = dayWhereRows(spainDay("2027-12-03")!, "es").find((r) => r.on)!;
  assert.equal(nc.region, "NC");
  assert.match(nc.holiday, /fiesta local en todos los municipios/);
});

test("2.1: the city table has one row per city with a 2027 local day that date, its name and its text", () => {
  for (const iso of DAY_PAGES) {
    for (const locale of LOCALES) {
      const rows = dayCityRows(iso, locale);
      assert.equal(rows.length, dayCityLinks(iso, locale).length);
      for (const r of rows) {
        assert.ok(localDays(r.city).some((d) => d.date === iso), `${iso} ${r.city.slug}`);
        assert.ok(r.community && r.holiday && r.source, `${iso} ${locale} ${r.city.slug}: empty cell`);
        assert.doesNotMatch(`${r.community}${r.holiday}${r.source}`, /undefined|null/);
        if (r.pending) assert.match(r.source, locale === "es" ? /pendiente de publicación/ : locale === "ca" ? /pendent de publicació/ : /pending publication/);
      }
    }
  }
  // Toledo's 19 March is the council's (pending the DOCM), labelled so.
  const toledo = dayCityRows("2027-03-19", "es").find((r) => r.city.slug === "toledo")!;
  assert.ok(toledo.pending);
  assert.match(toledo.source, /Junta de Gobierno Local de 15\.7\.2026, pendiente de publicación en el DOCM/);
  assert.equal(DAY_CITIES_HEAD.es.source, "Fuente");
});

test("2.1: days.tsx renders both tables from those helpers", () => {
  const src = readFileSync(join(ROOT, "src/components/programmatic/spain-2027/days.tsx"), "utf8");
  assert.match(src, /\{dayWhereRows\(day, locale\)\.map/);
  assert.match(src, /const cities = dayCityRows\(iso, locale\);/);
  assert.match(src, /<table className="ci-local-table ci-stack-table">/);
  assert.match(src, /<td data-label=\{head\.source\}>/);
});

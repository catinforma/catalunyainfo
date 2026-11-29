import assert from "node:assert/strict";
import { test } from "node:test";

import { bodyToPlainText, type Block } from "../src/lib/content/blocks.ts";
import {
  EASTER,
  EASTER_2027,
  EASTER_BOE,
  EASTER_REGIONS_REREAD_BY,
  datePagesLine,
  regionBlocks,
  regionEasterRows,
  regionSchoolRange,
} from "../src/lib/content/batch02/easter-2027.ts";
import { shortSpan } from "../src/lib/content/school-spain/panel.ts";
import { hubRegions } from "../src/lib/content/school-spain/regions.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";
import { BOE_2027_ROWS, REGIONS } from "../src/lib/programmatic/holidays/boe-2027.ts";
import { datePath } from "../src/lib/programmatic/holidays/paths.ts";
import { spainDayPath } from "../src/lib/programmatic/spain-2027/paths.ts";

/**
 * 28 Nov 2026 (worker 12D): Easter 2027 region by region on the Easter guide
 * (ca/es/en, body only). The holidays are the BOE table's (BOE-A-2026-21254,
 * re-read 28 Nov 2026: "25 Jueves Santo." in 17 columns, "26 Viernes Santo."
 * in 19, "29 Lunes de Pascua." in 6); the school breaks are each community's
 * own order, as the Spain school hub prints them; Catalonia's is Ordre
 * EDF/66/2026 ("Setmana Santa: del 20 de març al 29 de març de 2027").
 */

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
const blocksOf = (locale: Locale) => EASTER_2027.editions[locale].blocks as unknown as { type: string; text?: string; items?: { label?: string; value?: string; question?: string; answer?: string }[] }[];
const headingIndex = (locale: Locale, pattern: RegExp) => blocksOf(locale).findIndex((b) => b.type === "heading" && pattern.test(b.text ?? ""));

test("date guard: re-read the BOE 2027 list and the regions' school orders before the February peak", () => {
  assert.ok(
    today() < EASTER_REGIONS_REREAD_BY,
    `From ${EASTER_REGIONS_REREAD_BY}: re-read BOE-A-2026-21254 (Jueves Santo / Lunes de Pascua columns) and each community's 2026-2027 school order (school-spain/data.ts), then move EASTER_REGIONS_REREAD_BY in easter-2027.ts.`,
  );
});

test("the BOE counts: Holy Thursday in 17 of 19, Good Friday in all, Easter Monday in 6, on this page's dates", () => {
  assert.equal(REGIONS.length, 19);
  assert.deepEqual([...EASTER_BOE.thursday].sort(), REGIONS.filter((r) => r !== "CT" && r !== "VC").sort());
  assert.equal(EASTER_BOE.friday.length, 19);
  assert.deepEqual([...EASTER_BOE.monday].sort(), ["CT", "IB", "NC", "PV", "RI", "VC"]);
  assert.deepEqual([...EASTER_BOE.sanJose].sort(), ["GA", "MC", "MD", "NC", "VC"]);
  const row = (name: string) => BOE_2027_ROWS.find((r) => r.name === name)!.date;
  assert.deepEqual([row("Jueves Santo"), row("Viernes Santo"), row("Lunes de Pascua")], [EASTER.holyThursday, EASTER.goodFriday, EASTER.easterMonday]);
  assert.deepEqual([EASTER.holyThursday, EASTER.goodFriday, EASTER.easterMonday], ["2027-03-25", "2027-03-26", "2027-03-29"]);
});

test("the table: one row per community, holidays from the BOE marks, school cells the hub's, Catalonia 20-29 March with Aran", () => {
  for (const locale of LOCALES) {
    const rows = regionEasterRows(locale);
    const regions = hubRegions(locale);
    assert.equal(rows.length, 19, locale);
    rows.forEach((row, i) => {
      const r = regions[i]!;
      assert.equal(row.length, 4);
      assert.ok(row[0]!.startsWith(`[${r.short}](/${locale}/`), `${locale}: ${row[0]}`);
      assert.equal(row[1] === "No", !EASTER_BOE.thursday.includes(r.boe), `${locale} ${r.boe} Thursday`);
      assert.equal(row[2] === "No", !EASTER_BOE.monday.includes(r.boe), `${locale} ${r.boe} Monday`);
      assert.equal(row[3], `${r.easter.labelShort ?? shortSpan(r.easter, locale)}${r.easter.minimum ? "*" : ""}`);
    });
    const ct = rows[regions.findIndex((r) => r.boe === "CT")]!;
    assert.match(ct[2]!, /Aran|Arán/, `${locale}: Aran on Catalonia's Easter Monday`);
    assert.equal(regions.find((r) => r.boe === "CT")!.easter.from, EASTER.schoolFrom);
    assert.equal(regions.find((r) => r.boe === "CT")!.easter.to, EASTER.schoolTo);
  }
  assert.deepEqual([EASTER.schoolFrom, EASTER.schoolTo], ["2027-03-20", "2027-03-29"]);
});

test("the section sits between the Holy Thursday question and the Easter Monday section, and links the Spain-wide day pages", () => {
  const thursday = { ca: /^El Dijous Sant és festiu a Catalunya\?$/, es: /^¿El Jueves Santo es festivo en Cataluña\?$/, en: /^Is Maundy Thursday a holiday in Catalonia\?$/ };
  const monday = { ca: /^El Dilluns de Pasqua del 2027$/, es: /^El Lunes de Pascua de 2027$/, en: /^Easter Monday 2027$/ };
  const regions = { ca: /per comunitats/, es: /por comunidades/, en: /across Spain/ };
  for (const locale of LOCALES) {
    const t = headingIndex(locale, thursday[locale]);
    const r = headingIndex(locale, regions[locale]);
    const m = headingIndex(locale, monday[locale]);
    assert.ok(t > 0 && t < r && r < m, `${locale}: ${t} < ${r} < ${m}`);
    const json = JSON.stringify(regionBlocks(locale));
    for (const iso of [EASTER.holyThursday, EASTER.goodFriday, EASTER.easterMonday]) assert.ok(json.includes(`](${spainDayPath(iso, locale)})`), `${locale}: ${iso}`);
    assert.ok(JSON.stringify(blocksOf(locale)).includes(JSON.stringify(regionBlocks(locale)).slice(1, -1)), `${locale}: wired`);
  }
});

test("under the day table, the Catalan date pages of 25, 26 and 29 March", () => {
  for (const locale of LOCALES) {
    const line = JSON.stringify(datePagesLine(locale));
    for (const iso of ["2027-03-25", "2027-03-26", "2027-03-29"]) assert.ok(line.includes(`](${datePath(locale, iso)})`), `${locale}: ${iso}`);
    const blocks = blocksOf(locale);
    const table = blocks.findIndex((b) => b.type === "table");
    assert.equal(blocks[table + 1]!.text, (datePagesLine(locale)[0] as unknown as { text: string }).text, `${locale}: right after the day table`);
  }
  assert.ok(datePath("es", "2027-03-29").startsWith("/es/festivos/dia/29-marzo-2027"));
});

test("key facts carry the rest of Spain; the FAQ asks 'is Easter Monday 2027 a holiday' and 'when are the Easter 2027 holidays'", () => {
  const label = { ca: "A la resta d'Espanya", es: "En el resto de España", en: "Rest of Spain" };
  const mondayQ = { ca: /^És festiu el Dilluns de Pasqua del 2027\?$/, es: /^¿Es festivo el Lunes de Pascua de 2027\?$/, en: /^Is Easter Monday 2027 a holiday in Spain\?$/ };
  const schoolQ = { ca: /^Quan són les vacances de Setmana Santa 2027 a la resta d'Espanya\?$/, es: /^¿Cuándo son las vacaciones de Semana Santa 2027\?$/, en: /^When are the Easter 2027 school holidays in the rest of Spain\?$/ };
  const range = regionSchoolRange();
  assert.deepEqual(range, { firstFrom: "2027-03-19", lastFrom: "2027-03-25", firstTo: "2027-03-26", lastTo: "2027-04-05" });
  for (const locale of LOCALES) {
    const blocks = blocksOf(locale);
    const facts = blocks.find((b) => b.type === "keyFacts")!.items!;
    const row = facts.find((i) => i.label === label[locale]);
    assert.ok(row, `${locale}: key fact`);
    assert.match(row.value!, /17 (de|of) 19/);
    assert.match(row.value!, /\b6$/);
    const faq = blocks.find((b) => b.type === "faq")!.items!;
    const m = faq.find((i) => mondayQ[locale].test(i.question ?? ""));
    assert.ok(m, `${locale}: Easter Monday question`);
    assert.match(m.answer!, /Navarra|Navarre/);
    assert.match(m.answer!, /Madrid/);
    const s = faq.find((i) => schoolQ[locale].test(i.question ?? ""));
    assert.ok(s, `${locale}: school question`);
    assert.match(s.answer!, /19 (de )?(març|marzo|March)/);
    assert.match(s.answer!, /5 (d'abril|de abril|April)/);
    assert.match(s.answer!, /20 (al|to) (dilluns|lunes|Monday) 29/);
  }
});

test("no statement calls Holy Thursday a holiday in Catalonia, nor Easter Monday one in Madrid", () => {
  for (const locale of LOCALES) {
    const plain = bodyToPlainText(regionBlocks(locale) as Block[]);
    assert.doesNotMatch(plain, /Dijous Sant (és|serà) festiu a (tot )?Catalunya|Jueves Santo es festivo en (toda )?Cataluña|Maundy Thursday is a (public )?holiday in Catalonia/);
    assert.ok(plain.length > 300, locale);
  }
});

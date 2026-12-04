import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

/**
 * Worker 41A (4 Dec 2026): rising queries at position 6-10 with no click.
 *  - 8 December 2026 date page (ca/es/en): "¿El martes 8 de diciembre es festivo?"
 *    answered as searched with the BOE, what opens and closes, the 5-8 Dec bridge.
 *  - 29 March 2027 date page: "pasqua 2027" answered in the line under the answer.
 *  - December bridge guide: the month's three holidays in the first key fact.
 */

const ROOT = join(import.meta.dirname, "..");
const { dec8Block, dec8ClosedTowns } = await import("../src/lib/programmatic/holidays/dec8-spain.ts");
const { closedOn } = await import("../src/lib/content/batch02/shops-towns-nov-dec.ts");
const { boeRegionsOn2026 } = await import("../src/lib/programmatic/holidays/boe-2026.ts");
const { dateContent } = await import("../src/lib/programmatic/holidays/dates.ts");
const { DECEMBER_BRIDGE } = await import("../src/lib/content/batch02/december-bridge.ts");

type L = "ca" | "es" | "en";
const LOCALES: L[] = ["ca", "es", "en"];

test("8 Dec 2026: the searched question, the BOE, the 21 DOGC towns and the bridge, only on that date", () => {
  const closed = closedOn("2026-12-08");
  assert.equal(closed.length, 21, "Resolució EMT/4342/2025: 21 towns do not open on the 8th");
  assert.equal(dec8ClosedTowns().length, 21);
  assert.ok(dec8ClosedTowns().includes("Argentona"), "a town without a page is not dropped");
  assert.ok(dec8ClosedTowns().includes("la Selva del Camp"), "the holiday data's spelling");
  const monday7 = boeRegionsOn2026("2026-12-07");
  assert.equal(monday7.length, 10);
  for (const locale of LOCALES) {
    const b = dec8Block("2026-12-08", locale);
    assert.ok(b, locale);
    assert.equal(b.answer.boe.label, "BOE-A-2025-21667");
    assert.match(b.answer.boe.href, /^https:\/\/www\.boe\.es\/.*BOE-A-2025-21667$/);
    assert.match(b.opens[0]!.text, /\b21\b/, `${locale}: the 21 towns`);
    // Metro: TMB's standing rules, eve of a holiday until 2:00, the holiday until midnight.
    assert.ok(b.opens.some((o) => /2:00/.test(o.text) && /(medianoche|mitjanit|midnight)/.test(o.text)), locale);
    assert.equal(b.bridgeRows.length, 3);
    assert.ok(b.bridgeAfter.link.href.includes("7-"), `${locale}: links the 7 Dec date page`);
    assert.equal(dec8Block("2026-12-07", locale), null);
    assert.equal(dec8Block("2027-12-08", locale), null);
    // The page: the block replaces the two notes, the FAQ has its question, the shops section lists all 21.
    const c = dateContent("2026-12-08", locale);
    assert.deepEqual(c.answerNote, []);
    assert.equal(c.faq?.length, 1, "one question, the H1, as on the other date pages");
    assert.ok(c.faq?.[0]?.answer.includes(b.question));
    assert.match(c.faq?.[0]?.answer ?? "", /BOE-A-2025-21667/);
    const shops = c.sections[0]!.paragraphs[0]!;
    for (const town of ["Argentona", "Badalona", "Ulldecona"]) assert.ok(shops.includes(town), `${locale}: ${town}`);
  }
  const es = dec8Block("2026-12-08", "es")!;
  assert.equal(es.question, "¿El martes 8 de diciembre es festivo?");
  assert.match(es.answer.before, /^Sí, en toda España, también en Cataluña\./);
  assert.match(es.bridgeRows[1]!.spain, /^Festivo en Andalucía, .* y Melilla; laborable en .* y Ceuta$/);
  assert.ok(es.opens.some((o) => o.link?.href === "/es/actualidad/tiendas-abiertas-6-8-diciembre-2026-cataluna/"));
  const ca = dec8Block("2026-12-08", "ca")!;
  assert.equal(ca.question, "El dimarts 8 de desembre és festiu?");
  // No English news pieces: the English block links only pages that exist in English.
  const en = dec8Block("2026-12-08", "en")!;
  assert.ok(en.opens.every((o) => !o.link || o.link.href.startsWith("/en/")));
});

test("8 Dec 2026: the date page prints the answer right under the lead and the day block before the next-step box", () => {
  const src = readFileSync(join(ROOT, "src/components/programmatic/holidays/DatePage.tsx"), "utf8");
  const lead = src.indexOf('<p className="ci-lead">{content.answer}</p>');
  const answer = src.indexOf("{dec8 ? <Dec8Answer b={dec8} /> : null}");
  const day = src.indexOf("{dec8 ? <Dec8Day b={dec8} /> : null}");
  assert.ok(lead > 0 && answer > lead && answer < src.indexOf("{content.answerNote.map"));
  assert.ok(day > answer && day < src.indexOf("<NextStep step={step}"));
});

test("29 Mar 2027: 'pasqua 2027' answered in the first line under the answer, in ca/es/en", () => {
  const first = { ca: /^Pasqua 2027: el Diumenge de Pasqua és el diumenge 28 de març;/, es: /^Pascua 2027: el Domingo de Pascua es el domingo 28 de marzo;/, en: /^Easter 2027: Easter Sunday is Sunday 28 March;/ };
  for (const locale of LOCALES) {
    const c = dateContent("2027-03-29", locale);
    assert.match(c.answerNote[0] ?? "", first[locale], locale);
    assert.match(c.answerNote[0] ?? "", /BOE-A-2026-21254/);
    assert.match(c.answerNote[0] ?? "", /17/, `${locale}: Pasqua Granada's date`);
    assert.ok(!/Pasqua 2027:|Pascua 2027:|Easter 2027:/.test(dateContent("2027-03-26", locale).answerNote.join(" ")), `${locale}: only on Easter Monday`);
  }
});

test("December bridge guide: the first key fact names the month's three holidays", () => {
  for (const locale of LOCALES) {
    const facts = (DECEMBER_BRIDGE.editions[locale].blocks.find((b: { type: string }) => b.type === "keyFacts") as { items: { value: string }[] }).items;
    assert.match(facts[0]!.value, /25/, locale);
    assert.match(facts[0]!.value, /26/, locale);
  }
});

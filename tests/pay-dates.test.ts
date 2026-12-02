import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { bodySchema, type Block } from "../src/lib/content/blocks.ts";
import { SIBLING_PATHS } from "../src/lib/content/batch02/december-bridge.ts";
import {
  DECEMBER_SECTION_UNTIL,
  PAY_DATES,
  PAY_DATES_AS_OF,
  SEPE_QUOTE,
  SEPE_READ_ON,
  SS_NOT_DECEMBER_QUOTE,
  SS_NOV_2026_QUOTE,
  SS_PAY_READ_ON,
  buildPayBody,
  pensionDeadline,
  sepeDay,
  tgssBusinessDay,
} from "../src/lib/content/batch02/pay-dates.ts";
import { B2_PATHS, B2_TITLES, b2href } from "../src/lib/content/batch02/shared.ts";
import { ARTICLE_PATHS } from "../src/lib/content/features/shared.ts";
import { WEEKDAY_NAMES, weekdayIndex } from "../src/lib/content/holidays/calendar.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";
import { CALCULATOR_IDS, calcEditions, calculatorsHubEditions } from "../src/lib/programmatic/calculators/paths.ts";

const ALL_PATHS = [...Object.values(B2_PATHS), ...Object.values(ARTICLE_PATHS), ...Object.values(SIBLING_PATHS)];
const PUBLISHED = new Set(ALL_PATHS.flatMap((paths) => LOCALES.map((locale) => `/${locale}/${paths[locale]}/`)));
// The calculators and their hub ship with the deploy (routes, not published entries).
for (const id of CALCULATOR_IDS) for (const path of Object.values(calcEditions(id))) PUBLISHED.add(path);
for (const path of Object.values(calculatorsHubEditions())) PUBLISHED.add(path);
const json = (locale: Locale) => JSON.stringify(PAY_DATES.editions[locale].blocks);
const links = (locale: Locale) => [...json(locale).matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]!);
const allTables = (locale: Locale) => (PAY_DATES.editions[locale].blocks as unknown as { type: string; caption?: string; rows?: string[][] }[]).filter((b) => b.type === "table");
/** The two month-by-month calendars (SEPE, pensions), December 2026 to December 2027; the 2 Dec 2026 December table has 6 rows. */
const tables = (locale: Locale) => allTables(locale).filter((t) => t.rows!.length === 13);

test("pension deadline: first TGSS business day (TARGET + Madrid city holidays), never after the 4th", () => {
  assert.equal(pensionDeadline(2026, 12), "2026-12-01");
  assert.equal(pensionDeadline(2027, 1), "2027-01-04"); // 1 Jan TARGET-closed Friday, then a weekend
  assert.equal(tgssBusinessDay("2026-12-08"), false); // national holiday, also in Madrid
  assert.equal(tgssBusinessDay("2027-05-15"), false); // Saturday anyway; San Isidro
  assert.equal(tgssBusinessDay("2027-03-29"), false); // Easter Monday: TARGET closed
});

test("SEPE: the 10th, moved only off weekends", () => {
  assert.equal(sepeDay(2026, 12), "2026-12-10");
  assert.equal(sepeDay(2027, 1), "2027-01-11");
  assert.equal(sepeDay(2027, 4), "2027-04-12");
});

test("three editions (ca, es, en) on unique, year-free registry paths; one entry, so hreflang is reciprocal", () => {
  const expected: Record<Locale, string> = {
    ca: "guies/quan-es-cobra-atur-pensio",
    es: "guias/cuando-se-cobra-paro-pension",
    en: "guides/unemployment-benefit-pension-payment-dates-spain",
  };
  assert.deepEqual(Object.keys(PAY_DATES.editions).sort(), [...LOCALES].sort());
  assert.equal(PAY_DATES.key, "payDates");
  // The entry published in Spanish on 9 Nov keeps its key: the Catalan and
  // English editions are translations of that row, which is what hreflang lists.
  assert.equal(PAY_DATES.entryKey, "guide-payment-dates-unemployment-pensions-spain");
  for (const locale of LOCALES) {
    const edition = PAY_DATES.editions[locale];
    const parsed = bodySchema.safeParse(edition.blocks);
    assert.ok(parsed.success, `${locale}: ${JSON.stringify(parsed.error?.issues?.slice(0, 2))}`);
    assert.equal(edition.path, expected[locale]);
    assert.equal(edition.path, B2_PATHS.payDates[locale]);
    assert.ok(!/\d{4}/.test(edition.path), `${edition.path} carries a year`);
    assert.equal(ALL_PATHS.filter((paths) => paths[locale] === edition.path).length, 1, `${locale}: ${edition.path} is not unique`);
    assert.ok(B2_TITLES.payDates[locale].length > 20, locale);
    assert.equal(b2href("payDates", locale), `/${locale}/${expected[locale]}/`);
  }
  assert.equal(new Set(LOCALES.map((locale) => PAY_DATES.editions[locale].path)).size, 3);
  for (const record of [PAY_DATES.heroAlt, PAY_DATES.heroCaption]) for (const locale of LOCALES) assert.ok(record?.[locale], `hero text ${locale}`);
});

test("every edition fits the limits and the rules are re-read within 60 days", () => {
  for (const locale of LOCALES) {
    const e = PAY_DATES.editions[locale];
    assert.ok(e.seoTitle.length > 20 && e.seoTitle.length <= 60, `${locale} title ${e.seoTitle.length}`);
    assert.ok(e.seoDescription.length > 80 && e.seoDescription.length <= 160, `${locale} description ${e.seoDescription.length}`);
    assert.ok(e.excerpt.length > 30 && e.excerpt.length <= 200, `${locale} excerpt ${e.excerpt.length}`);
    assert.ok(e.title.length > e.seoTitle.length, `${locale}: the H1 says more than the title`);
  }
  assert.match(PAY_DATES.editions.ca.seoTitle, /^Quan es cobra l'atur i la pensió/);
  assert.match(PAY_DATES.editions.es.seoTitle, /^Cuándo se cobra el paro y la pensión/);
  assert.match(PAY_DATES.editions.en.seoTitle, /unemployment benefit and pensions paid in Spain/);
  const age = (Date.now() - Date.parse(`${PAY_DATES_AS_OF}T00:00:00Z`)) / 86_400_000;
  assert.ok(age < 60, `pay-dates rules last read ${PAY_DATES_AS_OF}: re-read SEPE, RD 696/2018, TARGET days and Madrid holidays, then move PAY_DATES_AS_OF`);
});

test("the three editions carry the same facts: same blocks, same days in every table row, same official links", () => {
  const shape = (locale: Locale) => (PAY_DATES.editions[locale].blocks as Block[]).map((b) => b.type).join(",");
  const numbers = (locale: Locale) => allTables(locale).map((t) => t.rows!.map((row) => (row.join(" ").match(/\d+/g) ?? []).join(" ")));
  const external = (locale: Locale) => links(locale).filter((href) => href.startsWith("http"));
  for (const locale of LOCALES) {
    assert.equal(shape(locale), shape("es"), `${locale}: block sequence`);
    assert.deepEqual(numbers(locale), numbers("es"), `${locale}: table dates`);
    assert.deepEqual(external(locale), external("es"), `${locale}: official links`);
    assert.equal(tables(locale).length, 2);
    assert.equal(allTables(locale).length, 3, `${locale}: two calendars and the December 2026 table`);
    for (const t of tables(locale)) assert.equal(t.rows!.length, 13, `${locale}: December 2026 to December 2027`);
    assert.deepEqual(buildPayBody(locale), PAY_DATES.editions[locale].blocks);
  }
  assert.ok(external("es").length >= 9);
  assert.equal(PAY_DATES.verifiedAt, PAY_DATES_AS_OF);
});

test("each edition is written in its own language: the weekday of every printed date, no month from another language", () => {
  const foreign: Record<Locale, RegExp> = {
    ca: /\b(diciembre|noviembre|enero|junio|lunes|jueves|December|November|Monday|Thursday)\b/,
    es: /\b(desembre|novembre|gener|juny|dilluns|dijous|December|November|Monday|Thursday)\b/,
    en: /\b(diciembre|noviembre|enero|junio|lunes|jueves|desembre|novembre|gener|juny|dilluns|dijous)\b/,
  };
  const span: [number, number][] = [[2026, 12], ...Array.from({ length: 12 }, (_, i) => [2027, i + 1] as [number, number])];
  for (const locale of LOCALES) {
    // Link targets are not prose: the Seguridad Social note of 27 Nov 2026 has "noviembre" in its URL.
    assert.doesNotMatch(json(locale).replace(/\]\([^)\s]+\)/g, "]()"), foreign[locale], locale);
    const [sepe, pensions] = tables(locale);
    span.forEach(([y, m], i) => {
      for (const [table, iso] of [[sepe!, sepeDay(y, m)], [pensions!, pensionDeadline(y, m)]] as const) {
        const cell = table.rows![i]![1]!;
        assert.ok(cell.includes(`${WEEKDAY_NAMES[locale][weekdayIndex(iso)]} ${Number(iso.slice(8))} `), `${locale} ${iso}: ${cell}`);
      }
    });
  }
  assert.match(json("ca"), /dilluns 12 d'abril/);
  assert.match(json("ca"), /la d'octubre/);
  assert.match(json("en"), /Monday 12 April/);
});

test("internal links stay in the edition's own language and point at published pages", () => {
  for (const locale of LOCALES) {
    for (const href of links(locale).filter((h) => h.startsWith("/"))) {
      assert.ok(href.startsWith(`/${locale}/`), `${locale}: ${href} crosses languages`);
      assert.ok(PUBLISHED.has(href), `${locale}: ${href} is not a published page`);
    }
  }
});

test("publish group pagos sends the three editions", () => {
  const route = readFileSync(new URL("../src/app/api/admin/publish/route.ts", import.meta.url), "utf8");
  assert.match(route, /wants\("pagos"\)\) published\.push\(await publishB2Article\(PAY_DATES\)\)/);
});

test("25 Nov 2026 additions: the SEPE sentence verbatim with its read date, weekend-moved months from sepeDay, first payment from RD 696/2018 art. 24", () => {
  assert.equal(SEPE_READ_ON, "2026-12-02"); // re-read 28 Nov and 2 Dec 2026 (first read 25 Nov)
  assert.equal(SEPE_QUOTE, "El pago de prestaciones del SEPE se produce el día 10 de cada mes, y si coincide que es festivo, el primer día hábil siguiente.");
  const age = (Date.now() - Date.parse(`${SEPE_READ_ON}T00:00:00Z`)) / 86_400_000;
  assert.ok(age < 60, `SEPE sentence last read ${SEPE_READ_ON}: re-read the SEPE FAQ, then move SEPE_READ_ON`);
  const span: [number, number][] = [[2026, 12], ...Array.from({ length: 12 }, (_, i) => [2027, i + 1] as [number, number])];
  const moved = span.filter(([y, m]) => !sepeDay(y, m).endsWith("-10"));
  assert.ok(moved.length >= 4);
  type B = { type: string; tone?: string; title?: string; text?: string; items?: { question: string; answer: string }[] };
  for (const locale of LOCALES) {
    const blocks = PAY_DATES.editions[locale].blocks as unknown as B[];
    const callout = blocks[1]!;
    assert.equal(callout.type, "callout", `${locale}: the source sits right under the lead`);
    assert.equal(callout.tone, "official");
    assert.match(callout.title!, /\b2 /);
    assert.ok(callout.text!.includes(SEPE_QUOTE), `${locale}: quote`);
    const text = JSON.stringify(blocks);
    for (const [y, m] of moved) assert.ok(text.includes(`${Number(sepeDay(y, m).slice(8))}`), `${locale} ${y}-${m}`);
    assert.match(text, /24\.2/);
    const faqItems = blocks.find((b) => b.type === "faq")!.items!;
    assert.equal(new Set(faqItems.map((f) => f.question)).size, faqItems.length, `${locale}: duplicate question`);
    assert.equal(faqItems.length, 11); // 3 + 4 (25 Nov) + 2 (28 Nov, December pensions) + 2 (2 Dec, paro extra and advance)
    assert.match(faqItems[3]!.answer, /11/);
  }
  assert.equal(sepeDay(2027, 1), "2027-01-11");
  assert.equal(weekdayIndex("2027-01-10"), 0);
});

test("review fix: the weekend rule is presented as ours, SEPE's sentence only covers holidays", () => {
  for (const locale of LOCALES) {
    const items = (PAY_DATES.editions[locale].blocks as unknown as { type: string; items?: { answer: string }[] }[]).find((b) => b.type === "faq")!.items!;
    assert.match(items[4]!.answer, /festius|festivos|holidays/);
    assert.match(items[4]!.answer, /no hem trobat|no hemos encontrado|found no official text/);
  }
});

test("review fix 25 Nov 2026: 'each payment is for the previous month' is sourced on RD 625/1985 art. 26.1 in the three editions, and pensions are not said to work the same", () => {
  for (const locale of LOCALES) {
    const text = JSON.stringify(PAY_DATES.editions[locale].blocks);
    assert.match(text, /eli\/es\/rd\/1985\/04\/02\/625\/con/, `${locale}: link to the BOE text`);
    assert.match(text, /625\/1985/, `${locale}: the norm is named`);
    assert.match(text, /26\.1/, `${locale}: the article is named`);
    assert.doesNotMatch(text, /pensi[oó]n(s|es)? [^.]{0,80}(mes anterior|previous month|mes d'abans)/i, `${locale}: no unsourced pension claim`);
  }
  assert.ok(PAY_DATES.sources.some((s) => /625\/1985/.test(s.name) && /boe\.es\/eli\/es\/rd\/1985\/04\/02\/625\/con/.test(s.url)));
});

test("28 Nov 2026: December 2026 answered under the source box; the pension extra rides on the July and December payments (paid in arrears)", () => {
  type B = { type: string; text?: string; rows?: string[][] };
  const heading: Record<Locale, string> = {
    es: "¿Cuándo se cobra el paro en diciembre de 2026?",
    ca: "Quan es cobra l'atur el desembre de 2026?",
    en: "When is unemployment benefit paid in December 2026?",
  };
  const extraWord: Record<Locale, RegExp> = { es: /paga extra/, ca: /paga extra/, en: /extra payment/ };
  for (const locale of LOCALES) {
    const blocks = PAY_DATES.editions[locale].blocks as unknown as B[];
    // Right under the SEPE callout: heading, the answer, the December table (2 Dec), the intro, the list of the other December payments.
    assert.equal(blocks[2]!.type, "heading");
    assert.equal(blocks[2]!.text, heading[locale]);
    assert.match(blocks[3]!.text!, /10/);
    assert.equal(blocks[4]!.type, "table");
    assert.equal(blocks[6]!.type, "list");
    const list = JSON.stringify(blocks[6]);
    assert.ok(list.includes("revista.seg-social.es/-/nomina-pensiones-noviembre-2026"), `${locale}: the 27 Nov note`);
    assert.ok(list.includes("revista.seg-social.es/-/20220610-cobro-pensiones"), `${locale}: the arrears rule`);
    assert.ok(list.includes("BOE-A-2015-11430"), `${locale}: ET art. 31`);
    // The pension table: the extra on the payments due in December 2026, July 2027 and December 2027 only.
    const pensions = blocks.filter((b) => b.type === "table" && b.rows!.length === 13)[1]!;
    const withExtra = pensions.rows!.map((r, i) => (extraWord[locale].test(r[2]!) ? i : -1)).filter((i) => i >= 0);
    assert.deepEqual(withExtra, [0, 7, 12], `${locale}: rows with the extra`);
  }
  const es = JSON.stringify(PAY_DATES.editions.es.blocks);
  assert.ok(es.includes(SS_NOV_2026_QUOTE));
  assert.ok(es.includes(SS_NOT_DECEMBER_QUOTE));
  assert.equal(pensionDeadline(2026, 12), "2026-12-01");
  for (const s of ["revista.seg-social.es/-/nomina-pensiones-noviembre-2026", "revista.seg-social.es/-/20220610-cobro-pensiones", "BOE-A-2015-11430"]) {
    assert.ok(PAY_DATES.sources.some((x) => x.url.includes(s)), s);
  }
});

test("28 Nov 2026 date guards: the Seguridad Social reading is re-done within 60 days, and the December 2026 section goes on 1 January 2027", () => {
  assert.equal(SS_PAY_READ_ON, "2026-12-02");
  const age = (Date.now() - Date.parse(`${SS_PAY_READ_ON}T00:00:00Z`)) / 86_400_000;
  assert.ok(age < 60, `Seguridad Social payment texts last read ${SS_PAY_READ_ON}: re-read the 27 Nov 2026 note, the "cobro pensiones" guide, the Clases Pasivas FAQ and ET art. 31, then move SS_PAY_READ_ON`);
  const today = new Date().toISOString().slice(0, 10);
  assert.ok(
    today < DECEMBER_SECTION_UNTIL,
    `On ${today} the pay-dates guide (src/lib/content/batch02/pay-dates.ts, decemberBlocks / DEC26) still answers "¿Cuándo se cobra el paro en diciembre de 2026?". Rewrite it for the current month or drop it, then publish \`pagos\`.`,
  );
});

test("2 Dec 2026: the December 2026 table (SEPE day, pension deadlines, no bank list) and the two unemployment questions", () => {
  type B = { type: string; caption?: string; rows?: string[][] };
  const decTable = (locale: Locale) => (PAY_DATES.editions[locale].blocks as unknown as B[])[4]!;
  const words: Record<Locale, [string, string, string]> = {
    es: ["jueves 10 de diciembre", "martes 1 de diciembre", "lunes 4 de enero de 2027"],
    ca: ["dijous 10 de desembre", "dimarts 1 de desembre", "dilluns 4 de gener de 2027"],
    en: ["Thursday 10 December", "Tuesday 1 December", "Monday 4 January 2027"],
  };
  assert.equal(sepeDay(2026, 12), "2026-12-10");
  assert.equal(pensionDeadline(2027, 1), "2027-01-04");
  for (const locale of LOCALES) {
    const t = decTable(locale);
    assert.equal(t.rows!.length, 6, locale);
    const text = JSON.stringify(t);
    for (const w of words[locale]) assert.ok(text.includes(w), `${locale}: ${w}`);
    // No bank is named anywhere in the guide: bank advance days are not official.
    assert.doesNotMatch(json(locale), /\b(BBVA|Santander|CaixaBank|Sabadell|Bankinter|Unicaja|ING|Ibercaja|Kutxabank|Abanca)\b/, locale);
    const items = (PAY_DATES.editions[locale].blocks as unknown as { type: string; items?: { question: string; answer: string }[] }[]).find((b) => b.type === "faq")!.items!;
    const extra = items[9]!;
    const early = items[10]!;
    assert.match(extra.answer, /625\/1985, art\. 26\.1/);
    assert.match(extra.answer, /270\.1/);
    assert.match(extra.answer, /147\.1/);
    assert.ok(early.answer.includes(words[locale][0]), `${locale}: the SEPE day in the advance answer`);
  }
  assert.match(PAY_DATES.editions.es.blocks.map((b) => JSON.stringify(b)).join(" "), /¿El paro tiene paga extra en diciembre\?/);
  assert.equal(SEPE_READ_ON, "2026-12-02");
});

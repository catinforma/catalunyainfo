import assert from "node:assert/strict";
import { test } from "node:test";

import { bodyToPlainText } from "../src/lib/content/blocks.ts";
import { CALENDAR_FAIRS } from "../src/lib/content/batch02/christmas.ts";
import { calendarRows } from "../src/lib/content/batch02/christmas-calendar.ts";
import { DAYS } from "../src/lib/content/batch02/festive.ts";
import { b2href } from "../src/lib/content/batch02/shared.ts";
import { MUNICIPAL_2027_CHECK, OPENING_2027, SHOPS, shopsFaq } from "../src/lib/content/batch02/shops.ts";
import { CHRISTMAS_SHOPS_CHECKED } from "../src/lib/content/batch02/shops-christmas.ts";
import { BADALONA_2027, COUNCIL_CALENDARS, COUNCIL_CALENDARS_READ } from "../src/lib/content/batch02/shops-council-calendars.ts";
import { DAY_AFTER_REIS, WINTER_SALES, WINTER_SALES_GUIDE } from "../src/lib/content/batch02/winter-sales.ts";
import { holidayOn, weekdayIndex } from "../src/lib/content/holidays/calendar.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";

/**
 * 2 Dec 2026 (worker 27B, docs/SEO_EXPERIMENTS.md): Christmas and January
 * shopping. Sources re-read that day (DOGC summaries to núm. 9807, the four
 * DOGC PDFs, BOE Llei 18/2017, Barcelona's and Badalona's council pages, the
 * Generalitat's 2027 press note, the Consum sales page).
 */

const today = new Date().toISOString().slice(0, 10);
const shopsText = (locale: Locale) => bodyToPlainText(SHOPS.editions[locale].blocks);
const salesText = (locale: Locale) => bodyToPlainText(WINTER_SALES_GUIDE.editions[locale].blocks);
const AS_OF: Record<Locale, string> = { ca: "a 2 de desembre", es: "a 2 de diciembre", en: "as of 2 December" };

test("date guard: the DOGC list of 2027 municipal opening days must be looked for again by MUNICIPAL_2027_CHECK.rereadBy", () => {
  assert.ok(
    today <= MUNICIPAL_2027_CHECK.rereadBy,
    `Scan the DOGC summaries after núm. ${MUNICIPAL_2027_CHECK.dogcIssue} for the 2027 municipal opening days ("dies festius d'obertura comercial ... 2027") and Barcelona's commerce page. If out: rewrite the shops guide's 2027 section, the 3 and 10 January rows of NEXT_WEEKS, JANUARY_10_FAQ and the Badalona paragraph from the DOGC text. If not: move MUNICIPAL_2027_CHECK and the "${AS_OF.ca}" sentences (shops.ts).`,
  );
  assert.equal(MUNICIPAL_2027_CHECK.date, "2026-12-02");
});

test("shops: the 2027 section says, as of the last check, that the municipal list is not out, and quotes Badalona's own 2027 days", () => {
  for (const locale of LOCALES) {
    const text = shopsText(locale);
    assert.ok(text.includes(AS_OF[locale]), `${locale}: as-of date of the DOGC check`);
    assert.doesNotMatch(text, /a 27 de novembre|a 27 de noviembre|as of 27 November/i, `${locale}: no stale as-of date`);
    assert.ok(text.includes(`«${BADALONA_2027.quotes[1]}»`), `${locale}: Badalona quoted as printed`);
  }
  // Badalona's two days: Sundays, the first one the default municipal day of the order.
  for (const iso of BADALONA_2027.councilDays) assert.equal(weekdayIndex(iso), 0, iso);
  assert.equal(BADALONA_2027.councilDays[0], OPENING_2027.municipalDefault[0]);
  assert.equal(BADALONA_2027.url, COUNCIL_CALENDARS.badalona.url);
  assert.equal(BADALONA_2027.read, COUNCIL_CALENDARS_READ);
  assert.ok(SHOPS.sources.some((s) => s.url === BADALONA_2027.url), "Badalona's page is a listed source");
  assert.equal(SHOPS.verifiedAt, CHRISTMAS_SHOPS_CHECKED);
  assert.equal(CHRISTMAS_SHOPS_CHECKED, "2026-12-02");
});

test("shops: 'are shops open on 10 January 2027' is in the FAQ in every phase", () => {
  const q = { ca: "Obren les botigues el diumenge 10 de gener del 2027?", es: "¿Abren las tiendas el domingo 10 de enero de 2027?", en: "Are shops open on Sunday 10 January 2027?" } as const;
  for (const locale of LOCALES) {
    for (const phase of ["pre", "after", "over"] as const) {
      const item = shopsFaq(locale, phase).find((i) => i.question === q[locale]);
      assert.ok(item, `${locale}/${phase}`);
      assert.match(item!.answer, /Badalona/);
      assert.match(item!.answer, /EMT\/89\/2026/);
      assert.doesNotMatch(item!.answer, /\]\(|\*\*/);
    }
  }
  assert.equal(weekdayIndex("2027-01-10"), 0);
});

test("shops: the first screen (lead + key facts) answers every date left: December Sundays, 8, 24-26, 31 Dec, 1, 3 and 6 Jan", () => {
  for (const locale of LOCALES) {
    const first = JSON.stringify(SHOPS.editions[locale].blocks.slice(0, 3));
    for (const re of [/6, 13, 20 (i|y|and) 27/, /\b8\b/, /24 (i|y|and) (el )?31/, /25 (i|y|and) (el )?26/, /\b1 (i|y|and) (el )?6 (de gener|de enero|January)/, /3 (de gener|de enero|January)/]) {
      assert.match(first, re, `${locale}: ${re}`);
    }
  }
});

test("winter sales: re-read on 2 Dec, the four searcher FAQ, and still no invented start date", () => {
  assert.equal(WINTER_SALES.asOf, "2026-12-02");
  assert.equal(WINTER_SALES_GUIDE.verifiedAt, WINTER_SALES.asOf);
  for (const read of Object.values(WINTER_SALES.read)) assert.match(read, /^2026-12-02T/);
  assert.equal(weekdayIndex(DAY_AFTER_REIS), 4, "7 January 2027 is a Thursday");
  assert.equal(holidayOn(DAY_AFTER_REIS), null, "7 January 2027 is not a holiday in Catalonia (Ordre EMT/52/2026)");
  const q = {
    ca: ["Comencen les rebaixes el 7 de gener del 2027?", "Quan són les rebaixes de gener del 2027 a Barcelona?", "Obren les botigues el dia de Reis, el 6 de gener del 2027?", "Es poden avançar les rebaixes abans de Reis?"],
    es: ["¿Empiezan las rebajas el 7 de enero de 2027?", "¿Cuándo son las rebajas de enero 2027 en Barcelona?", "¿Abren las tiendas el día de Reyes, el 6 de enero de 2027?", "¿Se pueden adelantar las rebajas a antes de Reyes?"],
    en: ["Do the sales start on 7 January 2027?", "When are the January 2027 sales in Barcelona?", "Are shops open on Three Kings Day, 6 January 2027?", "Can shops start their sales before Three Kings Day?"],
  } as const;
  for (const locale of LOCALES) {
    const blocks = WINTER_SALES_GUIDE.editions[locale].blocks as { type: string; items?: { question: string; answer: string }[] }[];
    const faq = blocks.find((b) => b.type === "faq")!.items!;
    for (const question of q[locale]) {
      const item = faq.find((i) => i.question === question);
      assert.ok(item, `${locale}: ${question}`);
      assert.doesNotMatch(item!.answer, /6 de març|6 de marzo|6 March/, `${locale}: no media end date`);
      assert.doesNotMatch(item!.answer, /\]\(|\*\*/);
    }
    assert.equal(new Set(faq.map((i) => i.question)).size, faq.length, `${locale}: no duplicate question`);
    assert.match(salesText(locale), /2 de desembre de 2026|2 de diciembre de 2026|2 December 2026/, `${locale}: the re-search date`);
  }
});

test("Christmas calendar: 24 and 31 Dec say shops keep their hours; the shops guide is linked from the 25 Dec row and the last-Sunday row only", () => {
  for (const scope of ["catalonia", "barcelona"] as const) {
    for (const locale of LOCALES) {
      const rows = calendarRows(locale, scope, CALENDAR_FAIRS);
      const target = `](${b2href("shops", locale)})`;
      const withShops = rows.filter(([, text]) => text!.includes(target));
      assert.equal(withShops.length, 2, `${scope}/${locale}: ${withShops.length} rows link the shops guide`);
      const usual = /horari habitual|horario habitual|usual hours/;
      for (const marker of [/Nit de Nadal|Nochebuena|Christmas Eve/, /Nit de Cap d'Any|Nochevieja|New Year's Eve/]) {
        const row = rows.find(([, text]) => marker.test(text!));
        assert.ok(row && usual.test(row[1]!), `${scope}/${locale}: ${marker}`);
      }
      const christmasRow = rows.find(([, text]) => text!.startsWith(`**${{ ca: "Nadal", es: "Navidad", en: "Christmas Day" }[locale]}`));
      assert.ok(christmasRow?.[1]!.includes(target), `${scope}/${locale}: the 25 Dec row links the shops guide`);
      assert.ok(DAYS.christmas === "2026-12-25");
    }
  }
});

import assert from "node:assert/strict";
import { test } from "node:test";

import { resolveDateWindows } from "../src/lib/content/date-window.ts";
import { addDays, holidayOn, weekdayIndex } from "../src/lib/content/holidays/calendar.ts";
import { SCHOOL_YEARS } from "../src/lib/content/school/calendar.ts";
import { TERMS_TITLE, buildBody } from "../src/lib/content/school/publish.ts";
import { generalSchoolDays, schoolStretches } from "../src/lib/content/school/snippet.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";

/**
 * 1 Dec 2026 (worker 21B-2, PLA-10K 5.6): "Trimestres del curs 2026-2027" on
 * the Catalan school calendar (ca/es/en, body only, below the 24 Nov answer
 * boxes and the 27 Nov Christmas section, which are not touched). Ordre
 * EDF/66/2026 (read 1 Dec 2026) speaks of «tres trimestres» but gives no dates
 * for them, and its arts. 3-5 never mention "avaluació": the section says so
 * and gives the three stretches the breaks leave, with our counts.
 */

type Raw = { type: string; level?: number; text?: string; headers?: string[]; rows?: string[][]; items?: { question: string; answer: string }[] };
const body = (locale: Locale) => resolveDateWindows(buildBody(locale) as never, new Date("2026-12-01T12:00:00+01:00")) as unknown as Raw[];
const year = SCHOOL_YEARS.find((y) => y.label === "2026-2027")!;

test("the stretches follow the order's dates and add up to the year's school days", () => {
  for (const y of SCHOOL_YEARS) {
    const [s1, s2, s3] = schoolStretches(y);
    assert.equal(s1!.first, y.start, y.label);
    assert.equal(s3!.last, y.end, y.label);
    assert.ok(s1!.last < y.christmas[0] && s2!.first > y.christmas[1], y.label);
    assert.ok(s2!.last < y.easter[0] && s3!.first > y.easter[1], y.label);
    for (const s of [s1!, s2!, s3!]) {
      for (const iso of [s.first, s.last]) {
        assert.ok(weekdayIndex(iso) >= 1 && weekdayIndex(iso) <= 5, `${y.label} ${iso} weekday`);
        assert.equal(holidayOn(iso), null, `${y.label} ${iso} holiday`);
      }
    }
    const total = generalSchoolDays(y);
    if (total !== null) assert.equal(s1!.days! + s2!.days! + s3!.days!, total, y.label);
  }
  // 2026-2027 by hand: 8 Sep-21 Dec 2026 = 72 (11 Sep, 12 Oct, 8 Dec off), 8 Jan-19 Mar 2027 = 51, 30 Mar-21 Jun 2027 = 60.
  assert.deepEqual(schoolStretches(year), [
    { first: "2026-09-08", last: "2026-12-21", days: 72 },
    { first: "2027-01-08", last: "2027-03-19", days: 51 },
    { first: "2027-03-30", last: "2027-06-21", days: 60 },
  ]);
  assert.equal(addDays(schoolStretches(year)[0]!.last, 1), year.christmas[0]);
});

test("the section sits after the days-off table and before Barcelona, with the table and the 'no term dates' sentence (ca/es/en)", () => {
  const words: Record<Locale, string[]> = {
    ca: ["**no en fixa les dates**", "el primer acaba el **dilluns 21 de desembre de 2026**", "pregunta-les a l'escola"],
    es: ["**no fija sus fechas**", "el primero acaba el **lunes 21 de diciembre de 2026**", "pregúntalas en el colegio"],
    en: ["**gives no dates for them**", "the first ends on **Monday 21 December 2026**", "ask the school"],
  };
  for (const locale of LOCALES) {
    const b = body(locale);
    const h2 = b.filter((x) => x.type === "heading" && x.level === 2).map((x) => x.text!);
    const title = TERMS_TITLE[locale].replace("{y}", "2026-2027");
    const i = h2.indexOf(title);
    assert.ok(i > 0, `${locale}: no terms heading`);
    assert.match(h2[i - 1]!, /2026-2027/, locale);
    assert.match(h2[i + 1]!, /Barcelona/, locale);
    const at = b.findIndex((x) => x.type === "heading" && x.text === title);
    const text = b.slice(at, at + 4).map((x) => x.text ?? "").join("\n");
    for (const w of words[locale]) assert.ok(text.includes(w), `${locale}: missing «${w}»`);
    const table = b.slice(at, at + 4).find((x) => x.type === "table")!;
    assert.equal(table.headers!.length, 4, locale);
    assert.deepEqual(table.rows!.map((r) => r[3]), ["72", "51", "60", "183"], locale);
    // The 24 Nov answer boxes and the 27 Nov Christmas section stay where they were: the new H2 comes after both.
    assert.ok(h2.indexOf(title) > 1, locale);
    assert.ok(!/undefined|NaN|null/.test(JSON.stringify(table)), locale);
  }
});

test("the first-term FAQ matches the table, once per language", () => {
  const q: Record<Locale, string> = { ca: "Quan acaba el primer trimestre?", es: "¿Cuándo acaba el primer trimestre escolar en Cataluña?", en: "When does the first school term end in Catalonia?" };
  const a: Record<Locale, string[]> = {
    ca: ["no fixa dates de trimestre", "acaba el dilluns 21 de desembre de 2026", "72 dies de classe", "del divendres 8 de gener de 2027 al divendres 19 de març de 2027"],
    es: ["no fija fechas de trimestre", "acaba el lunes 21 de diciembre de 2026", "72 días de clase", "del viernes 8 de enero de 2027 al viernes 19 de marzo de 2027"],
    en: ["sets no term dates", "ends on Monday 21 December 2026", "72 school days", "from Friday 8 January 2027 to Friday 19 March 2027"],
  };
  for (const locale of LOCALES) {
    const faq = body(locale).find((x) => x.type === "faq")!;
    const items = faq.items!.filter((i) => i.question === q[locale]);
    assert.equal(items.length, 1, locale);
    for (const w of a[locale]) assert.ok(items[0]!.answer.includes(w), `${locale}: «${w}»`);
    assert.equal(new Set(faq.items!.map((i) => i.question)).size, faq.items!.length, `${locale}: a question twice`);
  }
});

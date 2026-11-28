import assert from "node:assert/strict";
import { test } from "node:test";

import { parseBody, type Body } from "../src/lib/content/blocks.ts";
import { RESULTS_NOTE, VOTING, WEEKEND_FACTS } from "../src/lib/content/batch02/voting.ts";
import { resolveElectionPhased } from "../src/lib/content/election-phased.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";

/**
 * 28 Nov 2026, election weekend (docs/SEO_EXPERIMENTS.md, "28 Nov 2026 — 29N weekend: the short answers on the
 * how-to-vote guide"): a key-facts box under the lead and a results-time FAQ, both in the `pre` variant only, so
 * they print on Saturday 28 and Sunday 29 (eve, polling, count) and are gone from Mon 30 Nov 00:00 Madrid.
 */

const SAT_28 = new Date("2026-11-28T11:00:00Z"); // 12:00 Madrid, day of reflection
const SUN_29_MORNING = new Date("2026-11-29T08:30:00Z"); // 09:30 Madrid, polls open
const SUN_29_LATE = new Date("2026-11-29T22:59:00Z"); // 23:59 Madrid, count phase (reads `pre`)
const MON_30 = new Date("2026-11-29T23:00:00Z"); // 00:00 Madrid, `after`
const DEC_8 = new Date("2026-12-07T23:00:00Z"); // 00:00 Madrid, `over`

function at(locale: Locale, now: Date): Body {
  return resolveElectionPhased(parseBody(VOTING.editions[locale].blocks), now);
}

const keyFactsTitles = (body: Body) => body.filter((b) => b.type === "keyFacts").map((b) => (b as { title?: string }).title);
const faqQuestions = (body: Body) => body.filter((b) => b.type === "faq").flatMap((b) => (b as { items: { question: string }[] }).items.map((i) => i.question));

test("weekend box: right under the lead on 28 and 29 Nov, in every language", () => {
  for (const locale of LOCALES) {
    for (const now of [SAT_28, SUN_29_MORNING, SUN_29_LATE]) {
      const body = at(locale, now);
      assert.ok(body[0]!.type === "paragraph" && (body[0] as { lead?: boolean }).lead, `${locale} ${now.toISOString()}: lead first`);
      assert.equal(body[1]!.type, "keyFacts", `${locale} ${now.toISOString()}: the box follows the lead`);
      assert.deepEqual(keyFactsTitles(body), [WEEKEND_FACTS[locale].title]);
      assert.ok(faqQuestions(body).includes(WEEKEND_FACTS[locale].faq.question), `${locale}: results FAQ`);
    }
  }
});

test("weekend box and results FAQ are gone from Mon 30 Nov 00:00 Madrid and in the `over` phase", () => {
  for (const locale of LOCALES) {
    for (const now of [MON_30, DEC_8]) {
      const body = at(locale, now);
      assert.ok(!keyFactsTitles(body).includes(WEEKEND_FACTS[locale].title), `${locale} ${now.toISOString()}: no box`);
      assert.ok(!faqQuestions(body).includes(WEEKEND_FACTS[locale].faq.question), `${locale} ${now.toISOString()}: no results FAQ`);
      assert.ok(!JSON.stringify(body).includes(RESULTS_NOTE), `${locale}: no link to the results note`);
    }
  }
});

test("weekend box: the official facts, the same in ca, es and en", () => {
  for (const locale of LOCALES) {
    const t = WEEKEND_FACTS[locale];
    assert.equal(t.items.length, 6, locale);
    const all = t.items.map((i) => i.value).join(" ") + " " + t.faq.answer;
    // LOREG 84.1 hours, 88.1 door rule, 85.1 ID, 2.1 who, 176 and 210 for foreigners.
    assert.match(all, /9:00/);
    assert.match(all, /20:00/);
    assert.match(all, /84\.1/);
    assert.match(all, /88\.1/);
    assert.match(all, /85\.1/);
    assert.match(all, /176/);
    assert.match(all, /210/);
    // Census closed 1 Aug, claims 12-19 Oct, CERA 24 Nov and 21-26 Nov (Interior notes, read 28 Nov).
    assert.match(all, /1 (d')?(de )?ag(ost|osto|ust)|1 August/i);
    assert.match(all, /12 (al|to) 19/);
    assert.match(all, /CERA/);
    assert.match(all, /24 (de )?nov|24 November/i);
    assert.match(all, /21 (al|to) 26/);
    // The INE finder and Interior's results note; first results from 21:00, turnout 14:00 and 18:00; count 4-7 Dec.
    assert.ok(all.includes("https://sede.ine.gob.es/ce-mesas/?lang=es_ES"), `${locale}: INE finder`);
    assert.ok(all.includes(RESULTS_NOTE), `${locale}: Interior's note`);
    assert.match(all, /21:00/);
    assert.match(all, /14:00/);
    assert.match(all, /18:00/);
    assert.match(all, /4 (al|to) 7/);
    // The results site itself is the switch in results-night.ts (owner decision): never named or linked here.
    assert.doesNotMatch(all, /resultados\.29nelecciones/, `${locale}: no results-site address`);
    // Nothing that is only true before the day ("tomorrow", "this Sunday") and nothing past ("was", "took place").
    assert.doesNotMatch(all, /\b(demà|mañana|tomorrow|aquest diumenge|este domingo|this Sunday)\b/i, locale);
  }
});

test("the guide's sources carry Interior's 26 Nov results note", () => {
  assert.ok(VOTING.sources.some((s) => s.url === RESULTS_NOTE && s.publisher === "Ministerio del Interior"));
});

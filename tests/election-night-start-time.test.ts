import assert from "node:assert/strict";
import { test } from "node:test";

import { bodyToPlainText, parseBody } from "../src/lib/content/blocks.ts";
import { INTERIOR_RESULTS_NOTE } from "../src/lib/content/batch02/interior-results-note.ts";
import { ELECTION_NIGHT } from "../src/lib/content/batch02/election-night.ts";
import { resolveElectionPhased } from "../src/lib/content/election-phased.ts";
import { resolveDateWindows } from "../src/lib/content/date-window.ts";
import { ELECTION_NIGHT_RESULTS_URL } from "../src/lib/programmatic/elections/results-night.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";

/**
 * 28 Nov 2026 factual correction (docs/SEO_EXPERIMENTS.md, "28 Nov 2026 — election night: Interior's 21:00 start
 * time"): Interior's press note of 26 Nov says the first results come out from 21:00, after the Canary Islands close.
 * Before the vote the guide says so in every language, with the note as a source; nothing says the hour is not
 * announced; from Sat 28 Nov (28 Nov 2026, owner OK, worker 11G) the results site the note names,
 * resultados.29neleccionesgenerales.es, is linked (dateWindow resolved like the page); from Mon 30 Nov the past-tense copy
 * (election-after.ts) holds no future tense about the start time.
 */

const SAT_28 = new Date("2026-11-28T11:00:00Z");
const SUN_29_LATE = new Date("2026-11-29T22:59:00Z");
const MON_30 = new Date("2026-11-29T23:00:00Z");
const DEC_8 = new Date("2026-12-07T23:00:00Z");

const at = (locale: Locale, now: Date) => resolveDateWindows(resolveElectionPhased(parseBody(ELECTION_NIGHT.editions[locale].blocks), now), now);

const NOT_ANNOUNCED: Record<Locale, RegExp> = {
  ca: /encara no ha anunciat l'hora|hora d'inici/i,
  es: /aún no ha anunciado la hora|hora de inicio/i,
  en: /not (yet )?announced (a|the) (start )?time|start time|or start time/i,
};

const STARTS_21: Record<Locale, RegExp> = {
  ca: /Interior anuncia que començarà a difondre els primers resultats des de les 21\.00/,
  es: /Interior anuncia que empezará a difundir los primeros resultados desde las 21:00/,
  en: /The Interior Ministry says it will start publishing the first results at this time \(press note of 26 November 2026\)/,
};

test("before the vote: the 21:00 start time from Interior's note, never 'not announced'", () => {
  for (const locale of LOCALES) {
    for (const now of [SAT_28, SUN_29_LATE]) {
      const body = at(locale, now);
      const text = bodyToPlainText(body) + " " + JSON.stringify(body.filter((b) => b.type === "faq" || b.type === "table"));
      assert.match(text, STARTS_21[locale], `${locale} ${now.toISOString()}: FAQ / lead says 21:00`);
      assert.match(text, /nota del 26 de (novembre|noviembre) de 2026|press note of 26 November 2026/, `${locale}: the note is named`);
      assert.doesNotMatch(text, NOT_ANNOUNCED[locale], `${locale} ${now.toISOString()}: no 'hour not announced'`);
      assert.equal(ELECTION_NIGHT_RESULTS_URL, "https://resultados.29neleccionesgenerales.es/");
      assert.ok(JSON.stringify(body).includes("](https://resultados.29neleccionesgenerales.es/)"), `${locale}: the results site is linked`);
      assert.doesNotMatch(JSON.stringify(body), /29neleccionesgenerales\.com/, `${locale}: never the .com`);
    }
  }
});

test("the EN lead carries the correction and its `after` clause still replaces it from 30 Nov", () => {
  const lead = (now: Date) => bodyToPlainText(at("en", now)).slice(0, 700);
  assert.match(lead(SAT_28), /for 29 November its results are on its official results site and in its app, Elecciones Generales 29N, with the first results from 21:00\./);
  for (const now of [MON_30, DEC_8]) {
    assert.doesNotMatch(lead(now), /will start publishing/, `${now.toISOString()}: no future tense after the vote`);
    assert.match(lead(now), /its results are on its official results site and in its app/);
  }
});

test("from 30 Nov no edition promises the start time in the future tense", () => {
  const future: Record<Locale, RegExp> = { ca: /començarà a difondre/, es: /empezará a difundir/, en: /will start publishing/ };
  for (const locale of LOCALES) {
    for (const now of [MON_30, DEC_8]) {
      const body = at(locale, now);
      const text = bodyToPlainText(body) + " " + JSON.stringify(body.filter((b) => b.type === "faq" || b.type === "table"));
      assert.doesNotMatch(text, future[locale], `${locale} ${now.toISOString()}`);
    }
  }
});

test("sources: Interior's 26 Nov note, by its own name, and only once", () => {
  const hits = ELECTION_NIGHT.sources.filter((s) => s.url === INTERIOR_RESULTS_NOTE);
  assert.equal(hits.length, 1);
  assert.equal(hits[0]!.name, "Una web y una app facilitarán el seguimiento en tiempo real de los resultados electorales del 29N (Ministerio del Interior, nota de 26 de noviembre de 2026)");
  assert.equal(hits[0]!.publisher, "Ministerio del Interior");
});

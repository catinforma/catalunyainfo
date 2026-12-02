import assert from "node:assert/strict";
import test from "node:test";

import { STRIKE_NEWS } from "@/lib/content/batch02/strike-news";
import { LOCALES } from "@/lib/i18n/config";
import { checkHeadline, namedPlace, namesDate } from "@/lib/seo/headline-rule";
import { NEWS_INDEX_MIN_PIECES, isServicePiece, newsIndexIndexable, servicePieceCount, type NewsSummary } from "@/lib/seo/news-section";

/**
 * Plan 15.4 and 15.2 (1 Dec 2026): the news section's headline rule
 * (lib/seo/headline-rule.ts) and the index's open-to-Google rule
 * (lib/seo/news-section.ts).
 */

test("literal service headlines pass in the three languages", () => {
  for (const headline of [
    "Vaga de Renfe el 15 de desembre: serveis mínims a Rodalies",
    "Huelga de Renfe el 15 de diciembre: servicios mínimos en Rodalies",
    "Renfe strike on December 15: minimum services on Rodalies",
    "Vaga general a Catalunya: què funciona",
    "Huelga general en España: qué servicios funcionan",
    "Metro strike in Barcelona: minimum services",
    "Serveis mínims de l'1 d'abril a l'Hospitalet de Llobregat",
    "Servicios mínimos del 3 al 5 de diciembre",
    "Talls de trànsit el 15/12 a Girona",
    "Festius locals 2027 a Sant Cugat del Vallès",
  ]) {
    const check = checkHeadline(headline);
    assert.ok(check.ok, `${headline}: ${check.problems.join(", ")}`);
  }
});

test("exclamation marks fail", () => {
  assert.deepEqual(checkHeadline("Vaga de Renfe el 15 de desembre!").problems, ["exclamation"]);
  assert.deepEqual(checkHeadline("¡Huelga en Barcelona el 15 de diciembre").problems, ["exclamation"]);
});

test("hype words fail, whatever the language of the headline", () => {
  for (const [headline, word] of [
    ["Caos a Rodalies el 15 de desembre", "caos"],
    ["Increíble huelga en Barcelona", "increíble"],
    ["You won't believe the Barcelona strike", "you won't believe"],
    ["ÚLTIMA HORA: vaga a Catalunya", "última hora"],
    ["Atenció: vaga de metro a Barcelona el 3 de desembre", "atenció"],
    ["Esto es lo que pasa en Madrid el 15 de diciembre", "esto es lo que"],
    ["Shocking strike in Spain", "shocking"],
  ] as const) {
    const check = checkHeadline(headline);
    assert.ok(check.problems.includes("hype"), `${headline} should fail`);
    assert.ok(check.hype.includes(word), `${headline}: ${word} found (${check.hype.join(", ")})`);
  }
  // Whole words only: "caos" is not in "Caoscat", "ojo" not in "rojo", "secret" not in "secretaria".
  assert.deepEqual(checkHeadline("Carril rojo en Madrid").hype, []);
  assert.deepEqual(checkHeadline("Secretaria de Mobilitat: vaga a Catalunya").hype, []);
});

test("a headline names a date or a place", () => {
  assert.deepEqual(checkHeadline("Vaga de Renfe: serveis mínims").problems, ["no-date-or-place"]);
  assert.deepEqual(checkHeadline("Minimum services for the rail strike").problems, ["no-date-or-place"]);
  assert.ok(namesDate("Vaga el 15 de desembre"));
  assert.ok(namesDate("Strike on 15th of December"));
  assert.ok(namesDate("Strike on December 15"));
  assert.ok(namesDate("Huelga el 15 diciembre"));
  assert.ok(namesDate("Vaga el 15/12"));
  assert.equal(namesDate("Vaga de 24 hores"), false);
  assert.equal(namesDate("Servicios mínimos del 90 %"), false);
  assert.equal(namedPlace("Vaga a Badalona"), "Badalona");
  assert.equal(namedPlace("Huelga en el País Vasco"), "País Vasco");
  assert.equal(namedPlace("Strike in Seville"), null, "Sevilla is the name in the city list, not Seville");
  assert.equal(namedPlace("Huelga en Sevilla"), "Sevilla");
  // Case-sensitive: the common noun "sort" is not the town of Sort.
  assert.equal(namedPlace("Bus strike: what to sort out"), null);
});

test("every news piece in the repo has literal headlines (title and SEO title, three languages)", () => {
  for (const piece of STRIKE_NEWS) {
    for (const locale of LOCALES) {
      for (const headline of [piece.title[locale], piece.seoTitle[locale]]) {
        const check = checkHeadline(headline);
        assert.ok(check.ok, `${piece.entryKey} ${locale} "${headline}": ${check.problems.join(", ")} ${check.hype.join(", ")}`);
      }
    }
  }
});

const piece = (overrides: Partial<NewsSummary> = {}): NewsSummary => ({
  type: "news",
  title: "Vaga de Renfe el 15 de desembre: serveis mínims a Rodalies",
  publishedAt: new Date("2026-12-10T07:30:00Z"),
  authorName: null,
  ...overrides,
});

test("the news index opens to Google only from the minimum of dated, signed pieces with literal headlines", () => {
  assert.equal(NEWS_INDEX_MIN_PIECES, 5);
  assert.ok(isServicePiece(piece()), "a news entry is signed by the site's author even without authorName");
  assert.equal(isServicePiece(piece({ publishedAt: null })), false, "undated");
  assert.equal(isServicePiece(piece({ title: "Caos a Rodalies el 15 de desembre!" })), false, "clickbait headline");
  assert.equal(isServicePiece(piece({ type: "guide" })), false, "not a news entry");

  assert.equal(newsIndexIndexable([]), false);
  const four = Array.from({ length: 4 }, () => piece());
  assert.equal(newsIndexIndexable(four), false);
  assert.equal(newsIndexIndexable([...four, piece({ title: "Caos a Rodalies!" })]), false, "a failing piece does not count");
  assert.equal(servicePieceCount([...four, piece()]), 5);
  assert.ok(newsIndexIndexable([...four, piece()]));
});

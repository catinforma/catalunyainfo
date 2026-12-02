import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { STRIKES_FOLD, buildStrikesBody } from "../src/lib/content/batch02/strikes.ts";
import { SPAIN_FOLD, buildStrikesSpainBody } from "../src/lib/content/batch02/strikes-spain.ts";
import { PAST_STRIKES_ID } from "../src/lib/content/batch02/shared.ts";
import { bodySchema, parseBody, tableOfContents, type Block } from "../src/lib/content/blocks.ts";
import { faqSchema } from "../src/lib/seo/jsonld.ts";
import { TOWN_FOLDS } from "../src/lib/programmatic/holidays/folds.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";

/**
 * Lot 33B (3 Dec 2026, docs/SEO_EXPERIMENTS.md): the long entry pages fold their archives and reference sections into
 * closed <details> (blocks.ts `foldStart`/`foldEnd`, components/Fold.tsx), keep every word in the HTML, never hide
 * the answer, never put an ad or an onward box inside a closed fold, and list a fold once in the page index.
 */

const read = (rel: string) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

/** [start, end] index pairs of the folds in a body; every start has its end. */
function folds(blocks: readonly Block[]): [number, number][] {
  const out: [number, number][] = [];
  let open = -1;
  blocks.forEach((block, i) => {
    if (block.type === "foldStart") {
      assert.equal(open, -1, `nested fold at ${i}`);
      open = i;
    } else if (block.type === "foldEnd") {
      assert.notEqual(open, -1, `foldEnd without start at ${i}`);
      out.push([open, i]);
      open = -1;
    }
  });
  assert.equal(open, -1, "unclosed fold");
  return out;
}
const inFold = (blocks: readonly Block[], index: number) => folds(blocks).some(([a, b]) => index > a && index < b);
const headingAt = (blocks: readonly Block[], test: (text: string, id?: string) => boolean) =>
  blocks.findIndex((b) => b.type === "heading" && test(b.text, (b as { id?: string }).id));

test("the fold markers are part of the schema, survive a database round trip and add their summary to the index", () => {
  const body = [
    { type: "heading", level: 2, text: "Open" },
    { type: "foldStart", summary: "Archive", id: "archive" },
    { type: "heading", level: 2, text: "Hidden" },
    { type: "paragraph", text: "x" },
    { type: "foldEnd" },
    { type: "heading", level: 2, text: "After" },
  ];
  assert.ok(bodySchema.safeParse(body).success);
  const parsed = parseBody(JSON.parse(JSON.stringify(body)));
  assert.equal(parsed.length, body.length);
  assert.deepEqual(
    tableOfContents(parsed).map((item) => item.text),
    ["Open", "Archive", "After"],
  );
  // A fold without an id is not in the index; its headings are not either.
  const noId = parseBody(body.map((b) => (b.type === "foldStart" ? { type: "foldStart", summary: "Archive" } : b)));
  assert.deepEqual(tableOfContents(noId).map((item) => item.text), ["Open", "After"]);
});

test("Catalan strike hub: the archive, the legal background and the general questions fold; the answer stays open", () => {
  for (const locale of LOCALES) {
    const blocks = buildStrikesBody(locale);
    const pairs = folds(blocks);
    assert.ok(pairs.length >= 2, `${locale}: ${pairs.length} folds`);
    // Open: the tomorrow answer, the day by day, the strikes ahead, the past heading, travel and families.
    const tomorrow = headingAt(blocks, (_t, id) => id === "vaga-dema" || id === "huelga-manana" || id === "strike-tomorrow");
    assert.ok(tomorrow >= 0 && !inFold(blocks, tomorrow), `${locale}: tomorrow heading open`);
    const days = headingAt(blocks, (_t, id) => id === "dia-a-dia");
    assert.ok(days >= 0 && !inFold(blocks, days), `${locale}: day by day open`);
    const past = headingAt(blocks, (_t, id) => id === PAST_STRIKES_ID[locale]);
    if (past >= 0) {
      assert.ok(!inFold(blocks, past), `${locale}: past heading open`);
      // Its table and every past strike's details are folded, under a summary naming the count.
      const start = blocks.findIndex((b, i) => i > past && b.type === "foldStart");
      const end = blocks.findIndex((b, i) => i > start && b.type === "foldEnd");
      const inside = blocks.slice(start + 1, end);
      assert.ok(inside.some((b) => b.type === "table"), `${locale}: past table folded`);
      const h3s = inside.filter((b) => b.type === "heading" && b.level === 3).length;
      assert.ok(h3s >= 1, `${locale}: past details folded`);
      assert.match((blocks[start] as { summary: string }).summary, new RegExp(String(h3s)));
    }
    const reference = blocks.findIndex((b) => b.type === "foldStart" && (b as { id?: string }).id === STRIKES_FOLD[locale].referenceId);
    assert.ok(reference > 0, `${locale}: reference fold`);
    // The index lists the reference fold once and none of the headings inside it.
    const toc = tableOfContents(blocks).filter((item) => item.level === 2).map((item) => item.text);
    assert.ok(toc.includes(STRIKES_FOLD[locale].reference), `${locale}: fold in the index`);
    const hidden = blocks.slice(reference, blocks.findIndex((b, i) => i > reference && b.type === "foldEnd")).filter((b) => b.type === "heading" && b.level === 2);
    for (const h of hidden) assert.ok(!toc.includes((h as { text: string }).text), `${locale}: "${(h as { text: string }).text}" listed`);
    // Every question is still in the FAQ markup, the dated ones open and first.
    const faqs = blocks.map((b, i) => [b, i] as const).filter(([b]) => b.type === "faq");
    assert.equal(faqs.length, 2, locale);
    assert.ok(!inFold(blocks, faqs[0]![1]) && inFold(blocks, faqs[1]![1]), `${locale}: dated FAQ open, general folded`);
    const all = faqs.flatMap(([b]) => (b as { items: unknown[] }).items);
    assert.equal((faqSchema(blocks) as { mainEntity: unknown[] }).mainEntity.length, all.length, locale);
    // The stored "keep reading" list is never folded (the box replaces it in place).
    const related = blocks.findIndex((b, i) => b.type === "list" && blocks[i - 1]?.type === "heading" && i === blocks.length - 1);
    if (related >= 0) assert.ok(!inFold(blocks, related), `${locale}: related list open`);
  }
});

test("Spain strike hub: the index tables, the called-off list, the archive and the law fold under visible headings", () => {
  for (const locale of LOCALES) {
    const blocks = buildStrikesSpainBody(locale);
    const pairs = folds(blocks);
    assert.ok(pairs.length >= 3, `${locale}: ${pairs.length} folds`);
    const past = headingAt(blocks, (_t, id) => id === PAST_STRIKES_ID[locale]);
    assert.ok(past >= 0 && !inFold(blocks, past), `${locale}: past heading open`);
    const law = blocks.findIndex((b) => b.type === "foldStart" && (b as { summary: string }).summary === SPAIN_FOLD[locale].law);
    assert.ok(law > 0 && blocks[law - 1]?.type === "heading", `${locale}: the law folds under its heading`);
    // Row ids of the index tables survive inside the fold (the jump line at the top links them; OpenFoldOnHash opens it).
    const rowIds = blocks.filter((b) => b.type === "table" && (b as { rowIds?: string[] }).rowIds).length;
    if (rowIds > 0) assert.ok(blocks.some((b, i) => b.type === "table" && (b as { rowIds?: string[] }).rowIds && inFold(blocks, i)), locale);
    // The week, the calendar and the per-strike sections are never folded.
    for (const [i, b] of blocks.entries()) {
      if (b.type === "heading" && b.level === 2) assert.ok(!inFold(blocks, i), `${locale}: H2 "${b.text}" hidden in a fold`);
    }
  }
});

test("the renderer groups a fold into one <details>, lifts any insert out of it, and no second .ci-prose", () => {
  const renderer = read("src/components/blocks/BlockRenderer.tsx");
  assert.match(renderer, /block\.type === "foldStart"/);
  assert.match(renderer, /lifted\.push\(<Fragment key=\{`lift-\$\{i\}`\}>\{here\.nodes\}<\/Fragment>\)/);
  assert.match(renderer, /<Fold summary=\{block\.summary\} id=\{block\.id\}>/);
  const fold = read("src/components/Fold.tsx");
  assert.match(fold, /<details/);
  assert.match(fold, /<summary className="min-h-11/);
  assert.doesNotMatch(fold, /className="[^"]*ci-prose/);
  assert.doesNotMatch(fold, /"use client"/);
  const opener = read("src/components/OpenFoldOnHash.tsx");
  assert.match(opener, /"use client"/);
  assert.match(opener, /closest\("details"\)/);
  assert.match(opener, /hashchange/);
});

test("long source lists show five and fold the rest, numbered on", () => {
  for (const file of ["src/components/pages/EntryArticle.tsx", "src/components/programmatic/holidays/parts.tsx"]) {
    const src = read(file);
    assert.match(src, /<Fold key="more"/, file);
    assert.match(src, /counterReset: `source \$\{(?:sourcesShown|shown)\}`/, file);
  }
});

test("holiday town pages: the lists and explanations fold, the answers stay open, the quick links are a short index", () => {
  const muni = read("src/components/programmatic/holidays/MunicipalityPage.tsx");
  const en = read("src/components/programmatic/holidays/EnglishTownPage.tsx");
  for (const src of [muni, en]) {
    assert.match(src, /TOWN_FOLDS\.?\[?[a-z"]*\]?\.?shops\(m\.shops\.length\)/);
    assert.match(src, /faqMore\(/);
    assert.match(src, /siblings\(/);
    // The tables stay open.
    assert.doesNotMatch(src, /<Fold[^>]*>\s*<HolidayTable/);
  }
  assert.match(muni, /<Fold summary=\{TOWN_FOLDS\[locale\]\.dates\}/);
  assert.match(muni, /<Fold summary=\{TOWN_FOLDS\[locale\]\.meaning\}>/);
  // Every anchor of the short index is a section of the page.
  for (const id of ["avui", "festius-2027", "botigues", "preguntes"]) assert.match(muni, new RegExp(`id="${id}"`), id);
  for (const id of ["today", "holidays-2027", "what-closes", "faq"]) assert.match(en, new RegExp(`id="${id}"`), id);
  const parts = read("src/components/programmatic/holidays/parts.tsx");
  assert.match(parts, /href=\{`#\$\{ids\.y2027\}`\}/);
  for (const locale of ["ca", "es", "en"] as const) {
    const t = TOWN_FOLDS[locale];
    for (const n of [0, 1, 2, 14]) assert.ok(t.shops(n).length > 5 && t.faqMore(n).length > 5 && t.siblings(n).length > 5, `${locale} ${n}`);
    assert.doesNotMatch(t.shops(1) + t.faqMore(1) + t.siblings(1), /\b1\b/, `${locale}: no "1 days"`);
  }
});

test("answer-first pages end on the keep-reading box: no category cards after it; the strike hubs offer 'is tomorrow a holiday?'", () => {
  const entry = read("src/components/pages/EntryArticle.tsx");
  assert.match(entry, /entry\.related\.length > 0 && !\(answerFirst && onwardInsert\)/);
  assert.match(entry, /\(ret && !returnInSummary \? ret\.links : \[\]\)/);
  const cr = read("src/lib/engagement/continue-reading.ts");
  assert.match(cr, /b\("strikes", locale\), b\("holidayToday", locale\), b\("strikesSpain", locale\)/);
});

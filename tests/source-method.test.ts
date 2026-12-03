import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { SOURCE_METHOD_HEADING, sourceMethodPlainText, sourceMethodView } from "@/lib/content/source-method";
import { siteAuthorPolicyBlocks } from "@/lib/content/author";
import { PAGES } from "@/lib/content/pages/publish";
import { LOCALES } from "@/lib/i18n/config";
import { legalPath } from "@/lib/i18n/routes";
import { CALCULATOR_IDS } from "@/lib/programmatic/calculators/paths";
import { CALC_SOURCE_METHOD, CALCULATORS_WITHOUT_RULE } from "@/lib/programmatic/calculators/source-method";
import { IPC_SNAPSHOT } from "@/lib/programmatic/ipc/data";
import { B2_PATHS } from "@/lib/content/batch02/shared";
import { electionGuideSourceMethod, electionSourceMethod, isOfficialUrl } from "@/lib/programmatic/elections/source-method";

// PLA-10K 0.6-0.7 (1 Dec 2026): every calculator and election page shows a
// "Font i mètode" block (official source, rule, date checked, maintainer,
// method) near its result; the trust pages explain data collection, AI use
// and corrections; the author page links the editorial policy and method.

const OFFICIAL = /(^|\.)(boe\.es|gob\.es|gencat\.cat|seg-social\.es|sepe\.es|ine\.es|bde\.es|tesoro\.es|imserso\.es|dgt\.es|juntadeandalucia\.es|comunidad\.madrid|gva\.es|idescat\.cat|transparenciacatalunya\.cat)$/;
const official = (href: string) => OFFICIAL.test(new URL(href).hostname);
// The real date (3 Dec 2026: was a fixed "2026-12-01", which rejected every re-read made after it).
const TODAY = new Date().toISOString().slice(0, 10);

test("every calculator has a source block with at least one official link, in each language", () => {
  assert.deepEqual(Object.keys(CALC_SOURCE_METHOD).sort(), [...CALCULATOR_IDS].sort());
  for (const id of CALCULATOR_IDS) {
    const spec = CALC_SOURCE_METHOD[id];
    for (const locale of LOCALES) {
      const view = sourceMethodView(spec, locale);
      assert.equal(view.heading, SOURCE_METHOD_HEADING[locale]);
      assert.ok(view.sources.links.some((l) => official(l.href)), `${id}/${locale}: no official source link`);
      for (const r of view.rules?.items ?? []) assert.ok(official(r.href), `${id}/${locale}: rule ${r.text} not on an official site`);
      if (view.method.simulator) assert.ok(official(view.method.simulator.link.href), `${id}/${locale}: simulator`);
      assert.match(view.maintainer.href, new RegExp(`^/${locale}/`));
      assert.deepEqual(view.more.map((l) => l.href), [legalPath("editorial-policy", locale), legalPath("sources", locale)]);
      const text = sourceMethodPlainText(view);
      if (spec.kind === "calculator") assert.match(text, { ca: /no vinculant/, es: /no vinculante/, en: /not binding/ }[locale], `${id}/${locale}`);
    }
    // Never a date made up for the block: the page's own read date, in the past.
    if (spec.checkedOn) assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(spec.checkedOn) && spec.checkedOn <= TODAY, `${id}: ${spec.checkedOn}`);
  }
});

test("the calculators without a cited rule are the statistics pages, and every calculator prints a checked date", () => {
  assert.deepEqual([...CALCULATORS_WITHOUT_RULE].sort(), ["average-salary", "ipc"]);
  const undated = CALCULATOR_IDS.filter((id) => !CALC_SOURCE_METHOD[id].checkedOn);
  assert.deepEqual(undated, [], "every calculator prints its read date");
  // PLA-10K 6.4 (1 Dec 2026): IPC's is the committed snapshot's read day, and the page swaps in the render day when the INE answered.
  assert.equal(CALC_SOURCE_METHOD.ipc.checkedOn, IPC_SNAPSHOT.asOf);
  assert.match(readFileSync("src/components/programmatic/ipc/IpcPage.tsx", "utf8"), /checkedOn: live \? data\.today : data\.snapshotAsOf/);
});

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".tsx") ? [p] : [];
  });

test("every calculator page renders the block", () => {
  const files = walk("src/components/programmatic");
  const rendered = new Set<string>();
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/<SourceMethod spec=\{(?:\{ \.\.\.)?calcSourceMethod\("([a-z0-9-]+)"\)/g)) rendered.add(m[1]!);
    // The regional inheritance and gift tax bodies render one block per community, from rules.calculatorId.
    if (/<SourceMethod spec=\{calcSourceMethod\(rules\.calculatorId\)\}/.test(src)) {
      if (file.endsWith("RegionalInheritanceTaxBody.tsx")) ["inheritance-tax-madrid", "inheritance-tax-andalucia", "inheritance-tax-valencia"].forEach((id) => rendered.add(id));
      if (file.endsWith("GiftTaxBody.tsx")) ["gift-tax-catalonia", "gift-tax-madrid", "gift-tax-andalucia", "gift-tax-valencia"].forEach((id) => rendered.add(id));
    }
  }
  assert.deepEqual([...rendered].sort(), [...CALCULATOR_IDS].sort());
});

test("election hub, comarca and town pages render the block, with official sources and the LOREG", () => {
  for (const file of ["ElectionsHubPage.tsx", "ElectionsComarcaPage.tsx", "ElectionResultsPage.tsx"]) {
    assert.match(readFileSync(`src/components/programmatic/${file}`, "utf8"), /<SourceMethod spec=\{electionSourceMethod\(/, file);
  }
  const spec = electionSourceMethod("2026-10-30");
  for (const locale of LOCALES) {
    const view = sourceMethodView(spec, locale);
    assert.ok(view.sources.links.length >= 2 && view.sources.links.every((l) => official(l.href)), locale);
    assert.ok(view.sources.links.some((l) => l.href.startsWith(`https://infoelectoral.interior.gob.es/${locale}/`)), `${locale}: Interior in the reader's language`);
    assert.ok(view.rules?.items.some((r) => r.id === "BOE-A-1985-11672"), "LOREG");
    assert.equal(view.checked?.iso, "2026-10-30");
    assert.match(sourceMethodPlainText(view), { ca: /juntes electorals/, es: /juntas electorales/, en: /electoral boards/ }[locale]);
  }
});

test("election guides get the block from their own official sources and verification date; other entries do not", () => {
  assert.match(readFileSync("src/components/pages/EntryArticle.tsx", "utf8"), /electionGuideSourceMethod\(entry\)/);
  const sources = [
    { name: "Ley Orgánica 5/1985", publisher: "BOE", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672" },
    { name: "A newspaper", publisher: null, url: "https://example.com/news" },
  ];
  for (const locale of LOCALES) {
    const spec = electionGuideSourceMethod({ href: `/${locale}/${B2_PATHS.voting[locale]}/`, sources, lastVerifiedAt: new Date("2026-11-20T10:00:00Z") });
    assert.ok(spec, locale);
    assert.equal(spec.checkedOn, "2026-11-20");
    assert.deepEqual(spec.sources.map((s) => s.url), [sources[0]!.url], "only official sources");
    assert.equal(spec.rules.length, 2, "29N guide: LOREG and RD 806/2026");
    assert.equal(electionGuideSourceMethod({ href: `/${locale}/${B2_PATHS.foreignVote[locale]}/`, sources, lastVerifiedAt: null })?.rules.length, 1);
    assert.equal(electionGuideSourceMethod({ href: `/${locale}/${B2_PATHS.ski[locale]}/`, sources, lastVerifiedAt: null }), null);
  }
  assert.ok(isOfficialUrl("https://sede.agenciatributaria.gob.es/x"));
  assert.ok(!isOfficialUrl("https://boe.es.example.com/"));
});

const pageText = (key: string, locale: (typeof LOCALES)[number]) => JSON.stringify(PAGES.find((p) => p.key === key)!.copy[locale].blocks);

test("about and editorial policy explain data collection, AI use and corrections; contact says who reads", () => {
  for (const locale of LOCALES) {
    const about = pageText("page-about", locale);
    assert.match(about, { ca: /D'on surten les dades/, es: /De dónde salen los datos/, en: /Where the data comes from/ }[locale]);
    assert.match(about, { ca: /proves automàtiques/, es: /pruebas automáticas/, en: /automated tests/ }[locale]);
    assert.match(about, { ca: /assistents d'IA/, es: /asistentes de IA/, en: /AI assistants/ }[locale]);
    assert.ok(about.includes(legalPath("corrections", locale)), `${locale}: about links corrections`);

    const editorial = pageText("page-editorial-policy", locale);
    assert.match(editorial, { ca: /"Eleccions"/, es: /"Elecciones"/, en: /"Elections"/ }[locale]);
    assert.match(editorial, { ca: /Font i mètode/, es: /Fuente y método/, en: /Source and method/ }[locale]);
    assert.ok(editorial.includes(legalPath("corrections", locale)));

    const corrections = pageText("page-corrections", locale);
    assert.match(corrections, { ca: /calculadora o en una pàgina electoral/, es: /calculadora o en una página electoral/, en: /calculator or an election page/ }[locale]);

    const contact = pageText("page-contact", locale);
    assert.match(contact, /Martí Aguilera/);
    assert.ok(contact.includes(legalPath("editorial-policy", locale)), `${locale}: contact links the editorial policy`);
  }
});

test("the author page links the editorial policy, the sources methodology and corrections", () => {
  for (const locale of LOCALES) {
    const text = JSON.stringify(siteAuthorPolicyBlocks(locale));
    for (const key of ["editorial-policy", "sources", "corrections"] as const) assert.ok(text.includes(`](${legalPath(key, locale)})`), `${locale}: ${key}`);
  }
});

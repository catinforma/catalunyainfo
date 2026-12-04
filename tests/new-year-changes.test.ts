import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { bodySchema, bodyToPlainText, wordCount, type Block } from "../src/lib/content/blocks.ts";
import {
  NEW_YEAR_CHANGES,
  NEW_YEAR_CHANGES_GUIDE,
  NEW_YEAR_CHANGES_SOURCES,
  PENDING_ROWS,
  PENSION_STATUS,
  buildNewYearChangesBody,
  doneRows,
  pendingRows,
  pensionLine,
  ymText,
} from "../src/lib/content/batch02/new-year-changes.ts";
import { NEW_YEAR } from "../src/lib/content/batch02/new-year.ts";
import { PAY_DATES } from "../src/lib/content/batch02/pay-dates.ts";
import { B2_PATHS, B2_TITLES, b2href } from "../src/lib/content/batch02/shared.ts";
import { IMAGES } from "../src/lib/content/images.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";
import { IRPF_SMI_DEDUCTION_2027, MEI_2027, PENDING } from "../src/lib/programmatic/calculators/year-2027.ts";
import { phaseInRow } from "../src/lib/programmatic/retirement-age/rules.ts";
import { OFFICIAL_2027 as SMI_2027 } from "../src/lib/programmatic/smi/rules.ts";

const today = new Date().toISOString().slice(0, 10);
const N = NEW_YEAR_CHANGES;
const G = NEW_YEAR_CHANGES_GUIDE;
const json = (locale: Locale) => JSON.stringify(G.editions[locale].blocks);
const text = (locale: Locale) => bodyToPlainText(G.editions[locale].blocks);
const leadOf = (locale: Locale) => (G.editions[locale].blocks[0] as { text: string }).text;
const links = (locale: Locale) => [...json(locale).matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]!);
const tables = (locale: Locale) => (G.editions[locale].blocks as Block[]).filter((b) => b.type === "table") as unknown as { rows: string[][]; headers: string[] }[];

test("new-year changes: the figures come from the modules that hold them to the BOE", () => {
  assert.equal(SMI_2027?.monthly, 1286);
  assert.equal(SMI_2027?.annual, 18004);
  assert.equal(IRPF_SMI_DEDUCTION_2027.full, 1033.58);
  assert.equal(IRPF_SMI_DEDUCTION_2027.endBelow, 23171.89);
  assert.deepEqual(MEI_2027, { total: 1, employer: 0.83, worker: 0.17 });
  assert.deepEqual(phaseInRow(2027).age, { y: 67, m: 0 });
  assert.deepEqual(phaseInRow(2027).threshold, { y: 38, m: 6 });
  // RDL 43/2026 art. 2 (LIRPF 101.11.a, RIRPF 109.2) and RDL 45/2026, as quoted in the module.
  assert.equal(N.rdl43.instalmentRate2027, 19);
  assert.equal(N.rdl43.instalmentRateGeneral, 20);
  assert.equal(N.rdl43.reducedBelowTurnover, 250_000);
  assert.equal(N.rdl43.exemptBelowTurnover, 85_000);
  assert.equal(N.rdl45.generalPassDiscount, 20);
  // LGSS DT 9.ª: 50 % at 15 years (art. 210.1) + 248 months at 0,19 + 16 at 0,18 = 100 % at 37 years (2026: 49 at 0,21 + 209 at 0,19).
  const pts2027 = Math.round((248 * 0.19 + 16 * 0.18) * 100) / 100;
  const pts2026 = Math.round((49 * 0.21 + 209 * 0.19) * 100) / 100;
  assert.equal(pts2027, 50);
  assert.equal(pts2026, 50);
  assert.deepEqual(N.fullPensionYears[2027], { y: 15 + Math.floor((248 + 16) / 12), m: (248 + 16) % 12 });
  assert.deepEqual(N.fullPensionYears[2026], { y: 15 + Math.floor((49 + 209) / 12), m: (49 + 209) % 12 });
  assert.equal(ymText({ y: 38, m: 6 }, "ca"), "38 anys i 6 mesos");
  assert.equal(ymText({ y: 67, m: 0 }, "es"), "67 años");
});

test("new-year changes: three editions render, valid, same shape, year-free paths, meta within limits", () => {
  assert.equal(G.key, "newYearChanges");
  const shape = (locale: Locale) => (G.editions[locale].blocks as Block[]).map((b) => b.type).join(",");
  for (const locale of LOCALES) {
    const edition = G.editions[locale];
    assert.equal(edition.path, B2_PATHS.newYearChanges[locale]);
    assert.ok(edition.path.startsWith(locale === "ca" ? "guies/" : locale === "es" ? "guias/" : "guides/"));
    assert.doesNotMatch(edition.path, /\d{4}/, "no year in the path: the page rolls to the next 1 January");
    assert.ok(B2_TITLES.newYearChanges[locale].length > 20);
    const parsed = bodySchema.safeParse(edition.blocks);
    assert.ok(parsed.success, `${locale}: ${JSON.stringify(parsed.error?.issues?.slice(0, 2))}`);
    assert.ok(wordCount(text(locale)) > 900, `${locale}: ${wordCount(text(locale))} words`);
    assert.equal(shape(locale), shape("es"));
    assert.deepEqual(buildNewYearChangesBody(locale), edition.blocks);
    assert.ok(edition.seoTitle.length > 10 && edition.seoTitle.length <= 65, `${locale} seoTitle ${edition.seoTitle.length}`);
    assert.ok(edition.seoDescription.length > 60 && edition.seoDescription.length <= 165, `${locale} description ${edition.seoDescription.length}`);
    assert.match(edition.title, /2027/);
    assert.match(edition.seoDescription, locale === "en" ? /€1,286/ : /1\.286 €/);
  }
  assert.deepEqual(
    LOCALES.map((l) => b2href("newYearChanges", l)),
    ["/ca/guies/que-canvia-1-gener-catalunya/", "/es/guias/que-cambia-1-enero-cataluna/", "/en/guides/what-changes-1-january-spain-catalonia/"],
  );
  assert.ok(IMAGES.some((image) => image.key === G.heroKey));
});

test("new-year changes: the answer is in the lead (SMI, retirement age, IRPF, pensions, counts, read dates)", () => {
  const must: Record<Locale, RegExp[]> = {
    ca: [/1\.286 € al mes/, /67 anys/, /38 anys i 6 mesos/, /23\.171,89 €/, /els 10 canvis ja publicats/, /4 de desembre de 2026/],
    es: [/1\.286 € al mes/, /67 años/, /38 años y 6 meses/, /23\.171,89 €/, /los 10 cambios ya publicados/, /4 de diciembre de 2026/],
    en: [/€1,286 a month/, /67 years/, /38 years and 6 months/, /€23,171\.89/, /the 10 changes already published/, /4 December 2026/],
  };
  for (const locale of LOCALES) {
    for (const re of must[locale]) assert.match(leadOf(locale), re, `${locale}: ${re}`);
    assert.ok(leadOf(locale).includes(pensionLine(locale).figure), `${locale}: the pension figure is in the lead`);
  }
});

test("new-year changes: pensions are printed as the pensions calculator has them, never as a settled figure before the BOE", () => {
  assert.ok(PENSION_STATUS, "the INE snapshot has CPI months");
  if (PENSION_STATUS!.kind !== "official") {
    for (const locale of LOCALES) {
      const line = pensionLine(locale);
      if (PENSION_STATUS!.kind !== "final") assert.match(line.figure, /provisional/);
      assert.match(line.note, /BOE/);
      assert.match(leadOf(locale), /BOE/);
    }
  }
  // A made-up official state reads as official, with no "still to confirm".
  const official = { ...PENSION_STATUS!, kind: "official" as const, percent: 3.5, official: { percent: 3.5, norm: "Real Decreto-ley 1/2027", boeId: "BOE-A-2027-1", published: "2027-01-01", url: "https://www.boe.es/", minimums: null, pncAnnual: null } };
  assert.equal(pensionLine("es", official).figure, "+3,5 %");
  assert.match(pensionLine("ca", official).note, /BOE de l'1 de gener de 2027/);
});

test("new-year changes: the official table has one row per change with a rule link; the pending table prints no 2027 figure", () => {
  for (const locale of LOCALES) {
    const [done, pending] = tables(locale);
    assert.equal(done!.rows.length, doneRows(locale).length);
    assert.equal(done!.rows.length, 10);
    for (const row of done!.rows) {
      assert.equal(row.length, 5);
      assert.match(row[3]!, /\]\(https:\/\/www\.boe\.es\/|LGSS/, `${locale}: ${row[0]} names its rule`);
      assert.match(row[4]!, /\]\(\/(ca|es|en)\//, `${locale}: ${row[0]} links a tool or guide`);
    }
    assert.equal(pending!.rows.length, pendingRows(locale).length);
    assert.equal(pending!.rows.length, 1 + PENDING_ROWS.length + 2);
    // The rows reused from the calculators' layer: each item is still pending there (or this page would print a stale "pending").
    for (const { id } of PENDING_ROWS) assert.ok(PENDING[id].recheckBy >= N.asOf, `${id} is still pending in year-2027.ts`);
    // Nothing in the pending table is a 2027 euro amount: euro figures there are 2026's or the RD 897/2017 floor.
    for (const row of pending!.rows.slice(1)) assert.doesNotMatch(row.join(" "), /2027[^.]*\d+[.,]\d+ ?€ al (mes|any)|€\d.* in 2027/, `${locale}: ${row[0]}`);
  }
});

test("new-year changes: Verifactu, rent and tourist tax are told as what does NOT change on 1 January", () => {
  const re: Record<Locale, RegExp[]> = {
    ca: [/Verifactu no comença l'1 de gener de 2027/, /límit del 2 %/, /fins al 31 de desembre de 2027/, /a partir de l'1 d'abril/],
    es: [/Verifactu no empieza el 1 de enero de 2027/, /límite del 2 %/, /hasta el 31 de diciembre de 2027/, /desde el 1 de abril/],
    en: [/Verifactu does not start on 1 January 2027/, /capped at 2 %/, /until 31 December 2027/, /from 1 April/],
  };
  for (const locale of LOCALES) for (const r of re[locale]) assert.match(text(locale), r, `${locale}: ${r}`);
});

test("new-year changes: FAQ, links in the language with a slash, calculators and the pages that link to it", () => {
  for (const locale of LOCALES) {
    assert.match(json(locale), /"type":"faq"/);
    for (const href of links(locale).filter((h) => h.startsWith("/"))) {
      assert.ok(href.startsWith(`/${locale}/`), `${locale}: ${href} crosses languages`);
      assert.match(href, /\/$/);
    }
    for (const key of ["payDates", "incomeTax", "transport", "workCalendar", "touristTax"] as const) {
      assert.ok(links(locale).includes(b2href(key, locale)), `${locale}: links ${key}`);
    }
    const target = `](${b2href("newYearChanges", locale)})`;
    assert.ok(JSON.stringify(PAY_DATES.editions[locale].blocks).includes(target), `pay dates ${locale}`);
    assert.ok(JSON.stringify(NEW_YEAR.editions[locale].blocks).includes(target), `New Year ${locale}`);
  }
  const route = readFileSync(new URL("../src/app/api/admin/publish/route.ts", import.meta.url), "utf8");
  assert.match(route, /wants\("canvis-gener-2027"\)\) published\.push\(await publishB2Article\(NEW_YEAR_CHANGES_GUIDE\)\)/);
  assert.match(route, /wants\("canvis-gener-2027-links"\)\) published\.push\(await publishB2Article\(PAY_DATES\), await publishB2Article\(NEW_YEAR\)\)/);
});

test("new-year changes: sources are https, unique and official", () => {
  const urls = NEW_YEAR_CHANGES_SOURCES.map((s) => s.url);
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) {
    assert.match(url, /^https:\/\//);
    assert.match(url, /boe\.es|seg-social\.es|agenciatributaria\.gob\.es|sepe\.es|miteco\.gob\.es|atm\.cat/, url);
  }
  assert.equal(G.verifiedAt, N.asOf);
});

test("date guard: the page is re-read on each rereadBy day (INE 15 Dec; convalidations, BOE, ATM, CNMC 29 Dec; BOE of 31 Dec 4 Jan)", () => {
  assert.ok(N.rereadBy.every((d) => d > "2026-12-04"));
  for (const day of N.rereadBy) {
    assert.ok(
      today < day || N.asOf >= day,
      `From ${day}: re-read the BOE daily summaries since ${N.asOf} (revaluation decree-law, bono social, IPREM, contribution order, ` +
        `convalidation of RDL 43/2026 and 45/2026: convalidated = ${JSON.stringify(N.convalidated)}), the INE final CPI (pension %), ` +
        `ATM fares, CNMC/MITECO tolls and the Seguridad Social/AEAT/SEPE pages; move what is out from the pending table to the official ` +
        `one (via calculators/year-2027.ts where it lives), then move NEW_YEAR_CHANGES.asOf (new-year-changes.ts) and republish \`canvis-gener-2027\`.`,
    );
  }
});

test("date guard: after 1 January the page still reads as the year's changes until it is rolled to 2028", () => {
  // The words are tense-neutral ("des de l'1 de gener de 2027"), so they hold in January; by 1 Mar 2027 the page must be
  // re-read for what came out after New Year (and, in the autumn, rolled to 1 January 2028).
  assert.ok(today < "2027-03-01" || N.asOf >= "2027-03-01", "From 1 Mar 2027: re-read the page (pending rows still pending?) and plan the 2028 roll-over (title, rows, rereadBy).");
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { CALCULATOR_USE_IDS } from "../src/lib/analytics/events.ts";
import { townHub } from "../src/lib/engagement/town-hub.ts";
import { ORDINANCE_CHECKS, ordinanceCheck } from "../src/lib/programmatic/local-taxes/checks.ts";
import { TITLE_MAX, TITLE_MIN, hubTitle, rateText, townDescription, townH1, townLead, townTitle } from "../src/lib/programmatic/local-taxes/copy.ts";
import {
  EXAMPLE_BASE,
  IVTM_MINIMUM,
  LT_2027_ORDINANCES_REREAD_BY,
  LT_AS_OF,
  SNAPSHOT,
  coefficientOf,
  hacTown,
  ibiQuota,
  ivtmAtMaximum,
  ivtmPairs,
  ltTownBySlug,
  ltTowns,
  neighbours,
  overriddenFields,
  urbanRank,
} from "../src/lib/programmatic/local-taxes/data.ts";
import { calcTowns, ltFaq } from "../src/lib/programmatic/local-taxes/page.ts";
import { LT_TOWN_SLUGS, hasLocalTaxesPage, ltHubPath, ltTownPath } from "../src/lib/programmatic/local-taxes/paths.ts";
import { ltLocaleFor, ltTownStaticParams, resolveLtTown } from "../src/lib/programmatic/local-taxes/routing.ts";
import { localTaxesPaths } from "../src/lib/programmatic/local-taxes/sitemap.ts";
import { parseProvince, parseTable } from "../scripts/local-taxes-snapshot.ts";

/**
 * Municipal taxes by town (PLA-10K 13.2, 2 Dec 2026; lib/programmatic/
 * local-taxes/): the 2027 date guard, Hisenda's file parser, the snapshot
 * against the law's limits, the ordinance checks, the calculator's maths
 * with worked examples, words, paths, routes, sitemap and registrations.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const today = () => new Date().toISOString().slice(0, 10);
const town = (slug: string) => ltTownBySlug(slug)!;

/* ------------------------------------------------------------ date guard */

test(`date guard: the 2026 figures are re-read against the 2027 ordinances by ${LT_2027_ORDINANCES_REREAD_BY}`, () => {
  assert.equal(LT_AS_OF, SNAPSHOT.readOn, "LT_AS_OF must be the snapshot's readOn");
  assert.equal(SNAPSHOT.year, 2026);
  assert.ok(
    today() < LT_2027_ORDINANCES_REREAD_BY,
    `The pages print Hisenda's 2026 rates (read ${LT_AS_OF}). From 1 Jan 2027 bills use the 2027 ordinances: read the 2027 IBI and IVTM ordinances of the 50 towns (BOPB/BOPGi/BOPLL/BOPT, CIDO), at least the seven in checks.ts; ` +
      "then either add the 2027 figures with their source and date (and change the year words, title rule permitting: docs/SEO_EXPERIMENTS.md) or say on the pages which year they show; move LT_2027_ORDINANCES_REREAD_BY, log it, deploy and publish `impostos-municipals`.",
  );
});

/* ------------------------------------------------------------ parser */

const header = `<table><tr><td>Datos 2026</td><td>IBI</td><td>I.A.E</td><td>IVTM</td><td>I.V.T.N.U.</td><td>ICIO</td></tr>
<tr><td>Cód. entidad</td></tr>
<tr><td>CCAA-Prov-Ayto</td><td>Urbana</td><td>Coef. de Actualización</td><td>Rev. Catastral</td><td>Rústica</td><td>Caract. Esp.</td><td>&lt; 8 CV</td><td>De 8 a 11,99 CV</td><td>Ciclomotor</td><td>Motocicleta &gt;1000 c.c.</td></tr>`;
// Abrera, as the 2 Dec 2026 file prints it (45 cells).
const abrera = [
  "09-08-001", "Abrera", "Barcelona", "13.227", "0,82600", "", "1997", "0,90200", "1,30000", "3,80", "2,53",
  "24,13", "65,16", "137,55", "179,22", "224,00", "166,60", "237,28", "296,60", "80,84", "159,27", "237,28", "296,60", "33,79", "55,54", "166,60", "33,79", "53,10", "166,60", "8,45", "8,45", "14,47", "28,97", "60,58", "121,16",
  "0,00", "0,00", "0,00", "0,00", "0,00", "0,00", "0,00", "0,00", "0,00", "4,00",
];
const row = (cells: string[]) => `<tr>${cells.map((c) => `<td align="right">\n ${c} </td>`).join("")}</tr>`;

test("the parser reads Hisenda's HTML table: entities, thousands, decimal commas, empty cells", () => {
  const rows = parseProvince(`${header}${row(abrera)}</table>`, "08");
  assert.equal(rows.length, 1);
  const r = rows[0]!;
  assert.equal(r.ine, "08001");
  assert.equal(r.population, 13227);
  assert.equal(r.urban, 0.826);
  assert.equal(r.revisionYear, 1997);
  assert.equal(r.rustic, 0.902);
  assert.equal(r.bice, 1.3);
  assert.deepEqual(r.iae, { max: 3.8, min: 2.53 });
  assert.deepEqual(r.ivtm.cars, [24.13, 65.16, 137.55, 179.22, 224]);
  assert.equal(r.ivtm.mopeds, 8.45);
  assert.deepEqual(r.ivtm.motorcycles, [8.45, 14.47, 28.97, 60.58, 121.16]);
  assert.equal(r.icio, 4);
  assert.ok(r.plusvalia.every((x) => x === 0));
  assert.equal(parseTable("<tr><td>&lt; 8 CV</td></tr>")[0]![0], "< 8 CV");
});

test("the parser refuses a changed layout, a short row or another province's code", () => {
  assert.throws(() => parseProvince(`${header.replace("Rev. Catastral", "Revisión")}${row(abrera)}`, "08"), /Rev\. Catastral/);
  assert.throws(() => parseProvince(`${header}${row(abrera.slice(0, 44))}`, "08"), /44 cells/);
  assert.throws(() => parseProvince(`${header}${row(abrera)}`, "17"), /unexpected code/);
  assert.throws(() => parseProvince(`${header.replace("Datos 2026", "Datos 2025")}${row(abrera)}`, "08"), /Datos 2026/);
});

/* ------------------------------------------------------------ snapshot */

test("the snapshot: 50 towns, largest first, the slugs of paths.ts, from Hisenda's 2026 file", () => {
  assert.equal(SNAPSHOT.schema, 1);
  assert.equal(SNAPSHOT.towns.length, 50);
  assert.deepEqual(SNAPSHOT.towns.map((t) => t.slug), [...LT_TOWN_SLUGS]);
  assert.match(SNAPSHOT.source.download, /^https:\/\/serviciostelematicosext\.hacienda\.gob\.es\/SGFAL\/ConsultaTipos\/aspx\/ImpuestosExcel\.aspx\?provincia=NN&anosel=2026$/);
  assert.equal(SNAPSHOT.catalonia.count, 916);
  assert.deepEqual(Object.keys(SNAPSHOT.provinces).sort(), ["08", "17", "25", "43"]);
  for (const t of SNAPSHOT.towns) {
    assert.match(t.ine, /^(08|17|25|43)\d{3}$/);
    assert.equal(t.province, t.ine.slice(0, 2));
    assert.ok(SNAPSHOT.comarques[t.comarca], `${t.slug}: no mean for ${t.comarca}`);
  }
});

test("every figure is within the law: IBI art. 72, IVTM art. 95 (≤ 2 × the minimum), ICIO art. 102.3, IAE art. 87", () => {
  for (const t of ltTowns()) {
    // 1,10 % plus the art. 72.3 points (up to 0,20 for urban property).
    assert.ok(t.ibi.urban >= 0.4 && t.ibi.urban <= 1.3, `${t.slug} urban ${t.ibi.urban}`);
    assert.ok(t.ibi.rustic >= 0.3 && t.ibi.rustic <= 1.22, `${t.slug} rustic ${t.ibi.rustic}`);
    if (t.ibi.bice !== null) assert.ok(t.ibi.bice >= 0.4 && t.ibi.bice <= 1.3, `${t.slug} bice ${t.ibi.bice}`);
    for (const [q, min] of ivtmPairs(t.ivtm)) assert.ok(q > 0 && q <= min * 2 + 0.011, `${t.slug}: ${q} over 2 × ${min}`);
    if (t.icio !== null) assert.ok(t.icio > 0 && t.icio <= 4, `${t.slug} icio ${t.icio}`);
    if (t.iae.max !== null) assert.ok(t.iae.max <= 3.8 && (t.iae.min ?? 0.4) >= 0.4, `${t.slug} iae`);
    assert.ok(t.ibi.revisionYear === null || (t.ibi.revisionYear >= 1985 && t.ibi.revisionYear <= 2026), `${t.slug} revision`);
  }
});

test("the minimum quotas are art. 95.1's (BOE, read 2 Dec 2026)", () => {
  assert.deepEqual(IVTM_MINIMUM.cars, [12.62, 34.08, 71.94, 89.61, 112]);
  assert.deepEqual(IVTM_MINIMUM.motorcycles, [4.42, 7.57, 15.15, 30.29, 60.58]);
  assert.equal(IVTM_MINIMUM.mopeds, 4.42);
  assert.equal(ivtmPairs(IVTM_MINIMUM).length, 24);
});

/* ------------------------------------------------------------ ordinance checks */

test("seven towns checked against their ordinance; Sabadell's 0,66 / 0,6556 is resolved by the ordinance, Girona's special rate too", () => {
  assert.ok(ORDINANCE_CHECKS.length >= 5);
  for (const c of ORDINANCE_CHECKS) {
    assert.ok(hasLocalTaxesPage(c.slug), c.slug);
    assert.match(c.url, /^https:\/\//);
    assert.ok(c.quote.length > 30, c.slug);
  }
  // Hisenda's file rounds Sabadell's rates; the BOPB of 24-12-2025 has the exact ones.
  assert.equal(hacTown("sabadell")!.ibi.urban, 0.66);
  assert.equal(town("sabadell").ibi.urban, 0.6556);
  assert.equal(town("sabadell").ibi.rustic, 0.872);
  assert.match(ordinanceCheck("sabadell")!.quote, /0,6556%/);
  assert.deepEqual(overriddenFields("sabadell").map((o) => o.field), ["urban", "rustic"]);
  assert.equal(hacTown("girona")!.ibi.bice, 1.005);
  assert.equal(town("girona").ibi.bice, 1.041);
  // Where the ordinance agrees, the file's cell stands and is the one quoted.
  for (const [slug, rate, text] of [
    ["barcelona", 0.66, "0,66%"],
    ["terrassa", 0.7686, "0,7686"],
    ["girona", 1.041, "1,041%"],
    ["mollet-del-valles", 0.898, "0,898 per cent"],
    ["sant-cugat-del-valles", 0.555, "0,555 %"],
    ["reus", 1.2022, "1,2022 per cent"],
  ] as const) {
    assert.equal(town(slug).ibi.urban, rate, slug);
    assert.equal(hacTown(slug)!.ibi.urban, rate, `${slug}: the file`);
    assert.ok(ordinanceCheck(slug)!.quote.includes(text), slug);
    assert.deepEqual(overriddenFields(slug).filter((o) => o.field === "urban"), [], slug);
  }
  // Barcelona's and Girona's 24 road-tax quotas were read in the ordinance (2 Dec 2026).
  assert.deepEqual(town("barcelona").ivtm.cars, [25.24, 68.16, 143.88, 179.22, 224]);
  assert.deepEqual(town("girona").ivtm.cars, [25.24, 67.24, 142.4, 178, 224]);
  assert.deepEqual(town("girona").ivtm.motorcycles, [8.84, 15.04, 30.2, 60.24, 121.16]);
  assert.equal(town("barcelona").ibi.bice, 1.18, "Barcelona's 2026 transitional special rate");
});

/* ------------------------------------------------------------ the maths */

test("the calculator: base liquidable × rate, to the cent (worked examples)", () => {
  // 100.000 € × 0,6556 % = 655,60 € (Sabadell, ordinance rate).
  assert.equal(ibiQuota(100_000, 0.6556), 655.6);
  // 100.000 € × 0,66 % = 660 € (Barcelona).
  assert.equal(ibiQuota(100_000, 0.66), 660);
  // 87.345,67 € × 0,7686 % = 671,338… -> 671,34 € (Terrassa).
  assert.equal(ibiQuota(87_345.67, 0.7686), 671.34);
  // 150.000 € × 1,2022 % = 1.803,30 € (Reus).
  assert.equal(ibiQuota(150_000, 1.2022), 1803.3);
  // 63.652 € × 0,70224 % = 446,989… -> 446,99 € (Esplugues, five decimals).
  assert.equal(ibiQuota(63_652, 0.70224), 446.99);
  // No float drift: 1,005 × 1 € rounds half up on exact cents.
  assert.equal(ibiQuota(1000, 1.005), 10.05);
  assert.equal(ibiQuota(0, 0.66), null);
  assert.equal(ibiQuota(-5, 0.66), null);
  assert.equal(ibiQuota(Number.NaN, 0.66), null);
  assert.equal(EXAMPLE_BASE, 100_000);
});

test("coefficients, ranks and neighbours", () => {
  assert.equal(coefficientOf(68.16, 34.08), 2);
  assert.equal(coefficientOf(14.77, 12.62), 1.17);
  assert.ok(ivtmAtMaximum(town("barcelona")));
  assert.ok(!ivtmAtMaximum(town("castelldefels")));
  const top = [...ltTowns()].sort((a, b) => b.ibi.urban - a.ibi.urban)[0]!;
  assert.equal(urbanRank(top.slug).rank, 1);
  assert.equal(urbanRank("barcelona").of, 50);
  for (const t of ltTowns()) {
    const n = neighbours(t);
    const alone = ltTowns().filter((x) => x.province === t.province).length === 1;
    assert.ok((alone ? n.length === 0 : n.length >= 1) && n.length <= 6, t.slug);
    assert.ok(n.every((x) => x.slug !== t.slug && x.province === t.province), t.slug);
  }
});

/* ------------------------------------------------------------ words */

test(`titles are ${TITLE_MIN}-${TITLE_MAX} characters, unique, without brackets, and name the town and 2026`, () => {
  const seen = new Set<string>();
  for (const locale of ["ca", "es", "en"] as const) {
    for (const t of ltTowns()) {
      const title = townTitle(t, locale);
      assert.ok(title.length >= TITLE_MIN && title.length <= TITLE_MAX, `${locale} ${t.slug}: ${title.length} "${title}"`);
      assert.doesNotMatch(title, /[[\]]/);
      assert.match(title, /2026/);
      assert.ok(!seen.has(title), title);
      seen.add(title);
      const d = townDescription(t, locale, t.ibi.urban, t.ivtm.cars[1]);
      assert.ok(d.length >= 120 && d.length <= 200, `${locale} ${t.slug}: description ${d.length}`);
      assert.match(townH1(t, locale), /2026/);
    }
    assert.ok(hubTitle(locale).length >= TITLE_MIN && hubTitle(locale).length <= TITLE_MAX, hubTitle(locale));
  }
  assert.equal(townTitle(town("sabadell"), "ca"), "IBI i impost de circulació a Sabadell 2026: tipus i quotes");
  assert.equal(townTitle(town("sabadell"), "es"), "IBI e impuesto de circulación de Sabadell 2026: cuotas");
});

test("the lead answers on the first screen with the town's own figures", () => {
  const s = town("sabadell");
  const lead = townLead(s, "ca", { urban: s.ibi.urban, quota: ibiQuota(EXAMPLE_BASE, s.ibi.urban)!, car: s.ivtm.cars[1], carCoef: coefficientOf(s.ivtm.cars[1], 34.08) });
  assert.equal(
    lead,
    "El tipus de l'IBI urbà de Sabadell el 2026 és el 0,6556 %: amb una base liquidable de 100.000 €, la quota íntegra és de 655,60 € abans de bonificacions. Un cotxe de 8 a 11,99 cavalls fiscals paga 68,16 € d'impost de circulació, el doble de la quota mínima de la llei, el màxim permès.",
  );
  const g = town("girona");
  assert.match(townLead(g, "ca", { urban: g.ibi.urban, quota: ibiQuota(EXAMPLE_BASE, g.ibi.urban)!, car: g.ivtm.cars[1], carCoef: coefficientOf(g.ivtm.cars[1], 34.08) }), /és l'1,041 %/);
  assert.equal(rateText(0.66, "ca"), "0,66 %");
  assert.equal(rateText(0.70224, "es"), "0,70224 %");
  assert.equal(rateText(1.3, "en"), "1.30%");
  const faq = ltFaq("es", town("sabadell"));
  assert.ok(faq.some((f) => f.a.includes("100.000 € × 0,6556 % = 655,60 €")));
  assert.equal(calcTowns("ca").length, 50);
  assert.equal(calcTowns("ca").find((x) => x.slug === "sabadell")!.urban, 0.6556);
});

/* ------------------------------------------------------------ paths, routes, sitemap */

test("paths and routes: one folder per language, the 50 slugs, anything else 404s", () => {
  assert.equal(ltHubPath("ca"), "/ca/impostos-municipals/");
  assert.equal(ltTownPath("es", "sabadell"), "/es/impuestos-municipales/sabadell/");
  assert.equal(ltTownPath("en", "l-hospitalet-de-llobregat"), "/en/local-taxes/l-hospitalet-de-llobregat/");
  assert.equal(ltLocaleFor("impostos-municipals", "ca"), "ca");
  assert.equal(ltLocaleFor("impostos-municipals", "es"), null);
  assert.equal(ltLocaleFor("local-taxes", "en"), "en");
  assert.ok(resolveLtTown("impuestos-municipales", "es", "girona"));
  assert.equal(resolveLtTown("impuestos-municipales", "es", "castellar-del-valles"), null);
  assert.equal(resolveLtTown("impostos-municipals", "en", "girona"), null);
  assert.equal(ltTownStaticParams("impostos-municipals").length, 50);
  for (const [folder, locale] of [["impostos-municipals", "ca"], ["impuestos-municipales", "es"], ["local-taxes", "en"]] as const) {
    const hub = read(`src/app/(public)/[locale]/${folder}/page.tsx`);
    const one = read(`src/app/(public)/[locale]/${folder}/[municipi]/page.tsx`);
    assert.match(hub, new RegExp(`const FOLDER = "${folder}"`));
    assert.match(one, new RegExp(`const FOLDER = "${folder}"`));
    assert.match(one, /dynamicParams = true/);
    assert.match(hub, new RegExp(`/${locale}/${folder}/`));
  }
});

test("sitemap, publish group, llms.txt, body dates, GA4 event and the calculators hub know the family", () => {
  const paths = localTaxesPaths();
  assert.equal(paths.length, 3 + 150);
  assert.equal(new Set(paths.map((p) => p.path)).size, paths.length);
  assert.ok(paths.every((p) => p.lastModified === LT_AS_OF));
  assert.match(read("src/app/sitemap.ts"), /dated\("impostos-municipals", \[\.\.\.localTaxesSitemapEntries\(\)\]\)/);
  assert.match(read("src/app/api/admin/publish/route.ts"), /wants\("impostos-municipals"\)\) codePaths\.push\(\.\.\.localTaxesPaths\(\)/);
  assert.match(read("scripts/lib/body-families.ts"), /"impostos-municipals": urls\(\(\) => localTaxesSitemapEntries\(\)\)/);
  assert.match(read("src/lib/seo/llms.ts"), /hubs: ltHubTranslations\(\)/);
  assert.ok((CALCULATOR_USE_IDS as readonly string[]).includes("local-taxes"));
  assert.match(read("src/components/programmatic/local-taxes/IbiCalculator.tsx"), /useCalculatorUse\("local-taxes", locale, result\)/);
  assert.match(read("src/lib/programmatic/calculators/hub.ts"), /key: "local-taxes"/);
  // No consent or ads code in the family beyond the shared AdSlot.
  for (const f of ["IbiCalculator.tsx", "TownPage.tsx", "HubPage.tsx", "routes.tsx"]) assert.doesNotMatch(read(`src/components/programmatic/local-taxes/${f}`), /adsbygoogle|consent/i, f);
});

test("town pages link the town hub (festius, deixalleries…), the plusvalía and ITV calculators; the other families link back", () => {
  const page = read("src/components/programmatic/local-taxes/TownPage.tsx");
  assert.match(page, /<TownHub hub=\{townHub\(town\.slug, locale, "taxes", today\)\} \/>/);
  assert.match(page, /calcPath\("plusvalia", locale\)/);
  assert.match(page, /calcPath\("itv", locale\)/);
  const hub = townHub("sabadell", "ca", "taxes", "2026-12-02")!;
  assert.equal(hub.links[0]!.href, "/ca/festius/sabadell/");
  assert.ok(hub.links.some((l) => l.href === "/ca/deixalleries/sabadell/"));
  const back = townHub("sabadell", "es", "holidays", "2026-12-02")!;
  assert.ok(back.links.some((l) => l.href === "/es/impuestos-municipales/sabadell/" && l.label === "IBI e impuesto de circulación en Sabadell en 2026"));
  assert.ok(!(townHub("castellar-del-valles", "ca", "holidays", "2026-12-02")?.links ?? []).some((l) => l.family === "taxes"));
});

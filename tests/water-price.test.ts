import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { townHub } from "../src/lib/engagement/town-hub.ts";
import { LT_TOWN_SLUGS } from "../src/lib/programmatic/local-taxes/paths.ts";
import { TITLE_MAX, TITLE_MIN, hubTitle, perM3, townDescription, townLead, townTitle } from "../src/lib/programmatic/water-price/copy.ts";
import {
  SNAPSHOT,
  WP_2027_REREAD_BY,
  WP_AS_OF,
  WP_DATASET_2027_CHECK_BY,
  cataloniaMean,
  change,
  latest,
  monthlyCost,
  neighbours,
  pilotRank,
  rankedTowns,
  sameTariff,
  wpTownBySlug,
  wpTowns,
  yearlyCost,
} from "../src/lib/programmatic/water-price/data.ts";
import { wpFaq } from "../src/lib/programmatic/water-price/page.ts";
import { WP_TOWN_SLUGS, hasWaterPricePage, wpHubPath, wpTownPath } from "../src/lib/programmatic/water-price/paths.ts";
import { resolveWpTown, wpLocaleFor, wpTownStaticParams } from "../src/lib/programmatic/water-price/routing.ts";
import { waterPricePaths } from "../src/lib/programmatic/water-price/sitemap.ts";
import { wpHubDataset, wpTownDataset } from "../src/lib/programmatic/water-price/structured.ts";
import { acaDisplayName, mean, median, parseRow, rankOf } from "../scripts/water-price-snapshot.ts";

/**
 * Water price by town (PLA-10K 13.2 pilot B, 2 Dec 2026; lib/programmatic/
 * water-price/): the 2027 date guards, the dataset row parser, the snapshot,
 * the 12 m³ arithmetic with worked examples, words, paths, routes, sitemap
 * and registrations.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const today = () => new Date().toISOString().slice(0, 10);
const town = (slug: string) => wpTownBySlug(slug)!;

/* ------------------------------------------------------------ date guards */

test(`date guard: the 2027 tariffs are looked at by ${WP_2027_REREAD_BY}`, () => {
  assert.equal(WP_AS_OF, SNAPSHOT.readOn, "WP_AS_OF must be the snapshot's readOn");
  assert.equal(SNAPSHOT.year, 2026);
  assert.ok(
    today() < WP_2027_REREAD_BY,
    `The pages print the ACA's 2026 prices (tariffs of 1 Jan 2026, read ${WP_AS_OF}). From 1 Jan 2027 the 2027 tariffs and cànon apply: re-read the dataset 6st4-ptsi (2027 rows?) and the ACA's cànon page (aca.gencat.cat …/canon-de-laigua/); ` +
      "if there are no 2027 rows, keep the pages (they say the year) and move WP_2027_REREAD_BY to WP_DATASET_2027_CHECK_BY's day; log it in docs/SEO_EXPERIMENTS.md.",
  );
});

test(`date guard: the dataset's 2027 rows are checked for by ${WP_DATASET_2027_CHECK_BY}`, () => {
  assert.ok(
    today() < WP_DATASET_2027_CHECK_BY,
    "The ACA adds a year in the autumn (2026: published 17 Sep 2026). Run `npm run water-price:snapshot`, check the 2027 rows of the 50 towns, change the year words (title rule permitting: docs/SEO_EXPERIMENTS.md), move this date a year on, deploy and publish `preu-aigua`.",
  );
});

/* ------------------------------------------------------------ parser */

const row = {
  any: "2026",
  codi_municipi: "080193",
  municipi: "Barcelona",
  comarca: "Barcelonès",
  subministrament: "2.471",
  canon_aigua: "0.738",
  clavegueram: "0.281",
  preu_aigua: "3.49",
  entitat_gestora_principal_subministrament: "Aigües De Barcelona, Emgcia, Sa",
  gestio_subministrament: "Indirecta",
  gestio_clavegueram: "Directa",
  tarifes_socials: "Sí",
};

test("the parser reads a dataset row and refuses a changed layout, a total that is not the sum, an unknown management type", () => {
  const r = parseRow(row);
  assert.deepEqual(
    { year: r.year, ine: r.ine, supply: r.supply, canon: r.canon, sewer: r.sewer, total: r.total, m: r.supplyManagement, s: r.sewerManagement, social: r.social },
    { year: 2026, ine: "08019", supply: 2.471, canon: 0.738, sewer: 0.281, total: 3.49, m: "indirect", s: "direct", social: true },
  );
  assert.equal(parseRow({ ...row, tarifes_socials: "N/A" }).social, null);
  assert.throws(() => parseRow({ ...row, preu_aigua: "3.5" }), /≠/);
  assert.throws(() => parseRow({ ...row, gestio_clavegueram: "Mixta" }), /unknown management/);
  const { clavegueram: _drop, ...short } = row;
  assert.throws(() => parseRow(short), /layout changed/);
  assert.throws(() => parseRow({ ...row, subministrament: "2,471" }), /€\/m³/);
});

test("names, means, medians and ranks of the build", () => {
  assert.equal(acaDisplayName("Hospitalet de Llobregat, l'"), "l'Hospitalet de Llobregat");
  assert.equal(acaDisplayName("Bòrdes, Es"), "Es Bòrdes");
  assert.equal(acaDisplayName("Prat de Llobregat, el"), "el Prat de Llobregat");
  assert.equal(acaDisplayName("Piera"), "Piera");
  const rows = [parseRow(row), parseRow({ ...row, codi_municipi: "170792", subministrament: "0.42", clavegueram: "0.117", preu_aigua: "1.275" })];
  assert.deepEqual(mean(rows), { supply: 1.446, canon: 0.738, sewer: 0.199, total: 2.383, count: 2 });
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([1, 2, 3, 4]), 2.5);
  assert.deepEqual(rankOf(2, [3, 2, 2, 1]), { rank: 2, of: 4 });
});

/* ------------------------------------------------------------ snapshot */

test("the snapshot: the municipal-taxes pilot's 50 towns, 2017-2026 each, every total the sum of its parts", () => {
  assert.deepEqual(WP_TOWN_SLUGS, [...LT_TOWN_SLUGS]);
  assert.deepEqual(wpTowns().map((t) => t.slug), [...WP_TOWN_SLUGS]);
  assert.equal(SNAPSHOT.firstYear, 2017);
  assert.equal(SNAPSHOT.source.url, "https://analisi.transparenciacatalunya.cat/Medi-Ambient/Preu-de-l-aigua-per-municipi-a-Catalunya/6st4-ptsi");
  assert.equal(SNAPSHOT.source.publisher, "Agència Catalana de l'Aigua (ACA)");
  assert.equal(cataloniaMean().count, 947);
  for (const t of wpTowns()) {
    assert.deepEqual(t.series.map((y) => y.year), [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026], t.slug);
    for (const y of t.series) assert.ok(Math.abs(y.supply + y.canon + y.sewer - y.total) <= 0.0015, `${t.slug} ${y.year}`);
    assert.ok(t.rankCatalonia.rank >= 1 && t.rankCatalonia.rank <= 947 && t.rankCatalonia.of === 947, t.slug);
    assert.ok(t.rankComarca.rank <= t.rankComarca.of, t.slug);
    assert.ok(SNAPSHOT.comarques[t.comarca], t.slug);
  }
  // The ACA's cells as read on 2 Dec 2026 (the brief quoted Barcelona, Girona and Terrassa).
  assert.deepEqual(latest(town("barcelona")), { year: 2026, supply: 2.471, canon: 0.738, sewer: 0.281, total: 3.49 });
  assert.equal(latest(town("girona")).total, 1.275);
  assert.equal(latest(town("terrassa")).total, 2.617);
  assert.equal(town("l-hospitalet-de-llobregat").name, "l'Hospitalet de Llobregat");
  assert.equal(town("lloret-de-mar").socialTariff, null);
  assert.equal(cataloniaMean().total, 1.933);
});

/* ------------------------------------------------------------ the maths */

test("the 12 m³ bill: price × 12 to the cent, and twelve months (worked examples)", () => {
  assert.equal(monthlyCost(2.617), 31.4);
  assert.equal(monthlyCost(3.49), 41.88);
  assert.equal(monthlyCost(1.275), 15.3);
  assert.equal(monthlyCost(1.933), 23.2);
  assert.equal(yearlyCost(2.617), 376.8);
  assert.equal(yearlyCost(3.49), 502.56);
  assert.deepEqual(change(3.223, 3.49), { eur: 0.267, pct: 8.3 });
  assert.deepEqual(change(0, 1), { eur: 1, pct: null });
});

test("ranks, neighbours and the shared metropolitan tariff", () => {
  const ranked = rankedTowns();
  assert.equal(ranked[0]!.slug, "sitges");
  assert.equal(ranked.at(-1)!.slug === "girona" || ranked.at(-1)!.slug === "salt", true);
  assert.deepEqual(pilotRank("sitges"), { rank: 1, of: 50 });
  assert.deepEqual(pilotRank("girona"), pilotRank("salt"));
  const near = neighbours(town("terrassa"));
  assert.ok(near.length >= 2 && near.every((x) => x.comarca === "Vallès Occidental"));
  assert.ok(neighbours(town("lleida")).length >= 2);
  const twins = sameTariff(town("badalona")).map((t) => t.slug);
  assert.ok(twins.includes("barcelona") && twins.includes("l-hospitalet-de-llobregat") && !twins.includes("terrassa"));
});

/* ------------------------------------------------------------ words */

test(`titles are ${TITLE_MIN}-${TITLE_MAX} characters where they fit, unique, and name the town and 2026`, () => {
  for (const locale of ["ca", "es", "en"] as const) {
    const titles = wpTowns().map((t) => townTitle(t, locale));
    assert.equal(new Set(titles).size, titles.length, locale);
    for (const [i, t] of titles.entries()) {
      assert.ok(t.length <= TITLE_MAX, `${locale} "${t}" ${t.length}`);
      assert.match(t, /2026/);
      assert.doesNotMatch(t, /[[\]()]/);
      assert.ok(t.includes(wpTowns()[i]!.name.replace(/^(el|la|l')\s?/, "").slice(0, 6)), t);
    }
    assert.ok(titles.filter((t) => t.length >= TITLE_MIN).length >= 40, `${locale}: most titles 50-60`);
    assert.ok(hubTitle(locale).length >= TITLE_MIN && hubTitle(locale).length <= TITLE_MAX, hubTitle(locale));
  }
  assert.equal(townTitle(town("terrassa"), "ca"), "Preu de l'aigua a Terrassa 2026: €/m³ i desglossament");
});

test("the lead answers on the first screen with the town's own figures and formula; no two leads alike", () => {
  const t = town("terrassa");
  const y = latest(t);
  assert.equal(
    townLead(t, "ca", y, monthlyCost(y.total)),
    "A Terrassa, l'aigua d'ús domèstic costa 2,617 €/m³ el 2026: subministrament 1,879 + cànon 0,738 + clavegueram 0,000, sense IVA. Amb 12 m³ al mes (una llar de tres persones, la referència de l'ACA) són 31,40 € al mes.",
  );
  const p = town("el-prat-de-llobregat");
  assert.match(townLead(p, "ca", latest(p), monthlyCost(latest(p).total)), /^Al Prat de Llobregat, /);
  assert.match(townLead(p, "es", latest(p), monthlyCost(latest(p).total)), /^En El Prat de Llobregat, /);
  assert.equal(perM3(3.49, "en"), "€3.490/m³");
  for (const locale of ["ca", "es", "en"] as const) {
    const leads = wpTowns().map((x) => townLead(x, locale, latest(x), monthlyCost(latest(x).total)));
    const descs = wpTowns().map((x) => townDescription(x, locale, latest(x), monthlyCost(latest(x).total)));
    assert.equal(new Set(leads).size, 50, locale);
    for (const d of descs) assert.ok(d.length >= 100 && d.length <= 160, `${locale} ${d.length}: ${d}`);
  }
});

test("FAQ: the town's own figures, the sewerage answer follows the cell, no VAT figure added", () => {
  const ca = wpFaq("ca", town("terrassa"));
  assert.ok(ca.some((f) => f.q === "Per què el clavegueram de Terrassa és 0?"));
  assert.ok(ca.some((f) => f.a.includes("A Terrassa és de 0,738 €/m³ el 2026")));
  const bcn = wpFaq("es", town("barcelona"));
  assert.ok(bcn.some((f) => f.q === "¿Por qué el alcantarillado de Barcelona se cobra por metro cúbico?" && f.a.includes("0,281 €/m³")));
  assert.equal(wpFaq("en", null).length, 5);
  for (const locale of ["ca", "es", "en"] as const) for (const f of wpFaq(locale, town("mataro"))) assert.doesNotMatch(f.a, /amb IVA:|con IVA:|with VAT:/);
});

/* ------------------------------------------------------------ paths and registrations */

test("paths and routes: one folder per language, the 50 slugs, anything else 404s", () => {
  assert.equal(wpHubPath("ca"), "/ca/preu-aigua/");
  assert.equal(wpTownPath("es", "sabadell"), "/es/precio-agua/sabadell/");
  assert.equal(wpTownPath("en", "l-hospitalet-de-llobregat"), "/en/water-price/l-hospitalet-de-llobregat/");
  assert.equal(wpLocaleFor("preu-aigua", "ca"), "ca");
  assert.equal(wpLocaleFor("preu-aigua", "es"), null);
  assert.ok(resolveWpTown("precio-agua", "es", "girona"));
  assert.equal(resolveWpTown("precio-agua", "es", "castellar-del-valles"), null);
  assert.equal(resolveWpTown("preu-aigua", "en", "girona"), null);
  assert.equal(wpTownStaticParams("water-price").length, 50);
  assert.ok(hasWaterPricePage("vic") && !hasWaterPricePage("castellar-del-valles"));
  for (const [folder, locale] of [["preu-aigua", "ca"], ["precio-agua", "es"], ["water-price", "en"]] as const) {
    const hub = read(`src/app/(public)/[locale]/${folder}/page.tsx`);
    const one = read(`src/app/(public)/[locale]/${folder}/[municipi]/page.tsx`);
    assert.match(hub, new RegExp(`const FOLDER = "${folder}"`));
    assert.match(one, new RegExp(`const FOLDER = "${folder}"`));
    assert.match(one, /dynamicParams = true/);
    assert.match(hub, new RegExp(`/${locale}/${folder}/`));
  }
});

test("sitemap, publish group, llms.txt, body dates and Dataset markup know the family", () => {
  const paths = waterPricePaths();
  assert.equal(paths.length, 3 + 150);
  assert.equal(new Set(paths.map((p) => p.path)).size, paths.length);
  assert.ok(paths.every((p) => p.lastModified === WP_AS_OF));
  assert.match(read("src/app/sitemap.ts"), /dated\("preu-aigua", \[\.\.\.waterPriceSitemapEntries\(\)\], \{ dataOnly: true \}\)/);
  assert.match(read("src/app/api/admin/publish/route.ts"), /wants\("preu-aigua"\)\) codePaths\.push\(\.\.\.waterPricePaths\(\)/);
  assert.match(read("scripts/lib/body-families.ts"), /"preu-aigua": urls\(\(\) => waterPriceSitemapEntries\(\)\)/);
  assert.match(read("src/lib/seo/llms.ts"), /hubs: wpHubTranslations\(\)/);
  const ds = wpTownDataset(town("vic"), "ca") as Record<string, unknown>;
  assert.equal(ds["@type"], "Dataset");
  assert.equal((ds.creator as { name: string }).name, "Generalitat de Catalunya. Departament de Territori, Habitatge i Transició Ecològica. Agència Catalana de l'Aigua (ACA)");
  assert.ok(wpHubDataset("en"));
  for (const f of ["TownPage.tsx", "HubPage.tsx", "routes.tsx"]) assert.doesNotMatch(read(`src/components/programmatic/water-price/${f}`), /adsbygoogle|consent|"use client"/i, f);
});

test("town pages carry the town hub; holiday and tax pages link back; towns outside the 50 do not", () => {
  const page = read("src/components/programmatic/water-price/TownPage.tsx");
  assert.match(page, /<TownHub hub=\{townHub\(town\.slug, locale, "water", today\)\} \/>/);
  const hub = townHub("sabadell", "ca", "water", "2026-12-02")!;
  assert.equal(hub.links[0]!.href, "/ca/festius/sabadell/");
  assert.ok(hub.links.some((l) => l.href === "/ca/impostos-municipals/sabadell/"));
  assert.ok(!hub.links.some((l) => l.family === "water"));
  const back = townHub("el-prat-de-llobregat", "ca", "taxes", "2026-12-02")!;
  assert.ok(back.links.some((l) => l.href === "/ca/preu-aigua/el-prat-de-llobregat/" && l.label === "Preu de l'aigua al Prat de Llobregat el 2026"));
  const es = townHub("sabadell", "es", "holidays", "2026-12-02")!;
  assert.ok(es.links.some((l) => l.href === "/es/precio-agua/sabadell/" && l.label === "Precio del agua en Sabadell en 2026"));
  assert.ok(!(townHub("castellar-del-valles", "ca", "holidays", "2026-12-02")?.links ?? []).some((l) => l.family === "water"));
});

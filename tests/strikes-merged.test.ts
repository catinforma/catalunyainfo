import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { LEGACY_REDIRECTS } from "../src/lib/migration/legacy-redirects.ts";
import { isRedirectSource, redirectTarget } from "../src/lib/seo/redirected.ts";
import { indexableCluster, indexableSitemapLanguages } from "../src/lib/seo/metadata.ts";
import { B2_PATHS, MERGED_INTO, PAST_STRIKES_ID, b2href, isMergedB2, type B2Key } from "../src/lib/content/batch02/shared.ts";
import { MERGED_STRIKE_PATHS, mergedHref, mergedHubHref } from "../src/lib/content/batch02/strikes-merged.ts";
import { STRIKES_GUIDE, buildStrikesBody, STRIKES, STRIKES_AS_OF, pastStrikeRows } from "../src/lib/content/batch02/strikes.ts";
import { STRIKES_SPAIN_GUIDE, buildStrikesSpainBody, pastCityRows, pastSpainRows } from "../src/lib/content/batch02/strikes-spain.ts";
import { STRIKE_RENFE_GUIDE } from "../src/lib/content/batch02/strike-guides.ts";
import { L2_CLOSURE_GUIDE } from "../src/lib/content/batch02/l2-closure.ts";
import { CITIES } from "../src/lib/content/batch02/strike-11n-cities-data.ts";

/**
 * 28 Nov 2026: the strike event pages merged into the two permanent strike hubs
 * (lib/content/batch02/strikes-merged.ts; docs/SEO_EXPERIMENTS.md, same day).
 * Each merged URL answers a permanent redirect to the hub of its own language,
 * is never in the sitemap, an hreflang set or the prerendered params, is never
 * published or linked again, and each hub carries the strike in its
 * past-strikes section.
 */

const LOCALES = ["ca", "es", "en"] as const;
const HUBS = {
  strikes: { ca: "/ca/guies/vaga-avui-catalunya/", es: "/es/guias/huelga-hoy-cataluna/", en: "/en/guides/strike-barcelona-catalonia-today/" },
  strikesSpain: { ca: "/ca/guies/vagues-espanya/", es: "/es/guias/huelgas-espana/", en: "/en/guides/strikes-spain/" },
} as const;

/** The inventory checked live on 28 Nov 2026 (every URL answered 200 before the merge), with its hub. */
const CATALONIA = [
  "/ca/guies/vaga-educacio-novembre/", "/es/guias/huelga-educacion-noviembre/", "/en/guides/catalonia-teachers-strike-november/",
  "/ca/guies/vaga-26-novembre/", "/es/guias/huelga-26-noviembre/", "/en/guides/spain-strike-26-november/",
];
const CITY_SLUGS: [string, string, string][] = [
  ["madrid", "madrid", "madrid"], ["valencia", "valencia", "valencia"], ["sevilla", "sevilla", "seville"], ["saragossa", "zaragoza", "zaragoza"],
  ["malaga", "malaga", "malaga"], ["palma-mallorca", "palma-mallorca", "palma-mallorca"], ["las-palmas-gran-canaria", "las-palmas-gran-canaria", "las-palmas-gran-canaria"],
  ["bilbao", "bilbao", "bilbao"], ["murcia", "murcia", "murcia"], ["alacant", "alicante", "alicante"], ["valladolid", "valladolid", "valladolid"],
  ["vigo", "vigo", "vigo"], ["a-coruna", "a-coruna", "a-coruna"],
];
const SPAIN = [
  "/ca/guies/vaga-general-11-novembre/", "/es/guias/huelga-general-11-noviembre/", "/en/guides/general-strike-11-november-spain/",
  "/ca/guies/vaga-general-11-novembre-espanya/", "/es/guias/huelga-general-11-noviembre-espana/", "/en/guides/general-strike-11-november-spain-by-city/",
  "/ca/guies/vaga-trens-17-novembre/", "/es/guias/huelga-trenes-17-noviembre/", "/en/guides/spain-rail-strike-17-november/",
  "/ca/guies/vaga-19-novembre/", "/es/guias/huelga-19-noviembre/", "/en/guides/spain-strike-19-november/",
  "/ca/guies/vaga-20-novembre/", "/es/guias/huelga-20-noviembre/", "/en/guides/spain-strike-20-november/",
  "/ca/guies/vaga-23-novembre/", "/es/guias/huelga-23-noviembre/", "/en/guides/spain-strike-23-november/",
  ...CITY_SLUGS.flatMap(([ca, es, en]) => [`/ca/guies/vaga-general-11-novembre-${ca}/`, `/es/guias/huelga-general-11-noviembre-${es}/`, `/en/guides/general-strike-11-november-${en}/`]),
];
/** Not merged: the standing Renfe guide follows the next rail strike (guideEntry) and is under its own experiment to 22 Dec 2026. */
const KEPT = ["/ca/guies/vaga-renfe-rodalies-novembre/", "/es/guias/huelga-renfe-rodalies-noviembre/", "/en/guides/renfe-rodalies-strike-november/"];

const localeOf = (path: string) => path.split("/")[1] as (typeof LOCALES)[number];
const internalHrefs = (value: unknown) => [...JSON.stringify(value).matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1] ?? "");

test("the inventory: 63 merged URLs (6 to the Catalonia hub, 57 to the Spain hub), the registry and the CSV agree", () => {
  assert.equal(CATALONIA.length + SPAIN.length, 63);
  assert.deepEqual(MERGED_STRIKE_PATHS.map(mergedHref).sort(), [...CATALONIA, ...SPAIN].sort());
  for (const item of MERGED_STRIKE_PATHS) assert.equal(mergedHubHref(item), HUBS[item.hub][item.locale], mergedHref(item));
  assert.equal(new Set(MERGED_STRIKE_PATHS.map(mergedHref)).size, 63, "no path twice");
});

test("each merged URL answers a permanent redirect (308, next.config.ts) to the hub of its own language, never to an anchor", () => {
  const check = (paths: string[], hub: keyof typeof HUBS) => {
    for (const path of paths) {
      const row = LEGACY_REDIRECTS.find((redirect) => redirect.from === path);
      assert.ok(row, `${path}: no redirect`);
      assert.equal(row.status, 308, path);
      assert.equal(row.to, HUBS[hub][localeOf(path)], path);
      assert.ok(!row.to.includes("#"), path);
      assert.equal(redirectTarget(path), row.to);
      assert.equal(redirectTarget(`https://www.catalunyainfo.com${path}`), row.to, "absolute URL");
      assert.equal(redirectTarget(path.slice(0, -1)), row.to, "without the trailing slash");
    }
  };
  check(CATALONIA, "strikes");
  check(SPAIN, "strikesSpain");
  for (const path of KEPT) assert.equal(isRedirectSource(path), false, `${path} is kept`);
  for (const hub of [...Object.values(HUBS.strikes), ...Object.values(HUBS.strikesSpain)]) assert.equal(isRedirectSource(hub), false, `${hub} never redirects`);
  // The mechanism of this Next.js version: next.config.ts redirects() from migration/redirects.csv, permanent.
  const config = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  assert.match(config, /\.\.\.LEGACY_REDIRECTS\.map\(\(r\) => \(\{\s+source: r\.from,\s+destination: r\.to,[\s\S]*?permanent: true,/);
});

test("no merged URL is in the sitemap, an hreflang set or the prerendered params", () => {
  const sitemap = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
  assert.match(sitemap, /\.filter\(\(entry\) => !isRedirectSource\(entry\.url\)\)/);
  const page = readFileSync(new URL("../src/app/(public)/[locale]/[...slug]/page.tsx", import.meta.url), "utf8");
  assert.match(page, /allIndexablePaths\(\)\)\.filter\(\(row\) => !isRedirectSource\(`\/\$\{row\.locale\}\/\$\{row\.path\}\/`\)\)/);
  assert.match(page, /const merged = redirectTarget\(`\/\$\{locale\}\/\$\{slug\.join\("\/"\)\}\/`\);\s+if \(merged\) permanentRedirect\(merged\);/);
  for (const path of [...CATALONIA, ...SPAIN]) {
    const url = `https://www.catalunyainfo.com${path}`;
    assert.equal(isRedirectSource(url), true, path);
    // As anyone's alternate: dropped from the sitemap's hreflang map and from the HTML cluster.
    const locale = localeOf(path);
    const languages = { [locale === "en" ? "en" : `${locale}-ES`]: url, "x-default": url, "xx-test": "https://www.catalunyainfo.com/ca/guies/vaga-avui-catalunya/" };
    const kept = indexableSitemapLanguages("https://www.catalunyainfo.com/ca/guies/vaga-avui-catalunya/", languages) ?? {};
    assert.ok(!Object.values(kept).includes(url), path);
    assert.deepEqual(indexableCluster(path, { [locale]: path }), {}, path);
  }
});

test("the merged pages are never published again; `strikes-merged` archives their rows, purges and pings them with their hubs", () => {
  const route = readFileSync(new URL("../src/app/api/admin/publish/route.ts", import.meta.url), "utf8");
  for (const name of ["STRIKE_11N", "STRIKE_EDUCATION_GUIDE", "RAIL_17N_GUIDE", "STRIKE_19N_GUIDE", "STRIKE_20N_GUIDE", "STRIKE_23N_GUIDE", "STRIKE_26N_GUIDE", "STRIKE_11N_CITY_ARTICLES", "STRIKE_11N_SPAIN"]) {
    assert.doesNotMatch(route, new RegExp(`\\b${name}\\b`), name);
  }
  for (const group of ["strike-educacio", "huelga-trenes-17n", "strike-11n", "huelga-19-20n", "huelga-23-26n", "strike-11n-cities", "strike-11n-cities-a", "strike-11n-cities-b"]) {
    assert.doesNotMatch(route, new RegExp(`wants\\("${group}"\\)`), group);
  }
  // The hubs and the Renfe guide still go out with `strikes`.
  const strikes = route.slice(route.indexOf('if (wants("strikes"))'), route.indexOf('if (wants("strike-renfe"))'));
  for (const name of ["STRIKES_GUIDE", "STRIKE_RENFE_GUIDE", "STRIKES_SPAIN_GUIDE"]) assert.match(strikes, new RegExp(`publishB2Article\\(${name}\\)`), name);
  // Run once, by name (never with `all`).
  assert.match(route, /if \(only === "strikes-merged"\) \{\s+archived = await archiveTranslations\(MERGED_STRIKE_PATHS\);/);
  assert.match(route, /\.\.\.gordoCodePaths, \.\.\.mergedPaths\]/);
});

test("a merged key links its hub, never its old path; no related list names it", () => {
  for (const [key, hub] of Object.entries(MERGED_INTO) as [B2Key, "strikes" | "strikesSpain"][]) {
    assert.equal(isMergedB2(key), true);
    for (const locale of LOCALES) assert.equal(b2href(key, locale), HUBS[hub][locale], `${key}/${locale}`);
  }
  assert.equal(isMergedB2("strikeRenfe"), false);
  assert.equal(b2href("strikeRenfe", "es"), `/es/${B2_PATHS.strikeRenfe.es}/`);
});

test("no live strike page links a merged URL or any redirect (both hubs, the Renfe guide, the L2 closure guide)", () => {
  for (const locale of LOCALES) {
    for (const [name, blocks] of [
      ["Catalonia hub", STRIKES_GUIDE.editions[locale].blocks],
      ["Spain hub", STRIKES_SPAIN_GUIDE.editions[locale].blocks],
      ["Renfe guide", STRIKE_RENFE_GUIDE.editions[locale].blocks],
      ["L2 closure", L2_CLOSURE_GUIDE.editions[locale].blocks],
    ] as const) {
      for (const href of internalHrefs(blocks)) assert.equal(isRedirectSource(href), false, `${name}/${locale}: ${href}`);
    }
  }
});

type AnyBlock = { type: string; id?: string; text?: string; level?: number; rows?: string[][]; headers?: string[] };

function sectionAt(blocks: AnyBlock[], id: string): number {
  return blocks.findIndex((b) => b.type === "heading" && b.id === id);
}

test("Catalonia hub: a permanent 'Vagues anteriors' section with a compact row per past strike, below today and the next days", () => {
  for (const locale of LOCALES) {
    const blocks = STRIKES_GUIDE.editions[locale].blocks as AnyBlock[];
    const at = sectionAt(blocks, PAST_STRIKES_ID[locale]);
    assert.ok(at > 0, `${locale}: no past-strikes section`);
    assert.equal(blocks[at]!.level, 2);
    assert.ok(sectionAt(blocks, "dia-a-dia") < at, `${locale}: the day-by-day answer comes first`);
    const table = blocks.slice(at).find((b) => b.type === "table")!;
    assert.equal(table.headers!.length, 5);
    const education = STRIKES.find((s) => s.id === "vaga-educacio-2026-11-26")!;
    const row = table.rows!.find((r) => r[1]!.toLowerCase() === education.short[locale].toLowerCase());
    assert.ok(row, `${locale}: the 26 Nov education strike has a row`);
    // Facts reused from the entry: its minimum services line and an official source of its own (the Generalitat's order).
    assert.ok(education.minimumServices.msShort[locale].toLowerCase().endsWith(row![3]!.toLowerCase()), `${locale}: ${row![3]}`);
    const sourceUrl = row![4]!.match(/\]\(([^)]+)\)/)?.[1];
    assert.ok(education.sources.some((s) => s.url === sourceUrl && /^Departament/.test(s.publisher)), `${locale}: ${row![4]}`);
    // One row per past strike, every strike of strikes.ts that is over.
    assert.equal(table.rows!.length, pastStrikeRows(locale).length);
  }
  // Deterministic and permanent: the same section the week after.
  const later = buildStrikesBody("es", "2026-12-07") as AnyBlock[];
  assert.ok(sectionAt(later, PAST_STRIKES_ID.es) > 0);
  // 29 Nov 2026: the check is that the "week after" day stays after the as-of day (it was pinned to 28 Nov).
  assert.ok(STRIKES_AS_OF < "2026-12-07");
});

test("Spain hub: a permanent 'Huelgas anteriores' section, one row per past strike and the 11N general strike city by city", () => {
  for (const locale of LOCALES) {
    const blocks = STRIKES_SPAIN_GUIDE.editions[locale].blocks as AnyBlock[];
    const at = sectionAt(blocks, PAST_STRIKES_ID[locale]);
    assert.ok(at > 0, `${locale}: no past-strikes section`);
    const days = blocks.findIndex((b) => b.type === "heading" && b.level === 2);
    assert.ok(days < at, `${locale}: the day-by-day answer comes first`);
    const tables = blocks.slice(at).filter((b) => b.type === "table");
    const [past, cities] = tables;
    assert.equal(past!.headers!.length, 6);
    assert.deepEqual(past!.rows, pastSpainRows(locale));
    const json = JSON.stringify(past!.rows);
    // The merged pages' strikes: 11N general strike, 17N rail, 20N students (the 23N and 26N days are still in this week's calendar).
    for (const day of [{ ca: "11 de novembre", es: "11 de noviembre", en: "11 November" }, { ca: "17 de novembre", es: "17 de noviembre", en: "17 November" }, { ca: "20 de novembre", es: "20 de noviembre", en: "20 November" }]) {
      assert.ok(json.includes(day[locale]), `${locale}: ${day[locale]}`);
    }
    assert.equal(cities!.rows!.length, CITIES.length);
    assert.deepEqual(cities!.rows, pastCityRows(locale));
    for (const row of cities!.rows!) assert.match(row[2]!, /^\[[^\]]+\]\(https:\/\//, `${locale}: ${row[0]} has a source`);
  }
  // Next week the 23-29 Nov strikes join the table by themselves.
  const next = buildStrikesSpainBody("es", "2026-12-01") as AnyBlock[];
  const at = sectionAt(next, PAST_STRIKES_ID.es);
  assert.ok(JSON.stringify(next.slice(at).find((b) => b.type === "table")).includes("Correos"));
});

import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { LEGACY_REDIRECTS } from "../src/lib/migration/legacy-redirects.ts";
import { isRedirectSource, redirectTarget } from "../src/lib/seo/redirected.ts";
import { indexableCluster, indexableSitemapLanguages } from "../src/lib/seo/metadata.ts";
import { MERGED_WEEKEND_PATHS, mergedWeekendHref, weekendHubHref } from "../src/lib/content/weekend/merged.ts";
import { PATHS as TOOL_PATHS } from "../src/lib/content/home-tools.ts";
import { href as articleHref } from "../src/lib/content/features/shared.ts";
import { PESSEBRES } from "../src/lib/content/batch02/pessebres.ts";
import { planTips } from "../src/lib/programmatic/weekend/plan-tips.ts";
import { todayLinks } from "../src/lib/programmatic/today/data.ts";

/**
 * 4 Dec 2026: the evergreen weekend guide merged into the weekend hubs
 * (lib/content/weekend/merged.ts; docs/SEO_EXPERIMENTS.md, same day). Each old
 * URL answers a permanent redirect to the hub of its language, is never in the
 * sitemap, an hreflang set or the prerendered params, is never published or
 * linked again, and the hub carries the guide's advice ("Com triar un pla").
 */

const LOCALES = ["ca", "es", "en"] as const;
const HUBS = { ca: "/ca/cap-de-setmana/", es: "/es/fin-de-semana/", en: "/en/weekend/" } as const;
const OLD = {
  ca: "/ca/agenda/que-fer-aquest-cap-de-setmana-catalunya/",
  es: "/es/agenda/que-hacer-este-fin-de-semana-cataluna/",
  en: "/en/agenda/things-to-do-catalonia-this-weekend/",
} as const;
/** Near-miss Spanish spellings that used to redirect to the guide: straight to the hub now. */
const NEAR_MISS = [
  "/es/agenda/que-hacer-en-este-fin-de-semana-cataluna/",
  "/es/agenda/que-hacer-este-fin-semana-cataluna/",
  "/es/agenda/que-hacer-en-semana-cataluna/",
  "/es/agenda/que-hacer-en-setembre-cataluna/",
];

test("the inventory: three merged URLs, one per language, each to the hub of its language", () => {
  assert.deepEqual(MERGED_WEEKEND_PATHS.map(mergedWeekendHref), LOCALES.map((l) => OLD[l]));
  for (const locale of LOCALES) assert.equal(weekendHubHref(locale), HUBS[locale]);
});

test("each old URL and each near-miss spelling answers one permanent redirect (308) to the hub: no chain anywhere", () => {
  for (const locale of LOCALES) {
    const row = LEGACY_REDIRECTS.find((r) => r.from === OLD[locale]);
    assert.ok(row, OLD[locale]);
    assert.equal(row.status, 308);
    assert.equal(row.to, HUBS[locale]);
    assert.equal(redirectTarget(`https://www.catalunyainfo.com${OLD[locale]}`), HUBS[locale]);
    assert.equal(isRedirectSource(HUBS[locale]), false, `${HUBS[locale]} never redirects`);
  }
  for (const path of NEAR_MISS) assert.equal(redirectTarget(path), HUBS.es, path);
  const sources = new Set(LEGACY_REDIRECTS.map((r) => r.from));
  for (const r of LEGACY_REDIRECTS) assert.ok(!sources.has(r.to), `chain: ${r.from} -> ${r.to}`);
});

test("no old URL is in the sitemap or an hreflang set", () => {
  for (const locale of LOCALES) {
    const url = `https://www.catalunyainfo.com${OLD[locale]}`;
    assert.equal(isRedirectSource(url), true);
    const languages = { [locale === "en" ? "en" : `${locale}-ES`]: url, "x-default": url };
    assert.ok(!Object.values(indexableSitemapLanguages(`https://www.catalunyainfo.com${HUBS[locale]}`, languages) ?? {}).includes(url));
    assert.deepEqual(indexableCluster(OLD[locale], { [locale]: OLD[locale] }), {});
  }
});

test("the guide is never published again; `weekend-merged` archives its rows, purges and pings them with the hubs", () => {
  const route = readFileSync(new URL("../src/app/api/admin/publish/route.ts", import.meta.url), "utf8");
  assert.doesNotMatch(route, /await publishWeekendGuide\(\)/);
  assert.doesNotMatch(route, /import \{ publishWeekendGuide \}/);
  assert.match(route, /if \(only === "weekend-merged"\) \{\s+archived = await archiveTranslations\(MERGED_WEEKEND_PATHS\);\s+for \(const item of MERGED_WEEKEND_PATHS\) mergedPaths\.push\(mergedWeekendHref\(item\), weekendHubHref\(item\.locale\)\);/);
  assert.match(route, /\.\.\.gordoCodePaths, \.\.\.mergedPaths\]/);
  const publisher = readFileSync(new URL("../src/lib/content/weekend/publish.ts", import.meta.url), "utf8");
  assert.match(publisher, /export const WEEKEND_GUIDE_MERGED = true;/);
  assert.match(publisher, /if \(WEEKEND_GUIDE_MERGED\) \{\s+throw new Error/);
});

test("every internal link that named the guide now names the hub", () => {
  for (const locale of LOCALES) {
    assert.equal(`/${locale}/${TOOL_PATHS.weekend[locale]}/`, HUBS[locale], "homepage tools");
    assert.equal(articleHref("weekend", locale), HUBS[locale], "feature guides' link registry");
    assert.ok(JSON.stringify(PESSEBRES.editions[locale]).includes(`](${HUBS[locale]})`), `pessebres/${locale}`);
    const l = todayLinks(locale);
    assert.equal(l.weekend.agenda, HUBS[locale], "daily page");
    assert.equal(l.weekend.hub, null, "no second link to the same hub");
  }
  // No source file but the guide's own record, the registry and the generated redirects spells an old path.
  const allowed = new Set(["lib/content/weekend/evergreen.ts", "lib/content/weekend/payload.ts", "lib/content/weekend/merged.ts", "lib/migration/legacy-redirects.ts"]);
  const root = new URL("../src/", import.meta.url).pathname;
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      return statSync(full).isDirectory() ? walk(full) : /\.(ts|tsx)$/.test(name) ? [full] : [];
    });
  for (const file of walk(root)) {
    const rel = file.slice(root.length);
    if (allowed.has(rel)) continue;
    const source = readFileSync(file, "utf8");
    for (const path of Object.values(OLD)) assert.ok(!source.includes(path.slice(4, -1)), `${rel} links ${path}`);
    assert.doesNotMatch(source, /EVERGREEN\[[a-z]+\]\.path|WEEKEND\.(ca|es|en)\.path/, `${rel} builds a link to the guide`);
  }
});

test("the hubs carry the guide's advice: 'Com triar un pla', every link to a live page", () => {
  for (const locale of LOCALES) {
    const tips = planTips(locale);
    assert.ok(tips.title && tips.paragraphs.length >= 6, locale);
    const hrefs = tips.paragraphs.flatMap((p) => [...p.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1] ?? ""));
    assert.equal(hrefs.length, 3, `${locale}: rain, trains, holiday today`);
    for (const href of hrefs) {
      assert.ok(href.startsWith(`/${locale}/`) && href.endsWith("/"), href);
      assert.equal(isRedirectSource(href), false, href);
    }
    // No year or weekend date: the section must not go stale.
    assert.doesNotMatch(tips.paragraphs.join(" "), /\b20\d\d\b/);
  }
  // The English hub has no "how to read this page" section, so its tips say what free means and the long-weekend rule.
  assert.match(planTips("en").paragraphs.join(" "), /Free means free entry/);
  assert.match(planTips("en").paragraphs.join(" "), /long weekend/);
  const dir = new URL("../src/components/programmatic/weekend/", import.meta.url);
  assert.match(readFileSync(new URL("HubPage.tsx", dir), "utf8"), /<PlanTips locale=\{locale\} \/>/);
  assert.match(readFileSync(new URL("EnglishWeekend.tsx", dir), "utf8"), /<PlanTips locale="en" \/>/);
});

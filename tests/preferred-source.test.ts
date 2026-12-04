import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { classifyLinkClick } from "@/lib/analytics/clicks";
import { LOCALES } from "@/lib/i18n/config";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  PREFERRED_SOURCE_ENTRY_KEYS,
  PREFERRED_SOURCE_LABEL,
  PREFERRED_SOURCE_NOTE,
  PREFERRED_SOURCE_URL,
  preferredSourceForEntry,
} from "@/lib/share/preferred-source";

/**
 * Plan 14.1 and 14.2 (1 Dec 2026): Google's "Add to favorites" line
 * (lib/share/preferred-source.ts, components/share/PreferredSource.tsx) on the
 * hubs and the strike and election pages, after the first answer block.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(path);
  }
  return out;
}

test("the deeplink is Google's favorites format for our domain (docs of 1 Dec 2026), the old one is gone", () => {
  assert.equal(PREFERRED_SOURCE_URL, "https://www.google.com/preferences/favorites?q=catalunyainfo.com");
  for (const file of walk(join(ROOT, "src"))) {
    assert.ok(!readFileSync(file, "utf8").includes("preferences/source?q="), `${file}: old Preferred Sources deeplink`);
  }
});

test("the label says 'Add to favorites' in each language, never the old 'preferred source' branding", () => {
  assert.match(PREFERRED_SOURCE_LABEL.en, /^Add CatalunyaInfo to favorites on Google$/);
  for (const locale of LOCALES) {
    assert.ok(PREFERRED_SOURCE_LABEL[locale].includes("CatalunyaInfo"), locale);
    assert.ok(PREFERRED_SOURCE_NOTE[locale].length > 0, locale);
    assert.doesNotMatch(PREFERRED_SOURCE_LABEL[locale], /font preferida|fuente preferida|preferred source/i, locale);
    assert.doesNotMatch(`${PREFERRED_SOURCE_LABEL[locale]} ${PREFERRED_SOURCE_NOTE[locale]}`, /!/, `${locale}: no exclamation`);
  }
});

test("its click is GA4's outbound `click` only: our classifier leaves it alone, so nothing is counted twice", () => {
  for (const locale of LOCALES) {
    for (const placement of [null, "return_step", "next_step"]) {
      assert.equal(
        classifyLinkClick({ href: PREFERRED_SOURCE_URL, siteHost: "www.catalunyainfo.com", locale, channelUrl: "https://whatsapp.com/channel/x", inSources: false, inCalculator: false, placement }),
        null,
      );
    }
  }
});

test("the content pages that carry it are real entry keys", () => {
  const sources = walk(join(ROOT, "src/lib")).map((file) => readFileSync(file, "utf8")).join("\n");
  for (const key of PREFERRED_SOURCE_ENTRY_KEYS) {
    assert.ok(sources.includes(`"${key}"`) && sources.split(`"${key}"`).length > 2, `${key}: not an entries.key outside this list`);
    assert.ok(preferredSourceForEntry(key));
  }
  assert.equal(preferredSourceForEntry(null), false);
  assert.equal(preferredSourceForEntry("guide-strikes-catalonia-today"), false, "strike pages get it through ReturnStep");
});

test("placed after the first answer block on every hub and on the strike and election pages", () => {
  // Strike and election pages (EntryArticle, the election hub, comarca and town pages): with the "keep it" block.
  const returnStep = read("src/components/ReturnStep.tsx");
  assert.match(returnStep, /<\/aside>\s*<PreferredSource locale=\{locale\} \/>/);
  // Holiday hubs (ca, es, en) and the Spain 2027 calendar (es, ca/en editions).
  for (const file of [
    "src/components/programmatic/holidays/HubPage.tsx",
    "src/components/programmatic/holidays/EnglishHubPage.tsx",
    "src/components/programmatic/spain-2027/pages.tsx",
    "src/components/programmatic/spain-2027/pages-intl.tsx",
  ]) {
    const source = read(file);
    assert.equal(source.split("<PreferredSource ").length - 1, 1, `${file}: one line`);
  }
  // The Spain hubs: after the answer list and its source, before the lead, which stands between it and the ad box.
  for (const file of ["src/components/programmatic/spain-2027/pages.tsx", "src/components/programmatic/spain-2027/pages-intl.tsx"]) {
    const source = read(file);
    const at = source.indexOf("<PreferredSource ");
    const lead = source.indexOf('className="ci-lead"', at);
    const ad = source.indexOf("<AdSlot", at);
    assert.ok(at > source.indexOf("BOE_REF.pdf") && lead > at && ad > lead, `${file}: answer, source, line, lead, ad`);
  }
  // EntryArticle: no longer in the byline row; under the summary or with the box after the answer.
  const article = read("src/components/pages/EntryArticle.tsx");
  assert.doesNotMatch(article, /answerFirst \? <PreferredSource/);
  assert.match(article, /preferredInSummary \? preferredNode : null/);
});

test("no layout shift: server-rendered text, no client code, no third-party script", () => {
  const component = read("src/components/share/PreferredSource.tsx");
  assert.doesNotMatch(component, /"use client"|useEffect|useState|<script|<img|publisher\.js/);
  assert.match(component, /rel="noopener"/);
  assert.match(component, /className="sr-only"/, "says it opens a new tab to screen readers");
});

test("buildMetadata: noindexFollow keeps a held-out list page's links followed", () => {
  const before = { env: process.env.VERCEL_ENV, allow: process.env.NEXT_PUBLIC_ALLOW_INDEXING };
  process.env.VERCEL_ENV = "production";
  process.env.NEXT_PUBLIC_ALLOW_INDEXING = "true";
  try {
    const held = buildMetadata({ locale: "ca", path: "/ca/actualitat/", title: "Actualitat", noindex: true, noindexFollow: true });
    assert.deepEqual(held.robots, { index: false, follow: true });
    const closed = buildMetadata({ locale: "ca", path: "/ca/actualitat/", title: "Actualitat", noindex: true });
    assert.deepEqual(closed.robots, { index: false, follow: false, nocache: true });
  } finally {
    if (before.env === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = before.env;
    if (before.allow === undefined) delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;
    else process.env.NEXT_PUBLIC_ALLOW_INDEXING = before.allow;
  }
});

test("the section page and the sitemap apply the news index rule", () => {
  const page = read("src/app/(public)/[locale]/[...slug]/page.tsx");
  // 4 Dec 2026 (46C): decided per language for every locale, then this locale's flag drives noindex (links followed).
  assert.match(page, /key === "news"[\s\S]{0,300}newsIndexIndexable\(await listBySection\(l, key, \{ limit: NEWS_INDEX_SCAN \}\)\)/);
  assert.match(page, /noindex: !newsIndexable\[locale\],\s*noindexFollow: true/);
  const sitemap = read("src/app/sitemap.ts");
  assert.match(sitemap, /key === "news"\s*\?\s*newsIndexIndexable\(/);
});

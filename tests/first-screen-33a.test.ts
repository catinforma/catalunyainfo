import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { RELATED_LINK_CONTEXTS } from "../src/lib/analytics/events.ts";

/*
 * Batch 33A (3 Dec 2026, owner: "remove noise"): the answer starts within the
 * first ~550 px of a 390x844 phone. Measured on production with the layout
 * simulated in the browser (docs/SEO_EXPERIMENTS.md, "33A"): strike hub
 * 523 -> 412 px, Barcelona holidays 386 -> 301, December bridge guide
 * 742 -> 505, the 8 Dec date page 447 -> 362.
 */

const ROOT = new URL("../", import.meta.url).pathname;
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

test("share: the compact bar is md-up only, and every template with one also has the full bar at the end", () => {
  assert.match(read("src/components/share/ShareBar.tsx"), /<div className=\{`max-md:hidden \$\{className \?\? "mt-3"\}`\}>\{controls\}<\/div>/);
  const files = walk(join(ROOT, "src/components")).filter((f) => f.endsWith(".tsx") && !f.includes("/share/"));
  let templates = 0;
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    const bars = src.match(/<ShareBar [^>]*\/>/g) ?? [];
    if (bars.length === 0) continue;
    templates++;
    const full = bars.filter((b) => /variant="full"/.test(b)).length;
    assert.ok(full >= 1, `${file}: a phone reader needs the full bar (the compact one is hidden below md)`);
  }
  assert.ok(templates > 50, `${templates} templates`);
});

test("article header: author and stamp on the first phone line, the date after them; no share row, no index before the answer", () => {
  const src = read("src/components/pages/EntryArticle.tsx");
  const header = src.slice(src.indexOf("<header"), src.indexOf("</header>"));
  assert.match(header, /className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1\.5 text-xs text-\[var\(--color-muted\)\] md:mt-5 md:gap-x-5 md:gap-y-2"/);
  assert.match(header, /<span className="max-md:order-last">\s*\{t\.meta\.updatedOn\}/);
  assert.match(header, /dates\.showModified \? "max-md:hidden" : "max-md:order-last"/);
  // The compact bar stays in the header for md up; ShareBar hides it on phones (test above).
  assert.equal(header.match(/<ShareBar /g)?.length, 1);
  assert.doesNotMatch(header, /variant="full"/);
  // The phone index: under the summary on answer-first pages, else after the first answer section of the body.
  assert.doesNotMatch(src, /\{layout\?\.summary \? null : phoneToc\}/);
  assert.match(src, /const tocInsert = phoneToc && !layout\?\.summary \? \{ at: bodyInsert\?\.at \?\? nextStepIndex\(body\), node: phoneToc \} : undefined;/);
  // Same phone crop for every hero.
  assert.match(src, /className="w-full object-cover max-h-\[32vw\] md:max-h-\[32rem\]"/);
});

test("one onward call under the summary: the favourites line goes into the body when the next-step box is there", () => {
  const src = read("src/components/pages/EntryArticle.tsx");
  assert.match(src, /const preferredInSummary = Boolean\(preferredNode && layout\?\.summary && !nextStepInSummary\);/);
});

test("the 29N election line is gone: module, component, call sites and click context", () => {
  for (const file of walk(join(ROOT, "src"))) {
    if (!/\.(ts|tsx)$/.test(file)) continue;
    const src = readFileSync(file, "utf8");
    assert.doesNotMatch(src, /ElectionLine|election-line|electionLine\b/, file);
  }
  assert.ok(!(RELATED_LINK_CONTEXTS as readonly string[]).includes("election_line"));
});

test("alert strip: one line on phones; breadcrumbs closer to the H1 on phones", () => {
  const alerts = read("src/components/NewsAlerts.tsx");
  assert.match(alerts, /<nav className="ci-alerts max-md:text-\[0\.8125rem\]"/);
  assert.match(alerts, /<a href=\{line\.href\} className="max-md:block max-md:truncate">/);
  assert.match(read("src/components/Breadcrumbs.tsx"), /className="mb-3 text-xs text-\[var\(--color-muted\)\] md:mb-5"/);
  assert.match(read("src/components/VerifiedStamp.tsx"), /ci-verified whitespace-nowrap/);
});

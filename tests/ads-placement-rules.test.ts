import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  INSERT_MARGIN_SCREENS,
  RAIL_GAP,
  belowFold,
  blockKind,
  entryTopAdIndex,
  homeEndBefore,
  insertFloor,
  neighbourKind,
  planEnd,
  planInArticle,
  railSpan,
  slotFits,
  type ElementFacts,
} from "../src/lib/ads/placement.ts";
import { guidance } from "../src/lib/programmatic/fuel/copy.ts";

/*
 * Page-experience rules for the ad units (28 Nov 2026 code audit; the owner
 * approved this ads batch on 29 Nov 2026). AdSense counts accidental clicks
 * as invalid traffic, and a unit that moves the text costs CLS: no unit next
 * to something clickable, and no unit built in the browser inserted on or
 * near the screen.
 */

const read = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");

const el = (over: Partial<ElementFacts>): ElementFacts => ({ tag: "p", links: 0, linkChars: 0, chars: 200, controls: 0, ad: false, ...over });

test("no client insertion inside the initial viewport: an anchor must be a screen below the viewport's bottom", () => {
  assert.equal(INSERT_MARGIN_SCREENS, 1);
  const vh = 800;
  // Loaded at the top: the screen is 0-800, the margin 800-1600.
  assert.equal(insertFloor(0, vh), 1600);
  for (const top of [0, 400, 799, 800, 1599]) assert.ok(!belowFold(top, 0, vh), `${top} is on or near the screen`);
  assert.ok(belowFold(1600, 0, vh));
  // Scrolled to 3000 (a restored position or a #anchor): the floor follows the reader, and nothing goes above the screen either.
  assert.equal(insertFloor(3000, vh), 4600);
  assert.ok(!belowFold(2000, 3000, vh), "above the screen: no insertion (it would shift what is read where scroll anchoring is missing)");
  assert.ok(!belowFold(3500, 3000, vh));
  assert.ok(belowFold(4600, 3000, vh));
});

test("planInArticle never picks an anchor above the floor, whatever the spacing allows (the old rule allowed half a screen)", () => {
  const vh = 800;
  const headings = [300, 500, 900, 1300, 1700, 2600, 3500, 5200];
  const floor = insertFloor(0, vh);
  const picks = planInArticle({ headings, units: [], viewport: vh, budget: 5, floor });
  assert.ok(picks.length > 0);
  for (const i of picks) assert.ok(headings[i]! >= floor, `heading ${i} at ${headings[i]} is below the floor ${floor}`);
  // The audit case: the first heading past half a screen (500 > 400) used to be chosen; now it is not.
  assert.ok(!picks.includes(1));
  // Scrolled down: the floor moves with the reader.
  const later = planInArticle({ headings, units: [], viewport: vh, budget: 5, floor: insertFloor(2000, vh) });
  for (const i of later) assert.ok(headings[i]! >= 3600);
  // A heading whose neighbours are links is never a candidate.
  const fits = headings.map((_, i) => i !== 4);
  assert.ok(!planInArticle({ headings, units: [], viewport: vh, budget: 5, floor, fits }).includes(4));
});

test("neighbours: navs, forms, jump links, buttons, link lists, tables of links and other ads are clickable", () => {
  for (const tag of ["nav", "form", "details", "summary", "button", "input", "select", "textarea", "footer", "header", "menu"]) {
    assert.equal(neighbourKind(el({ tag })), "clickable", tag);
  }
  // The phone index: <details> of jump links. The sidebar index: <nav> of jump links.
  assert.equal(neighbourKind(el({ tag: "details", links: 9, linkChars: 300, chars: 320, controls: 1 })), "clickable");
  // A list of links, a table with a link per row, a calculator section (inputs), a box of links, another unit.
  assert.equal(neighbourKind(el({ tag: "ul", links: 1, linkChars: 10, chars: 400 })), "clickable");
  assert.equal(neighbourKind(el({ tag: "table", links: 12, linkChars: 120, chars: 900 })), "clickable");
  assert.equal(neighbourKind(el({ tag: "section", controls: 4, chars: 600 })), "clickable");
  assert.equal(neighbourKind(el({ tag: "aside", links: 3, linkChars: 60, chars: 200 })), "clickable");
  assert.equal(neighbourKind(el({ tag: "div", role: "navigation" })), "clickable");
  assert.equal(neighbourKind(el({ tag: "aside", ad: true })), "clickable");
  // A source line that is mostly links ("INE: table 1 · table 2").
  assert.equal(neighbourKind(el({ tag: "p", links: 2, linkChars: 30, chars: 40 })), "clickable");
  // Nothing known: no fit.
  assert.equal(neighbourKind(null), "clickable");
});

test("neighbours: text, a paragraph with an inline link, data tables, figures are quiet; headings are looked through", () => {
  assert.equal(neighbourKind(el({ tag: "p" })), "quiet");
  assert.equal(neighbourKind(el({ tag: "p", links: 1, linkChars: 20, chars: 300 })), "quiet");
  assert.equal(neighbourKind(el({ tag: "div", chars: 800 })), "quiet");
  assert.equal(neighbourKind(el({ tag: "table", chars: 800 })), "quiet");
  assert.equal(neighbourKind(el({ tag: "ul", chars: 300 })), "quiet");
  assert.equal(neighbourKind(el({ tag: "figure", chars: 40 })), "quiet");
  assert.equal(neighbourKind(el({ tag: "h2", chars: 40 })), "heading");
  assert.equal(neighbourKind(el({ tag: "h3", links: 1, linkChars: 30, chars: 40 })), "clickable", "a heading that is a link");
});

test("slotFits: quiet above, and quiet below once past any heading; never next to a nav, list or form", () => {
  assert.ok(slotFits("quiet", ["quiet"]));
  assert.ok(slotFits("quiet", ["heading", "quiet"]));
  assert.ok(!slotFits("clickable", ["quiet"]), "under the related-calculators nav");
  assert.ok(!slotFits("quiet", ["clickable"]), "above a nav or a FAQ");
  assert.ok(!slotFits("quiet", ["heading", "clickable"]), "above a heading and its link list");
  assert.ok(!slotFits("heading", ["quiet"]), "between a heading and its text");
  assert.ok(!slotFits(null, ["quiet"]));
  assert.ok(!slotFits("quiet", []));
  assert.ok(!slotFits("quiet", ["heading"]));
});

test("the end unit: the lowest fitting anchor in the lower half, below the floor; none rather than one beside links", () => {
  const anchors = [
    { top: 5000, fits: false }, // end of the text, right above the "keep reading" links
    { top: 4200, fits: true },
    { top: 3000, fits: true },
    { top: 1000, fits: true }, // upper half
  ];
  assert.equal(planEnd({ anchors, floor: 1600, articleTop: 500, articleBottom: 5000 }), 1);
  assert.equal(planEnd({ anchors, floor: 4500, articleTop: 500, articleBottom: 5000 }), null, "all fitting anchors are near the screen");
  assert.equal(planEnd({ anchors: [anchors[0]!, anchors[3]!], floor: 0, articleTop: 500, articleBottom: 5000 }), null, "only the upper half fits");
});

test("the calculator rail starts under the calculator, its result and the related-calculators nav, and stops above the next calculator", () => {
  const blocks = [
    { top: 0, bottom: 900, kind: "form" as const }, // inputs, button, result
    { top: 920, bottom: 960, kind: "quiet" as const }, // disclaimer
    { top: 980, bottom: 1200, kind: "clickable" as const }, // related calculators <nav>
    { top: 1240, bottom: 1280, kind: "heading" as const },
    { top: 1300, bottom: 2600, kind: "quiet" as const },
    { top: 2640, bottom: 3400, kind: "form" as const }, // a second calculator
    { top: 3420, bottom: 4000, kind: "quiet" as const },
  ];
  const span = railSpan({ proseTop: 0, proseBottom: 4000, blocks })!;
  assert.ok(span.top >= 1200 + RAIL_GAP, `starts at ${span.top}, under the nav`);
  assert.equal(span.top, 1300);
  assert.equal(span.bottom, 2640 - RAIL_GAP);
  // Never beside the inputs or the button: the span and every form block are disjoint.
  for (const b of blocks.filter((x) => x.kind === "form")) assert.ok(span.bottom <= b.top || span.top >= b.bottom);
  // No calculator on the page: the whole column.
  assert.deepEqual(railSpan({ proseTop: 100, proseBottom: 3000, blocks: [{ top: 100, bottom: 3000, kind: "quiet" }] }), { top: 100, bottom: 3000 });
  // Nothing quiet after the calculator: no rail.
  assert.equal(railSpan({ proseTop: 0, proseBottom: 1200, blocks: blocks.slice(0, 3) }), null);
  // The runtime measures it and lays the rail out in it; the units stay sticky only inside their own slice of it.
  const src = read("components/AdsRuntime.tsx");
  assert.match(src, /const span = railSpanOf\(prose\);\s*const top = span\?\.top \?\? 0;/);
  assert.match(src, /const count = Math\.min\(span \? railCount\(span\.bottom - span\.top\) : 0, room\)/);
});

test("article top box: in the body, never first, never next to the phone index, an insert of links or a list of links", () => {
  const p = (text = "Text.") => ({ type: "paragraph", text });
  const h2 = { type: "heading", level: 2, text: "Section" };
  // Lead, then a list of links, then text: not after the lead (the list is next) nor after the list, but after the text that follows it.
  const body = [p("Lead."), { type: "list", items: ["[a](/a/)", "[b](/b/)"] }, p(), h2, p(), p()];
  assert.equal(entryTopAdIndex(body, []), 3);
  // Simple article: after the lead.
  assert.equal(entryTopAdIndex([p("Lead."), p(), h2, p()], []), 1);
  assert.equal(entryTopAdIndex([p("Lead."), h2, p()], []), 1, "a heading is looked through");
  // Never before the first block (above it are the jump links of the phone index on long pages).
  assert.notEqual(entryTopAdIndex([p(), p()], []), 0);
  // The "next useful step" box (links) inserted before block 1: not at 1; the "keep reading" box replacing a list: not next to it.
  assert.equal(entryTopAdIndex([p("Lead."), p(), p(), p()], [{ at: 1 }]), 2);
  assert.equal(entryTopAdIndex([p("Lead."), { type: "relatedLinks" }, p(), p()], [{ at: 1, replace: true }]), 3);
  assert.equal(entryTopAdIndex([p("Lead."), h2, p()], [{ at: 2 }]), null, "a heading then the links box");
  // Not at the very end (the onward boxes follow the body), and none when nothing fits.
  assert.equal(entryTopAdIndex([p("Lead.")], []), null);
  assert.equal(entryTopAdIndex([p("Lead."), { type: "faq" }, { type: "calculator" }], []), null);
  // Block kinds: a paragraph that is one link, a FAQ (buttons), a calculator are clickable; text is quiet.
  assert.equal(blockKind(p("[Read the BOE](https://www.boe.es/)")), "clickable");
  assert.equal(blockKind(p("A long sentence of text with one [inline link](/x/) inside it, as articles have.")), "quiet");
  assert.equal(blockKind({ type: "faq" }), "clickable");
  assert.equal(blockKind({ type: "list", items: ["plain", "text"] }), "quiet");
  const src = read("components/pages/EntryArticle.tsx");
  assert.match(src, /const adAt = entryTopAdIndex\(body, \[bodyInsert, tocInsert, onwardInsert\]/);
  assert.match(src, /insert=\{\[bodyInsert, tocInsert, onwardInsert, adInsert\]\}/);
});

test("home: the end box sits between two card grids, never above the footer, after the events list or next to the in-feed card", () => {
  const S = (key: string) => ({ key, grid: key !== "events" });
  assert.equal(homeEndBefore(["destinations", "guides", "events", "routes", "news"].map(S), "destinations"), 4);
  assert.equal(homeEndBefore(["guides", "events", "news"].map(S), "guides"), null, "after the events list only");
  assert.equal(homeEndBefore(["guides", "news"].map(S), "guides"), null, "right after the grid with the in-feed card");
  assert.equal(homeEndBefore(["news"].map(S)), null);
  const home = read("app/(public)/[locale]/page.tsx");
  assert.match(home, /const endBefore = homeEndBefore\(/);
  assert.match(home, /\{index === endBefore \? <AdSlot kind="home-end"/);
  assert.doesNotMatch(home, /<AdSlot kind="home-end"[^\n]*\/>\s*<\/main>/);
  // The home top box: 1.5rem more than the hero's padding, under its row of calculator links.
  assert.match(read("app/globals.css"), /\.ci-ad-home-top \{\s*margin-top: 1\.5rem;/);
});

test("fuel pages: the box goes between the first two guidance sections, which always exist and are text", () => {
  for (const locale of ["ca", "es", "en"] as const) {
    for (const r of ["open", "render"] as const) {
      const g = guidance(locale, r);
      assert.ok(g.length >= 2, `${locale}/${r}: ${g.length} sections`);
      for (const text of [...g[0]!.paragraphs, ...g[1]!.paragraphs]) assert.equal(blockKind({ type: "paragraph", text }), "quiet", text);
    }
  }
  assert.match(read("components/programmatic/fuel/parts.tsx"), /\{i === 1 \? ad : null\}/);
  for (const f of ["FuelHubPage", "FuelPlacePage", "SpainPages"]) assert.match(read(`components/programmatic/fuel/${f}.tsx`), /ad=\{<AdSlot kind="top"/, f);
});

test("runtime: template boxes next to links are not filled; the sidebar unit never goes under the sidebar index", () => {
  const src = read("components/AdsRuntime.tsx");
  assert.match(src, /if \(!home && rendered\(box\) && !fitsBetween\(step\(box, "prev", main\), step\(box, "next", main\), main\)\) \{\s*settleEmpty\(box\);/);
  assert.match(src, /const quiet = !above \|\| edgeKinds\(above, "prev"\)\[0\] === "quiet";/);
  assert.match(src, /const pick = planEnd\(\{ anchors, floor,/);
});

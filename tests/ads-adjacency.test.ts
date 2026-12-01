import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import test from "node:test";

import ts from "typescript";

import { neighbourKind, slotFits, type NeighbourKind } from "../src/lib/ads/placement.ts";

/*
 * 28 Nov 2026 audit (owner approved the ads batch on 29 Nov): AdSense counts
 * accidental clicks as invalid traffic, so no server-rendered ad box may stand
 * next to a nav, a link list, jump links, a button, a form or a calculator.
 * This reads every <AdSlot> in the source (TypeScript's parser) and checks the
 * element right above it and the first non-heading element below it with the
 * same rule the browser applies to the units it builds (lib/ads/placement.ts
 * neighbourKind + slotFits). Components are classified by hand below, after
 * reading what they render; a new neighbour fails until it is classified.
 */

const SRC = new URL("../src/", import.meta.url).pathname;

/**
 * What each component renders, as a neighbour of an ad box (read 29 Nov 2026).
 * "clickable" = it renders a nav, links, buttons or inputs at its edge.
 */
const COMPONENTS: Record<string, NeighbourKind> = {
  // Boxes of links or buttons.
  CalculatorNextStep: "clickable", // <nav> "related calculators" list (calculators/MoreCalculators.tsx)
  NextStep: "clickable", // "next useful step" box of links
  TownQuickLinks: "clickable", // the town's quick links
  FaqSection: "clickable", // <details>/<summary> questions
  ShareBar: "clickable",
  OtherProvinces: "clickable",
  DriverGuides: "clickable",
  StationSection: "clickable", // tables of comarca/town pages (links per row)
  FuelPrices: "clickable", // live price table: fuel select, sort buttons, a map link per station
  AreaTable: "clickable", // fuel hub: a table with a link per area
  ProvinceTable: "clickable", // fuel Spain hub: a table with a link per province
  ReservoirTable: "clickable", // reservoirs hub: a table with a link per reservoir
  NoPrices: "clickable", // one sentence that is a link to the official map
  SiteFooter: "clickable",
  EntryCard: "clickable", // a card is one big link (home grids)
  PreferredSource: "clickable", // Google's "Add to favorites" link line (share/PreferredSource.tsx, 1 Dec 2026)
  // Quiet: text, data tables, figures.
  Quote: "quiet",
  Paragraphs: "quiet",
  PlacePhoto: "quiet",
  Table: "quiet",
  AmountsTable: "quiet",
  ScheduleTable: "quiet",
  RegionChart: "quiet",
  HolidayStatus: "quiet",
  Guidance: "quiet", // fuel: sections of paragraphs (fuel/parts.tsx)
  FairAccess: "quiet", // paragraphs on how to get to the fair
  TimetableSection: "quiet", // Rodalies: timetable tables, no links
  ReservoirReading: "quiet", // the live reading box: figures, then one small official-source line
  Grid: "quiet", // average salary: a data table, no links
  RulesTable: "quiet", // inheritance by region: a data table, no links
};

/** Components that hold inputs or buttons by name. */
const CONTROL_NAME = /(Calculator|Planner|Checker|Finder|Picker|Builder|Form|SearchBox)$/;
const LINK_TAGS = new Set(["a", "A", "Link", "IntentLink"]);
const CONTROL_TAGS = new Set(["input", "select", "textarea", "button", "summary", "form", "details"]);

function tagName(n: ts.JsxElement | ts.JsxSelfClosingElement): string {
  const t = ts.isJsxElement(n) ? n.openingElement.tagName : n.tagName;
  return t.getText();
}

interface Facts {
  links: number;
  linkChars: number;
  chars: number;
  controls: number;
  ad: boolean;
  unknown: string[];
  clickableChild: boolean;
}

/** Links, controls and text in a subtree (a link inside a .map() counts as a list of them). */
function facts(node: ts.Node): Facts {
  const f: Facts = { links: 0, linkChars: 0, chars: 0, controls: 0, ad: false, unknown: [], clickableChild: false };
  const walk = (n: ts.Node, inLink: boolean, inMap: boolean) => {
    if (ts.isJsxText(n)) {
      const len = n.getText().replace(/\s+/g, " ").trim().length;
      f.chars += len;
      if (inLink) f.linkChars += len;
      return;
    }
    if (ts.isJsxExpression(n) && n.expression && !containsJsx(n.expression)) {
      // A string or number from the data: assume a sentence.
      f.chars += 60;
      if (inLink) f.linkChars += 60;
      return;
    }
    let link = inLink;
    let map = inMap;
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "map") map = true;
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) {
      const tag = tagName(n);
      if (tag === "AdSlot") f.ad = true;
      if (LINK_TAGS.has(tag)) {
        f.links += map ? 3 : 1;
        link = true;
      }
      if (CONTROL_TAGS.has(tag) || CONTROL_NAME.test(tag)) f.controls++;
      if (/^[A-Z]/.test(tag) && !LINK_TAGS.has(tag) && tag !== "AdSlot" && !CONTROL_NAME.test(tag)) {
        const k = COMPONENTS[tag];
        if (k === "clickable") f.clickableChild = true;
      }
    }
    ts.forEachChild(n, (c) => walk(c, link, map));
  };
  walk(node, false, false);
  return f;
}

function containsJsx(n: ts.Node): boolean {
  let found = false;
  const walk = (c: ts.Node) => {
    if (found) return;
    if (ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c) || ts.isJsxFragment(c)) {
      found = true;
      return;
    }
    ts.forEachChild(c, walk);
  };
  walk(n);
  return found;
}

/** The outermost JSX nodes an expression can render. */
function jsxRoots(n: ts.Node): (ts.JsxElement | ts.JsxSelfClosingElement | ts.JsxFragment)[] {
  const out: (ts.JsxElement | ts.JsxSelfClosingElement | ts.JsxFragment)[] = [];
  const walk = (c: ts.Node) => {
    if (ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c) || ts.isJsxFragment(c)) {
      out.push(c);
      return;
    }
    ts.forEachChild(c, walk);
  };
  walk(n);
  return out;
}

const unknown = new Set<string>();

function kindOfElement(n: ts.JsxElement | ts.JsxSelfClosingElement | ts.JsxFragment, side: "prev" | "next"): NeighbourKind {
  if (ts.isJsxFragment(n) || (ts.isJsxElement(n) && tagName(n) === "Fragment")) {
    const kids = n.children.filter(meaningful);
    const edge = side === "prev" ? kids[kids.length - 1] : kids[0];
    return edge ? kindOfChild(edge, side).kind : "quiet";
  }
  const tag = tagName(n);
  if (tag === "AdSlot") return "clickable";
  // A <section> of the text is judged by its edge, as the browser does (AdsRuntime edgeOf): its first
  // children below a unit (headings looked through), its last child above one.
  if (tag === "section" && ts.isJsxElement(n) && facts(n).controls === 0) {
    const kids = n.children.filter(meaningful);
    const ordered = side === "prev" ? kids.slice().reverse() : kids;
    for (const kid of ordered) {
      const k = kindOfChild(kid, side);
      if (k.kind === "heading" && side === "next") continue;
      return k.kind;
    }
    return "quiet";
  }
  if (LINK_TAGS.has(tag)) return "clickable";
  if (/^[A-Z]/.test(tag)) {
    if (CONTROL_NAME.test(tag)) return "clickable";
    const k = COMPONENTS[tag];
    if (!k) {
      unknown.add(tag);
      return "clickable";
    }
    return k;
  }
  const f = facts(n);
  if (f.clickableChild) return "clickable";
  const attrs = ts.isJsxElement(n) ? n.openingElement.attributes : n.attributes;
  const role = attrs.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === "role");
  const roleValue = role && ts.isJsxAttribute(role) && role.initializer && ts.isStringLiteral(role.initializer) ? role.initializer.text : null;
  return neighbourKind({ tag, role: roleValue, links: f.links, linkChars: f.linkChars, chars: f.chars, controls: f.controls, ad: f.ad });
}

function meaningful(c: ts.JsxChild): boolean {
  if (ts.isJsxText(c)) return c.getText().trim().length > 0;
  if (ts.isJsxExpression(c)) return Boolean(c.expression);
  return true;
}

/** A child's kind, and whether it may render nothing (then the one beyond it is a neighbour too). */
function kindOfChild(c: ts.JsxChild, side: "prev" | "next"): { kind: NeighbourKind; optional: boolean } {
  if (ts.isJsxText(c)) return { kind: "quiet", optional: false };
  if (ts.isJsxExpression(c)) {
    const e = c.expression!;
    const roots = jsxRoots(e);
    if (roots.length === 0) return { kind: "quiet", optional: false };
    const kinds = roots.map((r) => kindOfElement(r, side));
    const optional = /\bnull\b|\bundefined\b|&&/.test(e.getText()) || roots.length < 2 && ts.isConditionalExpression(skipParens(e));
    const kind: NeighbourKind = kinds.includes("clickable") ? "clickable" : kinds.every((k) => k === "heading") ? "heading" : "quiet";
    return { kind, optional };
  }
  return { kind: kindOfElement(c as ts.JsxElement, side), optional: false };
}

function skipParens(e: ts.Expression): ts.Expression {
  while (ts.isParenthesizedExpression(e)) e = e.expression;
  return e;
}

/** The JSX child list a node sits in, climbing through fragments, conditionals and real elements at the edges. */
function siblings(node: ts.Node, side: "prev" | "next"): ts.JsxChild[] {
  const out: ts.JsxChild[] = [];
  let cur: ts.Node = node;
  for (let guard = 0; guard < 12; guard++) {
    const parent: ts.Node | undefined = cur.parent;
    if (!parent) break;
    if (ts.isJsxElement(parent) || ts.isJsxFragment(parent)) {
      const kids = parent.children.filter(meaningful);
      const i = kids.indexOf(cur as ts.JsxChild);
      const rest = side === "prev" ? kids.slice(0, i).reverse() : kids.slice(i + 1);
      out.push(...rest);
      cur = parent;
      continue;
    }
    if (ts.isJsxExpression(parent) || ts.isParenthesizedExpression(parent) || ts.isConditionalExpression(parent) || ts.isBinaryExpression(parent)) {
      cur = parent;
      continue;
    }
    break;
  }
  return out;
}

function neighbours(slot: ts.Node): { prev: NeighbourKind | null; next: NeighbourKind[] } {
  let prev: NeighbourKind | null = null;
  for (const c of siblings(slot, "prev")) {
    const k = kindOfChild(c, "prev");
    if (k.kind === "clickable") {
      prev = "clickable";
      break;
    }
    if (prev === null) prev = k.kind;
    if (!k.optional) break;
  }
  const next: NeighbourKind[] = [];
  for (const c of siblings(slot, "next")) {
    const k = kindOfChild(c, "next");
    next.push(k.kind);
    if (k.kind === "clickable") break;
    if (k.kind === "heading" || k.optional) continue;
    break;
  }
  return { prev, next };
}

function tsxFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...tsxFiles(p));
    else if (p.endsWith(".tsx")) out.push(p);
  }
  return out;
}

interface Found {
  file: string;
  line: number;
  kind: string;
  prev: NeighbourKind | null;
  next: NeighbourKind[];
  inJsxChildren: boolean;
}

function findSlots(): Found[] {
  const found: Found[] = [];
  for (const file of tsxFiles(SRC)) {
    const text = readFileSync(file, "utf8");
    if (!text.includes("<AdSlot")) continue;
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const walk = (n: ts.Node) => {
      if ((ts.isJsxSelfClosingElement(n) || ts.isJsxElement(n)) && tagName(n) === "AdSlot") {
        const attrs = ts.isJsxElement(n) ? n.openingElement.attributes : n.attributes;
        const kindAttr = attrs.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === "kind");
        const kind = kindAttr && ts.isJsxAttribute(kindAttr) && kindAttr.initializer && ts.isStringLiteral(kindAttr.initializer) ? kindAttr.initializer.text : "?";
        let p: ts.Node | undefined = n.parent;
        while (p && (ts.isParenthesizedExpression(p) || ts.isConditionalExpression(p) || ts.isBinaryExpression(p) || ts.isJsxExpression(p))) p = p.parent;
        const inJsxChildren = Boolean(p && (ts.isJsxElement(p) || ts.isJsxFragment(p)));
        const { prev, next } = inJsxChildren ? neighbours(n) : { prev: null, next: [] };
        found.push({ file: relative(SRC, file), line: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1, kind, prev, next, inJsxChildren });
      }
      ts.forEachChild(n, walk);
    };
    walk(sf);
  }
  return found;
}

const SLOTS = findSlots();

test("the walker finds the ad boxes (top of the templates, the article insert, the home page)", () => {
  assert.ok(SLOTS.length >= 45, `${SLOTS.length} boxes`);
  // EntryArticle's box goes through BlockRenderer's insert (lib/ads/placement.ts entryTopAdIndex, tested in ads-live).
  // The fuel pages hand theirs to Guidance, which puts it between its first two sections (fuel/parts.tsx).
  const outside = SLOTS.filter((s) => !s.inJsxChildren).map((s) => s.file).sort();
  assert.deepEqual(outside, [
    "components/pages/EntryArticle.tsx",
    "components/programmatic/fuel/FuelHubPage.tsx",
    "components/programmatic/fuel/FuelPlacePage.tsx",
    "components/programmatic/fuel/SpainPages.tsx",
  ]);
});

test("every neighbour of an ad box is classified (read what a new component renders, then add it above)", () => {
  assert.deepEqual([...unknown].sort(), []);
});

test("no server-rendered ad box next to a nav, a link list, jump links, a button, a form or a calculator", () => {
  const bad = SLOTS.filter((s) => s.inJsxChildren && !s.kind.startsWith("home-")).filter((s) => !slotFits(s.prev, s.next));
  assert.deepEqual(
    bad.map((s) => `${s.file}:${s.line} prev=${s.prev} next=${s.next.join(",")}`),
    [],
  );
});

/**
 * Where the in-article units go (components/AdsRuntime.tsx measures the page
 * and asks this; it has no DOM access, so the rules are testable).
 *
 * Owner, 24 Nov 2026: more ads, even if they annoy. The limits that stay:
 * - at most MAX_UNITS_PER_PAGE units in all (server top slot, in-article,
 *   end, desktop sidebar);
 * - a unit every ~2 screens in the article, never closer than 0.75 of a
 *   screen of text to any other unit;
 * - only before an H2 that is a direct child of the article body, so never
 *   inside a table, a list or a block, and never before the sources heading
 *   (the caller passes only the headings above it);
 * - the first one after the first section, and every one at least a screen
 *   below the bottom of the viewport when it is inserted (INSERT_MARGIN_SCREENS,
 *   28 Nov audit: inserting one in view shifted the text), so the answer is
 *   read first and nothing moves on screen;
 * - never next to a nav, a link list, jump links, a button or a form
 *   (neighbourKind, slotFits below).
 *
 * Calculators (owner, 25 Nov 2026: "a les calculadores hi ha molt espai
 * lliure en ordinador, posali mes anuncis"): on desktop their text column
 * (38rem) leaves ~600 px empty on the right, so one or two sticky 300-px
 * rail units go there (CALCULATOR_RAIL_*, .ci-rail* in globals.css). They are
 * out of the text flow, so they never push or cover the calculator or the
 * text, and the page cap is 6 instead of 5 while they are on. Since the 28 Nov
 * audit the rail starts under the calculator, its result and the clickable
 * boxes under it (railSpan), so it never sits beside the inputs or the button.
 */

export const MAX_UNITS_PER_PAGE = 5;
/** The cap on a desktop calculator page that carries the right rail. */
export const MAX_UNITS_WITH_RAIL = 6;
/** Rail width in px (the 300x600 "ci-lateral" creative). */
export const RAIL_WIDTH = 300;
/** The rail unit's own label line, padding and rule (px), above its creative. */
export const RAIL_CHROME = 36;
/** Text column height (px) from which a calculator gets one rail unit, and two. */
export const RAIL_MIN_TEXT = 1200;
export const RAIL_TWO_MIN_TEXT = 3200;
/** Viewport width (px) from which the rail fits beside the 38rem column (matches .ci-rail in globals.css, 68.75rem). */
export const RAIL_MIN_VIEWPORT = 1100;
/** Least text between a unit and the next one, in screens. */
export const MIN_GAP_SCREENS = 0.75;
/** Target distance between two in-article units, top to top, in screens. */
export const PITCH_SCREENS = 2;
/** Height a placed unit takes (min-height 280 + its margins), in px. */
export const UNIT_HEIGHT = 360;

export interface UnitBox {
  top: number;
  bottom: number;
}

/**
 * Indexes (into `headings`, their tops in px before any unit is inserted) of
 * the H2s that get an in-article unit in front of them.
 *
 * @param headings top of each candidate H2, in page order, sources excluded
 * @param units units already on the page (server slot, end unit), same frame
 * @param budget how many more units the page may take
 * @param floor least top (document px) of an anchor: insertFloor(scrollY, viewport), so nothing is inserted on or near the screen
 * @param fits per heading, whether its neighbours are quiet (slotFits, measured by the runtime); all fit when omitted
 */
export function planInArticle({
  headings,
  units,
  viewport,
  budget,
  floor,
  fits,
}: {
  headings: readonly number[];
  units: readonly UnitBox[];
  viewport: number;
  budget: number;
  floor: number;
  fits?: readonly boolean[];
}): number[] {
  const chosen: number[] = [];
  const need = MIN_GAP_SCREENS * viewport;
  // Content between two in-article units so that their tops are ~2 screens apart.
  const pitch = Math.max(need, PITCH_SCREENS * viewport - UNIT_HEIGHT);
  let lastTop = -Infinity;
  // The first unit goes after the first section (the second H2), never above it.
  for (let i = 1; i < headings.length && chosen.length < budget; i++) {
    const top = headings[i]!;
    // Units are inserted from the last up, so at its own insertion each anchor
    // is still at its measured top: it must be well below the screen then.
    if (top < floor) continue;
    if (fits && !fits[i]) continue;
    if (top - lastTop < pitch) continue;
    const clear = units.every((u) => (u.top >= top ? u.top - top >= need : top - u.bottom >= need));
    if (!clear) continue;
    chosen.push(i);
    lastTop = top;
  }
  return chosen;
}

/** Units the page can still take after the ones it already has. */
export function unitBudget(alreadyOnPage: number, max: number = MAX_UNITS_PER_PAGE): number {
  return Math.max(0, max - alreadyOnPage);
}

/** A calculator tool page (not the hub): /es/calculadoras/<slug>/, /ca/calculadores/<slug>/, /en/calculators/<slug>/. */
export function isCalculatorToolPath(path: string): boolean {
  const clean = path.split(/[?#]/)[0] || "/";
  return /^\/(es\/calculadoras|ca\/calculadores|en\/calculators)\/[^/]+\/?$/.test(clean);
}

/** How many right-rail units a calculator page of this text height gets (0, 1 or 2). */
export function railCount(textHeight: number): 0 | 1 | 2 {
  if (textHeight >= RAIL_TWO_MIN_TEXT) return 2;
  if (textHeight >= RAIL_MIN_TEXT) return 1;
  return 0;
}

/** Height of a rail unit: the 600 px creative, or what the screen leaves under the sticky header (96 px), the unit's label and padding (RAIL_CHROME) and a 24 px margin; null if under 250 px. */
export function railUnitHeight(viewport: number): number | null {
  const room = Math.min(600, viewport - 96 - 24 - RAIL_CHROME);
  return room >= 250 ? room : null;
}

/* --- Page experience rules (28 Nov 2026 code audit; owner approved the ads batch on 29 Nov) ---
 * AdSense counts accidental clicks as invalid traffic, and a unit that moves
 * the text while it is read costs CLS. So:
 * - a unit built in the browser (in-article, end) is inserted only when its
 *   anchor is at least INSERT_MARGIN_SCREENS of a screen below the bottom of
 *   the viewport at that moment: inserting it moves nothing the reader sees
 *   (CLS counts only shifts of visible content; web.dev/articles/cls);
 * - no unit next to something a reader clicks: a nav, a list or table of
 *   links, the "in this page" jump links, a button, a form or a calculator,
 *   another unit, the footer. Its neighbours must be "quiet" (text, a data
 *   table, a figure); a heading between the unit and its neighbour is looked
 *   through. Every unit also keeps its margin (2rem or more, so always at
 *   least 1.5rem) and its own "Publicitat / Publicidad / Advertisement" label.
 */

/** How far below the viewport's bottom edge (in screens) a unit built in the browser may be inserted. */
export const INSERT_MARGIN_SCREENS = 1;

/** Least room (px) between the calculator (and what is clickable under it) and a rail unit. */
export const RAIL_GAP = 24;

/** True when an anchor at `top` (document px) is far enough below the viewport for a unit to be inserted there without a visible shift. */
export function belowFold(top: number, scrollY: number, viewport: number): boolean {
  return top >= scrollY + viewport * (1 + INSERT_MARGIN_SCREENS);
}

/** The first document y where a unit built in the browser may go (belowFold as a bound). */
export function insertFloor(scrollY: number, viewport: number): number {
  return scrollY + viewport * (1 + INSERT_MARGIN_SCREENS);
}

export type NeighbourKind = "quiet" | "heading" | "clickable";

/** What the runtime (or a test) knows about an element next to a unit. */
export interface ElementFacts {
  /** Lower-case tag name. */
  tag: string;
  role?: string | null;
  /** Links (a[href]) in it, itself included. */
  links: number;
  /** Characters of link text, and of all text. */
  linkChars: number;
  chars: number;
  /** Form controls, buttons, <summary>, role=button/tab/menuitem in it, itself included. */
  controls: number;
  /** It is, or holds, an ad unit. */
  ad: boolean;
}

/** Elements that are navigation or input by nature, whatever they hold. */
const CLICKABLE_TAGS = new Set(["nav", "form", "details", "summary", "button", "input", "select", "textarea", "label", "fieldset", "menu", "footer", "header", "iframe", "video", "audio"]);
const CLICKABLE_ROLES = new Set(["navigation", "button", "link", "tab", "tablist", "menu", "menubar", "menuitem", "search", "form", "toolbar"]);
const LIST_TAGS = new Set(["ul", "ol", "dl", "table"]);

/**
 * Whether an element may stand next to an ad unit.
 * - nav, forms, buttons, the jump-link index (<details>), footer, header,
 *   another unit: clickable;
 * - a list or a table with any link in it (a link list, a table of pages): clickable;
 * - anything with three links or more, or whose text is mostly links: clickable;
 * - a heading (with no link): looked through, the caller checks what follows it;
 * - the rest (paragraphs with at most a couple of inline links, data tables, figures): quiet.
 */
export function neighbourKind(f: ElementFacts | null): NeighbourKind {
  if (!f) return "clickable";
  if (f.ad) return "clickable";
  if (CLICKABLE_TAGS.has(f.tag)) return "clickable";
  if (f.role && CLICKABLE_ROLES.has(f.role)) return "clickable";
  if (f.controls > 0) return "clickable";
  if (/^h[1-6]$/.test(f.tag)) return f.links > 0 ? "clickable" : "heading";
  if (f.tag === "a") return "clickable";
  if (LIST_TAGS.has(f.tag) && f.links > 0) return "clickable";
  if (f.links >= 3) return "clickable";
  if (f.links > 0 && f.linkChars >= 0.3 * Math.max(1, f.chars)) return "clickable";
  return "quiet";
}

/**
 * A unit fits between `prev` (the element right above it) and `next` (the
 * elements below it, in order): the one above is quiet, and the first one
 * below that is not a heading is quiet. Nothing known on a side = no fit.
 */
export function slotFits(prev: NeighbourKind | null, next: readonly NeighbourKind[]): boolean {
  if (prev !== "quiet") return false;
  for (const k of next) {
    if (k === "heading") continue;
    return k === "quiet";
  }
  return false;
}

/**
 * The end unit (Multiplex): the lowest anchor (top in document px, bottom
 * first) where it fits, is below the fold at insertion time, and stays in the
 * lower half of the article. Null when there is none: the page then has no end
 * unit rather than one beside a link list.
 *
 * @param anchors candidate places, each with its top and whether its neighbours fit (slotFits)
 */
export function planEnd({ anchors, floor, articleTop, articleBottom }: { anchors: readonly { top: number; fits: boolean }[]; floor: number; articleTop: number; articleBottom: number }): number | null {
  const half = articleTop + (articleBottom - articleTop) / 2;
  let best: number | null = null;
  anchors.forEach((a, i) => {
    if (!a.fits || a.top < floor || a.top < half) return;
    if (best === null || a.top > anchors[best]!.top) best = i;
  });
  return best;
}

/**
 * The vertical span of a calculator page's right rail (offsets in the rail
 * host): it starts under the calculator and the clickable blocks right under
 * it (its result, the related-calculators nav: the last clickable block among
 * the three after it), never beside the inputs or the button, and ends above the next calculator or at the end of the text. Null
 * when nothing quiet follows the calculator.
 *
 * @param blocks the text column's direct children, in order: `form` = holds inputs or buttons
 */
export function railSpan({ proseTop, proseBottom, blocks }: { proseTop: number; proseBottom: number; blocks: readonly { top: number; bottom: number; kind: NeighbourKind | "form" }[] }): { top: number; bottom: number } | null {
  const firstForm = blocks.findIndex((b) => b.kind === "form");
  let top = proseTop;
  let from = 0;
  if (firstForm >= 0) {
    // The boxes that follow a calculator (a disclaimer, then the related-calculators nav) count with it:
    // the rail starts after the last clickable one among the next three blocks.
    let last = firstForm;
    for (let k = firstForm + 1; k <= firstForm + 3 && k < blocks.length; k++) if (blocks[k]!.kind !== "quiet" && blocks[k]!.kind !== "heading") last = k;
    let i = last + 1;
    while (i < blocks.length && blocks[i]!.kind !== "quiet") i++;
    if (i >= blocks.length) return null;
    top = Math.max(blocks[i]!.top, blocks[last]!.bottom + RAIL_GAP);
    from = i;
  }
  const nextForm = blocks.findIndex((b, j) => j >= from && b.kind === "form");
  const bottom = nextForm >= 0 ? blocks[nextForm]!.top - RAIL_GAP : proseBottom;
  return bottom > top ? { top, bottom } : null;
}

/** A body block as the server top box sees it (lib/content/blocks.ts). */
export interface BodyBlockLike {
  type: string;
  text?: unknown;
  items?: readonly unknown[];
  level?: number;
}

const MD_LINK = /\[([^\]]*)\]\([^)]*\)/g;

function textKind(text: string): NeighbourKind {
  const links = [...text.matchAll(MD_LINK)];
  const linkChars = links.reduce((n, m) => n + (m[1]?.length ?? 0), 0);
  const chars = text.replace(MD_LINK, "$1").length;
  return neighbourKind({ tag: "p", links: links.length, linkChars, chars, controls: 0, ad: false });
}

/** How a body block reads next to an ad: text, quotes, images and tables of data are quiet; lists of links, FAQs (buttons), forms, maps and boxes of links are not. */
export function blockKind(b: BodyBlockLike): NeighbourKind {
  switch (b.type) {
    case "heading":
      return "heading";
    case "paragraph":
    case "quote":
      return textKind(typeof b.text === "string" ? b.text : "");
    case "image":
    case "keyFacts":
      return "quiet";
    case "list":
      return (b.items ?? []).some((item) => typeof item !== "string" || /\]\(/.test(item)) ? "clickable" : "quiet";
    default:
      // table cells, callouts, steps and the interactive blocks are not inspected: treated as clickable.
      return "clickable";
  }
}

/**
 * Where an article's server-rendered top box goes (EntryArticle, through
 * BlockRenderer's `insert`): before the first body block i >= 1 whose
 * neighbours are quiet, never before the first block (the answer comes first,
 * and above it sit the jump links of the phone index), never next to another
 * insert (the "next useful step" and the "keep reading" boxes are links), and
 * never at the very end (the calculator line and the onward boxes follow the
 * body). Null = no top box on this page.
 *
 * @param inserts BlockRenderer's inserts: a box before block `at`, or in its place with `replace`
 */
export function entryTopAdIndex(body: readonly BodyBlockLike[], inserts: readonly { at: number; replace?: boolean }[]): number | null {
  const at = new Set(inserts.map((x) => x.at));
  const kinds = body.map((b, i) => (inserts.some((x) => x.replace && x.at === i) ? "clickable" : blockKind(b)));
  // Only in the first part of the body: the top box is the article's first unit.
  const limit = Math.min(body.length - 1, 8);
  for (let i = 1; i <= limit; i++) {
    // A box inserted before block i would sit right under the unit.
    if (at.has(i)) continue;
    const next: NeighbourKind[] = [];
    for (let j = i; j < body.length && next.length < 3; j++) {
      if (j > i && at.has(j)) {
        next.push("clickable");
        break;
      }
      next.push(kinds[j]!);
      if (kinds[j] !== "heading") break;
    }
    if (slotFits(kinds[i - 1]!, next)) return i;
  }
  return null;
}

/**
 * Home pages: before which section (index into the populated sections) the
 * end box ("ci-final", Multiplex) goes. Until the 28 Nov 2026 audit it closed
 * the page, right above the footer's brand and WhatsApp links. Now it sits
 * between two card grids, each with its own 3rem padding: the lowest such
 * gap, never after the event list (a list of links) and never right after the
 * grid that carries the in-feed card, so two units never meet. Null = no box.
 */
export function homeEndBefore(sections: readonly { key: string; grid: boolean }[], feedKey?: string): number | null {
  for (let i = sections.length - 1; i >= 1; i--) {
    const prev = sections[i - 1]!;
    if (!prev.grid || !sections[i]!.grid || prev.key === feedKey) continue;
    return i;
  }
  return null;
}

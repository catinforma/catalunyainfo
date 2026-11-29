"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { AD_FEED_LAYOUT_KEY, AD_SLOTS, ADSENSE_SCRIPT, allowsAdUnits, isAdFreePath } from "@/lib/ads/config";
import { adsQueue, fcQueue } from "@/lib/ads/client";
import {
  MAX_UNITS_WITH_RAIL,
  RAIL_MIN_VIEWPORT,
  RAIL_WIDTH,
  insertFloor,
  isCalculatorToolPath,
  neighbourKind,
  planEnd,
  planInArticle,
  railCount,
  railSpan,
  railUnitHeight,
  slotFits,
  unitBudget,
  type ElementFacts,
  type NeighbourKind,
} from "@/lib/ads/placement";
import type { Locale } from "@/lib/i18n/config";

/**
 * AdSense on the page: loads Google's script once, after the page is
 * interactive, fills the server-rendered boxes (components/AdSlot.tsx) and
 * places the manual units by rule (lib/ads/config.ts, lib/ads/placement.ts).
 *
 * Rules (owner, 24 Nov 2026: "more ads, even if they annoy"), which keep an
 * ad from ever standing between a reader and the answer:
 * - nothing above the answer: the first in-article unit goes after the first
 *   section (before the second H2), and only where that point is a screen or
 *   more below the bottom of the viewport when it is inserted (28 Nov 2026
 *   audit: one inserted in view shifted the text); then one every ~2 screens, each at least 0.75 of a screen of
 *   text from any other unit, only before a direct H2 of the article body
 *   (never inside a table, list or block) and never before the sources
 *   heading;
 * - the end unit closes the article: the lowest place in its lower half that
 *   is away from links (before its "sources" heading when the sources sit
 *   inside it), and only on pages with something to read;
 * - no unit, and no server box filled, next to a nav, a link list, jump
 *   links, a button, a form or another unit (lib/ads/placement.ts
 *   neighbourKind/slotFits, measured on the real page here);
 * - the sidebar unit (desktops) only where the sticky sidebar still fits on
 *   screen with it, and not under the sidebar's "in this page" index;
 * - calculator pages (no sidebar of their own) get one or two sticky units
 *   in the empty right side of the page on desktops (>= 1100 px, owner 25
 *   Nov); they sit out of the text flow, start under the calculator and the
 *   links below it (railSpan), so they are never beside the inputs or the
 *   button, and they lift the page cap from five to six;
 * - at most five units per page in all (server box, in-article, end,
 *   sidebar; six with the calculator rail); every unit reserves its height before it loads (no jump).
 *   One Google leaves unfilled (data-ad-status="unfilled",
 *   support.google.com/adsense/answer/10762946) keeps that space, empty and
 *   unlabelled, unless it is wholly below the screen at that moment: only
 *   then is it removed, which moves nothing the reader sees.
 *
 * The site navigates without full reloads, so units are removed and placed
 * again on every route change. Entering a page with REE data after ads have
 * run in this tab reloads it, so no anchor or unit can carry over onto it.
 */

const LABEL: Record<Locale, string> = { ca: "Publicitat", es: "Publicidad", en: "Advertisement" };

const SOURCES = /^(fonts|fuentes|sources|official sources|fonts oficials|fuentes oficiales)\b/i;

/* --- Neighbours, measured on the page (rules in lib/ads/placement.ts) --- */

const CONTROLS = "input, select, textarea, button, summary, form, [role=button], [role=tab], [role=menuitem]";
const ADS = ".ci-ad, .ci-rail, ins.adsbygoogle, [data-ci-ad]";
const UNSEEN = new Set(["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT", "LINK", "META"]);

/** Takes room on the page (display:none elements, such as the phone-only blocks on a desktop, do not). */
function rendered(el: Element): boolean {
  return !UNSEEN.has(el.tagName) && el.getClientRects().length > 0;
}

function factsOf(el: Element): ElementFacts {
  const links = el.matches("a[href]") ? [el] : Array.from(el.querySelectorAll("a[href]"));
  return {
    tag: el.tagName.toLowerCase(),
    role: el.getAttribute("role"),
    links: links.length,
    linkChars: links.reduce((n, a) => n + (a.textContent ?? "").trim().length, 0),
    chars: (el.textContent ?? "").replace(/\s+/g, " ").trim().length,
    controls: (el.matches(CONTROLS) ? 1 : 0) + el.querySelectorAll(CONTROLS).length,
    ad: el.matches(ADS) || el.querySelector(ADS) !== null,
  };
}

/** The element next to `el` on one side, skipping what is not rendered and climbing out of containers, never past `stop`. */
function step(el: Element, side: "prev" | "next", stop: Element): Element | null {
  let cur: Element | null = el;
  while (cur && cur !== stop) {
    let sib: Element | null = side === "prev" ? cur.previousElementSibling : cur.nextElementSibling;
    while (sib && !rendered(sib)) sib = side === "prev" ? sib.previousElementSibling : sib.nextElementSibling;
    if (sib) return sib;
    cur = cur.parentElement;
  }
  return null;
}

/** How an element reads from a unit on that side; a <section> of the text by its edge (its last block above, its first ones below). */
function edgeKinds(el: Element, side: "prev" | "next"): NeighbourKind[] {
  const f = factsOf(el);
  if (el.tagName === "SECTION" && f.controls === 0 && !f.ad) {
    const kids = Array.from(el.children).filter(rendered);
    if (side === "prev") return kids.length ? edgeKinds(kids[kids.length - 1]!, "prev") : ["quiet"];
    const out: NeighbourKind[] = [];
    for (const kid of kids) {
      const ks = edgeKinds(kid, "next");
      out.push(...ks);
      if (ks.some((k) => k !== "heading")) return out;
    }
    return out;
  }
  return [neighbourKind(f)];
}

/** Whether a unit fits between `above` and the elements from `below` on (slotFits), headings looked through. */
function fitsBetween(above: Element | null, below: Element | null, stop: Element): boolean {
  const prev = above ? (edgeKinds(above, "prev")[0] ?? null) : null;
  const next: NeighbourKind[] = [];
  let el = below;
  while (el && next.length < 4) {
    const ks = edgeKinds(el, "next");
    next.push(...ks);
    if (ks.some((k) => k !== "heading")) break;
    el = step(el, "next", stop);
  }
  return slotFits(prev, next);
}

/** A unit inserted right before `anchor`. */
function fitsBefore(anchor: Element, stop: Element): boolean {
  return fitsBetween(step(anchor, "prev", stop), anchor, stop);
}

/** A unit appended at the end of `box`. */
function fitsAtEnd(box: Element, stop: Element): boolean {
  const kids = Array.from(box.children).filter(rendered);
  return fitsBetween(kids[kids.length - 1] ?? null, step(box, "next", stop), stop);
}

/**
 * A box that stays empty (Google has no ad for it, or it may not be filled
 * where it stands): it keeps its space, without label or rule, unless it is
 * wholly below the screen now, when it is removed (that moves nothing the
 * reader sees). Removing one above or on the screen would pull the text up.
 */
function settleEmpty(box: HTMLElement) {
  if (box.getBoundingClientRect().top >= window.innerHeight) box.classList.add("ci-ad-collapsed");
  else box.classList.add("ci-ad-empty");
}

/** Watches the <ins> of each unit for Google's "unfilled" status. */
function watchUnfilled(units: HTMLElement[], cleanup: Array<() => void>) {
  if (typeof MutationObserver === "undefined") return;
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      const ins = r.target as HTMLElement;
      if (ins.dataset.adStatus !== "unfilled") continue;
      const box = ins.closest<HTMLElement>(".ci-ad");
      if (box && !box.classList.contains("ci-ad-empty") && !box.classList.contains("ci-ad-collapsed")) settleEmpty(box);
    }
  });
  for (const u of units) {
    const ins = u.matches("ins.adsbygoogle") ? u : u.querySelector<HTMLElement>("ins.adsbygoogle");
    if (ins) mo.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
  }
  cleanup.push(() => mo.disconnect());
}

/**
 * The <div> an <ins> sits in. Google writes `height:auto !important;
 * min-height:0 !important` on the parent of every unit it fills or collapses;
 * with the <ins> straight in the <aside> that wiped the reserved height (a
 * desktop top box went from 317 px to 37 px when unfilled). The <aside> keeps
 * the reservation; this wrapper takes Google's styles.
 */
function slotOf(ins: HTMLElement): HTMLElement {
  const slot = document.createElement("div");
  slot.className = "ci-ad-slot";
  slot.append(ins);
  return slot;
}

function unit(kind: "middle" | "end" | "side", client: string, slot: string, label: string, height?: number): HTMLElement {
  const box = document.createElement("aside");
  box.className = `ci-ad ci-ad-${kind}`;
  box.setAttribute("aria-label", label);
  const caption = document.createElement("p");
  caption.className = "ci-ad-label";
  caption.textContent = label;
  const ins = document.createElement("ins");
  ins.className = "adsbygoogle";
  ins.dataset.adClient = client;
  ins.dataset.adSlot = slot;
  if (kind === "middle") {
    ins.style.cssText = "display:block;text-align:center";
    ins.dataset.adLayout = "in-article";
    ins.dataset.adFormat = "fluid";
  } else if (kind === "end") {
    ins.style.cssText = "display:block";
    ins.dataset.adFormat = "autorelaxed";
  } else {
    // A fixed box sized to the room left in the sidebar (responsive unit with an exact CSS size).
    ins.style.cssText = `display:block;width:100%;height:${height}px`;
  }
  box.append(caption, slotOf(ins));
  return box;
}

/**
 * The right rail of a calculator page: `count` sticky boxes stacked down the
 * empty right side of the text column (each sticks within its own half, so
 * two never meet). The column is the one next to .ci-prose; every box is
 * absolutely placed, so nothing in the text flow moves. Its top and bottom
 * follow the text column and its host (ResizeObserver, window resize), so a
 * rewrapped H1 or a late font or image cannot make it drift; below 1100 px CSS
 * hides it (placeUnits removes it and places it again when the window grows).
 */
function railUnits(prose: HTMLElement, client: string, slot: string, label: string, count: 1 | 2, height: number): { boxes: HTMLElement[]; stop: () => void } | null {
  const host = prose.parentElement;
  if (!host) return null;
  host.classList.add("ci-rail-host");
  const rails: HTMLElement[] = [];
  const units: HTMLElement[] = [];
  for (let i = 0; i < count; i++) {
    const rail = document.createElement("div");
    rail.className = "ci-rail";
    const box = unit("side", client, slot, label, height);
    box.className = "ci-rail-unit";
    const ins = box.querySelector<HTMLElement>("ins");
    if (ins) ins.style.cssText = `display:block;width:${RAIL_WIDTH}px;height:${height}px`;
    rail.append(box);
    host.append(rail);
    rails.push(rail);
    units.push(box);
  }
  const layout = () => {
    const span = railSpanOf(prose);
    const top = span?.top ?? 0;
    const slice = span ? (span.bottom - span.top) / rails.length : 0;
    rails.forEach((rail, i) => {
      rail.style.top = `${Math.round(top + i * slice)}px`;
      rail.style.height = `${Math.round(slice)}px`;
      // No quiet text under the calculator any more (a result grew over it): no rail.
      rail.style.visibility = span ? "" : "hidden";
    });
  };
  layout();
  const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(layout);
  // The text column, and its host: the H1 and lead above it rewrap and move it.
  ro?.observe(prose);
  ro?.observe(host);
  window.addEventListener("resize", layout);
  return {
    boxes: units,
    stop: () => {
      ro?.disconnect();
      window.removeEventListener("resize", layout);
      for (const r of rails) r.remove();
      host.classList.remove("ci-rail-host");
    },
  };
}

/**
 * The rail's span in its host (offsets): under the calculator, its result and
 * the links below it, down to the next calculator or the end of the text
 * (lib/ads/placement.ts railSpan), measured now.
 */
function railSpanOf(prose: HTMLElement): { top: number; bottom: number } | null {
  const blocks = Array.from(prose.children)
    .filter(rendered)
    .map((el) => {
      const h = el as HTMLElement;
      const f = factsOf(el);
      const kind: NeighbourKind | "form" = f.controls > 0 ? "form" : (edgeKinds(el, "next").find((k) => k !== "heading") ?? "heading");
      return { top: h.offsetTop, bottom: h.offsetTop + h.offsetHeight, kind };
    });
  return railSpan({ proseTop: prose.offsetTop, proseBottom: prose.offsetTop + prose.offsetHeight, blocks });
}

function topOf(el: Element): number {
  return el.getBoundingClientRect().top + window.scrollY;
}

/**
 * Fills the server-rendered slots (components/AdSlot.tsx): the top box of an
 * article, the home boxes. Their height is already in the HTML, so filling
 * them moves nothing. Returns the inserted <ins> elements.
 */
function fillSlots(main: HTMLElement, client: string, home: boolean): HTMLElement[] {
  const filled: HTMLElement[] = [];
  for (const box of Array.from(main.querySelectorAll<HTMLElement>("[data-ci-ad]"))) {
    if (box.querySelector("ins.adsbygoogle")) continue;
    const kind = box.dataset.ciAd;
    // A template box next to links, buttons or a form (the source test, ads-adjacency, keeps them away;
    // this catches what a component renders on the day): not filled, and it keeps its space if on screen.
    // The home boxes sit between card grids by design (lib/ads/placement.ts homeEndBefore) and are not measured.
    if (!home && rendered(box) && !fitsBetween(step(box, "prev", main), step(box, "next", main), main)) {
      settleEmpty(box);
      continue;
    }
    const ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.dataset.adClient = client;
    if (kind === "home-end") {
      ins.dataset.adSlot = AD_SLOTS.end;
      ins.style.cssText = "display:block";
      ins.dataset.adFormat = "autorelaxed";
    } else if (kind === "home-feed") {
      // "ci-portada": in-feed, image on top (AdSense's own snippet).
      ins.dataset.adSlot = AD_SLOTS.feed;
      ins.style.cssText = "display:block";
      ins.dataset.adFormat = "fluid";
      ins.dataset.adLayoutKey = AD_FEED_LAYOUT_KEY;
    } else {
      // "ci-dalt": responsive display, full width (AdSense's own snippet).
      ins.dataset.adSlot = AD_SLOTS.top;
      ins.style.cssText = "display:block";
      ins.dataset.adFormat = "auto";
      ins.dataset.fullWidthResponsive = "true";
    }
    (box.querySelector<HTMLElement>(".ci-ad-slot") ?? box).append(ins);
    filled.push(ins);
  }
  return filled;
}

function placeUnits(client: string, locale: Locale, home: boolean, path: string, cleanup: Array<() => void>): HTMLElement[] {
  const main = document.getElementById("main") ?? document.querySelector("main");
  if (!main) return [];
  const slots = fillSlots(main, client, home);
  const pushAll = (els: HTMLElement[]) => {
    const q = adsQueue();
    for (let i = 0; i < els.length; i++) q.push({});
    return els;
  };
  if (home) return pushAll(slots);

  const proses = Array.from(main.querySelectorAll<HTMLElement>(".ci-prose"));
  const directH2 = (el: HTMLElement) => Array.from(el.children).filter((c): c is HTMLElement => c.tagName === "H2");
  const prose = proses.sort((a, b) => directH2(b).length - directH2(a).length || (b.textContent?.length ?? 0) - (a.textContent?.length ?? 0))[0];
  if (!prose) return pushAll(slots);

  const label = LABEL[locale];
  const viewport = window.innerHeight;
  const chars = prose.textContent?.length ?? 0;
  const h2s = directH2(prose);
  const sources = h2s.find((h) => /fuent|font|sourc/i.test(h.id) || SOURCES.test(h.textContent?.trim() ?? ""));
  const placed: HTMLElement[] = [];

  // Desktop sidebar, only when it still fits under the sticky header: the
  // aside is sticky (top: 6rem) and the unit sits below its index.
  const sideSlot = AD_SLOTS.side;
  const aside = main.querySelector<HTMLElement>(".ci-article-aside");
  let sideBox: HTMLElement | null = null;
  if (sideSlot && aside && window.matchMedia("(min-width: 64rem)").matches) {
    const room = viewport - 96 - aside.offsetHeight - 48;
    // Not under the sidebar's "in this page" index (jump links) or any other links (28 Nov 2026 audit).
    const kids = Array.from(aside.children).filter(rendered);
    const above = kids[kids.length - 1];
    const quiet = !above || edgeKinds(above, "prev")[0] === "quiet";
    if (room >= 250 && quiet) sideBox = unit("side", client, sideSlot, label, Math.min(600, room));
  }

  // Calculator pages: the sticky right rail (desktops only; nothing is requested below 1100 px).
  // Placed now if the window is wide enough; placed later if it grows past 1100 px, removed if it shrinks below.
  let rails: HTMLElement[] = [];
  let railStop: (() => void) | null = null;
  if (sideSlot && !aside && isCalculatorToolPath(path)) {
    const wide = window.matchMedia(`(min-width: ${RAIL_MIN_VIEWPORT / 16}rem)`);
    const placeRail = (room: number): HTMLElement[] => {
      const height = railUnitHeight(window.innerHeight);
      // The rail stands only beside the text under the calculator (railSpan): its length sets the count.
      prose.parentElement?.classList.add("ci-rail-host");
      const span = railSpanOf(prose);
      prose.parentElement?.classList.remove("ci-rail-host");
      const count = Math.min(span ? railCount(span.bottom - span.top) : 0, room);
      if (!height || (count !== 1 && count !== 2)) return [];
      const made = railUnits(prose, client, sideSlot, label, count, height);
      if (!made) return [];
      railStop = made.stop;
      return made.boxes;
    };
    if (wide.matches) rails = placeRail(MAX_UNITS_WITH_RAIL);
    const onChange = () => {
      if (!wide.matches) {
        railStop?.();
        railStop = null;
        return;
      }
      if (railStop) return;
      // Late: the page already carries its units; the rail only takes what is left under the cap of six.
      const used = main.querySelectorAll("aside.ci-ad ins.adsbygoogle").length;
      const late = placeRail(MAX_UNITS_WITH_RAIL - used);
      for (let i = 0; i < late.length; i++) adsQueue().push({});
    };
    wide.addEventListener("change", onChange);
    cleanup.push(() => {
      wide.removeEventListener("change", onChange);
      railStop?.();
      railStop = null;
    });
  }

  // Nothing built here goes on or near the screen: a screen or more below its bottom edge, now.
  const floor = insertFloor(window.scrollY, viewport);
  const body = (sources ? h2s.slice(0, h2s.indexOf(sources)) : h2s).filter((h) => !h.closest("table, ul, ol, details"));

  // End of the article: the lowest place in its lower half away from links (lib/ads/placement.ts planEnd),
  // before the sources heading when the sources sit in the text, else at the end of the text.
  let endBox: HTMLElement | null = null;
  if (chars >= 1500) {
    const proseTop = topOf(prose);
    const anchors: { el: HTMLElement | null; top: number; fits: boolean }[] = [
      ...(sources ? [{ el: sources, top: topOf(sources), fits: fitsBefore(sources, main) }] : [{ el: null, top: proseTop + prose.offsetHeight, fits: fitsAtEnd(prose, main) }]),
      ...body
        .slice(1)
        .reverse()
        .map((h) => ({ el: h, top: topOf(h), fits: fitsBefore(h, main) })),
    ];
    const pick = planEnd({ anchors, floor, articleTop: proseTop, articleBottom: proseTop + prose.offsetHeight });
    if (pick !== null) {
      endBox = unit("end", client, AD_SLOTS.end, label);
      const at = anchors[pick]!.el;
      if (at) prose.insertBefore(endBox, at);
      else prose.append(endBox);
      placed.push(endBox);
    }
  }

  // Top of the article: the server-rendered slot, if the template has one.
  placed.push(...slots);

  // In-article units: the first after the first section, the rest every ~2
  // screens (lib/ads/placement.ts), up to five units on the page in all.
  const boxes: HTMLElement[] = [...slots.map((ins) => ins.closest<HTMLElement>(".ci-ad") ?? ins), ...(endBox ? [endBox] : [])];
  const budget = unitBudget(boxes.length + (sideBox ? 1 : 0) + rails.length, rails.length ? MAX_UNITS_WITH_RAIL : undefined);
  if (chars >= 2000 && body.length >= 2) {
    const units = boxes.map((b) => ({ top: topOf(b), bottom: topOf(b) + b.offsetHeight }));
    // A heading whose neighbours are links, buttons or a form (or a unit) is no candidate.
    const fits = body.map((h) => fitsBefore(h, main));
    const picks = planInArticle({ headings: body.map(topOf), units, viewport, budget, floor, fits });
    // Insert from the last up, so the measured tops above stay true while placing.
    const made: HTMLElement[] = [];
    for (const i of picks.slice().reverse()) {
      // The first (topmost) pick has "ci-mig"; the further ones "ci-mig-2".
      const slot = i === picks[0] ? AD_SLOTS.middle : AD_SLOTS.middle2;
      const box = unit("middle", client, slot, label);
      prose.insertBefore(box, body[i]!);
      made.push(box);
    }
    placed.push(...made.reverse());
  }

  if (sideBox && aside) {
    aside.append(sideBox);
    placed.push(sideBox);
  }
  // The rail boxes are already in the page; they only need their ad request.
  placed.push(...rails);

  return pushAll(placed);
}

export function AdsRuntime({ client, locale }: { client: string; locale: Locale }) {
  const pathname = usePathname() ?? "/";

  // The script, once per tab, after hydration. Paused on REE pages.
  useEffect(() => {
    if (window.__ciAdsScript) return;
    window.__ciAdsScript = true;
    fcQueue();
    const paused = isAdFreePath(window.location.pathname);
    adsQueue().pauseAdRequests = paused ? 1 : 0;
    window.__ciAdsActive = !paused;
    const s = document.createElement("script");
    s.async = true;
    s.src = `${ADSENSE_SCRIPT}?client=${encodeURIComponent(client)}`;
    s.crossOrigin = "anonymous";
    document.head.append(s);
  }, [client]);

  // Per page: REE guard, then the units.
  useEffect(() => {
    if (isAdFreePath(pathname)) {
      if (window.__ciAdsActive) window.location.reload();
      return;
    }
    if (!window.__ciAdsActive) {
      adsQueue().pauseAdRequests = 0;
      window.__ciAdsActive = true;
    }
    if (!allowsAdUnits(pathname)) return;
    const home = /^\/(ca|es|en)\/?$/.test(pathname);

    let placed: HTMLElement[] = [];
    const cleanup: Array<() => void> = [];
    const timer = window.setTimeout(() => {
        placed = placeUnits(client, locale, home, pathname, cleanup);
      watchUnfilled([...placed, ...Array.from(document.querySelectorAll<HTMLElement>("[data-ci-ad]"))], cleanup);
    }, 400);
    return () => {
      window.clearTimeout(timer);
      for (const el of placed) el.remove();
      for (const stop of cleanup) stop();
    };
  }, [pathname, client, locale]);

  return null;
}

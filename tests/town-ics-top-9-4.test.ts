import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { classifyLinkClick } from "../src/lib/analytics/clicks.ts";
import { ICS_TOP_PLACEMENT } from "../src/lib/analytics/events.ts";
import { municipalityBySlug } from "../src/lib/programmatic/holidays/data.ts";
import { SUBSCRIBE_ANCHOR, subscribeBlock, subscribeLine } from "../src/lib/programmatic/ics/feeds.ts";

/*
 * Plan 9.4 (1 Dec 2026): the town's calendar feed as one compact line on the first screen of the Catalan town
 * holiday pages (ca/es/en), above the year's table, far from the ad slots and from the "next useful step" box.
 */

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const LOCALES = ["ca", "es", "en"] as const;

test("subscribeLine: Google and webcal links to the town's own feed, the same URLs as the full block, and a jump to it", () => {
  const m = municipalityBySlug("mataro");
  assert.ok(m);
  const lead = { ca: "Afegeix els festius de Mataró al teu calendari:", es: "Añade los festivos de Mataró a tu calendario:", en: "Add Mataró's holidays to your calendar:" };
  for (const locale of LOCALES) {
    const line = subscribeLine(locale, { kind: "town", m });
    const block = subscribeBlock(locale, { kind: "town", m });
    assert.equal(line.lead, lead[locale]);
    assert.equal(line.links.length, 2, "two app links, then 'more options'");
    assert.equal(line.links[0]!.label, "Google Calendar");
    assert.ok(line.links[0]!.href.startsWith("https://calendar.google.com/calendar/render?cid="));
    assert.ok(decodeURIComponent(line.links[0]!.href).includes(`/ics/${locale}/mataro.ics`), `${locale}: google cid`);
    assert.match(line.links[1]!.href, new RegExp(`^webcal://[^/]+/ics/${locale}/mataro\\.ics$`));
    // Same feed as the block lower down (webcal first there, Google second).
    assert.deepEqual(new Set(line.links.map((l) => l.href)), new Set(block.links.slice(0, 2).map((l) => l.href)));
    assert.equal(line.more.href, `#${SUBSCRIBE_ANCHOR}`);
    assert.equal(SUBSCRIBE_ANCHOR, "afegeix-calendari");
  }
  // Catalan elision before a vowel.
  const a = municipalityBySlug("igualada");
  assert.ok(a);
  assert.equal(subscribeLine("ca", { kind: "town", m: a }).lead, "Afegeix els festius d'Igualada al teu calendari:");
});

test("analytics: a feed click in the top line carries link_context ics_top; the block's clicks do not", () => {
  const base = { siteHost: "www.catalunyainfo.com", locale: "ca", channelUrl: "https://whatsapp.com/channel/x", inSources: false, inCalculator: false };
  const webcal = "webcal://www.catalunyainfo.com/ics/ca/mataro.ics";
  const google = `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`;
  assert.deepEqual(classifyLinkClick({ ...base, href: webcal, placement: ICS_TOP_PLACEMENT }), { name: "ics_subscribe_click", params: { method: "apple", locale: "ca", link_context: "ics_top" } });
  assert.deepEqual(classifyLinkClick({ ...base, href: google, placement: ICS_TOP_PLACEMENT }), { name: "ics_subscribe_click", params: { method: "google", locale: "ca", link_context: "ics_top" } });
  assert.deepEqual(classifyLinkClick({ ...base, href: webcal }), { name: "ics_subscribe_click", params: { method: "apple", locale: "ca" } });
  // The "more options" jump is an in-page anchor: not measured.
  assert.equal(classifyLinkClick({ ...base, href: "https://www.catalunyainfo.com/ca/festius/mataro/#afegeix-calendari", placement: ICS_TOP_PLACEMENT }), null);
});

test("placement: right under the 2027 first-screen line, above the year's table, before the next-step box and the ad", () => {
  const ca = read("src/components/programmatic/holidays/MunicipalityPage.tsx");
  const line = ca.indexOf('<CalendarSubscribeLine locale={locale} place={{ kind: "town", m }} />');
  assert.ok(line > ca.indexOf('<Town2027FirstLine line={line2027} anchor="festius-2027" />'), "after the 2027 line");
  assert.ok(line < ca.indexOf('<h2 id="festius-2026">'), "above the table");
  assert.ok(line < ca.indexOf("<NextStep step={step}") && line < ca.indexOf("<AdSlot"), "before the next step and the ad");
  // The full block stays where it was, in the 2027 section.
  assert.ok(ca.indexOf('<CalendarSubscribe locale={locale} place={{ kind: "town", m }} />') > ca.indexOf('<h2 id="festius-2027">'));
  const en = read("src/components/programmatic/holidays/EnglishTownPage.tsx");
  const enLine = en.indexOf('<CalendarSubscribeLine locale="en" place={{ kind: "town", m }} />');
  assert.ok(enLine > en.indexOf("<Town2027FirstLine") && enLine < en.indexOf('<h2 id="holidays-2026">'));
  assert.ok(enLine < en.indexOf("<NextStep step={step}") && enLine < en.indexOf("<AdSlot"));
  // Server HTML with the measuring placement; hidden in print like the block.
  const component = read("src/components/programmatic/ics/CalendarSubscribe.tsx");
  assert.match(component, /export function CalendarSubscribeLine[^]*?data-ci-placement=\{ICS_TOP_PLACEMENT\}/);
  assert.doesNotMatch(component, /"use client"/);
  assert.match(read("src/app/globals.css"), /\.ci-subscribe,\s*\.ci-subscribe-line,/);
});

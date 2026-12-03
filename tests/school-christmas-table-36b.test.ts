import assert from "node:assert/strict";
import { test } from "node:test";

import { CHRISTMAS_ANCHOR, HOLIDAY_ANSWER_TEST_SLUGS, buildHubBody, buildRegionBody, christmasTableHref } from "../src/lib/content/school-spain/body.ts";
import { CHRISTMAS_QUOTES, christmasReadAt } from "../src/lib/content/school-spain/christmas-quotes.ts";
import { localizeRegion } from "../src/lib/content/school-spain/i18n.ts";
import { breakDaysAll, provinceCalendars } from "../src/lib/content/school-spain/logic.ts";
import { SPAIN_REGIONS, hubRegions } from "../src/lib/content/school-spain/regions.ts";
import { bodySchema } from "../src/lib/content/blocks.ts";
import type { Locale } from "../src/lib/i18n/config.ts";

/*
 * 3 Dec 2026, lot 36B: "cuando dan las vacaciones de navidad 2026" (554
 * impressions in 28 days at 7.9 on the Andalucía page, 0 clicks) is a
 * Spain-wide question. The hub's Christmas section (#vacaciones-navidad) holds
 * one table with the last day of class, the first day without class, the day
 * back and the official text with the day it was read, then the sentence of
 * each text, folded. Every community page links that section. The answer box
 * of bet 11.4 stays on its three test pages only.
 */

const LOCALES: Locale[] = ["es", "ca", "en"];
type Box = { type: string; level?: number; id?: string; text?: string; headers?: string[]; rows?: string[][]; items?: string[]; caption?: string; summary?: string };

test("the hub's Christmas section: anchored H2 right after the lead, one 5-column table, the quotes folded under it", () => {
  for (const locale of LOCALES) {
    const hub = buildHubBody(locale) as Box[];
    bodySchema.parse(hub);
    assert.equal(hub[1]!.type, "heading");
    assert.equal(hub[1]!.id, CHRISTMAS_ANCHOR[locale], locale);
    assert.equal(hub[3]!.type, "table");
    assert.equal(hub[3]!.headers!.length, 5);
    assert.match(hub[3]!.caption!, /2026-27/);
    assert.equal(hub[4]!.type, "foldStart");
    assert.equal(hub[5]!.type, "list");
    assert.equal(hub[6]!.type, "foldEnd");
    // Only one Christmas table: the one that repeated it further down is gone (the Easter table stays).
    const fiveColumn = hub.filter((b) => b.type === "table" && b.headers!.length === 5);
    assert.equal(fiveColumn.length, 2, `${locale}: Christmas + Easter`);
  }
});

test("every community has its dates, the day back comes after the last day of class, and a source with its read date", () => {
  for (const locale of LOCALES) {
    const table = (buildHubBody(locale) as Box[])[3]!;
    for (const r of hubRegions(locale)) {
      const row = table.rows!.find((x) => x[0]!.startsWith(`[${r.short}](`));
      assert.ok(row, `${locale} ${r.slug}: row`);
      for (const cell of row.slice(1, 4)) assert.match(cell, /\d/, `${locale} ${r.slug}: a date in every cell`);
      for (const { name, days } of breakDaysAll(r, "christmas")) {
        assert.ok(days.last < days.first && days.first < days.back, `${r.slug} ${name ?? ""}: last < first day off < back`);
        assert.ok(days.last >= "2026-12-18" && days.back <= "2027-01-15", `${r.slug} ${name ?? ""}: plausible Christmas`);
      }
      assert.match(row[4]!, /\]\(https:\/\/[^)\s]+\)/, `${locale} ${r.slug}: source link`);
      assert.match(row[4]!, locale === "en" ? / · read \d{1,2} [A-Z][a-z]{2} 2026$/ : / · (leída|leídas|llegida|llegides) el \d{1,2}\/\d{1,2}\/2026$/, `${locale} ${r.slug}: read date`);
    }
  }
});

test("each row's quote: word for word, linked, read on a stated day, naming the row's days", () => {
  const PENDING = new Set(SPAIN_REGIONS.flatMap((r) => r.pendingProvinces ?? []));
  for (const r of hubRegions("es")) {
    const quotes = CHRISTMAS_QUOTES[r.slug];
    assert.ok(quotes?.length, `${r.slug}: quote`);
    const readAt = christmasReadAt(r.slug)!;
    assert.match(readAt, /^2026-1[12]-\d\d$/, r.slug);
    const provinces = provinceCalendars(r).filter((p) => p.name && !PENDING.has(p.name));
    const provincial = new Set(breakDaysAll(r, "christmas").map((x) => x.days.back)).size > 1;
    if (provincial) assert.deepEqual(quotes.map((q) => q.where).sort(), provinces.map((p) => p.name).sort(), `${r.slug}: one quote per province`);
    for (const q of quotes) {
      // The inline-link parser stops at ")": an official URL with brackets must be percent-encoded.
      assert.match(q.url, /^https:\/\/[^()\s]+$/, `${r.slug} ${q.where ?? ""}: url`);
      assert.ok(q.fragments.length > 0 && q.fragments.every((f) => f.length >= 10 && !/[«»]/.test(f)), `${r.slug}: fragments`);
      assert.match(q.readAt, /^\d{4}-\d{2}-\d{2}$/);
      const days = breakDaysAll(r, "christmas").find((x) => !q.where || x.name === q.where)!.days;
      const words = [...q.fragments, q.note?.es ?? ""].join(" ");
      const n = (iso: string) => String(Number(iso.slice(8)));
      assert.match(words, new RegExp(`\\b(${n(days.first)}|${n(days.last)})\\b`), `${r.slug} ${q.where ?? ""}: names the first day off or the last day of class`);
    }
  }
  // The official URLs the pages already print are link-safe too (Córdoba's and Sevilla's carried "(F)").
  for (const r of SPAIN_REGIONS) for (const o of [r.order, ...(r.provinces ?? []).map((p) => p.order)]) assert.doesNotMatch(o.url, /[()]/, `${r.slug}: ${o.url}`);
});

test("every community page links the hub's Christmas section in its language; bet 11.4's box stays on its three test pages", () => {
  for (const locale of LOCALES) {
    for (const r of SPAIN_REGIONS) {
      const body = buildRegionBody(localizeRegion(r, locale)) as Box[];
      const json = JSON.stringify(body);
      assert.ok(json.includes(`](${christmasTableHref(locale)})`), `${locale} ${r.slug}: link to the section`);
      // No national table or quote list on a community page (the 11.4 control keeps its body).
      assert.ok(!body.some((b) => b.type === "foldStart" && /citas-navidad|cites-nadal|christmas-quotes/.test(JSON.stringify(b))), `${locale} ${r.slug}`);
      const box = body.some((b) => b.type === "keyFacts");
      assert.equal(box, HOLIDAY_ANSWER_TEST_SLUGS.includes(r.slug), `${locale} ${r.slug}: 11.4 box only on the test pages`);
    }
  }
  assert.equal(christmasTableHref("es"), "/es/guias/calendario-escolar-espana/#vacaciones-navidad");
  assert.equal(christmasTableHref("ca"), "/ca/guies/calendari-escolar-espanya/#vacances-nadal");
  assert.equal(christmasTableHref("en"), "/en/guides/spain-school-calendar/#christmas-holidays");
});

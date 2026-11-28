import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { DESCRIPTION_LIMIT, LIVE_SNIPPETS, SNIPPET_HOLDS, TITLE_LIMIT, liveSnippet, townDescription, townTitle } from "../src/lib/programmatic/christmas-fairs/copy.ts";
import { hasEnglish, townBySlug } from "../src/lib/programmatic/christmas-fairs/data.ts";
import { FAIRS_LOCALES, type FairsLocale } from "../src/lib/programmatic/christmas-fairs/paths.ts";
import { snippetRefreshPaths, snippetSwitchNights } from "../src/lib/programmatic/christmas-fairs/snippet-refresh.ts";

/**
 * 28 Nov 2026 (worker 11F, docs/SEO_EXPERIMENTS.md "Barcelona: Santa Llúcia title and description
 * 2-23 Dec"). Three phases of Barcelona's fair pages' title and description, by the render's Madrid
 * day: held on Santa Llúcia as measured since 3 Nov (to 1 Dec), the dated Santa Llúcia snippet
 * (2-23 Dec), then the all-fairs snippet (from 24 Dec, tense-free).
 */

const read = (path: string) => readFileSync(join(import.meta.dirname, "..", path), "utf8");
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
const bcn = () => townBySlug("barcelona")!;
const SANTA_LLUCIA = "agenda:2026110300020";

const HELD: Record<FairsLocale, { title: string; description: string }> = {
  ca: {
    title: "Fira de Santa Llúcia de Barcelona 2026: dates i lloc",
    description: "Fira de Santa Llúcia de Barcelona: del 27 de novembre al 23 de desembre de 2026. Dates oficials, com arribar-hi i què obre aquells dies.",
  },
  es: {
    title: "Feria de Santa Llúcia de Barcelona 2026: fechas y lugar",
    description: "Feria de Santa Llúcia de Barcelona: del 27 de noviembre al 23 de diciembre de 2026. Fechas oficiales, cómo llegar y qué abre esos días.",
  },
  en: {
    title: "Barcelona Christmas market 2026: dates and place",
    description: "Barcelona Christmas market 2026: Fira de Santa Llúcia, 27 November to 23 December 2026. Official dates, how to get there and what is open.",
  },
};

const LIVE: Record<FairsLocale, string> = {
  ca: "Fira de Santa Llúcia Barcelona 2026: 27 nov.–23 des., horari",
  es: "Feria Santa Llúcia Barcelona 2026: 27 nov.–23 dic., horario",
  en: "Santa Llúcia Christmas Fair Barcelona 2026: dates and hours",
};

const ALL_FAIRS: Record<FairsLocale, string> = {
  ca: "Fires de Nadal a Barcelona 2026: dates i llocs",
  es: "Ferias de Navidad en Barcelona 2026: fechas y lugares",
  en: "Christmas markets in Barcelona 2026: dates and places",
};

test("before 2 Dec (and without a day): the 3 Nov snippet, unchanged", () => {
  for (const locale of FAIRS_LOCALES) {
    for (const day of [undefined, "2026-11-28", "2026-12-01", "2026-12-14"]) {
      assert.equal(townTitle(bcn(), locale, day), HELD[locale].title, `${locale} ${day}`);
      assert.equal(townDescription(bcn(), locale, day), HELD[locale].description, `${locale} ${day}`);
    }
  }
});

test("2-23 Dec: Santa Llúcia, its dates, hours and place, within the limits", () => {
  for (const locale of FAIRS_LOCALES) {
    for (const day of ["2026-12-15", "2026-12-20", "2026-12-23"]) {
      const title = townTitle(bcn(), locale, day);
      const description = townDescription(bcn(), locale, day);
      assert.equal(title, LIVE[locale], `${locale} ${day}`);
      assert.ok(title.length <= TITLE_LIMIT, `${locale}: ${title.length}`);
      assert.ok(description.length <= DESCRIPTION_LIMIT, `${locale}: ${description.length}`);
      assert.match(description, /Santa Llúcia (Christmas Fair )?2026/);
      assert.match(description, /avinguda de la Catedral|avenida de la Catedral|Avinguda de la Catedral/);
      assert.match(description, /10 a 21 h|10:00 to 21:00/);
      assert.match(description, /27 (de )?(novembre|noviembre|November)/);
      assert.match(description, /23 (de )?(desembre|diciembre|December)/);
    }
  }
  assert.match(LIVE.ca, /27 nov\.–23 des\./);
  assert.match(LIVE.es, /27 nov\.–23 dic\./);
});

test("from 24 Dec: the all-fairs snippet, with no open Santa Llúcia promised", () => {
  for (const locale of FAIRS_LOCALES) {
    for (const day of ["2026-12-24", "2027-01-06"]) {
      assert.equal(townTitle(bcn(), locale, day), ALL_FAIRS[locale], `${locale} ${day}`);
      const description = townDescription(bcn(), locale, day);
      assert.ok(description.length <= DESCRIPTION_LIMIT, `${locale}: ${description.length}`);
      assert.doesNotMatch(description, /cada dia|todos los días|every day|10 a 21|10:00/, locale);
      assert.match(description, /^(Fires de Nadal a|Ferias de Navidad en|Christmas markets in) Barcelona/, locale);
    }
  }
});

test("the live strings agree with the fair's data (dates, hours, place)", () => {
  const live = LIVE_SNIPPETS["08019"]!;
  const fair = bcn().fairs.find((f) => f.id === live.fairId)!;
  assert.ok(fair, "Santa Llúcia is one of Barcelona's fairs");
  assert.equal(live.fairId, SANTA_LLUCIA);
  assert.equal(fair.start, "2026-11-27");
  assert.equal(fair.end, live.until, "the snippet ends on the fair's last day");
  assert.equal(fair.place, "Avinguda de la Catedral");
  assert.deepEqual(fair.details?.times, { opens: "10:00", closes: "21:00" });
  assert.equal(live.from, "2026-12-15", "the day after the 16 Nov lead change's 28-day window");
  assert.equal(SNIPPET_HOLDS["08019"]?.until, "2026-12-14");
  assert.equal(SNIPPET_HOLDS["08019"]?.lapses, true);
  // Another town is not touched by the day.
  const canyelles = townBySlug("canyelles")!;
  assert.equal(townTitle(canyelles, "ca", "2026-12-10"), townTitle(canyelles, "ca"));
  // A town without the live fair gets no live snippet.
  assert.equal(liveSnippet({ ...bcn(), fairs: bcn().fairs.filter((f) => f.id !== SANTA_LLUCIA) }, "2026-12-10"), null);
});

test("the 00:05 cron re-renders Barcelona's three pages on 2 and 24 Dec only", () => {
  assert.deepEqual(snippetSwitchNights("08019"), ["2026-12-15", "2026-12-24"]);
  assert.ok(hasEnglish(bcn()));
  const paths = ["/ca/fires-de-nadal/barcelona", "/es/mercados-navidad/barcelona", "/en/christmas-markets/barcelona"];
  assert.deepEqual(snippetRefreshPaths("2026-12-15"), paths);
  assert.deepEqual(snippetRefreshPaths("2026-12-24"), paths);
  for (const day of ["2026-12-01", "2026-12-02", "2026-12-16", "2026-12-23", "2026-12-25"]) assert.deepEqual(snippetRefreshPaths(day), [], day);
  const cron = read("src/app/api/cron/publish-scheduled/route.ts");
  assert.match(cron, /const fairSnippetPaths = snippetRefreshPaths\(todayInCatalonia\(\)\);\s*for \(const path of fairSnippetPaths\) revalidate\(path\);/);
  assert.ok(cron.indexOf("snippetRefreshPaths(") < cron.indexOf("const db = getDb()"), "before the database step");
  const routes = read("src/components/programmatic/christmas-fairs/routes.tsx");
  assert.match(routes, /townTitle\(town, locale, todayInCatalonia\(\)\)/);
  assert.match(routes, /townDescription\(town, locale, todayInCatalonia\(\)\)/);
});

test("date guard: remove the Santa Llúcia live snippet and Barcelona's lapsed hold after 23 Dec", () => {
  for (const [ine, live] of Object.entries(LIVE_SNIPPETS)) {
    assert.ok(today() <= live.until, `${ine}: the live snippet ended ${live.until}; remove it and the lapsed SNIPPET_HOLDS entry, and log it in docs/SEO_EXPERIMENTS.md`);
  }
});

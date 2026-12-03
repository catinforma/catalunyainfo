import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { addDays } from "../src/lib/programmatic/holidays/format.ts";
import { COMMON_DATES } from "../src/lib/programmatic/spain-2027/calendar.ts";
import { CITIES, SEARCHED_CITIES, cityBySlug, cityCalendar, cityLayers, cityReadOn, citiesOf, local2027, searchedCitiesOf } from "../src/lib/programmatic/spain-2027/cities.ts";
import { WAITING_RECHECK_BY } from "../src/lib/programmatic/spain-2027/cities-more.ts";
import { CITY_TITLES_FROM, cityAnswer, cityLayerLines, cityTitle } from "../src/lib/programmatic/spain-2027/city-copy.ts";
import { cityAnswerIntl, cityLayerLinesIntl } from "../src/lib/programmatic/spain-2027/city-copy-intl.ts";
import { TITLE_LIMIT, localStatusLine } from "../src/lib/programmatic/spain-2027/copy.ts";
import { localStatusLineIntl } from "../src/lib/programmatic/spain-2027/copy-intl.ts";
import { names } from "../src/lib/programmatic/spain-2027/communities.ts";
import { editionNames } from "../src/lib/programmatic/spain-2027/editions.ts";
import { PENDING_CHECKS, PENDING_READ_ON, SOURCES, latestReading } from "../src/lib/programmatic/spain-2027/sources.ts";
import { isLowDemandPath } from "../src/lib/seo/low-demand.ts";

/**
 * Calendario laboral 2027 push, 18 Nov 2026 (docs/SEO_EXPERIMENTS.md): the six
 * pending local lists read again, the city pages' layers block, the searched
 * titles from CITY_TITLES_FROM, the community pages' searched-cities line and
 * four more ca/en city pages kept in the index.
 */

// Cantabria (BOC núm. 224) and the Comunitat Valenciana (three provincial BOPs) left this list on 20 Nov 2026:
// tests/spain-2027-laboral-20nov.test.ts. Aragón (BOA núm. 230) on 27 Nov 2026: tests/spain-2027-laboral-27nov.test.ts.
// Navarra (BON núm. 243) on 4 Dec 2026: tests/spain-2027-navarra-4dec.test.ts.
const PENDING = ["CM", "MD"] as const;
const BULLETIN = { CM: "DOCM", MD: "BOCM" } as const;
/** A bulletin's printed date ("26.11.2026") as ISO. */
const dottedIso = (dotted: string) => dotted.split(".").reverse().map((n) => n.padStart(2, "0")).join("-");

test("pending lists: read again on PENDING_READ_ON, each with the last issue searched", () => {
  for (const r of PENDING) {
    const local = SOURCES[r].local;
    assert.equal(local.status, "pending", r);
    assert.ok(local.checked, r);
    assert.equal(local.checked, PENDING_CHECKS[r], r);
    assert.equal(local.checked!.date, PENDING_READ_ON, r);
    // The last issue read: that day's, or the day before when that day's was not online yet (BOCM, 27 Nov 2026).
    const m = local.checked!.through.match(new RegExp(`^${BULLETIN[r]} núm\\. \\d+, de (\\d{1,2}\\.\\d{1,2}\\.2026)$`));
    assert.ok(m, `${r}: ${local.checked!.through}`);
    const issued = dottedIso(m![1]!);
    assert.ok(issued <= PENDING_READ_ON && issued >= addDays(PENDING_READ_ON, -1), `${r}: ${local.checked!.through}`);
    assert.ok(local.y2026 && local.checked!.date > local.y2026.date, r);
  }
  // Only a pending list carries a check; every pending one does (Catalonia's DOGC order has its own engine).
  for (const [r, s] of Object.entries(SOURCES)) {
    if (s.local.checked) assert.equal(s.local.status, "pending", r);
    if (s.local.status === "pending" && r !== "CT") assert.ok(s.local.checked, r);
  }
  assert.ok(WAITING_RECHECK_BY > PENDING_READ_ON);
  assert.equal(latestReading(), PENDING_READ_ON);
});

test("status lines name the last issue searched (es, ca, en)", () => {
  for (const r of PENDING) {
    const through = PENDING_CHECKS[r].through;
    assert.ok(localStatusLine(names(r), SOURCES[r].local).includes(`consultado hasta el ${through}`), r);
    assert.ok(localStatusLineIntl(editionNames(r, "ca"), SOURCES[r].local, "ca").includes(`consultat fins al ${through}`), r);
    assert.ok(localStatusLineIntl(editionNames(r, "en"), SOURCES[r].local, "en").includes(`read up to ${through}`), r);
  }
});

test("pending cities: read on the day their bulletin was searched, and the answer says up to which issue", () => {
  const pending = CITIES.filter((c) => c.status2027 === "pending");
  // 49 on 18 Nov; 32 from 20 Nov 2026 (Cantabria's and the Valencian lists out, Parla and Fuenlabrada by their council's minutes);
  // 24 from 4 Dec 2026 (Navarra's list out: Pamplona published).
  assert.ok(pending.length >= 20, `${pending.length}`);
  for (const c of pending) {
    const check = SOURCES[c.region].local.checked;
    assert.ok(check, c.slug);
    assert.equal(cityReadOn(c), PENDING_READ_ON, c.slug);
    assert.ok(cityAnswer(c).rest.includes(`(hasta el ${check!.through})`), c.slug);
    assert.ok(cityAnswerIntl(c, "ca").rest.includes(`(fins al ${check!.through})`), c.slug);
    assert.ok(cityAnswerIntl(c, "en").rest.includes(`(up to ${check!.through})`), c.slug);
  }
  // A published city keeps the day its own list was read (Vigo was read again on 20 Nov 2026: the 20 Nov test).
  assert.notEqual(cityReadOn(cityBySlug("GA", "ourense")!), PENDING_READ_ON);
});

test("layers: every 2027 day of the city in exactly one layer, each layer with its source", () => {
  for (const c of CITIES) {
    const l = cityLayers(c);
    const dates = [...l.common, ...l.community].map((d) => d.date).concat(l.island ? [l.island.date] : [], l.local.map((d) => d.date));
    const calendar = cityCalendar(c).map((d) => d.date);
    assert.deepEqual([...dates].sort(), [...calendar].sort(), c.slug);
    assert.equal(l.common.length, COMMON_DATES.length, c.slug);
    for (const lines of [cityLayerLines(c), cityLayerLinesIntl(c, "ca"), cityLayerLinesIntl(c, "en")]) {
      assert.equal(lines[0]!.id, "common", c.slug);
      assert.match(lines[0]!.source, /BOE-A-2026-21254/, c.slug);
      const local = lines.find((x) => x.id === "local");
      assert.ok(local, c.slug);
      for (const x of lines) assert.ok(x.days.length > 0 && x.source.length > 0, `${c.slug} ${x.id}`);
      const list = local2027(c);
      // A council's days (status "council", cities-council.ts) name the act and the bulletin still to publish them.
      if (list && c.status2027 === "council") assert.ok(local!.source.includes(SOURCES[c.region].local.checked!.through), c.slug);
      else if (list) assert.equal(local!.source, list.source.ref, c.slug);
      else if (c.status2027 === "pending") assert.ok(local!.source.includes(SOURCES[c.region].local.checked!.through), c.slug);
    }
  }
  const vigo = cityLayerLines(cityBySlug("GA", "vigo")!);
  assert.equal(vigo.find((x) => x.id === "local")!.days.startsWith("lun 29 mar"), true, vigo.find((x) => x.id === "local")!.days);
  const alcobendas = cityLayerLines(cityBySlug("MD", "alcobendas")!).find((x) => x.id === "local")!;
  assert.equal(alcobendas.days, "pendientes de publicación en el BOCM");
  assert.equal(alcobendas.source, `consultado hasta el ${PENDING_CHECKS.MD.through}`);
  // Navarra (4 Dec 2026): its list is out; Pamplona's own day and the shared 3 December, from the BON.
  const pamplona = cityLayerLines(cityBySlug("NC", "pamplona")!).find((x) => x.id === "local")!;
  assert.equal(pamplona.source, "BON núm. 243, de 4.12.2026");
  assert.match(pamplona.days, /29 nov/);
});

test("titles from CITY_TITLES_FROM: 'Festivos <Ciudad> 2027: calendario laboral…', unique, within the limit", () => {
  assert.equal(CITY_TITLES_FROM, "2026-12-02");
  const titles = new Set<string>();
  for (const c of CITIES) {
    const t = cityTitle(c, CITY_TITLES_FROM);
    assert.ok(t.length <= TITLE_LIMIT, `${t} (${t.length})`);
    assert.match(t, /^Festivos .+ 2027: /, t);
    titles.add(t);
    if (!local2027(c)) assert.match(t, /: calendario laboral$/, t);
    // Before the switch, the 6 Nov titles, unchanged up to the last day of the window.
    assert.equal(cityTitle(c, "2026-12-01"), cityTitle(c, "2026-11-18"), c.slug);
  }
  assert.equal(titles.size, CITIES.length, "no two cities share a title");
  assert.ok(CITIES.filter((c) => cityTitle(c, "2026-12-01") !== cityTitle(c, CITY_TITLES_FROM)).length > CITIES.length * 0.9);
  assert.equal(cityTitle(cityBySlug("GA", "vigo")!, CITY_TITLES_FROM), "Festivos Vigo 2027: calendario laboral, 29 mar y 16 ago");
  assert.equal(cityTitle(cityBySlug("MD", "alcobendas")!, CITY_TITLES_FROM), "Festivos Alcobendas 2027: calendario laboral");
  // Torrelavega's and Benidorm's days came out on 20 Nov 2026 (BOC núm. 224, BOP de Alicante): their titles take them; Getafe still waits for the BOCM.
  assert.equal(cityTitle(cityBySlug("MD", "getafe")!, CITY_TITLES_FROM), "Festivos Getafe 2027: calendario laboral");
});

test("community pages: the searched-cities line resolves every slug, most searched first", () => {
  for (const [region, slugs] of Object.entries(SEARCHED_CITIES)) {
    const cities = searchedCitiesOf(region as keyof typeof SOURCES);
    assert.deepEqual(
      cities.map((c) => c.slug),
      [...slugs!],
      region,
    );
    assert.ok(cities.length <= 6, region);
  }
  // Castilla-La Mancha had no city page with 50 impressions: its four most populous.
  assert.deepEqual(searchedCitiesOf("CM"), citiesOf("CM").slice(0, 4));
  const es = readFileSync(join(import.meta.dirname, "../src/components/programmatic/spain-2027/pages.tsx"), "utf8");
  const intl = readFileSync(join(import.meta.dirname, "../src/components/programmatic/spain-2027/pages-intl.tsx"), "utf8");
  assert.match(es, /\{weekend \? <p>\{weekend\}<\/p> : null\}\n\s+<SearchedCities c=\{c\} \/>/);
  assert.match(intl, /\{weekend \? <p>\{weekend\}<\/p> : null\}\n\s+<SearchedCities c=\{c\} locale=\{locale\} \/>/);
});

test("low-demand keep lists: the four ca/en city pages over the bar with their 2027 days are indexable", () => {
  for (const p of [
    "/en/holidays/2027/basque-country/san-sebastian/",
    "/en/holidays/2027/andalusia/torremolinos/",
    "/en/holidays/2027/extremadura/merida/",
    "/ca/festius/2027/illes-balears/sant-antoni-de-portmany/",
  ]) {
    assert.equal(isLowDemandPath(p, "2026-11-18"), false, p);
  }
  // Over the bar but without 2027 local days yet: held (Benidorm joined on 20 Nov 2026 with its BOP days).
  for (const p of ["/en/holidays/2027/navarre/pamplona/", "/en/holidays/2027/castile-and-leon/burgos/"]) {
    assert.equal(isLowDemandPath(p, "2026-11-18"), true, p);
  }
});

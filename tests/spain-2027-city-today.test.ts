import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { answerFor, statusFor, todayInMadrid, todayInZone } from "../src/lib/programmatic/holidays/status.ts";
import { CITIES, isZoned, type City } from "../src/lib/programmatic/spain-2027/cities.ts";
import {
  NEAR_CITIES,
  TOP3_FROZEN_PATHS,
  TOP3_FROZEN_THROUGH,
  bodyFrozen,
  cityStatusCoverage,
  cityStatusDays,
  cityStatusLabels,
  cityTimeZone,
  cityWorkingDays,
  localGap,
  provinceCities,
} from "../src/lib/programmatic/spain-2027/city-today.ts";
import { cityPath } from "../src/lib/programmatic/spain-2027/paths.ts";
import { top3Compare } from "../src/lib/programmatic/spain-2027/top3-compare.ts";

/**
 * Lot 37C (3 Dec 2026): the 2027 city pages' live "today / next holiday" box,
 * the year's working days and the province line (city-today.ts).
 */

const city = (slug: string): City => {
  const c = CITIES.find((x) => x.slug === slug);
  assert.ok(c, slug);
  return c;
};
const status = (slug: string, today: string) => {
  const c = city(slug);
  return statusFor(today, cityStatusDays(c, "es"), cityStatusCoverage(c));
};
const today = todayInMadrid(new Date());

test("P1/P2 pages keep their 2 Dec body through 30 Dec: the list is the portfolio's, nothing else is held back", () => {
  const portfolio = JSON.parse(readFileSync(new URL("../config/top3-portfolio.json", import.meta.url), "utf8")) as {
    pairs: { pair: string; treatment: string; control: string }[];
  };
  const expected = portfolio.pairs.filter((p) => p.pair === "P1" || p.pair === "P2").flatMap((p) => [p.treatment, p.control]);
  assert.deepEqual([...TOP3_FROZEN_PATHS].sort(), expected.sort());
  for (const p of TOP3_FROZEN_PATHS) {
    assert.equal(bodyFrozen(p, "2026-12-03"), true, p);
    assert.equal(bodyFrozen(p, TOP3_FROZEN_THROUGH), true, p);
    assert.equal(bodyFrozen(p, "2026-12-31"), false, p);
  }
  assert.equal(bodyFrozen(cityPath(city("alcorcon")), "2026-12-03"), false);
  assert.equal(bodyFrozen(cityPath(city("benidorm")), "2026-12-03"), false);
  // The Catalan and English editions are not in the portfolio.
  assert.equal(bodyFrozen("/ca/festius/2027/andalusia/marbella/", "2026-12-03"), false);
});

test("re-read: after the day-28 read (2 Jan 2027) the P1/P2 freeze is dropped and calendario-2027-espana republished", () => {
  assert.ok(
    today <= "2027-01-08",
    "P1/P2 read on 2 Jan 2027 is done: empty TOP3_FROZEN_PATHS (city-today.ts) and publish calendario-2027-espana so the four pages get the lot 37C blocks",
  );
});

test("status: a day before localFrom is not answered as a working day", () => {
  const days = [{ d: "2027-01-06", k: "boe" as const, n: "Epifanía" }];
  const cov = { regionalThrough: "2027-12-31", localThrough: "2027-12-31", localFrom: "2027-01-01" };
  assert.equal(answerFor("2026-12-10", days, cov).state, "local-unknown");
  assert.equal(answerFor("2027-01-07", days, cov).state, "working");
  assert.equal(statusFor("2026-12-30", days, cov).nextMayBeEarlier, true);
  // Tomorrow is the next holiday: nothing can come before it.
  assert.equal(statusFor("2027-01-05", days, cov).nextMayBeEarlier, false);
  assert.equal(statusFor("2027-01-02", days, cov).nextMayBeEarlier, false);
  // Without localFrom, the Catalan pages' behaviour is unchanged.
  assert.equal(answerFor("2026-12-10", days, { regionalThrough: "2027-12-31", localThrough: "2027-12-31" }).state, "working");
});

test("gap: which local days each page holds", () => {
  assert.equal(localGap(city("marbella")), "none"); // 2027 bulletin + the top-3 block's 2026 days
  assert.equal(localGap(city("benidorm")), "2026");
  assert.equal(localGap(city("alcorcon")), "2027"); // pending, 2026 list on the page
  assert.equal(localGap(city("parla")), "both"); // council days only, no 2026 list
  // A Canary city's 2026 island day is not on the page.
  const canary = CITIES.find((c) => c.region === "CN" && c.status2027 === "published")!;
  assert.equal(localGap(canary), "2026");
  for (const c of CITIES) {
    const cov = cityStatusCoverage(c);
    if (c.status2027 !== "published") assert.equal(cov.localThrough, "2026-12-31", c.slug);
  }
});

test("Benidorm (2027 published, 2026 locals not held): December 2026 hedged, 2027 answered", () => {
  const dec = status("benidorm", "2026-12-03");
  assert.equal(dec.today.state, "local-unknown");
  assert.equal(dec.next?.holiday.d, "2026-12-08");
  assert.equal(dec.nextMayBeEarlier, true);
  const jan = status("benidorm", "2027-01-02");
  assert.equal(jan.today.state, "working");
  assert.equal(jan.next?.holiday.d, "2027-01-06");
  assert.equal(jan.nextMayBeEarlier, false);
  const local = status("benidorm", "2027-11-15");
  assert.equal(local.today.state, "holiday");
  assert.equal(local.tomorrow.state, "holiday");
});

test("Alcorcón (2027 pending): the Madrid Monday of 7 Dec 2026, then the 2027 BOE days with the pending note", () => {
  const mon = status("alcorcon", "2026-12-07");
  assert.equal(mon.today.state, "holiday");
  assert.equal(mon.next?.holiday.d, "2026-12-08");
  const jan = status("alcorcon", "2027-01-07");
  assert.equal(jan.today.state, "local-unknown");
  assert.equal(jan.next?.holiday.d, "2027-03-19");
  assert.equal(jan.nextMayBeEarlier, true);
});

test("Parla (council days only): the council's days are not counted until the bulletin lists them", () => {
  const days = cityStatusDays(city("parla"), "es").map((d) => d.d);
  assert.ok(!days.includes("2027-06-14"));
  assert.ok(!days.includes("2027-09-13"));
  assert.equal(status("parla", "2027-06-14").today.state, "local-unknown");
});

test("Pamplona: San Francisco Javier on 3 Dec 2026 once, from Navarra's community-wide day", () => {
  const days = cityStatusDays(city("pamplona"), "es");
  assert.equal(days.filter((d) => d.d === "2026-12-03").length, 1);
  assert.equal(status("pamplona", "2026-12-03").today.state, "holiday");
});

test("days: one per date, sorted, from 1 Dec 2026, names translated", () => {
  for (const c of CITIES) {
    for (const locale of ["es", "ca", "en"] as const) {
      const days = cityStatusDays(c, locale);
      const dates = days.map((d) => d.d);
      assert.deepEqual(dates, [...new Set(dates)].sort(), `${c.slug} ${locale}`);
      assert.ok(dates[0]! >= "2026-12-01", c.slug);
      assert.ok(days.every((d) => d.n.length > 0), `${c.slug} ${locale}`);
    }
  }
  const en = cityStatusDays(city("palma"), "en").map((d) => d.n);
  assert.ok(en.includes("St Stephen's Day"));
  assert.ok(cityStatusDays(city("alcorcon"), "ca").some((d) => d.n === "Dilluns següent al Dia de la Constitució"));
});

test("zoned cities: the other areas' days are named by area", () => {
  const zoned = CITIES.filter((c) => c.status2027 === "published" && isZoned(c));
  assert.ok(zoned.length > 0);
  for (const c of zoned) assert.ok(cityStatusDays(c, "es").some((d) => / \(.+\)$/.test(d.n)), c.slug);
});

test("Canary Islands read the clock on island time", () => {
  const canary = CITIES.find((c) => c.region === "CN")!;
  assert.equal(cityTimeZone(canary), "Atlantic/Canary");
  assert.equal(cityTimeZone(city("benidorm")), "Europe/Madrid");
  const lateNight = new Date("2026-12-07T23:30:00Z");
  assert.equal(todayInZone(lateNight, "Atlantic/Canary"), "2026-12-07");
  assert.equal(todayInZone(lateNight, "Europe/Madrid"), "2026-12-08");
  assert.match(cityStatusLabels(canary, "es").timezone, /Canarias/);
});

test("labels: the pending wording, the 2026 wording, no stray placeholder", () => {
  const pending = cityStatusLabels(city("alcorcon"), "es");
  assert.match(pending.todayLocalUnknown, /2027 de Alcorcón aún no están en el boletín oficial/);
  assert.match(pending.todayLocalUnknown, /en la Comunidad de Madrid/);
  const y2026 = cityStatusLabels(city("benidorm"), "es");
  assert.match(y2026.todayLocalUnknown, /no recoge las fiestas locales de 2026 de Benidorm/);
  for (const c of [city("alcorcon"), city("benidorm"), city("parla"), city("marbella")]) {
    for (const locale of ["es", "ca", "en"] as const) {
      const l = cityStatusLabels(c, locale);
      assert.ok(!l.mayBeEarlier.includes("{"), `${c.slug} ${locale}`);
      assert.ok(!/\{(?!place|name|weekday|year|n\})/.test(Object.values(l).join(" ")), `${c.slug} ${locale}`);
    }
  }
});

test("working days: summed from the month grid, only where the grid prints them", () => {
  // The top-3 block counts the same figure from the BOE and the bulletin.
  assert.equal(cityWorkingDays(city("marbella")), top3Compare(city("marbella"))!.y2027.working);
  assert.equal(cityWorkingDays(city("marbella")), 249);
  assert.equal(cityWorkingDays(city("alcorcon")), null);
  assert.equal(cityWorkingDays(city("parla")), null);
  for (const c of CITIES.filter(isZoned)) assert.equal(cityWorkingDays(c), null, c.slug);
  for (const c of CITIES) {
    const n = cityWorkingDays(c);
    if (n !== null) assert.ok(n >= 245 && n <= 252, `${c.slug} ${n}`);
  }
});

test("province line: up to four kept cities, never the page itself, same province first", () => {
  const all = () => true;
  for (const c of CITIES) {
    const list = provinceCities(c, all);
    assert.ok(list.length <= NEAR_CITIES);
    assert.ok(!list.some((x) => x.slug === c.slug && x.region === c.region), c.slug);
    assert.ok(list.every((x) => x.region === c.region), c.slug);
    const firstOther = list.findIndex((x) => x.province !== c.province);
    if (firstOther >= 0) assert.ok(list.slice(firstOther).every((x) => x.province !== c.province), c.slug);
  }
  const alcorcon = provinceCities(city("alcorcon"), (x) => x.slug !== "mostoles");
  assert.ok(!alcorcon.some((x) => x.slug === "mostoles"));
  assert.equal(alcorcon.length, NEAR_CITIES);
});

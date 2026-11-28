import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

import {
  DECEMBER_BRIDGE_LAST_DAY,
  DECEMBER_BRIDGE_MONDAY,
  EXPIRED_STYLE_ID,
  NEWS_ALERTS,
  NEWS_ALERTS_LABEL,
  POLLS_CLOSE_MINUTES,
  STRIKE_11N_ID,
  STRIKE_EDUCATION_ID,
  STRIKE_RAIL_ID,
  STRIKE_RENFE_23_OFF_ID,
  STRIKE_RENFE_ID,
  activeNewsAlerts,
  alertHref,
  buildNewsAlerts,
  daysPhrase,
  endOfMadridDay,
  madridAt,
  madridMidnight,
  newsAlertsExpiryScript,
  nextDateLinks,
  type NewsAlert,
} from "../src/lib/alerts/news-alerts.ts";
import { HANDIN_CLOSES } from "../src/lib/content/election-phased.ts";
import { POLLS_CLOSE_MINUTES as ELECTION_POLLS_CLOSE_MINUTES } from "../src/lib/programmatic/elections/election-day.ts";
import { DECEMBER_BRIDGE_SPAIN, SPAIN_DAYS } from "../src/lib/content/batch02/december-bridge-spain.ts";
import { ELECTION_NIGHT } from "../src/lib/content/batch02/election-night.ts";
import { POSTAL_29N, POSTAL_VOTE } from "../src/lib/content/batch02/postal-vote.ts";
import { B2_PATHS, b2href, isMergedB2, type B2Article, type B2Key } from "../src/lib/content/batch02/shared.ts";
import { STRIKE_11N } from "../src/lib/content/batch02/strike-11n.ts";
import { STRIKE_23N_GUIDE } from "../src/lib/content/batch02/strike-days-2326n.ts";
import { STRIKE_EDUCATION_GUIDE, STRIKE_RENFE_GUIDE } from "../src/lib/content/batch02/strike-guides.ts";
import { STRIKES, STRIKES_CALLED_OFF, lastDay, type Strike } from "../src/lib/content/batch02/strikes.ts";
import { VOTING } from "../src/lib/content/batch02/voting.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";
import { GENERAL_ELECTION_DAY } from "../src/lib/programmatic/elections/today.ts";

/**
 * The sitewide alert strip (4 Nov 2026): what these pin is that every line is
 * shown only inside its window, decided in Madrid time, with dates taken from
 * strikes.ts and elections/today.ts; that each language links to that
 * language's published page; and that the browser-side script hides a line
 * once its end has passed on a page rendered before.
 */

const at = (iso: string) => Date.parse(iso);
const ids = (instant: string, locale: (typeof LOCALES)[number] = "ca", path?: string) =>
  activeNewsAlerts(locale, path, at(instant)).map((line) => line.id);
const byId = (id: string, alerts: readonly NewsAlert[] = NEWS_ALERTS) => {
  const alert = alerts.find((a) => a.id === id);
  assert.ok(alert, `alert ${id} exists`);
  return alert;
};
const strike = (id: string) => {
  const entry = STRIKES.find((s) => s.id === id);
  assert.ok(entry, `strike ${id} is in strikes.ts`);
  return entry;
};

/* -------------------------------------------------------------------------- */
/* End instants                                                               */
/* -------------------------------------------------------------------------- */

test("Madrid midnights carry the offset in force, across both clock changes", () => {
  assert.equal(madridMidnight("2026-11-12"), "2026-11-12T00:00:00+01:00");
  assert.equal(madridMidnight("2026-07-01"), "2026-07-01T00:00:00+02:00");
  // Clocks change at 02:00/03:00: midnight on the change day keeps the old offset.
  assert.equal(madridMidnight("2026-03-29"), "2026-03-29T00:00:00+01:00");
  assert.equal(madridMidnight("2026-03-30"), "2026-03-30T00:00:00+02:00");
  assert.equal(madridMidnight("2026-10-25"), "2026-10-25T00:00:00+02:00");
  assert.equal(madridMidnight("2026-10-26"), "2026-10-26T00:00:00+01:00");
  assert.equal(endOfMadridDay("2026-11-30"), "2026-12-01T00:00:00+01:00");
  assert.equal(endOfMadridDay("2026-12-31"), "2027-01-01T00:00:00+01:00");
});

test("the alerts and their windows, as of 11 Nov 2026: from the 12th, what comes after 11N", () => {
  assert.deepEqual(
    NEWS_ALERTS.map((a) => [a.id, a.target, a.start, a.end]),
    [
      ["strike-11n", "strike11n", "2026-11-04T00:00:00+01:00", "2026-11-12T00:00:00+01:00"],
      // SEMAF called off the 12th (notice of 10 Nov): the Renfe line ends with the 10th.
      ["strike-renfe", "strikeRenfe", "2026-11-04T00:00:00+01:00", "2026-11-11T00:00:00+01:00"],
      // 18 Nov 2026: SCF called off the 19th (SCFCOM 38), so the rail line ends with the 17th.
      ["strike-rail-17n", "strikeRenfe", "2026-11-12T00:00:00+01:00", "2026-11-18T00:00:00+01:00"],
      // 20 Nov 2026: SEMAF called off the 23rd (nº 2026-38): its line says so, to the 23 Nov page, from the call-off to the end of the 23rd.
      ["strike-renfe-23n-off", "strike23n", "2026-11-20T00:00:00+01:00", "2026-11-24T00:00:00+01:00"],
      ["strike-education-26n", "strikeEducation", "2026-11-12T00:00:00+01:00", "2026-11-27T00:00:00+01:00"],
      // 13 Nov 2026: the postal vote's two deadlines, one after the other (same guide).
      ["postal-vote-request", "postalVote", "2026-11-13T00:00:00+01:00", "2026-11-20T00:00:00+01:00"],
      // 20 Nov 2026: JEC Acuerdo 418/2026 moved the hand-in day to Thursday 26 Nov (POSTAL_29N.deliverBy).
      // 25 Nov 2026: the hand-in closes at 14:00 on the 26th, so the line ends then, not at midnight.
      ["postal-vote-deliver", "postalVote", "2026-11-20T00:00:00+01:00", "2026-11-26T14:00:00+01:00"],
      // 25 Nov 2026: "where and how to vote" ends when the polls close (29 Nov 20:00).
      ["election-29n", "voting", "2026-11-12T00:00:00+01:00", "2026-11-29T20:00:00+01:00"],
      // 13 Nov 2026: results, from the day of reflection to the end of the day after the vote.
      ["election-results-29n", "electionNight", "2026-11-28T00:00:00+01:00", "2026-12-01T00:00:00+01:00"],
      // 12 Nov 2026: the day after the election, the December bridge until the end of the 8th.
      ["december-bridge", "decemberBridgeSpain", "2026-11-30T00:00:00+01:00", "2026-12-09T00:00:00+01:00"],
    ],
  );
  // The end of 11 Nov in Madrid is 23:00 UTC on the 11th.
  assert.equal(at(byId("strike-11n").end), Date.UTC(2026, 10, 11, 23, 0, 0));
});

test("the ends are derived from the source modules, not typed in", () => {
  assert.equal(byId("strike-11n").end, endOfMadridDay(lastDay(strike(STRIKE_11N_ID))));
  assert.equal(byId("strike-renfe").end, endOfMadridDay(lastDay(strike(STRIKE_RENFE_ID))));
  assert.equal(byId("strike-rail-17n").end, endOfMadridDay(lastDay(strike(STRIKE_RAIL_ID))));
  const off = STRIKES_CALLED_OFF.find((s) => s.id === STRIKE_RENFE_23_OFF_ID)!;
  assert.equal(byId("strike-renfe-23n-off").start, madridMidnight(off.calledOffOn));
  assert.equal(byId("strike-renfe-23n-off").end, endOfMadridDay(off.day));
  assert.ok(!STRIKES.some((s) => s.id === "vaga-renfe-2026-11-23"), "the called-off strike is not in STRIKES");
  assert.equal(byId("strike-education-26n").end, endOfMadridDay(lastDay(strike(STRIKE_EDUCATION_ID))));
  assert.equal(byId("election-29n").end, madridAt(GENERAL_ELECTION_DAY, POLLS_CLOSE_MINUTES));
  assert.equal(POLLS_CLOSE_MINUTES, ELECTION_POLLS_CLOSE_MINUTES, "the banner and the election-day layer close the polls together");
  assert.equal(byId("december-bridge").start, endOfMadridDay(GENERAL_ELECTION_DAY));
  assert.equal(DECEMBER_BRIDGE_MONDAY, SPAIN_DAYS.monday);
  assert.equal(DECEMBER_BRIDGE_LAST_DAY, SPAIN_DAYS.immaculada);
  assert.equal(byId("december-bridge").end, endOfMadridDay(SPAIN_DAYS.immaculada));
});

test("13 Nov 2026: the postal and results lines take their days from postal-vote.ts and elections/today.ts", () => {
  assert.equal(byId("postal-vote-request").end, endOfMadridDay(POSTAL_29N.requestBy));
  assert.equal(byId("postal-vote-deliver").start, byId("postal-vote-request").end, "the hand-in line follows the request line");
  assert.equal(byId("postal-vote-deliver").end, "2026-11-26T14:00:00+01:00");
  assert.equal(byId("postal-vote-deliver").end, madridAt(POSTAL_29N.deliverBy, POSTAL_29N.deliverUntilMinutes));
  assert.equal(Date.parse(byId("postal-vote-deliver").end), HANDIN_CLOSES.getTime());
  // Postal deadlines moved by the board: the lines and their wording follow.
  const moved = buildNewsAlerts(STRIKES, GENERAL_ELECTION_DAY, { requestBy: "2026-11-18", deliverBy: "2026-11-24" });
  assert.equal(byId("postal-vote-request", moved).end, "2026-11-19T00:00:00+01:00");
  assert.match(byId("postal-vote-request", moved).text.es, /miércoles 18 de noviembre/);
  assert.match(byId("postal-vote-deliver", moved).text.en, /Tuesday 24 November/);
  // Results: from the day before polling day to the end of the day after it.
  assert.equal(byId("election-results-29n").start, madridMidnight("2026-11-28"));
  assert.equal(byId("election-results-29n").end, endOfMadridDay("2026-11-30"));
  const later = byId("election-results-29n", buildNewsAlerts(STRIKES, "2026-12-06"));
  assert.equal(later.start, madridMidnight("2026-12-05"));
  assert.match(later.text.ca, /diumenge 6 de desembre/);
  // On phones only the first line shows: on 30 Nov the results line comes before the December bridge.
  const order = NEWS_ALERTS.map((a) => a.id);
  assert.ok(order.indexOf("election-29n") < order.indexOf("election-results-29n") && order.indexOf("election-results-29n") < order.indexOf("december-bridge"));
});

test("a day called off in strikes.ts moves the end and the wording; a strike removed drops its line", () => {
  const edited: Strike[] = STRIKES.map((s) => (s.id === STRIKE_RAIL_ID ? { ...s, dates: ["2026-11-17"] } : s));
  const rail = byId("strike-rail-17n", buildNewsAlerts(edited));
  assert.equal(rail.end, "2026-11-18T00:00:00+01:00");
  assert.equal(rail.text.ca, "Vaga de trens el dimarts 17 de novembre: Renfe, Adif i serveis mínims");
  assert.doesNotMatch(rail.text.es, /19/);
  // 20 Nov 2026: the 23 Nov line (same guide, chained after this one) went with SEMAF's call-off.
  assert.ok(!buildNewsAlerts(edited).some((a) => a.id === "strike-renfe-23n"));

  const without = buildNewsAlerts(STRIKES.filter((s) => s.id !== STRIKE_11N_ID && s.id !== STRIKE_EDUCATION_ID));
  assert.deepEqual(without.map((a) => a.id), ["strike-renfe", "strike-rail-17n", "strike-renfe-23n-off", "postal-vote-request", "postal-vote-deliver", "election-29n", "election-results-29n", "december-bridge"]);
  // A strike whose days are all before the line's start drops its line.
  const early: Strike[] = STRIKES.map((s) => (s.id === STRIKE_EDUCATION_ID ? { ...s, dates: ["2026-11-11"] } : s));
  assert.ok(!buildNewsAlerts(early).some((a) => a.id === "strike-education-26n"));

  const moved = byId("election-29n", buildNewsAlerts(STRIKES, "2026-12-06"));
  assert.equal(moved.end, "2026-12-06T20:00:00+01:00");
  assert.match(moved.text.ca, /el diumenge 6 de desembre/);
});

/* -------------------------------------------------------------------------- */
/* Windows                                                                    */
/* -------------------------------------------------------------------------- */

test("each line is shown only inside its window, in Madrid time; each disappears after its day", () => {
  const next = ["strike-rail-17n", "strike-education-26n", "election-29n"];
  const nextPostal = ["strike-rail-17n", "strike-education-26n", "postal-vote-request", "election-29n"];
  assert.deepEqual(ids("2026-11-03T23:59:59+01:00"), []);
  assert.deepEqual(ids("2026-11-04T00:00:00+01:00"), ["strike-11n", "strike-renfe"]);
  assert.deepEqual(ids("2026-11-10T23:59:59+01:00"), ["strike-11n", "strike-renfe"]);
  assert.deepEqual(ids("2026-11-11T00:00:00+01:00"), ["strike-11n"]);
  assert.deepEqual(ids("2026-11-11T23:59:59.999+01:00"), ["strike-11n"]);
  // 23:30 UTC on the 11th is already the 12th in Madrid.
  assert.deepEqual(ids("2026-11-11T23:30:00Z"), next);
  assert.deepEqual(ids("2026-11-12T00:00:00+01:00"), next);
  assert.deepEqual(ids("2026-11-12T23:59:59+01:00"), next);
  assert.deepEqual(ids("2026-11-13T00:00:00+01:00"), nextPostal);
  assert.deepEqual(ids("2026-11-17T23:59:59+01:00"), nextPostal);
  // 20 Nov 2026: the 23 Nov strike was called off, so its line is gone; from the 20th a line says it is called off.
  assert.deepEqual(ids("2026-11-18T00:00:00+01:00"), ["strike-education-26n", "postal-vote-request", "election-29n"]);
  assert.deepEqual(ids("2026-11-19T23:59:59+01:00"), ["strike-education-26n", "postal-vote-request", "election-29n"]);
  assert.deepEqual(ids("2026-11-20T00:00:00+01:00"), ["strike-renfe-23n-off", "strike-education-26n", "postal-vote-deliver", "election-29n"]);
  assert.deepEqual(ids("2026-11-23T23:59:59+01:00"), ["strike-renfe-23n-off", "strike-education-26n", "postal-vote-deliver", "election-29n"]);
  assert.deepEqual(ids("2026-11-24T00:00:00+01:00"), ["strike-education-26n", "postal-vote-deliver", "election-29n"]);
  assert.deepEqual(ids("2026-11-25T23:59:59+01:00"), ["strike-education-26n", "postal-vote-deliver", "election-29n"]);
  assert.deepEqual(ids("2026-11-26T00:00:00+01:00"), ["strike-education-26n", "postal-vote-deliver", "election-29n"]);
  assert.deepEqual(ids("2026-11-26T13:59:59+01:00"), ["strike-education-26n", "postal-vote-deliver", "election-29n"]);
  assert.deepEqual(ids("2026-11-26T14:00:00+01:00"), ["strike-education-26n", "election-29n"], "the hand-in line is gone at 14:00");
  assert.deepEqual(ids("2026-11-27T00:00:00+01:00"), ["election-29n"]);
  assert.deepEqual(ids("2026-11-28T00:00:00+01:00"), ["election-29n", "election-results-29n"]);
  assert.deepEqual(ids("2026-11-29T19:59:59+01:00"), ["election-29n", "election-results-29n"]);
  // No gap and no overlap at 20:00: the how-to-vote line ends, the results line (from 28 Nov) carries the strip until the bridge.
  assert.deepEqual(ids("2026-11-29T20:00:00+01:00"), ["election-results-29n"]);
  assert.deepEqual(ids("2026-11-29T23:59:59+01:00"), ["election-results-29n"]);
  assert.deepEqual(ids("2026-11-30T00:00:00+01:00"), ["election-results-29n", "december-bridge"]);
  assert.deepEqual(ids("2026-11-30T23:59:59+01:00"), ["election-results-29n", "december-bridge"]);
  assert.deepEqual(ids("2026-12-01T00:00:00+01:00"), ["december-bridge"]);
  assert.deepEqual(ids("2026-12-08T23:59:59+01:00"), ["december-bridge"]);
  assert.deepEqual(ids("2026-12-09T00:00:00+01:00"), []);
  // Not on the page it links to.
  assert.deepEqual(ids("2026-12-01T12:00:00+01:00", "es", "/es/guias/puente-diciembre-espana/"), []);
  // Never two lines to one page at once.
  for (let day = 4; day <= 30; day++) {
    const instant = at(`2026-11-${String(day).padStart(2, "0")}T12:00:00+01:00`);
    const targets = NEWS_ALERTS.filter((a) => at(a.start) <= instant && instant < at(a.end)).map((a) => a.target);
    assert.equal(new Set(targets).size, targets.length, `${day} Nov: ${targets.join(", ")}`);
  }
});

test("the 11N pages' upcoming block: the strip's next lines, as of the page's date, one per guide", () => {
  const ca = nextDateLinks("ca", "2026-11-11");
  assert.deepEqual(ca, [
    "[Vaga de trens el dimarts 17 de novembre: Renfe, Adif i serveis mínims](/ca/guies/vaga-renfe-rodalies-novembre/)",
    // 28 Nov 2026: the education guide was merged into the Catalonia hub: its line links the hub (b2href).
    "[Vaga a l'educació a Catalunya el dijous 26 de novembre: hi ha escola?](/ca/guies/vaga-avui-catalunya/)",
    "[Eleccions generals el diumenge 29 de novembre: on i com votar](/ca/guies/com-votar-eleccions-catalunya/)",
  ]);
  // The same in the "upcoming", "day" and "past" states of the 11N pages.
  assert.deepEqual(nextDateLinks("ca", "2026-11-10"), ca);
  assert.deepEqual(nextDateLinks("ca", "2026-11-12"), ca);
  for (const locale of LOCALES) {
    const links = nextDateLinks(locale, "2026-11-12");
    assert.equal(links.length, 3, locale);
    for (const [i, key] of (["strikeRenfe", "strikeEducation", "voting"] as const).entries()) {
      assert.ok(links[i]?.endsWith(`](${b2href(key, locale)})`), `${locale} ${key}: ${links[i]}`);
    }
  }
  // 20 Nov 2026: the 23 Nov strike was called off, so after the 17th the first item is the education strike; each item goes after its day.
  assert.match(nextDateLinks("es", "2026-11-20")[0] ?? "", /^\[Huelga educativa en Cataluña el jueves 26 de noviembre/);
  assert.equal(nextDateLinks("en", "2026-11-27").length, 1);
  assert.deepEqual(nextDateLinks("en", "2026-11-30"), []);
});

/* -------------------------------------------------------------------------- */
/* Links                                                                      */
/* -------------------------------------------------------------------------- */

/** The article each alert links to, as registered with the publish route. */
const ARTICLES: Partial<Record<B2Key, { article: B2Article; constName: string }>> = {
  strike11n: { article: STRIKE_11N, constName: "STRIKE_11N" },
  strikeRenfe: { article: STRIKE_RENFE_GUIDE, constName: "STRIKE_RENFE_GUIDE" },
  strikeEducation: { article: STRIKE_EDUCATION_GUIDE, constName: "STRIKE_EDUCATION_GUIDE" },
  voting: { article: VOTING, constName: "VOTING" },
  postalVote: { article: POSTAL_VOTE, constName: "POSTAL_VOTE" },
  electionNight: { article: ELECTION_NIGHT, constName: "ELECTION_NIGHT" },
  decemberBridgeSpain: { article: DECEMBER_BRIDGE_SPAIN, constName: "DECEMBER_BRIDGE_SPAIN" },
  // 20 Nov 2026: the 23 Nov call-off line links the 23 Nov page.
  strike23n: { article: STRIKE_23N_GUIDE, constName: "STRIKE_23N_GUIDE" },
};

test("every line links to its guide's real path in the reader's language", () => {
  const route = readFileSync(new URL("../src/app/api/admin/publish/route.ts", import.meta.url), "utf8");
  for (const alert of NEWS_ALERTS) {
    // 28 Nov 2026: a line whose page was merged into a hub (all their windows are over) links the hub, never the old path.
    if (isMergedB2(alert.target)) {
      for (const locale of LOCALES) assert.equal(alertHref(alert, locale), b2href(alert.target, locale), alert.id);
      continue;
    }
    const registered = ARTICLES[alert.target];
    assert.ok(registered, `${alert.id}: its target ${alert.target} is a known article`);
    assert.equal(registered.article.key, alert.target);
    assert.match(route, new RegExp(`publishB2Article\\(${registered.constName}\\)`), `${alert.id}: published by the publish route`);
    const hrefs = new Set<string>();
    for (const locale of LOCALES) {
      const href = alertHref(alert, locale);
      assert.equal(href, `/${locale}/${B2_PATHS[alert.target][locale]}/`);
      assert.equal(href, `/${locale}/${registered.article.editions[locale].path}/`, `${alert.id} ${locale}: the article's own path`);
      hrefs.add(href);
    }
    assert.equal(hrefs.size, LOCALES.length, `${alert.id}: one page per language`);
  }
});

test("the 11N line points at the Spain strikes hub in each language (28 Nov 2026: the 11N page was merged into it)", () => {
  const line = (locale: (typeof LOCALES)[number]) => activeNewsAlerts(locale, undefined, at("2026-11-05T12:00:00+01:00"))[0];
  assert.equal(line("ca")?.href, "/ca/guies/vagues-espanya/");
  assert.equal(line("es")?.href, "/es/guias/huelgas-espana/");
  assert.equal(line("en")?.href, "/en/guides/strikes-spain/");
});

test("a line is not shown on the page it links to (with or without the trailing slash)", () => {
  const t = "2026-11-05T12:00:00+01:00";
  assert.deepEqual(ids(t, "es", "/es/guias/huelgas-espana/"), ["strike-renfe"]);
  assert.deepEqual(ids(t, "ca", "/ca/guies/vaga-renfe-rodalies-novembre"), ["strike-11n"]);
  // Another language's page is not this page.
  assert.deepEqual(ids(t, "ca", "/es/guias/huelgas-espana/"), ["strike-11n", "strike-renfe"]);
  assert.deepEqual(ids("2026-11-20T12:00:00+01:00", "en", "/en/guides/how-to-vote-catalonia/"), ["strike-renfe-23n-off", "strike-education-26n", "postal-vote-deliver"]);
  assert.deepEqual(ids("2026-11-13T12:00:00+01:00", "ca", "/ca/guies/vaga-avui-catalunya/"), ["strike-rail-17n", "postal-vote-request", "election-29n"]);
  // The postal lines are not on the postal-vote guide itself.
  assert.deepEqual(ids("2026-11-13T12:00:00+01:00", "es", "/es/guias/voto-por-correo/"), ["strike-rail-17n", "strike-education-26n", "election-29n"]);
});

/* -------------------------------------------------------------------------- */
/* Copy                                                                       */
/* -------------------------------------------------------------------------- */

test("the copy names the day, never 'today', and stays short and calm", () => {
  assert.equal(byId("strike-11n").text.ca, "Vaga general el dimecres 11 de novembre: què funciona i serveis mínims");
  assert.equal(byId("strike-11n").text.es, "Huelga general el miércoles 11 de noviembre: qué funciona y servicios mínimos");
  assert.equal(byId("strike-11n").text.en, "General strike on Wednesday 11 November: what runs and minimum services");
  assert.equal(byId("strike-renfe").text.ca, "Vaga de Renfe el dimarts 10 de novembre: Rodalies i serveis mínims");
  assert.equal(byId("strike-renfe").text.es, "Huelga de Renfe el martes 10 de noviembre: Rodalies y servicios mínimos");
  assert.equal(byId("strike-renfe").text.en, "Renfe strike on Tuesday 10 November: Rodalies and minimum services");
  // 18 Nov 2026: the 19th was called off (SCFCOM 38): the line names the 17th only.
  assert.equal(byId("strike-rail-17n").text.ca, "Vaga de trens el dimarts 17 de novembre: Renfe, Adif i serveis mínims");
  assert.equal(byId("strike-rail-17n").text.es, "Huelga de trenes el martes 17 de noviembre: Renfe, Adif y servicios mínimos");
  assert.equal(byId("strike-rail-17n").text.en, "Rail strike on Tuesday 17 November: Renfe, Adif and minimum services");
  // 20 Nov 2026: SEMAF called off the 23rd.
  assert.equal(byId("strike-renfe-23n-off").text.ca, "Vaga de Renfe i Rodalies el dilluns 23 de novembre: desconvocada");
  assert.equal(byId("strike-renfe-23n-off").text.es, "Huelga de Renfe y Rodalies el lunes 23 de noviembre: desconvocada");
  assert.equal(byId("strike-renfe-23n-off").text.en, "Renfe and Rodalies strike on Monday 23 November: called off");
  assert.equal(byId("strike-education-26n").text.ca, "Vaga a l'educació a Catalunya el dijous 26 de novembre: hi ha escola?");
  assert.equal(byId("strike-education-26n").text.es, "Huelga educativa en Cataluña el jueves 26 de noviembre: ¿hay colegio?");
  assert.equal(byId("strike-education-26n").text.en, "Catalonia education strike on Thursday 26 November: is there school?");
  assert.equal(byId("election-29n").text.ca, "Eleccions generals el diumenge 29 de novembre: on i com votar");
  assert.equal(byId("election-29n").text.es, "Elecciones generales el domingo 29 de noviembre: dónde y cómo votar");
  assert.equal(byId("election-29n").text.en, "General election on Sunday 29 November: how and where to vote");
  assert.equal(byId("postal-vote-request").text.ca, "Vot per correu: es pot demanar fins al dijous 19 de novembre");
  assert.equal(byId("postal-vote-request").text.es, "Voto por correo: se puede pedir hasta el jueves 19 de noviembre");
  assert.equal(byId("postal-vote-request").text.en, "Postal vote: apply by Thursday 19 November");
  assert.equal(byId("postal-vote-deliver").text.ca, "Vot per correu: es lliura a Correus fins al dijous 26 de novembre");
  assert.equal(byId("postal-vote-deliver").text.es, "Voto por correo: se entrega en Correos hasta el jueves 26 de noviembre");
  assert.equal(byId("postal-vote-deliver").text.en, "Postal vote: hand it in at Correos by Thursday 26 November");
  assert.equal(byId("election-results-29n").text.ca, "Resultats de les eleccions del diumenge 29 de novembre: quan i on surten");
  assert.equal(byId("election-results-29n").text.es, "Resultados de las elecciones del domingo 29 de noviembre: cuándo y dónde salen");
  assert.equal(byId("election-results-29n").text.en, "General election results, Sunday 29 November: when and where");
  assert.equal(byId("december-bridge").text.ca, "Pont de desembre: on és festiu el dilluns 7 de desembre");
  assert.equal(byId("december-bridge").text.es, "Puente de diciembre: dónde es festivo el lunes 7 de diciembre");
  assert.equal(byId("december-bridge").text.en, "December bridge: where it is a holiday on Monday 7 December");

  for (const alert of NEWS_ALERTS) {
    for (const locale of LOCALES) {
      const text = alert.text[locale];
      assert.doesNotMatch(text, /\b(avui|demà|hoy|mañana|today|tomorrow|tonight|ara mateix|ahora)\b|!|¡/i, `${alert.id} ${locale}`);
      assert.ok(text.length <= 90, `${alert.id} ${locale}: ${text.length} characters`);
    }
  }
  for (const locale of LOCALES) assert.ok(NEWS_ALERTS_LABEL[locale].length > 0);
});

test("the day phrase says the month once per run and crosses months", () => {
  assert.equal(daysPhrase(["2026-10-30", "2026-11-02"], "ca"), "el divendres 30 d'octubre i el dilluns 2 de novembre");
  assert.equal(daysPhrase(["2026-11-06", "2026-11-09", "2026-12-04"], "es"), "el viernes 6, el lunes 9 de noviembre y el viernes 4 de diciembre");
  assert.equal(daysPhrase(["2026-11-11"], "en"), "on Wednesday 11 November");
});

/* -------------------------------------------------------------------------- */
/* Browser-side expiry                                                        */
/* -------------------------------------------------------------------------- */

/** Runs the inline script against a fake document and clock. */
function runExpiry(instant: string) {
  const nodes = new Map<string, { id: string; textContent: string }>();
  const timers: number[] = [];
  const document = {
    getElementById: (id: string) => nodes.get(id) ?? null,
    createElement: () => ({ id: "", textContent: "" }),
    head: { appendChild: (node: { id: string; textContent: string }) => nodes.set(node.id, node) },
  };
  runInNewContext(newsAlertsExpiryScript(), {
    Date: { now: () => at(instant) },
    document,
    setTimeout: (_fn: unknown, ms: number) => timers.push(ms),
  });
  return { css: nodes.get(EXPIRED_STYLE_ID)?.textContent ?? null, timers };
}

test("the expiry script hides nothing before the first end and wakes up at it", () => {
  const { css, timers } = runExpiry("2026-11-05T12:00:00+01:00");
  // Nothing hidden; only the phone rule (first open line only) is written.
  assert.equal((css ?? "").split("@media")[0], "");
  assert.match(css ?? "", /^@media \(max-width:767\.98px\)\{\.ci-alerts li:is\(\[data-alert="/);
  assert.deepEqual(timers, [at("2026-11-11T00:00:00+01:00") - at("2026-11-05T12:00:00+01:00") + 1000]);
});

test("the expiry script hides ended lines, and the strip once none is left", () => {
  const after11 = runExpiry("2026-11-12T08:00:00+01:00");
  assert.match(after11.css ?? "", /^\[data-alert="strike-11n"\],\[data-alert="strike-renfe"\]\{display:none\}/);
  const [hidden11 = "", phones11 = ""] = (after11.css ?? "").split("@media");
  assert.doesNotMatch(hidden11, /\[data-alert="strike-rail-17n"\]/);
  // On phones the first line still open (rail 17/19 Nov) is the one kept: ended lines are not in the rule.
  assert.match(phones11, /\[data-alert="strike-rail-17n"\]/);
  assert.doesNotMatch(phones11, /\[data-alert="strike-11n"\]/);
  assert.match(after11.css ?? "", /\.ci-alerts:not\(:has\(li:not\(\[data-alert="strike-11n"\]\):not\(\[data-alert="strike-renfe"\]\)\)\)\{display:none\}/);
  assert.equal(after11.timers.length, 1);

  // 12 Nov 2026: the December bridge line is the last one; it ends with 8 Dec.
  const afterAll = runExpiry("2026-12-09T00:00:00+01:00");
  for (const alert of NEWS_ALERTS) assert.match(afterAll.css ?? "", new RegExp(`\\[data-alert="${alert.id}"\\]`));
  assert.deepEqual(afterAll.timers, []);
});

test("alert ids are unique and safe inside a CSS selector", () => {
  const all = NEWS_ALERTS.map((a) => a.id);
  assert.equal(new Set(all).size, all.length);
  for (const id of all) assert.match(id, /^[a-z0-9-]+$/);
  assert.doesNotMatch(newsAlertsExpiryScript(), /<\/?script/i);
});

/* -------------------------------------------------------------------------- */
/* Wiring                                                                     */
/* -------------------------------------------------------------------------- */

test("the strip is under every SiteHeader, the script runs before page content, and neither is client code", () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
  const header = read("../src/components/SiteHeader.tsx");
  assert.match(header, /<\/header>\s*\{\/\*[\s\S]*?\*\/\}\s*<NewsAlerts locale=\{locale\} currentPath=\{translations\[locale\]\} \/>/);
  const layout = read("../src/app/(public)/[locale]/layout.tsx");
  assert.ok(layout.indexOf("<NewsAlertsExpiry />") > 0 && layout.indexOf("<NewsAlertsExpiry />") < layout.indexOf("{children}"));
  const component = read("../src/components/NewsAlerts.tsx");
  assert.doesNotMatch(component, /^["']use client["']/m);
  assert.doesNotMatch(read("../src/lib/alerts/news-alerts.ts"), /^["']use client["']/m);
});

test("expiry script: on phones only the first line that has not ended shows", () => {
  const script = newsAlertsExpiryScript();
  assert.match(script, /@media \(max-width:767\.98px\)\{\.ci-alerts li:is\('\+on\.join\(','\)\+'\)~li\{display:none\}\}/);
});

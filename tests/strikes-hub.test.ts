import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { bodySchema, bodyToPlainText, wordCount, type Block } from "../src/lib/content/blocks.ts";
import { TRANSPORT } from "../src/lib/content/batch02/barcelona-practical.ts";
import { SIBLING_PATHS } from "../src/lib/content/batch02/december-bridge.ts";
import { dateYear } from "../src/lib/content/batch02/festive.ts";
import { HOURS } from "../src/lib/content/batch02/hours.ts";
import { B2_PATHS, withReadNext } from "../src/lib/content/batch02/shared.ts";
import { STRIKE_11N_CITY_REFS, strike11nCityHref } from "../src/lib/content/batch02/strike-11n-city-paths.ts";
import {
  STRIKES,
  STRIKES_CALLED_OFF,
  STRIKES_AS_OF,
  STRIKES_GUIDE,
  STRIKES_META,
  STRIKES_VERIFIED,
  STRIKE_URLS,
  SERVICE_KEYS,
  buildStrikesBody,
  isOnDay,
  isOpen,
  isUpcoming,
  lastDay,
  madridDate,
  pastStrikes,
  staleStrikes,
  strikeDayAnswers,
  strikeDays,
  strikesDescription,
  strikesOnDay,
  strikesSources,
  unrecheckedOpenStrikes,
  upcomingStrikes,
  whatRunsRows,
  type Strike,
} from "../src/lib/content/batch02/strikes.ts";
import { ARTICLE_PATHS } from "../src/lib/content/features/shared.ts";
import { TRAINS } from "../src/lib/content/features/trains.ts";
import { weekdayIndex } from "../src/lib/content/holidays/calendar.ts";
import { IMAGE_BY_KEY } from "../src/lib/content/images.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";
import { hubPath as rodaliesHubPath } from "../src/lib/programmatic/rodalies/paths.ts";
import { TODAY_NAME, todayPath } from "../src/lib/programmatic/today/paths.ts";

/**
 * The strikes hub (27 Oct 2026): one evergreen page per language, a dated
 * section per strike, upcoming vs past decided by STRIKES_AS_OF only.
 *
 * Besides the structural checks every B2 page gets, this pins what the page
 * must say (the official figures read on 27 Oct 2026) and what it must never
 * say (press-only claims, an 11N percentage nobody has published), and it
 * fails the day after a listed strike if the module was not brought up to date.
 */

const text = (blocks: Block[]) => bodyToPlainText(blocks);
const json = (locale: Locale) => JSON.stringify(STRIKES_GUIDE.editions[locale].blocks);
const byId = (id: string) => {
  const strike = STRIKES.find((s) => s.id === id);
  assert.ok(strike, id);
  return strike;
};

/** The list as it would be once every indefinite strike had been recorded as over (on 20 Nov 2026). */
const allEnded = (strikes: Strike[] = STRIKES): Strike[] =>
  strikes.map((s) => (s.indefinite && !s.indefinite.endedOn ? { ...s, indefinite: { endedOn: "2026-11-20" } } : s));

const PUBLISHED = new Set([
  ...[...Object.values(B2_PATHS), ...Object.values(ARTICLE_PATHS), ...Object.values(SIBLING_PATHS)].flatMap((paths) =>
    LOCALES.map((locale) => `/${locale}/${paths[locale]}/`),
  ),
  // The Rodalies hub is a code route (app/(public)/[locale]/rodalies), served in all three languages.
  ...LOCALES.map((locale) => rodaliesHubPath(locale)),
  // So is the daily page (app/(public)/[locale]/avui, hoy, today), one folder per language.
  ...LOCALES.map((locale) => todayPath(locale)),
  // 6 Nov 2026: the Spanish-only 11N city pages (strike-11n-cities.ts), linked from the Spanish edition.
  ...STRIKE_11N_CITY_REFS.map((ref) => strike11nCityHref(ref.key)),
]);

/* -------------------------------------------------------------------------- */
/* Structure, SEO, links, photo                                               */
/* -------------------------------------------------------------------------- */

test("three valid, substantial editions on the evergreen registry paths", () => {
  for (const locale of LOCALES) {
    const edition = STRIKES_GUIDE.editions[locale];
    const parsed = bodySchema.safeParse(edition.blocks);
    assert.ok(parsed.success, `${locale}: ${JSON.stringify(parsed.error?.issues?.slice(0, 2))}`);
    assert.ok(wordCount(text(edition.blocks)) > 1000, `${locale} is thin`);
    assert.equal(edition.path, B2_PATHS.strikes[locale]);
    assert.equal(edition.path, STRIKES_META[locale].path);
    assert.match(edition.path, /^[a-z0-9-]+\/[a-z0-9-]+$/);
    assert.ok(!/\d{4}/.test(edition.path), `${edition.path} carries a year`);
  }
  assert.deepEqual(B2_PATHS.strikes, {
    ca: "guies/vaga-avui-catalunya",
    es: "guias/huelga-hoy-cataluna",
    en: "guides/strike-barcelona-catalonia-today",
  });
});

test("the paths collide with no other published path", () => {
  for (const locale of LOCALES) {
    const all = [...Object.values(B2_PATHS), ...Object.values(ARTICLE_PATHS), ...Object.values(SIBLING_PATHS)].map((paths) => paths[locale]);
    assert.equal(all.filter((path) => path === B2_PATHS.strikes[locale]).length, 1, locale);
  }
});

test("titles fit in 60 characters in the searched words; descriptions fit in 155 and name the next strikes", () => {
  // Top-3 push (30 Oct 2026): "hoy y mañana" for the "mañana hay huelga" queries; EN leads with "Barcelona strike today" and trains.
  const words: Record<Locale, RegExp> = {
    ca: /^Vaga avui i demà a Catalunya: què funciona/,
    es: /^Huelga hoy y mañana en Cataluña: qué funciona/,
    en: /^Barcelona strike today: trains, metro and what runs$/,
  };
  const h1: Record<Locale, RegExp> = {
    ca: /^Vaga avui i demà a Catalunya: què funciona/,
    es: /^Huelga hoy y mañana en Cataluña: qué funciona/,
    en: /^Barcelona and Catalonia strike today: trains, metro, what runs/,
  };
  for (const locale of LOCALES) {
    const { seoTitle, seoDescription, excerpt, title } = STRIKES_GUIDE.editions[locale];
    assert.ok(seoTitle.length > 10 && seoTitle.length <= 60, `${locale} title ${seoTitle.length}`);
    assert.ok(seoDescription.length > 60 && seoDescription.length <= 155, `${locale} description ${seoDescription.length}`);
    assert.ok(excerpt.length > 30 && excerpt.length <= 200);
    assert.match(seoTitle, words[locale]);
    assert.match(title, h1[locale]);
    // A strike in progress (the doctors' since 28 Oct) is named in the snippet too.
    for (const open of upcomingStrikes(STRIKES_AS_OF).filter(isOpen)) {
      assert.ok(seoDescription.includes(open.label[locale]), `${locale}: ${seoDescription} misses ${open.id}`);
    }
    assert.equal(seoDescription, strikesDescription(locale));
    // The general strike is upcoming on STRIKES_AS_OF, so it must be named.
    const general = upcomingStrikes(STRIKES_AS_OF).find((s) => s.scope === "general");
    if (general) assert.ok(seoDescription.includes(general.label[locale]), `${locale}: ${seoDescription}`);
  }
});

test("the description stays within 155 characters on every day the list can be in", () => {
  const days = new Set<string>(["2026-01-01", "2030-01-01"]);
  for (const strike of STRIKES) {
    for (const day of strike.dates) days.add(day);
    const after = new Date(`${lastDay(strike)}T12:00:00Z`);
    after.setUTCDate(after.getUTCDate() + 1);
    days.add(after.toISOString().slice(0, 10));
  }
  for (const day of days) {
    for (const locale of LOCALES) {
      const description = strikesDescription(locale, day);
      assert.ok(description.length > 60 && description.length <= 155, `${day}/${locale}: ${description.length} ${description}`);
    }
  }
  // With nothing upcoming (every indefinite strike recorded as over) it falls back to the evergreen line.
  assert.match(strikesDescription("ca", "2030-01-01", allEnded()), /^Què funciona a Catalunya els dies de vaga/);
  // An open indefinite strike is never dropped from the snippet as "past".
  assert.match(strikesDescription("ca", "2030-01-01"), /metges des del 28 d'octubre/);
});

test("sources are https, untracked and cover every strike; the reader sees the check date", () => {
  const urls = STRIKES_GUIDE.sources.map((source) => source.url);
  assert.ok(STRIKES_GUIDE.sources.length >= 15, `${STRIKES_GUIDE.sources.length} sources`);
  assert.equal(new Set(urls).size, urls.length, "a source is listed twice");
  for (const url of urls) {
    assert.match(url, /^https:\/\//, url);
    assert.ok(!/[?&]utm_/.test(url), url);
    assert.ok(!/aerobusbcn/i.test(url), url);
  }
  for (const strike of STRIKES) {
    assert.ok(strike.sources.length > 0, strike.id);
    for (const source of strike.sources) assert.ok(urls.includes(source.url), `${strike.id}: ${source.url} not in the article's sources`);
  }
  // The legal basis is cited from the BOE and the DOGC only.
  for (const url of [STRIKE_URLS.constitution, STRIKE_URLS.rdl17]) assert.match(url, /^https:\/\/www\.boe\.es\//);
  for (const url of [STRIKE_URLS.emt201, STRIKE_URLS.emt38, STRIKE_URLS.decret120]) assert.match(url, /^https:\/\/portaljuridic\.gencat\.cat\/eli\//);
  assert.equal(STRIKES_GUIDE.verifiedAt, STRIKES_VERIFIED);
  for (const locale of LOCALES) {
    // The reader sees the day the list was last checked (STRIKES_AS_OF).
    assert.ok(text(STRIKES_GUIDE.editions[locale].blocks).includes(dateYear(STRIKES_AS_OF, locale)), locale);
    assert.match(text(STRIKES_GUIDE.editions[locale].blocks), /verificaci|verified/i, locale);
  }
});

test("internal links stay in their language, end in a slash and point at a published path", () => {
  for (const locale of LOCALES) {
    const body = json(locale);
    assert.ok(!/aerobusbcn/i.test(body));
    let internal = 0;
    for (const match of body.matchAll(/\]\((\/[^)]*)\)/g)) {
      const href = match[1] ?? "";
      assert.ok(href.startsWith(`/${locale}/`), `${locale} links to ${href}`);
      assert.ok(href.endsWith("/"), href);
      assert.ok(PUBLISHED.has(href), `${locale}: ${href} is not a published path`);
      internal += 1;
    }
    assert.ok(internal >= 6, `${locale}: only ${internal} internal links`);
    for (const match of body.matchAll(/\]\((https?:[^)]*)\)/g)) assert.match(match[1] ?? "", /^https:\/\//);
  }
});

test("the daily page is linked once, by its name, right under the answer and before the sources note", () => {
  for (const locale of LOCALES) {
    const blocks = STRIKES_GUIDE.editions[locale].blocks;
    const link = `[${TODAY_NAME[locale]}](${todayPath(locale)})`;
    assert.equal(JSON.stringify(blocks).split(link).length - 1, 1, locale);
    const at = blocks.findIndex((b) => b.type === "paragraph" && (b as { text: string }).text.includes(link));
    const official = blocks.findIndex((b) => b.type === "callout" && (b as { tone?: string }).tone === "official");
    assert.ok(at > 0 && at === official - 1, `${locale}: at ${at}, official callout at ${official}`);
    // Also with nothing announced.
    assert.ok(JSON.stringify(buildStrikesBody(locale, "2026-12-09", allEnded())).includes(link), locale);
  }
});

test("a language line (En català · En castellano · In English) sits right under the answer in every edition", () => {
  // 3 Nov 2026: Catalan "vaga" queries land on the Spanish edition because hreflang follows the Google
  // interface language; a visible line, not just the header switcher, takes the reader to theirs.
  for (const locale of LOCALES) {
    const blocks = STRIKES_GUIDE.editions[locale].blocks;
    assert.equal(blocks.filter((b) => b.type === "languageLinks").length, 1, locale);
    assert.equal(blocks[3]?.type, "languageLinks", `${locale}: after the lead, its sources line and the key facts`);
    // With nothing announced (no key facts), right under the lead.
    const quiet = buildStrikesBody(locale, "2026-12-09", allEnded());
    assert.equal(quiet[2]?.type, "languageLinks", locale);
  }
});

test("the read-next box only repeats links from the related rail", () => {
  for (const locale of LOCALES) {
    const before = STRIKES_GUIDE.editions[locale].blocks;
    const after = withReadNext([...before], locale);
    assert.equal(after.length - before.length, 1, `${locale}: long enough for a box`);
    const related = before[before.length - 1] as { items?: string[] };
    const box = after.find((b) => b.type === "callout" && (b as { tone?: string }).tone === "tip") as { text: string };
    for (const link of box.text.match(/\]\(([^)]+)\)/g) ?? []) {
      assert.ok(related.items?.some((item) => item.includes(link)), `${locale}: ${link}`);
    }
  }
});

test("no new photograph: the hero is the trains feature's file with its exact alt and caption", () => {
  assert.ok(STRIKES_GUIDE.heroKey && IMAGE_BY_KEY.has(STRIKES_GUIDE.heroKey));
  assert.equal(STRIKES_GUIDE.heroKey, TRAINS.heroKey);
  assert.deepEqual(STRIKES_GUIDE.heroAlt, TRAINS.heroAlt, "alt differs from the existing media row");
  assert.deepEqual(STRIKES_GUIDE.heroCaption, TRAINS.heroCaption, "caption differs from the existing media row");
  assert.equal(STRIKES_GUIDE.secondaryKey, undefined);
  for (const locale of LOCALES) {
    assert.ok(!STRIKES_GUIDE.editions[locale].blocks.some((b) => b.type === "image" || b.type === "gallery"));
  }
});

/* -------------------------------------------------------------------------- */
/* The data model                                                             */
/* -------------------------------------------------------------------------- */

test("every strike entry is complete in three languages, with ascending real dates", () => {
  const ids = STRIKES.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate id");
  for (const strike of STRIKES) {
    assert.match(strike.id, /^[a-z0-9-]+$/);
    assert.ok(strike.dates.length > 0, strike.id);
    for (const day of strike.dates) {
      assert.match(day, /^\d{4}-\d{2}-\d{2}$/, `${strike.id}: ${day}`);
      assert.equal(new Date(`${day}T12:00:00Z`).toISOString().slice(0, 10), day, `${strike.id}: ${day} is not a date`);
    }
    assert.deepEqual([...strike.dates].sort(), strike.dates, `${strike.id}: dates out of order`);
    assert.equal(new Set(strike.dates).size, strike.dates.length, `${strike.id}: repeated date`);
    for (const locale of LOCALES) {
      for (const field of [strike.title, strike.short, strike.label, strike.minimumServices.msShort, strike.minimumServices.text]) {
        assert.ok((field[locale] ?? "").length > 5, `${strike.id}/${locale}`);
      }
      assert.ok(strike.facts[locale].length >= 2, `${strike.id}/${locale}: facts`);
      assert.ok(Array.isArray(strike.advice[locale]), `${strike.id}/${locale}: advice`);
    }
    for (const source of strike.sources) assert.ok(source.name && source.publisher, strike.id);
  }
});

test("a strike can only be 'pending' while it is upcoming", () => {
  for (const strike of pastStrikes(STRIKES_AS_OF)) {
    assert.notEqual(
      strike.minimumServices.status,
      "pending",
      `${strike.id} is past on ${STRIKES_AS_OF} but its minimum services are still 'pending': record what was published, or set "none" and say why`,
    );
  }
});

test("upcoming and past are decided by the as-of date: on the last day it is upcoming, the day after it is past", () => {
  const renfe = byId("vaga-renfe-2026-10-29");
  const ouigo = byId("vaga-ouigo-2026-10-30");
  const general = byId("vaga-general-2026-11-11");
  const metges = byId("vaga-metges-2026-10-28");
  const renfeNov = byId("vaga-renfe-2026-11-10");
  const schools = byId("vaga-educacio-2026-11-26");
  // 5 Nov 2026: SEMAF called off Ouigo's partial stoppages (6 and 9 Nov, 4 and 8 Dec): that entry is gone.
  assert.equal(STRIKES.find((s) => s.id === "vaga-ouigo-2026-11-06"), undefined);
  assert.equal(isUpcoming(renfe, "2026-10-28"), true);
  assert.equal(isUpcoming(renfe, "2026-10-29"), true);
  assert.equal(isUpcoming(renfe, "2026-10-30"), false);
  // A strike over two separate days stays upcoming between them.
  assert.equal(isUpcoming(ouigo, "2026-10-31"), true);
  assert.equal(isUpcoming(ouigo, "2026-11-02"), true);
  assert.equal(isUpcoming(ouigo, "2026-11-03"), false);
  assert.equal(isUpcoming(schools, "2026-11-26"), true);
  assert.equal(isUpcoming(schools, "2026-11-27"), false);
  assert.equal(isUpcoming(general, "2026-11-11"), true);
  assert.equal(isUpcoming(general, "2026-11-12"), false);
  // Renfe in November: SEMAF withdrew the 12th (10 Nov), so past from the 11th.
  assert.equal(isUpcoming(renfeNov, "2026-11-10"), true);
  assert.equal(isUpcoming(renfeNov, "2026-11-11"), false);
  // An open indefinite strike stays upcoming (in progress) whatever the date; once ended, it is past from the next day.
  assert.equal(isUpcoming(metges, "2027-06-01"), true);
  const ended: Strike = { ...metges, indefinite: { endedOn: "2026-11-20" } };
  assert.equal(isUpcoming(ended, "2026-11-20"), true);
  assert.equal(isUpcoming(ended, "2026-11-21"), false);
  assert.equal(lastDay(ended), "2026-11-20");
  // "On the day": one of its dates, or any day of an indefinite strike once begun.
  assert.equal(isOnDay(metges, "2026-10-27"), false);
  assert.equal(isOnDay(metges, "2026-10-30"), true);
  assert.equal(isOnDay(ended, "2026-11-21"), false);
  assert.equal(isOnDay(renfeNov, "2026-11-11"), false);
  assert.equal(isOnDay(renfeNov, "2026-11-10"), true);
  assert.equal(isOnDay(renfeNov, "2026-11-12"), false);
  assert.deepEqual(upcomingStrikes("2026-10-27").map((s) => s.id), [
    "vaga-metges-2026-10-28",
    "vaga-renfe-2026-10-29",
    "vaga-ouigo-2026-10-30",
    "vaga-renfe-2026-11-10",
    "vaga-general-2026-11-11",
    "vaga-metges-smu-2026-11-16",
    "vaga-ferroviaria-2026-11-17",
    "vaga-educacio-2026-11-26",
  ]);
  assert.deepEqual(upcomingStrikes("2026-10-30").map((s) => s.id), [
    "vaga-metges-2026-10-28",
    "vaga-ouigo-2026-10-30",
    "vaga-renfe-2026-11-10",
    "vaga-general-2026-11-11",
    "vaga-metges-smu-2026-11-16",
    "vaga-ferroviaria-2026-11-17",
    "vaga-educacio-2026-11-26",
  ]);
  // Saturday 31 Oct to Monday 2 Nov: the all-day Ouigo strike is still to come (2 Nov); from the 3rd it is past.
  assert.deepEqual(upcomingStrikes("2026-11-02").map((s) => s.id).slice(0, 3), ["vaga-metges-2026-10-28", "vaga-ouigo-2026-10-30", "vaga-renfe-2026-11-10"]);
  assert.deepEqual(pastStrikes("2026-11-03").map((s) => s.id), ["vaga-ouigo-2026-10-30", "vaga-renfe-2026-10-29"]);
  assert.deepEqual(upcomingStrikes("2026-11-13").map((s) => s.id), ["vaga-metges-2026-10-28", "vaga-metges-smu-2026-11-16", "vaga-ferroviaria-2026-11-17", "vaga-educacio-2026-11-26"]);
  assert.deepEqual(pastStrikes("2026-11-13").map((s) => s.id), ["vaga-general-2026-11-11", "vaga-renfe-2026-11-10", "vaga-ouigo-2026-10-30", "vaga-renfe-2026-10-29"]);
  for (const day of ["2026-10-27", "2026-11-05", "2026-12-01", "2026-12-09"]) {
    assert.equal(upcomingStrikes(day).length + pastStrikes(day).length, STRIKES.length, day);
  }
});

test("'today' is the civil date in Catalonia, across midnight and both clock offsets", () => {
  // CET (+1) after 25 Oct 2026.
  assert.equal(madridDate(new Date("2026-10-29T22:59:00Z")), "2026-10-29");
  assert.equal(madridDate(new Date("2026-10-29T23:00:00Z")), "2026-10-30");
  // CEST (+2) in summer.
  assert.equal(madridDate(new Date("2026-07-01T21:59:00Z")), "2026-07-01");
  assert.equal(madridDate(new Date("2026-07-01T22:00:00Z")), "2026-07-02");
  // The night the clocks went back.
  assert.equal(madridDate(new Date("2026-10-24T22:30:00Z")), "2026-10-25");
});

test("staleness: a strike shown as upcoming is stale only from the day after its last day", () => {
  assert.deepEqual(staleStrikes("2026-10-29", "2026-10-27").map((s) => s.id), []);
  assert.deepEqual(staleStrikes("2026-10-30", "2026-10-27").map((s) => s.id), ["vaga-renfe-2026-10-29"]);
  assert.deepEqual(staleStrikes("2026-11-03", "2026-10-27").map((s) => s.id), ["vaga-renfe-2026-10-29", "vaga-ouigo-2026-10-30"]);
  // Moving the as-of date clears it.
  assert.deepEqual(staleStrikes("2026-10-30", "2026-10-30").map((s) => s.id), []);
  // An open indefinite strike is never stale by date: it is re-checked weekly instead (next test).
  assert.ok(!staleStrikes("2027-01-01", "2026-10-30").some((s) => s.id === "vaga-metges-2026-10-28"));
  assert.deepEqual(unrecheckedOpenStrikes("2026-11-06", "2026-10-30").map((s) => s.id), []);
  assert.deepEqual(unrecheckedOpenStrikes("2026-11-07", "2026-10-30").map((s) => s.id), ["vaga-metges-2026-10-28"]);
  assert.deepEqual(unrecheckedOpenStrikes("2026-11-07", "2026-10-30", allEnded()).map((s) => s.id), []);
});

test("an indefinite strike still listed as in progress was re-checked on its organiser within the last week (move STRIKES_AS_OF and republish ?only=strikes)", () => {
  const today = madridDate(new Date());
  const unchecked = unrecheckedOpenStrikes(today);
  assert.deepEqual(
    unchecked.map((s) => s.id),
    [],
    `On ${today} the page still lists ${unchecked.map((s) => s.id).join(", ")} as in progress, last checked on ${STRIKES_AS_OF}. Re-read the organiser: if it was called off, set indefinite.endedOn; either way move STRIKES_AS_OF in src/lib/content/batch02/strikes.ts and publish ?only=strikes.`,
  );
});

test("no listed strike is shown as upcoming after its last day (move STRIKES_AS_OF and republish ?only=strikes)", () => {
  const today = madridDate(new Date());
  assert.ok(STRIKES_AS_OF <= today, `STRIKES_AS_OF (${STRIKES_AS_OF}) is in the future`);
  const stale = staleStrikes(today);
  assert.deepEqual(
    stale.map((s) => s.id),
    [],
    `On ${today} these strikes are over but the page still lists them as upcoming: ${stale.map((s) => `${s.id} (last day ${lastDay(s)})`).join(", ")}. Update src/lib/content/batch02/strikes.ts (STRIKES_AS_OF, the minimum-services record) and publish ?only=strikes.`,
  );
});

test("the page is deterministic: no clock in the module, same output on every call", () => {
  const source = readFileSync(new URL("../src/lib/content/batch02/strikes.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /new Date\(\s*\)|Date\.now\(/, "the module reads the clock");
  for (const locale of LOCALES) {
    assert.equal(JSON.stringify(buildStrikesBody(locale)), json(locale), locale);
  }
});

/* -------------------------------------------------------------------------- */
/* Rendering                                                                  */
/* -------------------------------------------------------------------------- */

const headings = (blocks: Block[]) =>
  blocks.filter((b) => b.type === "heading") as { type: "heading"; level: number; text: string; id?: string }[];

test("upcoming strikes come first, answer first: the lead names each one and each has a dated section", () => {
  for (const locale of LOCALES) {
    const blocks = STRIKES_GUIDE.editions[locale].blocks;
    assert.equal(blocks[0]?.type, "paragraph");
    assert.equal((blocks[0] as { lead?: boolean }).lead, true);
    assert.equal(blocks[1]?.type, "paragraph", locale); // 25 Nov 2026: the sources line (strike-citable.ts)
    assert.equal(blocks[2]?.type, "keyFacts");
    const leadText = text(blocks.slice(0, 1));
    const h2 = headings(blocks).filter((h) => h.level === 2);
    for (const strike of upcomingStrikes(STRIKES_AS_OF)) {
      const days = strikeDays(strike, locale);
      assert.ok(leadText.includes(days), `${locale}: lead misses ${days}`);
      const section = h2.find((h) => h.id === strike.id);
      assert.ok(section, `${locale}: no section for ${strike.id}`);
      assert.ok(section.text.toLowerCase().startsWith(days.toLowerCase()), `${locale}: ${section.text}`);
    }
    // Any upcoming strike still waiting for minimum services is flagged in the lead.
    const waiting = upcomingStrikes(STRIKES_AS_OF).some((s) => s.minimumServices.status === "pending");
    assert.equal(/encara no s'han publicat|aún no se han publicado|not been published yet/.test(leadText), waiting, locale);
    // Dated sections come before the evergreen guidance.
    const firstStrike = h2.findIndex((h) => h.id === upcomingStrikes(STRIKES_AS_OF)[0]?.id);
    const how = h2.findIndex((h) => /serveis mínims a Catalunya|servicios mínimos en Cataluña|minimum services work/.test(h.text));
    assert.ok(firstStrike >= 0 && firstStrike < how, locale);
    // A "past strikes" section exists exactly when some listed strike has ended.
    const anyPast = pastStrikes(STRIKES_AS_OF).length > 0;
    assert.equal(h2.some((h) => /Vagues anteriors|Huelgas anteriores|Past strikes/.test(h.text)), anyPast, `${locale}: past section`);
  }
});

test("after the last strike the page renders every strike as past, with a 'none upcoming' lead", () => {
  for (const locale of LOCALES) {
    // The last listed day is Ouigo's stoppage of Tuesday 8 December.
    const blocks = buildStrikesBody(locale, "2026-12-09", allEnded());
    assert.ok(bodySchema.safeParse(blocks).success, locale);
    assert.match(text(blocks.slice(0, 1)), /No hi ha cap vaga anunciada|No hay ninguna huelga anunciada|No strike affecting Catalonia/, locale);
    assert.ok(!blocks.some((b) => b.type === "keyFacts"), locale);
    // No "what runs" table when nothing is announced.
    assert.ok(!blocks.some((b) => b.type === "heading" && (b as { id?: string }).id === "que-funciona"), locale);
    const all = headings(blocks);
    const past = all.findIndex((h) => h.level === 2 && /Vagues anteriors|Huelgas anteriores|Past strikes/.test(h.text));
    assert.ok(past >= 0, locale);
    const pastIds = all.filter((h) => h.level === 3 && h.id).map((h) => h.id);
    assert.deepEqual(
      pastIds,
      [
        "vaga-metges-smu-2026-11-16",
        "vaga-educacio-2026-11-26",
            "vaga-metges-2026-10-28",
        "vaga-ferroviaria-2026-11-17",
        "vaga-general-2026-11-11",
        "vaga-renfe-2026-11-10",
        "vaga-ouigo-2026-10-30",
        "vaga-renfe-2026-10-29",
      ],
      locale,
    );
    // An ended indefinite strike is dated from its first to its last day.
    const endedDays: Record<Locale, string> = {
      ca: "Des del dimecres 28 d'octubre fins al divendres 20 de novembre de 2026",
      es: "Desde el miércoles 28 de octubre hasta el viernes 20 de noviembre de 2026",
      en: "From Wednesday 28 October to Friday 20 November 2026",
    };
    assert.ok(all.some((h) => h.text.startsWith(endedDays[locale])), `${locale}: ${all.map((h) => h.text).join(" | ")}`);
    // Past strikes carry no advice for the day.
    assert.ok(!all.some((h) => /Què cal fer (el|des del)|Qué hacer (el|desde el)|What to do (on|from)/.test(h.text)), locale);
  }
  // Half way: Renfe past, the other two upcoming.
  const mid = buildStrikesBody("en", "2026-10-30");
  assert.ok(headings(mid).some((h) => h.level === 3 && h.id === "vaga-renfe-2026-10-29"));
  assert.ok(headings(mid).some((h) => h.level === 2 && h.id === "vaga-general-2026-11-11"));
});

test("every weekday printed next to a date matches that date", () => {
  const weekdays: Record<Locale, string[]> = {
    ca: ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"],
    es: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
    en: ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
  };
  const months: Record<Locale, string[]> = {
    ca: ["gener", "febrer", "març", "abril", "maig", "juny", "juliol", "agost", "setembre", "octubre", "novembre", "desembre"],
    es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
    en: ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
  };
  let checked = 0;
  for (const locale of LOCALES) {
    for (const [asOf, list] of [
      [STRIKES_AS_OF, STRIKES],
      ["2026-12-01", allEnded()],
    ] as const) {
      const body = text(buildStrikesBody(locale, asOf, [...list])).toLowerCase();
      const pattern = new RegExp(`(${weekdays[locale].join("|")}),? (\\d{1,2}) (?:d'|de )?(${months[locale].join("|")})`, "gu");
      for (const match of body.matchAll(pattern)) {
        const year = body.slice(match.index, match.index + 80).match(/\b(20\d{2})\b/)?.[1] ?? STRIKES_AS_OF.slice(0, 4);
        const month = months[locale].indexOf(match[3]!) + 1;
        const iso = `${year}-${String(month).padStart(2, "0")}-${match[2]!.padStart(2, "0")}`;
        assert.equal(weekdays[locale][weekdayIndex(iso)], match[1], `${locale}: "${match[0]}" (${iso})`);
        checked += 1;
      }
    }
  }
  assert.ok(checked > 40, `only ${checked} weekday mentions checked`);
});

/* -------------------------------------------------------------------------- */
/* Known answers read on 27 Oct 2026, and what must never be printed          */
/* -------------------------------------------------------------------------- */

test("known answers: the dates and the official figures read on 27 October 2026", () => {
  const renfe = byId("vaga-renfe-2026-10-29");
  const ouigo = byId("vaga-ouigo-2026-10-30");
  const general = byId("vaga-general-2026-11-11");
  assert.deepEqual(renfe.dates, ["2026-10-29"]);
  assert.equal(weekdayIndex("2026-10-29"), 4); // Thursday
  assert.deepEqual(ouigo.dates, ["2026-10-30", "2026-11-02"]);
  assert.deepEqual(ouigo.dates.map(weekdayIndex), [5, 1]); // Friday, Monday
  assert.deepEqual(general.dates, ["2026-11-11"]);
  assert.equal(weekdayIndex("2026-11-11"), 3); // Wednesday
  assert.equal(general.scope, "general");
  assert.equal(renfe.minimumServices.status, "published");
  assert.equal(ouigo.minimumServices.status, "published");
  for (const locale of LOCALES) {
    // Rodalies' notice: 66% peak, 33% rest of day; SEMAF: 00:01 to 23:59.
    assert.match(renfe.minimumServices.text[locale], /66%[^.]*33%/, locale);
    assert.ok(renfe.minimumServices.text[locale].includes(`](${STRIKE_URLS.rodalies29})`), locale);
    assert.match(renfe.facts[locale].join(" "), /00[.:]01[^.]*23[.:]59/, locale);
    assert.match(renfe.facts[locale].join(" "), /16 (d'octubre|de octubre|October) (de )?2026/, locale);
    // Ouigo: the Ministry's resolution of 27 Oct sets 72.41% of trains (read 30 Oct; Ouigo's
    // notice of 27 Oct said "71%", its own 55 of 77 for the two all-day strikes).
    assert.match(ouigo.minimumServices.text[locale], /72[,.]41%/, locale);
    assert.doesNotMatch(ouigo.minimumServices.text[locale], /\b71%/, locale);
    assert.match(ouigo.minimumServices.text[locale], /55[^.]*77/, locale);
    assert.match(ouigo.minimumServices.text[locale], /Minist/, locale);
    assert.ok(ouigo.minimumServices.text[locale].includes(`](${STRIKE_URLS.ouigoResolution})`), locale);
    // 11N: CCOO and UGT, registered per CCOO on 19 Oct, 24 hours from 0 h.
    const facts = general.facts[locale].join(" ");
    for (const name of ["CCOO", "UGT", "CGT", "CNT", "USTEC·STEs", "CCOO de Catalunya", "UGT de Catalunya", "CGT Catalunya"]) assert.ok(facts.includes(name), `${locale}: ${name}`);
    assert.match(facts, /19 (d'octubre|de octubre|October) (de )?2026/, locale);
    assert.match(facts, /24 (hores|horas|hours)/, locale);
  }
});

test("known answers read on 30 October 2026: the doctors' indefinite strike (order of 22 Oct) and SEMAF's 10 and 12 November", () => {
  const metges = byId("vaga-metges-2026-10-28");
  const renfeNov = byId("vaga-renfe-2026-11-10");
  // Metges de Catalunya: indefinite from 08:00 on Wednesday 28 Oct, registered 15 Sep; the Generalitat's order of 22 Oct.
  assert.deepEqual(metges.dates, ["2026-10-28"]);
  assert.equal(weekdayIndex("2026-10-28"), 3); // Wednesday
  assert.ok(isOpen(metges), "the doctors' strike was still on when last checked");
  assert.equal(metges.scope, "health");
  assert.deepEqual(metges.affects, ["health"]);
  assert.equal(metges.minimumServices.status, "published");
  // e-Tauler withdraws its notices (these on 19 Nov): the orders are cited by their DOGC ELI
  // (Ordres EMT/209/2026 and EMT/210/2026, DOGC núm. 9780, 26 Oct 2026, read 30 Oct).
  assert.equal(STRIKE_URLS.ordreMetges, "https://portaljuridic.gencat.cat/eli/es-ct/o/2026/10/22/emt209/dof/cat/html");
  assert.equal(STRIKE_URLS.ordreRenfe29, "https://portaljuridic.gencat.cat/eli/es-ct/o/2026/10/22/emt210/dof/cat/html");
  for (const url of STRIKES_GUIDE.sources.map((s) => s.url)) assert.ok(!/tauler\.seu-e\.cat\/detall/.test(url), `${url}: an e-Tauler notice expires; cite the DOGC`);
  assert.match(STRIKE_URLS.metgesStrike, /^https:\/\/metgesdecatalunya\.cat\//);
  // SEMAF notice 2026-51: full stoppage Tuesday 10 Nov, partial stoppages Thursday 12 Nov, Grupo Renfe drivers.
  // SEMAF, 10 Nov 2026 (read 11 Nov): the 12th replaced by a new strike on Monday 23 Nov.
  assert.deepEqual(renfeNov.dates, ["2026-11-10"]);
  assert.deepEqual(renfeNov.dates.map(weekdayIndex), [2]); // Tuesday
  assert.ok(renfeNov.sources.some((s) => s.url === STRIKE_URLS.semaf23 && s.publisher === "SEMAF"));
  // 20 Nov 2026: SEMAF called off its 23 Nov strike (nº 2026-38): it left STRIKES for STRIKES_CALLED_OFF.
  assert.ok(!STRIKES.some((s) => s.id === "vaga-renfe-2026-11-23"));
  assert.equal(STRIKES_CALLED_OFF.find((c) => c.id === "vaga-renfe-2026-11-23-desconvocada")?.day, "2026-11-23");
  assert.equal(weekdayIndex("2026-11-23"), 1); // Monday
  assert.deepEqual(renfeNov.affects, ["rodalies", "longDistance"]);
  // 5 Nov 2026: Ordre del Departament d'Empresa i Treball (e-Tauler 657097): Rodalies 66% at peak (06:00-09:30, 17:00-20:30), 33% off peak.
  assert.equal(renfeNov.minimumServices.status, "published");
  assert.ok(renfeNov.sources.some((s) => s.url === STRIKE_URLS.semaf1012 && s.publisher === "SEMAF"));
  // SEMAF nº 2026-52 (read 2 Nov 2026) keeps both days; still no hours, still no minimum services.
  assert.ok(renfeNov.sources.some((s) => s.url === STRIKE_URLS.semaf52 && s.publisher === "SEMAF"));
  for (const locale of LOCALES) {
    const ms = metges.minimumServices.text[locale];
    assert.ok(ms.includes(`](${STRIKE_URLS.ordreMetges})`), locale);
    assert.match(ms, /EMT\/209\/2026/, locale);
    assert.match(ms, /22 (d'octubre|de octubre|October) (de )?2026/, locale);
    assert.match(ms, /25%/, locale);
    assert.match(ms, /un terç|un tercio|a third/, locale);
    assert.match(ms, /50%/, locale);
    const facts = metges.facts[locale].join(" ");
    assert.match(facts, /8[.:]00/, locale);
    assert.match(facts, /15 (de setembre|de septiembre|September) (de )?2026/, locale);
    assert.match(facts, /SISCAT/, locale);
    assert.ok(facts.includes("té data d'inici, però no de final"), `${locale}: MC's own words`);
    const nov = renfeNov.facts[locale].join(" ");
    // 11 Nov 2026: the 12th's "paros parciales" were withdrawn; SEMAF's own words for that are quoted instead.
    assert.ok(nov.includes("paro total") && nov.includes("sustituir el paro previsto para el día 12 de noviembre"), `${locale}: SEMAF's own words`);
    assert.match(nov, /29 (d'octubre|de octubre|October) (de )?2026/, locale);
    assert.match(nov, /2026-51/, locale);
    // The 29 October order is cited beside Rodalies' notice.
    assert.ok(byId("vaga-renfe-2026-10-29").minimumServices.text[locale].includes(`](${STRIKE_URLS.ordreRenfe29})`), locale);
  }
});

test("known answers read on the evening of 30 October 2026: Ouigo's resolution, the 26 November education strike, Groundforce at El Prat", () => {
  const ouigo = byId("vaga-ouigo-2026-10-30");
  const schools = byId("vaga-educacio-2026-11-26");
  const metges = byId("vaga-metges-2026-10-28");
  // Ministry of Transport, resolution of 27 Oct 2026 (72.41%), still cited for the all-day strikes. SEMAF called off the
  // partial stoppages (6 and 9 Nov, 4 and 8 Dec) on 5 Nov 2026 after Ouigo signed the agreement: said in the all-day entry.
  assert.ok(ouigo.sources.some((s) => s.url === STRIKE_URLS.ouigoResolution && /Ministerio de Transportes/.test(s.publisher)));
  assert.ok(ouigo.sources.some((s) => s.url === STRIKE_URLS.semafOuigo && s.publisher === "SEMAF"));
  for (const locale of LOCALES) assert.match(ouigo.facts[locale].join(" "), /desconvoca|called off/, locale);
  assert.match(STRIKE_URLS.ouigoResolution, /^https:\/\/cdn\.transportes\.gob\.es\/.+ouigo\.pdf$/);
  // USTEC·STEs and CGT Ensenyament (28 Oct): education strike on Thursday 26 Nov.
  assert.deepEqual(schools.dates, ["2026-11-26"]);
  assert.equal(weekdayIndex("2026-11-26"), 4); // Thursday
  assert.deepEqual(schools.affects, ["schools"]);
  // 23 Nov 2026: the Departament d'Empresa i Treball's order of 23 Nov is out (e-Tauler 660276, listed on its page that day).
  assert.equal(schools.minimumServices.status, "published");
  // Re-checked 2 Nov 2026: the joint press release of 28 Oct (PDF on cgtensenyament.cat) lists the 26 November strike too.
  // 17 Nov 2026: plus USTEC·STEs' unitary 21N manifesto (the march's time and place).
  // 19 Nov 2026: plus CGT Ensenyament's 26N call of 18 Nov and the strike notice it links (hours and who is called out).
  // 21 Nov 2026: plus USTEC·STEs' notice of 20 Nov on the mediation of the 19th (no proposal, no agreement; the strike stays on).
  // 23 Nov 2026: plus the minimum-services order (cited on Treball's list, as e-Tauler withdraws its notices) and USTEC·STEs' 23 Nov notice (the march on the 26th).
  assert.deepEqual(schools.sources.map((s) => s.publisher).sort(), [
    // 24 Nov 2026: the numbered order (Ordre EMT/237/2026, DOGC 9801), the students' strike of the same day (Sindicat d'Estudiants: its call and its notice) and the LODE's art. 8.
    "BOE",
    "CGT Ensenyament", "CGT Ensenyament", "CGT Ensenyament", "CGT Ensenyament",
    "Departament d'Empresa i Treball", "Departament d'Empresa i Treball",
    "Sindicat d'Estudiants", "Sindicat d'Estudiants",
    "USTEC·STEs", "USTEC·STEs", "USTEC·STEs", "USTEC·STEs",
  ]);
  assert.ok(schools.sources.some((s) => s.url === STRIKE_URLS.treballMs && /23 de novembre de 2026/.test(s.name)));
  assert.ok(schools.sources.some((s) => s.url === STRIKE_URLS.ustec26All));
  assert.ok(schools.sources.some((s) => s.url === STRIKE_URLS.edu26Joint));
  assert.ok(schools.sources.some((s) => s.url === STRIKE_URLS.cgtEns26Notice));
  assert.ok(schools.sources.some((s) => s.url === STRIKE_URLS.ustecMediation26));
  for (const locale of LOCALES) {
    const facts = schools.facts[locale].join(" ");
    assert.ok(facts.includes("«incapaç de presentar ni una sola proposta»") || facts.includes('"incapaç de presentar ni una sola proposta"'), `${locale}: USTEC's own words on the mediation`);
    assert.ok(facts.includes(`](${STRIKE_URLS.ustecMediation26})`), `${locale}: links the mediation notice`);
  }
  for (const locale of LOCALES) assert.match(schools.facts[locale].join(" "), /00:00 hores i fins les 24:00 hores/, `${locale}: the notice's own hours`);
  assert.match(STRIKE_URLS.edu26Joint, /^https:\/\/www\.cgtensenyament\.cat\/.+\.pdf$/);
  assert.ok(isOpen(metges), "the doctors' strike was still on when last checked");
  for (const locale of LOCALES) {
    assert.match(ouigo.minimumServices.text[locale], /72[,.]41%/, locale);
    assert.ok(ouigo.minimumServices.text[locale].includes(`](${STRIKE_URLS.ouigoResolution})`), locale);
    assert.ok(schools.facts[locale].join(" ").includes("El 26N, vaga educativa"), `${locale}: USTEC's own words`);
    // The order's own figures (Art. 1): one of the head team per school, one teacher per 3 classes, 50% special education, 33% nursery schools, 50% leisure staff.
    assert.match(schools.minimumServices.text[locale], /23 (de novembre|de noviembre|November) (de )?2026/, locale);
    assert.ok(schools.minimumServices.text[locale].includes("un docent per cada 3 unitats o aules"), `${locale}: the order's own words`);
    assert.match(schools.minimumServices.text[locale], /50%[^.]*33%/, locale);
    assert.ok(schools.minimumServices.text[locale].includes(`](${STRIKE_URLS.treballMs})`), locale);
    // The day the doctors' strike was last seen still on is the as-of day (re-read 3 Nov 2026): moving
    // STRIKES_AS_OF means re-reading Metges de Catalunya and saying so in the entry.
    assert.match(
      metges.facts[locale].join(" "),
      new RegExp(`(?<!\\d)${dateYear(STRIKES_AS_OF, locale)}`),
      `${locale}: the day the doctors' strike was last seen still on (${dateYear(STRIKES_AS_OF, locale)})`,
    );
    assert.ok(schools.facts[locale].join(" ").includes("vaga de les treballadores de l'educació"), `${locale}: the joint release's own words`);
    assert.ok(schools.facts[locale].join(" ").includes(`](${STRIKE_URLS.edu26Joint})`), locale);
    // Groundforce (Ministry of Transport, 28 Sep 2026): printed in the airports paragraph with its validity, not as a dated strike.
    const body = text(STRIKES_GUIDE.editions[locale].blocks);
    const groundforce = body.split(/\n|(?<=[.!?])\s+(?=[A-ZÀ-Ú])/).find((p) => p.includes("Groundforce")) ?? "";
    assert.match(groundforce, /77%[^.]*55%[^.]*34%/, `${locale}: ${groundforce}`);
    assert.match(groundforce, /30 (de novembre|de noviembre|November) (de )?2026/, locale);
    // 1 Dec 2026 (20C): the resolution ended on 30 Nov and the Ministry's air list carried no new one: past tense, with the read day.
    assert.match(groundforce, /va ser vigent fins|estuvo vigente hasta|it ran until/, `${locale}: past tense`);
    assert.match(body, /(1 de desembre de 2026 la llista del Ministeri no en publicava|1 de diciembre de 2026 la lista del Ministerio no publicaba|1 December 2026 the Ministry's list carried no new)/, locale);
    assert.ok(JSON.stringify(STRIKES_GUIDE.editions[locale].blocks).includes(`](${STRIKE_URLS.groundforce})`), locale);
  }
  assert.ok(!STRIKES.some((s) => /groundforce/i.test(s.id)));
});

test("the lead answers 'is there a strike today' first, then what is coming and whether the metro, bus and FGC are touched", () => {
  const now: Record<Locale, RegExp> = {
    ca: /^Vagues en curs a Catalunya el divendres 30 d'octubre de 2026, segons les fonts oficials: vaga indefinida de metges/,
    es: /^Huelgas en curso en Cataluña el viernes 30 de octubre de 2026, según las fuentes oficiales: huelga indefinida de médicos/,
    en: /^Strikes under way in Barcelona and Catalonia on Friday 30 October 2026, according to the official sources: indefinite doctors' strike/,
  };
  const city: Record<Locale, RegExp> = {
    ca: /Metro, bus i FGC: de totes aquestes vagues, només els afecta la vaga del dimecres 11 de novembre de 2026\./,
    es: /Metro, bus y FGC: de todas estas huelgas, solo les afecta la huelga del miércoles 11 de noviembre de 2026\./,
    en: /Metro, buses and FGC: of these strikes, only the strike on Wednesday 11 November 2026 affects them\./,
  };
  for (const locale of LOCALES) {
    const leadText = text(STRIKES_GUIDE.editions[locale].blocks.slice(0, 1));
    // Known answer for Friday 30 October, whatever the as-of date.
    const oct30 = text(buildStrikesBody(locale, "2026-10-30").slice(0, 1));
    assert.match(oct30, now[locale], locale);
    assert.match(oct30, city[locale], locale);
    // Up to the general strike, only it touches the metro, bus and FGC.
    if (STRIKES_AS_OF <= "2026-11-11") assert.match(leadText, city[locale], locale);
    // 26 Nov 2026: "coming up" only while a listed strike has a day after the as-of day (on 26 Nov every listed strike is on that day).
    const coming = upcomingStrikes(STRIKES_AS_OF).some((s) => !isOnDay(s, STRIKES_AS_OF));
    if (coming) assert.match(leadText, /Properes vagues:|Próximas huelgas:|Coming up:/, locale);
    else assert.doesNotMatch(leadText, /Properes vagues:|Próximas huelgas:|Coming up:/, locale);
  }
  // Monday 2 November (checked that evening): the doctors' strike and Ouigo's second all-day strike are both under way.
  assert.match(
    text(buildStrikesBody("ca", "2026-11-02").slice(0, 1)),
    /^Vagues en curs a Catalunya el dilluns 2 de novembre de 2026, segons les fonts oficials: vaga indefinida de metges[^;]*; vaga de maquinistes d'Ouigo \(SEMAF\), divendres 30 d'octubre i dilluns 2 de novembre de 2026\./,
  );
  // A day with nothing in progress says so before listing what is coming.
  const quiet = text(buildStrikesBody("ca", "2026-11-05", STRIKES.filter((s) => !s.indefinite)).slice(0, 1));
  assert.match(quiet, /^El dijous 5 de novembre de 2026 no hi havia cap vaga en curs/);
  // Ouigo's all-day strikes are past by then and its partial stoppages were called off (5 Nov): Renfe's 10 Nov comes first.
  assert.match(quiet, /Properes vagues: dimarts 10 de novembre de 2026, vaga de maquinistes de Renfe/);
  assert.doesNotMatch(quiet, /aturades parcials de maquinistes d'Ouigo/);
  assert.doesNotMatch(quiet, /divendres 30 d'octubre/);
  // After 11 November nothing listed touches the metro, bus or FGC.
  assert.match(text(buildStrikesBody("ca", "2026-11-12").slice(0, 1)), /Metro, bus i FGC: cap d'aquestes vagues no els afecta\./);
});

test("the 'what runs' table has one row per service and lists exactly the strikes that touch it", () => {
  for (const locale of LOCALES) {
    const blocks = STRIKES_GUIDE.editions[locale].blocks;
    const at = blocks.findIndex((b) => b.type === "heading" && (b as { id?: string }).id === "que-funciona");
    assert.ok(at > 1, `${locale}: no "what runs" section`);
    const tableBlock = blocks[at + 1] as { type: string; rows: string[][] };
    assert.equal(tableBlock.type, "table", locale);
    assert.deepEqual(tableBlock.rows, whatRunsRows(locale), locale);
    assert.equal(tableBlock.rows.length, SERVICE_KEYS.length, locale);
    // Before the dated sections.
    const firstStrike = blocks.findIndex((b) => b.type === "heading" && (b as { id?: string }).id === upcomingStrikes(STRIKES_AS_OF)[0]?.id);
    assert.ok(at < firstStrike, locale);
  }
  const rows = Object.fromEntries(SERVICE_KEYS.map((key, i) => [key, whatRunsRows("ca")[i]?.[1] ?? ""]));
  assert.match(rows.health ?? "", /^Des del dimecres 28 d'octubre de 2026: vaga indefinida de metges/);
  // 12 Nov 2026: the general strike is past, so it has left the "what runs" table.
  if (STRIKES_AS_OF <= "2026-11-11") {
    assert.match(rows.rodalies ?? "", /^Dimecres 11 de novembre de 2026: vaga general de 24 hores; Dimarts 17 de novembre i dijous 19 de novembre de 2026: vaga ferroviària/);
    assert.equal(rows.metroBus, "Dimecres 11 de novembre de 2026: vaga general de 24 hores");
  } else if (STRIKES_AS_OF <= "2026-11-17") {
    assert.match(rows.rodalies ?? "", /^Dimarts 17 de novembre de 2026: vaga ferroviària/);
    assert.ok(!(rows.metroBus ?? "").includes("11 de novembre"), rows.metroBus);
  } else if (STRIKES_AS_OF <= "2026-11-23") {
    // 20 Nov 2026: SCF called off the 19th and SEMAF the 23rd, so no rail strike is left in the table.
    assert.equal(rows.rodalies, "Cap vaga anunciada");
    assert.ok(!(rows.metroBus ?? "").includes("11 de novembre"), rows.metroBus);
  }
  assert.equal(whatRunsRows("ca", "2026-11-12")[1]?.[1], "Cap vaga anunciada");
  for (const strike of STRIKES) assert.ok(strike.affects.length > 0 && strike.affects.every((k) => SERVICE_KEYS.includes(k)), strike.id);
});

test("minimum-services text matches its status: 'pending' says so, 'published' gives figures and the official link", () => {
  for (const strike of STRIKES) {
    for (const locale of LOCALES) {
      const ms = strike.minimumServices.text[locale];
      if (strike.minimumServices.status === "pending") {
        assert.match(ms, /Encara no s'han publicat|Aún no se han publicado|Not published yet/, `${strike.id}/${locale}`);
        assert.doesNotMatch(ms, /\d+\s?%/, `${strike.id}/${locale}: a pending strike carries a percentage`);
      }
      if (strike.minimumServices.status === "published") {
        assert.match(ms, /\d+\s?%|plantilla|staff|servei habitual|servicio habitual|usual service/, `${strike.id}/${locale}: no figure`);
        assert.match(ms, /\]\(https:\/\//, `${strike.id}/${locale}: no link to the order or the operator's notice`);
        assert.doesNotMatch(ms, /Encara no s'han publicat|Aún no se han publicado|Not published yet/, `${strike.id}/${locale}`);
      }
    }
  }
});

test("the page never prints press-only claims or an 11 November percentage nobody has published", () => {
  // Once the 11N order is out and recorded as "published", its figures are
  // allowed; until then no sentence about 11 November may carry a percentage.
  const generalPending = byId("vaga-general-2026-11-11").minimumServices.status === "pending";
  for (const locale of LOCALES) {
    for (const asOf of [STRIKES_AS_OF, "2026-12-01"]) {
      const body = text(buildStrikesBody(locale, asOf));
      // Demonstration place and time were reported by the press only.
      assert.doesNotMatch(body, /Jardinets|17[.:]30/i, locale);
      // Rodalies' peak-hour bands were press only until the Renfe order of 5 Nov 2026 defined them: only next to that order.
      for (const piece of body.split(/\n|(?<=[.!?])\s+/)) {
        if (/6[.:]00 (a|to) 9[.:]30|17[.:]00 (a|to) 20[.:]30/.test(piece)) assert.match(piece, /66%/, `${locale}: "${piece}"`);
      }
      // 6 and 9 November were press only until the Ministry's Ouigo resolution of 27 Oct listed
      // them: they may appear only about Ouigo, in its entries, which cite that resolution.
      // The partial stoppages (6 and 9 Nov) were called off on 5 Nov 2026: those days may appear only in Ouigo's entry.
      const ouigoDays = strikeDays(byId("vaga-ouigo-2026-10-30"), locale).toLowerCase();
      for (const piece of body.split(/\n|(?<=[.!?])\s+/)) {
        if (/\b(6|9) (de )?(novembre|noviembre|November)\b|(divendres|viernes|Friday) 6 (i|y|and)\b/.test(piece)) {
          assert.ok(
            /Ouigo|aturades parcials|paros parciales|partial stoppages/.test(piece) || piece.toLowerCase().includes(ouigoDays),
            `${locale}/${asOf}: "${piece}" gives 6 or 9 November outside Ouigo's entries`,
          );
        }
      }
      // Never a minimum-service figure for the 11N strike.
      let about11 = 0;
      for (const piece of body.split(/\n|(?<=[.!?])\s+/)) {
        if (/\b11 (de |d')?(novembre|noviembre|November)\b|l'11\b|del 11\b|the 11th|11N/.test(piece)) {
          if (generalPending) assert.doesNotMatch(piece, /\d+\s?%/, `${locale}: "${piece}"`);
          about11 += 1;
        }
      }
      assert.ok(about11 >= 5, `${locale}/${asOf}: only ${about11} sentences about 11 November checked`);
      // "Called off" only as the organiser said it, never as a press report: SEMAF of Ouigo's partial stoppages (notice of 5 Nov
      // 2026) and, from 18 Nov, SCF of its 19 Nov strike at Adif (SCFCOM 38, 17 Nov).
      for (const piece of body.split(/\n|(?<=[.!?])\s+/)) {
        if (/desconvoca|called (them )?off|cancel·lada la vaga|huelga cancelada/i.test(piece)) assert.match(piece, /SEMAF|Ouigo|SCF|Adif/, `${locale}: "${piece}"`);
      }
    }
  }
});

test("the 2024 figures are printed as last year's reference, with the order's own caveat", () => {
  const caveat = "altres associacions sindicals que disposen de més àmplia representativitat en el teixit laboral català";
  for (const locale of LOCALES) {
    const body = text(STRIKES_GUIDE.editions[locale].blocks);
    assert.ok(body.includes(caveat), `${locale}: the DOGC wording is quoted`);
    assert.match(body, /EMT\/201\/2024/, locale);
    assert.match(body, /EMT\/38\/2024/, locale);
    assert.match(body, /Decret 120\/1995|Decree 120\/1995/, locale);
    assert.match(body, /28\.2/, locale);
    assert.match(body, /10\.2/, locale);
    // In the evergreen guidance (not the dated strike sections), every 85% is
    // the 2024 order's and says so.
    const blocks = STRIKES_GUIDE.editions[locale].blocks;
    const from = blocks.findIndex((b) => b.type === "heading" && /serveis mínims a Catalunya|servicios mínimos en Cataluña|minimum services work/.test((b as { text: string }).text));
    const to = blocks.findIndex((b) => b.type === "faq");
    assert.ok(from > 0 && to > from, locale);
    const evergreen = text(blocks.slice(from, to));
    const with85 = evergreen.split(/\n|(?<=[.!?])\s+/).filter((p) => /85\s?%/.test(p));
    assert.ok(with85.length >= 1, locale);
    for (const piece of with85) assert.match(piece, /2024/, `${locale}: "${piece}" gives 85% without saying it was 2024`);
  }
});

/* -------------------------------------------------------------------------- */
/* Links from the pages that already rank                                     */
/* -------------------------------------------------------------------------- */

test("the metro-hours and transport-passes guides gain exactly one body link each, titles untouched", () => {
  for (const locale of LOCALES) {
    const target = `](/${locale}/${B2_PATHS.strikes[locale]}/)`;
    assert.equal(JSON.stringify(HOURS.editions[locale].blocks).split(target).length - 1, 1, `hours/${locale}`);
    assert.equal(JSON.stringify(TRANSPORT.editions[locale].blocks).split(target).length - 1, 1, `transport/${locale}`);
  }
  // Frozen titles (docs/SEO_EXPERIMENTS.md): transport EN to 16 Nov. The metro
  // hours ca/es freeze was lifted by the owner on 28 Oct 2026 (page-1 push).
  // 1 Dec 2026 (25B, PLA 5.7, window open): the CA/ES titles changed on purpose; docs/SEO_EXPERIMENTS.md.
  assert.equal(HOURS.editions.ca.seoTitle, "Horari metro Barcelona: a quina hora tanca avui i divendres");
  assert.equal(HOURS.editions.es.seoTitle, "Metro Barcelona hoy: hasta qué hora hay y noches sin cierre");
  // EN retitled in the 30 Oct top-3 push, then 6 Nov (CTR sweep): "today", as the ca/es titles.
  assert.equal(HOURS.editions.en.seoTitle, "Barcelona metro hours today: last train and night buses");
  assert.equal(TRANSPORT.editions.en.seoTitle, "T-casual Barcelona 2026: €13 for 10 trips, or T-dia for 24h"); // retitled 27 Nov (batch 9C, after the 30 Oct window)
});

test("the publish route has a strikes group and a one-off group for the two linking pages", () => {
  const route = readFileSync(new URL("../src/app/api/admin/publish/route.ts", import.meta.url), "utf8");
  // 4 Nov 2026: the strikes group also republishes the strike guides built from the same entries (tests/strike-guides.test.ts).
  assert.match(route, /wants\("strikes"\)\) \{\s*published\.push\(\s*await publishB2Article\(STRIKES_GUIDE\),/);
  assert.match(route, /wants\("strikes-links"\)\) published\.push\(await publishB2Article\(HOURS\), await publishB2Article\(TRANSPORT\)\)/);
});

test("a strike added by the lead renders without touching the template", () => {
  const extra: Strike = {
    id: "vaga-prova-2026-11-20",
    dates: ["2026-11-20"],
    scope: "education",
    title: { ca: "vaga d'educació", es: "huelga de educación", en: "education strike" },
    short: { ca: "vaga d'educació", es: "huelga de educación", en: "education strike" },
    label: { ca: "educació el 20 de novembre", es: "educación el 20 de noviembre", en: "education on 20 November" },
    facts: { ca: ["**A:** b.", "**C:** d."], es: ["**A:** b.", "**C:** d."], en: ["**A:** b.", "**C:** d."] },
    minimumServices: {
      status: "pending",
      msShort: { ca: "Pendents", es: "Pendientes", en: "Pending" },
      text: { ca: "Encara no.", es: "Aún no.", en: "Not yet." },
    },
    advice: { ca: [], es: [], en: [] },
    sources: [{ name: "x", url: "https://example.org/", publisher: "x" }],
    affects: ["schools"],
  };
  const list = [...STRIKES, extra];
  for (const locale of LOCALES) {
    const blocks = buildStrikesBody(locale, STRIKES_AS_OF, list);
    assert.ok(bodySchema.safeParse(blocks).success, locale);
    assert.ok(headings(blocks).some((h) => h.id === extra.id), locale);
    const description = strikesDescription(locale, STRIKES_AS_OF, list);
    assert.ok(description.length <= 155, `${locale}: ${description.length}`);
  }
});

test("known answers read on 17 Nov 2026 (afternoon): the Generalitat's order for 23 Nov, the 21N march; 18 Nov: the 19th called off; 20 Nov: the 23rd called off", async () => {
  const { SPAIN_STRIKES, SPAIN_NOT_HAPPENING } = await import("../src/lib/content/batch02/strikes-spain-data.ts");
  // Ordre EMT/ /2026 of 16 Nov (e-Tauler 659191, Treball's list 17 Nov): SEMAF at Grupo Renfe, 0.01-23.59, all drivers, 66 % / 33 %.
  assert.equal(STRIKE_URLS.ordreRenfe23, "https://tauler.seu-e.cat/detall?idEns=1&idEdicte=659191");
  // 20 Nov 2026: SEMAF nº 2026-38 called the 23rd off. Both hubs drop the entry and say so in SEMAF's words, linked.
  assert.ok(!STRIKES.some((s) => s.id === "vaga-renfe-2026-11-23"));
  assert.ok(!SPAIN_STRIKES.some((s) => s.id === "huelga-renfe-2026-11-23"));
  assert.ok(SPAIN_NOT_HAPPENING.some((s) => s.id === "renfe-23-noviembre-desconvocada"));
  const off = STRIKES_CALLED_OFF.find((c) => c.id === "vaga-renfe-2026-11-23-desconvocada")!;
  assert.equal(off.calledOffOn, "2026-11-20");
  assert.equal(STRIKE_URLS.semaf38, "https://www.semaf.org/informaciones/desconvocamos-la-huelga-del-23-de-noviembre-tras-conseguir-todas-las-reivindicaciones/");
  for (const locale of LOCALES) {
    assert.ok(off.text[locale].includes("SEMAF ha procedido a la desconvocatoria de la jornada de huelga prevista para el próximo 23 de noviembre"), locale);
    assert.ok(off.text[locale].includes(`](${STRIKE_URLS.semaf38})`), `${locale}: links the notice`);
    // The lead says it while the 23rd is to come, and not after.
    assert.ok(text(buildStrikesBody(locale, "2026-11-20").slice(0, 1)).includes(off.title[locale]), `${locale}: in the lead on the 20th`);
    assert.ok(!text(buildStrikesBody(locale, "2026-11-24").slice(0, 1)).includes(off.title[locale]), `${locale}: gone after the 23rd`);
    assert.ok(!text(buildStrikesBody(locale, "2026-11-19").slice(0, 1)).includes(off.title[locale]), `${locale}: not before the call-off`);
  }
  // The notice is a source while the call-off is printed (20-23 Nov), and not after the day.
  assert.ok(strikesSources(STRIKES, "2026-11-20").some((s) => s.url === STRIKE_URLS.semaf38));
  assert.ok(!strikesSources(STRIKES, "2026-11-24").some((s) => s.url === STRIKE_URLS.semaf38));
  // The 21N march (USTEC·STEs, 17 Nov): 12:00, plaça d'Urquinaona.
  const schools = byId("vaga-educacio-2026-11-26");
  for (const locale of LOCALES) assert.match(schools.facts[locale].join(" "), /Urquinaona/, locale);
  assert.ok(schools.sources.some((s) => s.url === STRIKE_URLS.ustec21n));
  // 18 Nov 2026: SCF called off the 19th (SCFCOM 38, 17 Nov): the rail entry keeps the 17th only, says so in SCF's words and
  // cites the notice; the short line names the day of its figures and that the 19th is off.
  const rail = byId("vaga-ferroviaria-2026-11-17");
  assert.deepEqual(rail.dates, ["2026-11-17"]);
  assert.equal(rail.dayNotes, undefined);
  assert.equal(STRIKE_URLS.scf38, "https://www.scf.es/com38/");
  assert.ok(rail.sources.some((s) => s.url === STRIKE_URLS.scf38));
  for (const locale of LOCALES) {
    assert.ok(rail.facts[locale].join(" ").includes("«SCF ha acordado la desconvocatoria para el día 19»") || rail.facts[locale].join(" ").includes('"SCF ha acordado la desconvocatoria para el día 19"'), locale);
    assert.ok(rail.facts[locale].join(" ").includes(`](${STRIKE_URLS.scf38})`), locale);
    assert.match(rail.minimumServices.msShort[locale], /^Rodalies (el 17|on the 17th): 66%.*(desconvocada|called off)$/, locale);
  }
});

test("24 Nov 2026: the numbered school order, the students' strike of the 26th and the day-by-day answers", () => {
  // Ordre EMT/237/2026, de 23 de novembre (DOGC núm. 9801, 24.11.2026, CVE-DOGC-A-26327079-2026): read through the DOGC document API on 24 Nov.
  assert.equal(STRIKE_URLS.ordreEdu26, "https://portaljuridic.gencat.cat/eli/es-ct/o/2026/11/23/emt237/dof/cat/html");
  const schools = STRIKES.find((s) => s.id === "vaga-educacio-2026-11-26")!;
  for (const url of [STRIKE_URLS.ordreEdu26, STRIKE_URLS.students26, STRIKE_URLS.students26Notice, STRIKE_URLS.lode]) {
    assert.ok(schools.sources.some((s) => s.url === url), url);
  }
  for (const locale of LOCALES) {
    const body = JSON.stringify(buildStrikesBody(locale, "2026-11-24"));
    assert.ok(body.includes("EMT/237/2026"), `${locale}: the order's number`);
    // The students' notice in its own words, and the block's meeting point on the union's page.
    assert.ok(body.includes("durarà la jornada lectiva d'aquell dia, tant al matí com a la tarda"), `${locale}: the notice's words`);
    assert.match(body, /11[.:]45/, `${locale}: the students' block`);
    assert.ok(body.includes(`](${STRIKE_URLS.lode})`), `${locale}: LODE art. 8`);

    // Four days from the as-of day, each with the strikes of that day and nothing else.
    const answers = strikeDayAnswers(locale, "2026-11-24");
    assert.deepEqual(answers.map((a) => a.day), ["2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"]);
    for (const answer of answers) {
      assert.deepEqual(answer.strikes.map((s) => s.id), strikesOnDay(answer.day).map((s) => s.id));
      assert.ok(answer.strikes.every((s) => isOnDay(s, answer.day)), `${locale}/${answer.day}`);
      // No transport strike is listed on any of the four days: the answer says so before naming the others.
      assert.equal(answer.transport, false, `${locale}/${answer.day}`);
      assert.match(answer.text, /^(no hi ha cap vaga general ni de transport|no hay ninguna huelga general ni de transporte|no general strike and no transport strike)/i, `${locale}/${answer.day}: ${answer.text}`);
    }
    assert.ok(answers[2]!.strikes.some((s) => s.id === "vaga-educacio-2026-11-26"), `${locale}: the 26th lists the school strike`);
    assert.ok(!answers[0]!.strikes.some((s) => s.id === "vaga-educacio-2026-11-26"), `${locale}: not on the 24th`);
    // On the page: an H2 with a stable anchor, right after the lead blocks, and one list item per day.
    const blocks = buildStrikesBody(locale, "2026-11-24") as { type: string; id?: string; items?: string[] }[];
    const at = blocks.findIndex((b) => b.type === "heading" && b.id === "dia-a-dia");
    // 28 Nov 2026: +2 blocks above it (the "tomorrow" H2 and its day-dependent line, audit action 3).
    assert.ok(at > 0 && at < 10, `${locale}: the day-by-day section sits near the top (${at})`);
    assert.equal(blocks[at + 2]!.items?.length, 4, locale);
    // A day with a transport strike says so first (a made-up entry on the 25th).
    const rail: Strike = { ...STRIKES.find((s) => s.affects.includes("rodalies"))!, id: "test-rail", dates: ["2026-11-25"], openEnded: false } as Strike;
    const withRail = strikeDayAnswers(locale, "2026-11-24", [...STRIKES.filter((s) => !s.affects.includes("rodalies")), rail]);
    assert.equal(withRail[1]!.transport, true, locale);
    assert.doesNotMatch(withRail[1]!.text, /^(no hi ha|no hay|no general strike)/i, locale);
  }
});

test("27 Nov 2026: a run of strike days (SMU, 16-28 Nov) reads 'des del ... fins al ...' once: no 'del des del' / 'el desde el' / 'on from' in headings or FAQ", () => {
  const doubled = /\b(del|el) (des del|desde el)\b|\bon from\b/;
  const run = { ca: "des del dilluns 16 de novembre", es: "desde el lunes 16 de noviembre", en: "from Monday 16 November" } as const;
  for (const locale of ["ca", "es", "en"] as const) {
    const body = buildStrikesBody(locale, "2026-11-27");
    assert.doesNotMatch(bodyToPlainText(body), doubled, locale);
    // The SMU strike's own headings still carry its run of days.
    assert.ok(headings(body).some((h) => h.level === 3 && h.text.includes(run[locale])), `${locale}: ${headings(body).map((h) => h.text).join(" | ")}`);
  }
});

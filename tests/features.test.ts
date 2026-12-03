import assert from "node:assert/strict";
import { railLineHrefs } from "../src/lib/content/audit-links.ts";
import { sitgesHolidaysHref, sitgesR2Href } from "../src/lib/content/sitges-links.ts";
import { test } from "node:test";

import { bodySchema, bodyToPlainText, wordCount } from "../src/lib/content/blocks.ts";
import { ARTICLE_PATHS, ARTICLE_TITLES } from "../src/lib/content/features/shared.ts";
import { B2_PATHS } from "../src/lib/content/batch02/shared.ts";
import { TRAINS } from "../src/lib/content/features/trains.ts";
import { GAUDI } from "../src/lib/content/features/gaudi.ts";
import { MEDIEVAL } from "../src/lib/content/features/medieval.ts";
import { SITGES } from "../src/lib/content/features/sitges.ts";
import { FOODFAIRS } from "../src/lib/content/features/foodfairs.ts";
import { CASTANYADA } from "../src/lib/content/features/castanyada.ts";
import { FEATURES as PUBLISH_ORDER } from "../src/lib/content/features/publish.ts";
import { MONTSERRAT } from "../src/lib/content/features/montserrat.ts";
import { TRAPS } from "../src/lib/content/features/traps.ts";
import { SURPRISING } from "../src/lib/content/features/surprising.ts";
import { RAINY } from "../src/lib/content/features/rainy.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";
import { warningsPath } from "../src/lib/programmatic/warnings/paths.ts";
import { linePath } from "../src/lib/programmatic/rodalies/paths.ts";

/**
 * Ten feature guides in three languages.
 *
 * The test that matters most here is the internal-link one: thirty editions
 * cross-linking each other by hand is exactly where dead links come from, so
 * every href in every edition has to resolve to a path this repository
 * actually publishes, in the same language.
 */

const FEATURES = [
  TRAINS,
  GAUDI,
  MEDIEVAL,
  SITGES,
  FOODFAIRS,
  CASTANYADA,
  MONTSERRAT,
  TRAPS,
  SURPRISING,
  RAINY,
];

/**
 * Every path the site publishes, including the three earlier articles and the
 * batch-02 guides (the trains and Montserrat features link to the day-trip
 * guides that carry the timetables; both registries are what links are
 * built from, so a link to either still cannot point at a dead URL).
 */
const PUBLISHED_HREFS = new Set([
  ...[...Object.values(ARTICLE_PATHS), ...Object.values(B2_PATHS)].flatMap((paths) =>
    LOCALES.map((locale) => `/${locale}/${paths[locale]}/`),
  ),
  // Live pages with their own routes that the guides link (warnings in force).
  ...LOCALES.map((locale) => warningsPath(locale)),
  // Code routes the Sitges festival guide links (25 Nov 2026): the Sitges holidays page and the R2 Sud line page.
  ...LOCALES.flatMap((locale) => [sitgesHolidaysHref(locale), sitgesR2Href(locale)]),
  // Code routes the 12 day trips guide links (25 Nov 2026 audit, round 2): the R1, R2 and R4 line pages.
  ...LOCALES.flatMap((locale) => railLineHrefs(locale)),
  // 27 Nov 2026 (round 3): the same table links the R2 Sud, R11 and R3 line pages.
  ...LOCALES.flatMap((locale) => (["R2S", "R11", "R3"] as const).map((id) => linePath(locale, id))),
]);

test("there are ten features, thirty editions, thirty distinct paths", () => {
  assert.equal(FEATURES.length, 10);

  // Uniqueness is per (locale, path), which is what the URL index enforces:
  // `agenda/festival-sitges-guia` is deliberately the same string in ca and es,
  // because the segment and the slug both spell the same in those languages.
  const pairs = FEATURES.flatMap((f) => LOCALES.map((l) => `${l}:${f.editions[l].path}`));
  assert.equal(pairs.length, 30);
  assert.equal(new Set(pairs).size, 30, "two editions share a locale and path");

  // And each one matches the central registry, which is what the links use.
  for (const feature of FEATURES) {
    for (const locale of LOCALES) {
      assert.equal(feature.editions[locale].path, ARTICLE_PATHS[feature.key][locale]);
    }
  }
});

test("entry keys are unique", () => {
  const keys = FEATURES.map((f) => f.entryKey);
  assert.equal(new Set(keys).size, keys.length);
});

test("every edition is a valid body and substantial", () => {
  for (const feature of FEATURES) {
    for (const locale of LOCALES) {
      const body = feature.editions[locale].blocks;
      const parsed = bodySchema.safeParse(body);
      assert.ok(
        parsed.success,
        `${feature.key}/${locale}: ${JSON.stringify(parsed.error?.issues?.[0])}`,
      );
      const words = wordCount(bodyToPlainText(body));
      assert.ok(words >= 450, `${feature.key}/${locale} is thin: ${words} words`);
    }
  }
});

test("internal links resolve to a path we publish, in the same language", () => {
  const link = /\]\((\/[^)]*)\)/g;
  for (const feature of FEATURES) {
    for (const locale of LOCALES) {
      const text = JSON.stringify(feature.editions[locale].blocks);
      for (const match of text.matchAll(link)) {
        // 3 Dec 2026: a link may land on a section ("#barcelona-a-l-octubre"); the path is what must exist.
        const href = (match[1] ?? "").split("#")[0]!;
        assert.ok(
          PUBLISHED_HREFS.has(href),
          `${feature.key}/${locale} links to ${href}, which nothing publishes`,
        );
        assert.ok(
          href.startsWith(`/${locale}/`),
          `${feature.key}/${locale} links into another language: ${href}`,
        );
      }
    }
  }
});

test("every feature links to at least three others", () => {
  for (const feature of FEATURES) {
    for (const locale of LOCALES) {
      const text = JSON.stringify(feature.editions[locale].blocks);
      const targets = new Set(
        [...text.matchAll(/\]\((\/[a-z]{2}\/[^)]*)\)/g)].map((m) => m[1]),
      );
      assert.ok(
        targets.size >= 3,
        `${feature.key}/${locale} only links to ${targets.size} internal pages`,
      );
    }
  }
});

test("SEO fields are present and within the lengths Google renders", () => {
  for (const feature of FEATURES) {
    for (const locale of LOCALES) {
      const e = feature.editions[locale];
      assert.ok(e.title.length > 10, `${feature.key}/${locale}: no title`);
      assert.ok(e.seoTitle.length <= 62, `${feature.key}/${locale}: seoTitle ${e.seoTitle.length}`);
      assert.ok(
        e.seoDescription.length >= 60 && e.seoDescription.length <= 170,
        `${feature.key}/${locale}: description ${e.seoDescription.length} chars`,
      );
      assert.ok(e.excerpt.length > 40, `${feature.key}/${locale}: excerpt too short`);
    }
  }
});

test("paths are lowercase, evergreen and carry no year", () => {
  for (const feature of FEATURES) {
    for (const locale of LOCALES) {
      const path = feature.editions[locale].path;
      assert.match(path, /^[a-z0-9/-]+$/, `${feature.key}/${locale}: ${path}`);
      assert.doesNotMatch(path, /\d/, `${feature.key}/${locale}: ${path} carries a number`);
      assert.doesNotMatch(path, /^\/|\/$/, `${feature.key}/${locale}: stray slash`);
    }
  }
});

test("sources are https and free of tracking parameters", () => {
  for (const feature of FEATURES) {
    assert.ok(feature.sources.length >= 1, `${feature.key} cites nothing`);
    for (const source of feature.sources) {
      assert.match(source.url, /^https:\/\//, `${feature.key}: ${source.url}`);
      assert.doesNotMatch(source.url, /utm_|chatgpt\.com/, `${feature.key}: ${source.url}`);
    }
  }
});

test("no tracking parameters anywhere in the prose", () => {
  for (const feature of FEATURES) {
    for (const locale of LOCALES) {
      assert.doesNotMatch(
        JSON.stringify(feature.editions[locale].blocks),
        /utm_source|utm_medium|chatgpt\.com/,
        `${feature.key}/${locale}`,
      );
    }
  }
});

test("AI illustrations are disclosed; photographs are credited instead", async () => {
  // Which is which is not a judgement call: a photograph fetched from Wikimedia
  // Commons carries a licence in the manifest, and an AI illustration does not.
  // Tying the assertion to the file itself means a caption cannot drift out of
  // step with the picture it sits under.
  const { IMAGE_BY_KEY } = await import("../src/lib/content/images.ts");

  for (const feature of FEATURES) {
    for (const [key, alt, caption] of [
      [feature.heroKey, feature.heroAlt, feature.heroCaption],
      [feature.secondaryKey, feature.secondaryAlt, feature.secondaryCaption],
    ] as const) {
      if (!key || !caption) continue;
      const file = IMAGE_BY_KEY.get(key);
      const licensed = Boolean(file?.license);

      for (const locale of LOCALES) {
        assert.ok(alt?.[locale]?.length, `${feature.key}: missing ${locale} alt for ${key}`);
        const text = caption[locale] ?? "";
        const claimsAi =
          /intel·ligència artificial|inteligencia artificial|artificial intelligence/.test(text);

        if (licensed) {
          assert.ok(
            !claimsAi,
            `${feature.key}/${locale}: ${key} is a photograph but the caption calls it generated`,
          );
          assert.ok(text.length > 10, `${feature.key}/${locale}: ${key} has no caption`);
        } else {
          assert.ok(
            claimsAi,
            `${feature.key}/${locale}: ${key} is an illustration and must say so`,
          );
        }
      }
    }
  }
});

test("every licensed photograph carries its author and licence", async () => {
  const { IMAGE_BY_KEY } = await import("../src/lib/content/images.ts");

  for (const feature of FEATURES) {
    for (const key of [feature.heroKey, feature.secondaryKey]) {
      if (!key) continue;
      const file = IMAGE_BY_KEY.get(key);
      if (!file?.license) continue;
      assert.ok(file.credit?.length, `${key}: licensed but has no author`);
      assert.match(file.creditUrl ?? "", /^https:\/\//, `${key}: no link to the source page`);
      // Non-commercial and no-derivatives terms do not fit a publication.
      assert.doesNotMatch(file.license, /\bNC\b|\bND\b|non-?commercial|no-?deriv/i, key);
    }
  }
});

test("the Sitges guide never presents a schedule of its own", () => {
  /*
    The original version of this test asserted the guide still said the
    schedule was unpublished. That was true in September and false by 1
    October, so the test was pinning a sentence with a two-week shelf life
    rather than the thing that actually matters.

    What matters is the invariant: the guide never prints a timetable of its
    own, it sends the reader to the festival's own session finder, and it tells
    them to check it on the day. A fabricated grid is the one thing that would
    make this guide actively harmful.

    On 26 October 2026, after the 59th edition ended, the session-grid callout
    and its link to /en/edition/program were removed (there is no grid until
    the next edition is announced). The guide still points at the festival's
    own site and still never prints a timetable.
  */
  const checkOnTheDay = {
    ca: /aquell mateix matí|el mateix matí|abans d'anar|revisa la web oficial/i,
    es: /esa misma mañana|la misma mañana|antes de ir|revisa la web oficial/i,
    en: /the morning you go|on the day|check the official/i,
  };

  for (const locale of LOCALES) {
    const text = bodyToPlainText(SITGES.editions[locale].blocks);

    // Points at the operator rather than reproducing it.
    assert.match(
      JSON.stringify(SITGES.editions[locale].blocks),
      /\(https:\/\/sitgesfilmfestival\.com\//,
      `${locale} does not link the official festival site`,
    );
    assert.match(text, checkOnTheDay[locale], `${locale} lost the check-on-the-day caveat`);
    assert.match(text, /8[–-]18|October 8|8 d'octubre|8 de octubre/, `${locale} lost the dates`);

    // No screening times of our own, ever.
    assert.ok(
      !/\b([01]?\d|2[0-3])[:.][0-5]\d\b/.test(text),
      `${locale} contains what looks like a screening time`,
    );
  }
});

test("the Gaudí guide states that the Finca Güell pavilions are closed", () => {
  const marker = {
    ca: /tancat per obres/i,
    es: /cerrado por obras/i,
    en: /closed for (works|restoration)/i,
  };
  for (const locale of LOCALES) {
    assert.match(
      bodyToPlainText(GAUDI.editions[locale].blocks),
      marker[locale],
      `${locale} Gaudí guide lost the closure notice`,
    );
  }
});

test("the food fairs guide publishes only the date it verified", () => {
  // Viladrau is the one date checked against the organiser. Every other fair
  // gets a period and a link, because the aggregators disagree with each other.
  for (const locale of LOCALES) {
    const text = bodyToPlainText(FOODFAIRS.editions[locale].blocks);
    assert.match(text, /24/, `${locale} lost the Viladrau date`);
    assert.match(
      text,
      /Viladrau/,
      `${locale} lost Viladrau entirely`,
    );
  }
});

test("the Barcelona guide accuses nobody of fraud", () => {
  const forbidden = /estafa|fraude|fraud|scam|timo|rip[- ]off/i;
  for (const locale of LOCALES) {
    assert.doesNotMatch(
      bodyToPlainText(TRAPS.editions[locale].blocks),
      forbidden,
      `${locale} Barcelona guide makes an unsourced allegation`,
    );
  }
});

test("every feature has a title for the related rail in all three languages", () => {
  for (const feature of FEATURES) {
    for (const locale of LOCALES) {
      assert.ok(ARTICLE_TITLES[feature.key][locale]?.length, `${feature.key}/${locale}`);
    }
  }
});

test("the Castanyada lists only events with a published 2026 date", () => {
  assert.equal(PUBLISH_ORDER[5], CASTANYADA, "the castanyada publish group assumes index 5");
  for (const locale of LOCALES) {
    const text = JSON.stringify(CASTANYADA.editions[locale].blocks);
    for (const unsourced of ["Gósol", "Oliana", "Bagà", "Pratdip", "Vilanova de Prades", "Amer", "Monistrol", "Sant Dionís"]) {
      assert.ok(!text.includes(unsourced), `${locale} names ${unsourced}, which has no 2026 source`);
    }
    assert.match(text, /31/, locale);
  }
});

/** Every string inside a body, depth first. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

/**
 * The Aquàrium's calendar, read on 30 Oct 2026 (the calendar embedded in its
 * opening-hours page): the rainy-day guide must be right from 1 November on,
 * so no "until 1 November" period, and the published Christmas change.
 */
test("the rainy-day guide gives the Aquàrium's hours from November on, with the published Christmas change", () => {
  const expected = {
    ca: [/de 10:00 a 20:00 els caps de setmana/, /de 10:00 a 19:00 del 2 de novembre al 20 de desembre/, /7 i 8 de desembre/, /del 21 de desembre al 4 de gener, de 10:00 a 20:00/, /24 i el 31 de desembre, que tanca a les 19:00/],
    es: [/de 10:00 a 20:00 los fines de semana/, /de 10:00 a 19:00 del 2 de noviembre al 20 de diciembre/, /7 y 8 de diciembre/, /del 21 de diciembre al 4 de enero, de 10:00 a 20:00/, /24 y el 31 de diciembre, que cierra a las 19:00/],
    en: [/10:00–20:00 at weekends/, /10:00–19:00 from 2 November to 20 December/, /7 and 8 December/, /from 21 December to 4 January, 10:00–20:00/, /24 and 31 December, when it closes at 19:00/],
  } as const;
  for (const locale of LOCALES) {
    const lines = strings(RAINY.editions[locale].blocks).filter((s) => s.includes("L'Aquàrium**") && s.includes("Port Vell"));
    assert.equal(lines.length, 1, `${locale}: one Aquàrium line`);
    const line = lines[0]!;
    assert.doesNotMatch(line, /1 November|1 de noviembre|1 de novembre/, `${locale}: no stale "until 1 November"`);
    for (const re of expected[locale]) assert.match(line, re, `${locale}: ${re}`);
  }
  assert.ok(RAINY.sources.some((s) => s.url === "https://www.aquariumbcn.com/en/plan-your-visit/opening-hours/"));
});

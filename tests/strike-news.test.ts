import assert from "node:assert/strict";
import test from "node:test";

import { bodySchema, type Block } from "@/lib/content/blocks";
import { addDays } from "@/lib/content/holidays/calendar";
import { IMAGE_BY_KEY } from "@/lib/content/images";
import { B2_PATHS, b2href, paras } from "@/lib/content/batch02/shared";
import { CITY_HERO } from "@/lib/content/batch02/strike-11n-cities";
import {
  STRIKE_NEWS,
  isBigCatalanStrike,
  isBigSpainStrike,
  madridDayOf,
  strikeNewsArticle,
  strikeNewsHref,
  strikeNewsItem,
  type StrikeNewsPiece,
} from "@/lib/content/batch02/strike-news";
import { STRIKES, STRIKES_AS_OF } from "@/lib/content/batch02/strikes";
import { buildStrikesSpainBody } from "@/lib/content/batch02/strikes-spain";
import { SPAIN_STRIKES, STRIKES_SPAIN_AS_OF } from "@/lib/content/batch02/strikes-spain-data";
import type { SpainStrike } from "@/lib/content/batch02/strikes-spain-model";
import { SECTION_SEGMENTS } from "@/lib/i18n/routes";
import { NEWS_WINDOW_MS, buildNewsSitemap } from "@/lib/seo/feeds";
import { isNewsArticle } from "@/lib/seo/news-cycle";

/**
 * 1 Dec 2026 (plan 4.6): the news piece of a big strike (strike-news.ts).
 * The fixture below is a test shape only, never published: STRIKE_NEWS is
 * the published list.
 */

const LOCALES = ["ca", "es", "en"] as const;
const L3 = (text: string) => ({ ca: `${text} (ca)`, es: `${text} (es)`, en: `${text} (en)` });

const RAIL: SpainStrike = {
  ...(SPAIN_STRIKES.find((strike) => strike.id === "huelga-osakidetza-2026-12-09") as SpainStrike),
  id: "huelga-test-renfe-2026-12-15",
  sector: "rail",
  regions: "all",
  dates: ["2026-12-15"],
};

const FIXTURE: StrikeNewsPiece = {
  strikeId: RAIL.id,
  hub: "spain",
  entryKey: `news-strike-${RAIL.id}`,
  publishedAt: "2026-12-10T08:30:00+01:00",
  verifiedAt: "2026-12-10",
  slug: { ca: "vaga-test-renfe-15-desembre", es: "huelga-test-renfe-15-diciembre", en: "test-renfe-strike-15-december" },
  title: L3("Test strike piece"),
  seoTitle: L3("Test strike piece"),
  seoDescription: L3("Test strike piece description"),
  excerpt: L3("Test strike piece excerpt"),
  body: { ca: paras("Cos de prova."), es: paras("Cuerpo de prueba."), en: paras("Test body.") },
  sources: [{ name: "Ministerio de Transportes, resoluciones de servicios mínimos ferroviarios", url: "https://www.transportes.gob.es/transporte-terrestre/resoluciones-de-servicios-minimos-ferroviarios", publisher: "Ministerio de Transportes" }],
  heroKey: CITY_HERO.key,
  heroAlt: { ...CITY_HERO.alt },
  heroCaption: { ...CITY_HERO.caption },
};

const sitemapFor = (piece: StrikeNewsPiece, now: Date, updatedAt?: Date) =>
  buildNewsSitemap(
    "CatalunyaInfo",
    LOCALES.map((locale) => ({
      url: `https://www.catalunyainfo.com${strikeNewsHref(piece, locale)}`,
      locale,
      title: piece.title[locale],
      publishedAt: new Date(piece.publishedAt),
      updatedAt: updatedAt ?? new Date(piece.publishedAt),
    })),
    now,
    "https://www.catalunyainfo.com/ca/",
  );

test("a piece is in the news sitemap for 48 hours from its publication, then leaves it, even if corrected later", () => {
  const published = new Date(FIXTURE.publishedAt).getTime();
  const at = (ms: number) => new Date(published + ms);
  const hour = 60 * 60 * 1000;
  const href = strikeNewsHref(FIXTURE, "es");
  assert.equal(NEWS_WINDOW_MS, 48 * hour);
  assert.ok(sitemapFor(FIXTURE, at(hour)).includes(href), "listed an hour after publication");
  assert.ok(sitemapFor(FIXTURE, at(47 * hour + 59 * 60 * 1000)).includes(href), "still listed at 47 h 59 min");
  const after = sitemapFor(FIXTURE, at(48 * hour + 60 * 1000));
  assert.ok(!after.includes(href), "gone at 48 h 1 min");
  assert.ok(after.includes("<loc>https://www.catalunyainfo.com/ca/</loc>"), "the quiet-day line keeps the file valid");
  // A correction moves updatedAt, never publishedAt: it does not bring the piece back.
  assert.ok(!sitemapFor(FIXTURE, at(50 * hour), at(49 * hour)).includes(href), "a correction does not extend the 48 hours");
  // Its <news:publication_date> is the real instant.
  assert.ok(sitemapFor(FIXTURE, at(hour)).includes(`<news:publication_date>${new Date(FIXTURE.publishedAt).toISOString()}</news:publication_date>`));
});

test("the entry: type news (NewsArticle, signed by the site's author), under the news section in three languages, hub linked at the end", () => {
  const article = strikeNewsArticle(FIXTURE);
  assert.equal(article.entryType, "news");
  assert.ok(isNewsArticle({ type: "news", key: article.entryKey }));
  assert.ok(IMAGE_BY_KEY.has(article.heroKey ?? ""), "NewsArticle needs an image: the hero is in the manifest");
  for (const locale of LOCALES) {
    const edition = article.editions[locale];
    assert.ok(edition, locale);
    assert.ok(edition.path.startsWith(`${SECTION_SEGMENTS.news[locale]}/`), `${locale}: ${edition.path}`);
    assert.ok(bodySchema.safeParse(edition.blocks).success, `${locale}: valid body`);
    const last = edition.blocks[edition.blocks.length - 1] as Extract<Block, { type: "paragraph" }>;
    assert.ok(last.text.includes(`](${b2href("strikesSpain", locale)})`), `${locale}: ends linking the Spain hub`);
  }
});

test("the hub's row links the piece once it is out, in the strike's section and its calendar row", () => {
  for (const locale of LOCALES) {
    const href = strikeNewsHref(FIXTURE, locale);
    const before = JSON.stringify(buildStrikesSpainBody(locale, "2026-12-09", { strikes: [RAIL], open: [], catalan: [], news: [FIXTURE] }));
    assert.ok(!before.includes(href), `${locale}: not linked before its day`);
    const blocks = buildStrikesSpainBody(locale, "2026-12-10", { strikes: [RAIL], open: [], catalan: [], news: [FIXTURE] });
    const text = JSON.stringify(blocks);
    assert.equal(text.split(href).length - 1, 2, `${locale}: linked from the section and the calendar row`);
    assert.equal(strikeNewsItem(RAIL.id, "catalonia", locale, "2026-12-10", [FIXTURE]).length, 0, "the Catalan hub links only its own pieces");
  }
});

test("only big strikes: general, rail, airports; in Catalonia also what stops Rodalies, the metro or FGC", () => {
  assert.ok(isBigSpainStrike({ sector: "general" }));
  assert.ok(isBigSpainStrike({ sector: "rail" }));
  assert.ok(isBigSpainStrike({ sector: "air" }));
  for (const sector of ["health", "education", "industry", "services"] as const) assert.equal(isBigSpainStrike({ sector }), false, sector);
  assert.ok(isBigCatalanStrike({ scope: "transport", affects: ["metroBus"] }));
  assert.ok(isBigCatalanStrike({ scope: "other", affects: ["rodalies"] }));
  assert.equal(isBigCatalanStrike({ scope: "health", affects: ["health"] }), false);
});

test("every published piece: a big strike of its hub, a real time of publication, its own paths, merged or removed a week after the strike", () => {
  const taken = new Set(Object.values(B2_PATHS).flatMap((paths) => LOCALES.map((locale) => `/${locale}/${paths[locale]}/`)));
  const keys = new Set<string>();
  for (const piece of STRIKE_NEWS) {
    assert.ok(!keys.has(piece.entryKey), `${piece.entryKey}: one piece per key`);
    keys.add(piece.entryKey);
    assert.match(piece.publishedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/, `${piece.entryKey}: publishedAt is an instant with its offset`);
    assert.ok(IMAGE_BY_KEY.has(piece.heroKey), `${piece.entryKey}: hero in the manifest`);
    let last = "";
    if (piece.hub === "spain") {
      const strike = SPAIN_STRIKES.find((item) => item.id === piece.strikeId);
      assert.ok(strike, `${piece.entryKey}: ${piece.strikeId} is in SPAIN_STRIKES`);
      assert.ok(isBigSpainStrike(strike), `${piece.entryKey}: not a big strike (docs/STRIKES_RUNBOOK.md)`);
      assert.equal(strike.status, "official", `${piece.entryKey}: only an officially convened strike gets a piece`);
      last = strike.dates[strike.dates.length - 1] ?? "";
      assert.ok(addDays(last, 7) >= STRIKES_SPAIN_AS_OF, `${piece.entryKey}: a week after the strike, merge it into the hub (strikes-merged.ts) or remove it`);
    } else {
      const strike = STRIKES.find((item) => item.id === piece.strikeId);
      assert.ok(strike, `${piece.entryKey}: ${piece.strikeId} is in STRIKES`);
      assert.ok(isBigCatalanStrike(strike), `${piece.entryKey}: not a big strike (docs/STRIKES_RUNBOOK.md)`);
      last = strike.indefinite ? (strike.indefinite.endedOn ?? "9999-12-31") : (strike.dates[strike.dates.length - 1] ?? "");
      assert.ok(addDays(last, 7) >= STRIKES_AS_OF, `${piece.entryKey}: a week after the strike, merge it into the hub (strikes-merged.ts) or remove it`);
    }
    for (const locale of LOCALES) {
      const href = strikeNewsHref(piece, locale);
      assert.ok(!taken.has(href), `${href} is taken`);
      taken.add(href);
      assert.ok(bodySchema.safeParse(strikeNewsArticle(piece).editions[locale]?.blocks).success, `${piece.entryKey} ${locale}: valid body`);
    }
  }
});

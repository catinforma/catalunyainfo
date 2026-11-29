/**
 * 28 Nov 2026 code audit, items 1 and 3 (docs/SEO_EXPERIMENTS.md, 29 Nov):
 *
 *  1. og:image: the home pages, the news hub, the calculators, the electricity
 *     price, Rodalies and the fuel prices shared the 1200 x 630 text card. They
 *     now carry a licensed photograph the site already uses, as its 16:9 crop
 *     (/img/16x9/<key>.jpg, at least 1,200 px wide), in og:image and as an
 *     ImageObject; every other page without an image gets the card in 16:9.
 *  2. Authorship: the holidays, the calculators and the live-data pages carry
 *     "Per Martí Aguilera · revisat <date>" and a WebPage node with `author`,
 *     and `reviewedBy` / `lastReviewed` only with the date the page already
 *     prints as its read or check day (never a literal made up for the byline).
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { IMAGE_BY_KEY } from "../src/lib/content/images.ts";
import { reviewedPhrase } from "../src/lib/content/author.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";
import { sectionPath } from "../src/lib/i18n/routes.ts";
import { CALCULATOR_IDS, calcPath, calculatorsHubPath } from "../src/lib/programmatic/calculators/paths.ts";
import { fuelHubPath, fuelPath, spainHubPath } from "../src/lib/programmatic/fuel/paths.ts";
import { holidayDataDate, municipalityPath } from "../src/lib/programmatic/holidays/paths.ts";
import { municipalityBySlug } from "../src/lib/programmatic/holidays/data.ts";
import { municipalityDataset } from "../src/lib/programmatic/holidays/structured.ts";
import { pvpcPath } from "../src/lib/programmatic/pvpc/paths.ts";
import { hubPath as rodaliesHubPath, linePath } from "../src/lib/programmatic/rodalies/paths.ts";
import { LINE_IDS } from "../src/lib/programmatic/rodalies/types.ts";
import { DISCOVER_MIN_WIDTH, isOpenLicence, servableCrop } from "../src/lib/seo/discover-images.ts";
import { authoredPageNode, SITE_AUTHOR_NODE_ID } from "../src/lib/seo/jsonld.ts";
import { buildMetadata } from "../src/lib/seo/metadata.ts";
import { SHARE_CARD } from "../src/lib/seo/share-card.ts";
import { CALCULATOR_TOPIC, TOPIC_PHOTOS, topicPhoto, topicPhotoKind } from "../src/lib/seo/topic-photos.ts";

const ROOT = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

function ogImage(locale: (typeof LOCALES)[number], path: string) {
  const meta = buildMetadata({ locale, path, title: "t" });
  return (meta.openGraph?.images as { url: string; width: number; height: number }[])[0]!;
}

/* ---- 1. og:image ---------------------------------------------------------- */

test("every topic photograph: open licence, credit, Commons page, a servable 16:9 crop of 1,200 px or more", () => {
  for (const [kind, entry] of Object.entries(TOPIC_PHOTOS)) {
    const image = IMAGE_BY_KEY.get(entry.key);
    assert.ok(image, `${kind}: ${entry.key} not in the manifest`);
    assert.ok(isOpenLicence(image.license), `${kind}: licence ${image.license}`);
    assert.ok(image.credit && image.creditUrl?.startsWith("https://commons.wikimedia.org/"), `${kind}: attribution`);
    const crop = servableCrop("16x9", `${entry.key}.jpg`);
    assert.ok(crop && crop.crop.width >= DISCOVER_MIN_WIDTH && crop.crop.width * 9 === crop.crop.height * 16, kind);
    for (const locale of LOCALES) {
      assert.ok(entry.alt[locale].length > 20 && entry.caption[locale].length > 5, `${kind} ${locale}`);
    }
  }
});

test("no photograph was added for this: each is one the site already shows on a page about its topic", () => {
  const sources = ["src/lib/content", "src/lib/programmatic"].flatMap((dir) =>
    readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".ts") && f !== "images.ts")
      .map((f) => read(join(dir, f))),
  );
  for (const [kind, entry] of Object.entries(TOPIC_PHOTOS)) {
    assert.ok(sources.some((text) => text.includes(`"${entry.key}"`)), `${kind}: ${entry.key} is not used on any page`);
  }
});

test("the audited page types take a 16:9 photograph as og:image, in ca, es and en", () => {
  const paths: [(typeof LOCALES)[number], string, keyof typeof TOPIC_PHOTOS][] = [];
  for (const locale of LOCALES) {
    paths.push([locale, `/${locale}/`, "city"], [locale, sectionPath("news", locale), "street"], [locale, calculatorsHubPath(locale), "city"]);
    for (const id of CALCULATOR_IDS) paths.push([locale, calcPath(id, locale), CALCULATOR_TOPIC[id]]);
    paths.push([locale, pvpcPath(locale, "today"), "city"], [locale, pvpcPath(locale, "tomorrow"), "city"]);
    paths.push([locale, rodaliesHubPath(locale), "trains"], [locale, linePath(locale, LINE_IDS[0]), "trains"]);
    paths.push([locale, fuelHubPath(locale), "traffic"], [locale, spainHubPath(locale), "traffic"]);
  }
  paths.push(["es", fuelPath("es", "city", "barcelona"), "traffic"], ["ca", fuelPath("ca", "province", "girona"), "traffic"]);
  for (const [locale, path, kind] of paths) {
    assert.equal(topicPhotoKind(path), kind, path);
    const og = ogImage(locale, path);
    assert.match(og.url, new RegExp(`/img/16x9/${TOPIC_PHOTOS[kind].key}\\.jpg$`), path);
    assert.ok(og.width >= DISCOVER_MIN_WIDTH && og.width * 9 === og.height * 16, `${path}: ${og.width}x${og.height}`);
    assert.ok(topicPhoto(path, locale), path);
  }
});

test("a page with an image of its own keeps it; any other page gets the brand card in 16:9", () => {
  const own = buildMetadata({ locale: "ca", path: "/ca/", title: "t", image: { url: "/img/16x9/trains-hero.jpg", width: 1920, height: 1080 } });
  assert.match((own.openGraph?.images as { url: string }[])[0]!.url, /trains-hero\.jpg$/);
  const card = ogImage("es", "/es/guias/no-image/");
  assert.match(card.url, /\/social-card-wide\.png$/);
  assert.deepEqual([card.width, card.height], [1200, 675]);
  assert.equal(SHARE_CARD.width * 9, SHARE_CARD.height * 16);
  assert.equal(topicPhotoKind("/ca/festius/barcelona/"), null);
  assert.equal(topicPhotoKind(sectionPath("guides", "ca")), null);
  assert.match(read("src/app/social-card-wide.png/route.tsx"), /socialCardResponse\(\{ width: SHARE_CARD\.width, height: SHARE_CARD\.height \}\)/);
});

test("each page shows its topic photograph with the credit, and the ImageObject goes with it", () => {
  assert.match(read("src/components/TopicPhoto.tsx"), /<PlacePhoto photo=\{photo\} locale=\{locale\} \/>[\s\S]*photoImageObject\(photo, path\)/);
  assert.match(read("src/components/programmatic/calculators/MoreCalculators.tsx"), /<TopicPhoto path=\{calcPath\(current, locale\)\} locale=\{locale\} \/>/);
  for (const file of [
    "src/app/(public)/[locale]/page.tsx",
    "src/app/(public)/[locale]/[...slug]/page.tsx",
    "src/components/programmatic/calculators/CalculatorsHub.tsx",
    "src/components/programmatic/pvpc/PvpcPage.tsx",
    "src/components/programmatic/rodalies/HubPage.tsx",
    "src/components/programmatic/rodalies/LinePage.tsx",
    "src/components/programmatic/fuel/FuelHubPage.tsx",
    "src/components/programmatic/fuel/FuelPlacePage.tsx",
    "src/components/programmatic/fuel/SpainPages.tsx",
  ]) {
    assert.match(read(file), /<TopicPhoto path=/, file);
  }
});

/* ---- 3. authorship -------------------------------------------------------- */

test("the byline's date phrase in ca, es and en", () => {
  assert.equal(reviewedPhrase("2026-10-30", "ca"), "revisat el 30 d'octubre de 2026");
  assert.equal(reviewedPhrase("2026-11-01", "ca"), "revisat l'1 de novembre de 2026");
  assert.equal(reviewedPhrase("2026-10-30", "es"), "revisado el 30 de octubre de 2026");
  assert.equal(reviewedPhrase("2026-10-30", "en"), "reviewed on 30 October 2026");
});

test("WebPage node: author always; reviewedBy and lastReviewed only with a tracked date", () => {
  const dated = authoredPageNode({ path: "/ca/festius/barcelona/", name: "Festius", locale: "ca", reviewedOn: "2026-10-30", photo: true });
  const author = dated.author as { "@id": string; name: string; url: string };
  assert.equal(author["@id"], SITE_AUTHOR_NODE_ID);
  assert.equal(author.name, "Martí Aguilera");
  assert.match(author.url, /\/ca\/autors\/marti-aguilera\/$/);
  assert.deepEqual(dated.reviewedBy, dated.author);
  assert.equal(dated.lastReviewed, "2026-10-30");
  assert.match((dated.primaryImageOfPage as { "@id": string })["@id"], /\/ca\/festius\/barcelona\/#photo$/);
  const undated = authoredPageNode({ path: "/es/precio-luz/", name: "Precio de la luz", locale: "es" });
  assert.ok(undated.author);
  assert.equal("reviewedBy" in undated, false);
  assert.equal("lastReviewed" in undated, false);
  assert.equal("primaryImageOfPage" in undated, false);
});

/** Every `<PageByline … />` in a file, as its attribute text. */
function bylines(file: string): string[] {
  return [...read(file).matchAll(/<PageByline ([^>]*?)\/>/g)].map((m) => m[1]!);
}

test("every calculator page signs its header, dated by the rules date it already prints", () => {
  const dir = "src/components/programmatic";
  const files = readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".tsx") && /<h1 className="ci-measure">\{meta\.h1\}<\/h1>/.test(read(join(dir, f))) && /<MoreCalculators|GiftTaxBody|RegionalInheritanceTaxBody/.test(f + read(join(dir, f))))
    .map((f) => join(dir, f));
  assert.ok(files.length >= 32, `only ${files.length} calculator templates`);
  for (const file of files) {
    const found = bylines(file);
    assert.equal(found.length, 1, file);
    // The IPC page prints only automatic reading times: the name alone.
    if (file.endsWith("ipc/IpcPage.tsx")) assert.doesNotMatch(found[0]!, /reviewedOn/);
    else assert.match(found[0]!, /reviewedOn=\{(?:[A-Z0-9_]+|amountsRead|S\.asOf)\}/, file);
  }
});

test("holidays and live pages: byline in every template, dates only from the page's own read or check day", () => {
  const expected: [string, RegExp | null][] = [
    ["src/components/programmatic/holidays/HubPage.tsx", /reviewedOn=\{holidayDataDate\(\)\}/],
    ["src/components/programmatic/holidays/EnglishHubPage.tsx", /reviewedOn=\{holidayDataDate\(\)\}/],
    ["src/components/programmatic/holidays/MunicipalityPage.tsx", /reviewedOn=\{holidayDataDate\(\)\}/],
    ["src/components/programmatic/holidays/EnglishTownPage.tsx", /reviewedOn=\{holidayDataDate\(\)\}/],
    ["src/components/programmatic/holidays/ComarcaPage.tsx", /reviewedOn=\{holidayDataDate\(\)\}/],
    ["src/components/programmatic/holidays/DatePage.tsx", /reviewedOn=\{datePageDataDate\(iso\)\}/],
    ["src/components/programmatic/holidays/UnlistedTownPage.tsx", /reviewedOn=\{unlistedTownDataDate\(u\)\}/],
    ["src/components/programmatic/rodalies/HubPage.tsx", /reviewedOn=\{SNAPSHOT\.readOn\}/],
    ["src/components/programmatic/rodalies/LinePage.tsx", /reviewedOn=\{OFFICIAL_VERIFIED\}/],
    ["src/components/programmatic/butane/ButanePage.tsx", /reviewedOn=\{BUTANE_CHECKED\}/],
    // Live readings only, no human check day: the name alone.
    ["src/components/programmatic/pvpc/PvpcPage.tsx", null],
    ["src/components/programmatic/fuel/FuelHubPage.tsx", null],
    ["src/components/programmatic/fuel/FuelPlacePage.tsx", null],
    ["src/components/programmatic/fuel/SpainPages.tsx", null],
  ];
  for (const [file, date] of expected) {
    const found = bylines(file);
    assert.ok(found.length >= 1, file);
    for (const attrs of found) {
      if (date) assert.match(attrs, date, file);
      else assert.doesNotMatch(attrs, /reviewedOn/, file);
    }
  }
});

test("no byline anywhere carries a date literal", () => {
  const dirs = ["src/components", "src/app"];
  for (const dir of dirs) {
    for (const f of readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" }).filter((x) => x.endsWith(".tsx"))) {
      for (const attrs of bylines(join(dir, f))) assert.doesNotMatch(attrs, /reviewedOn=\{?["'`]/, `${dir}/${f}`);
    }
  }
});

test("a holiday town: the byline's review day is the Dataset dateModified and the sitemap lastmod", () => {
  const m = municipalityBySlug("girona")!;
  const dataset = municipalityDataset(m, "ca")!;
  assert.equal(dataset.dateModified, holidayDataDate());
  const node = authoredPageNode({ path: municipalityPath("ca", m.slug), name: "x", locale: "ca", reviewedOn: holidayDataDate() });
  assert.equal(node.lastReviewed, dataset.dateModified);
});

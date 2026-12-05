import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

// Absolute URLs and robots directives are built for production only (as in discover-news.test.ts).
process.env.VERCEL_ENV = "production";
process.env.NEXT_PUBLIC_ALLOW_INDEXING = "true";
delete process.env.DATABASE_URL;

const article = await import("../src/lib/news/article.ts");
const hubLine = await import("../src/lib/news/hub-line.ts");
const engine = await import("../src/lib/news/engine.ts");
const { checkDraft, draftSummary, photoReuse } = await import("../src/lib/news/validate.ts");
const { articleSchema } = await import("../src/lib/seo/jsonld.ts");
const { inNewsSitemap } = await import("../src/lib/seo/news-cycle.ts");
const { newsIndexTranslations } = await import("../src/lib/seo/news-section.ts");
const { buildMetadata } = await import("../src/lib/seo/metadata.ts");
const { newsDraftSchema } = await import("../src/lib/news/draft.ts");

import type { B2UnkeyedArticle } from "../src/lib/content/batch02/shared.ts";
import type { EntryDetail } from "../src/lib/content/types.ts";
import type { NewsDraft } from "../src/lib/news/draft.ts";
import type { Ledger, LedgerItem } from "../src/lib/news/ledger.ts";

/**
 * Lot 46C (4 Dec 2026): the Discover / Top Stories audit of the live news
 * pieces. What it fixed: articleSection in NewsArticle, the hub linked on the
 * first screen of a piece, the news sitemap limited to NewsArticle pages, the
 * news index's hreflang limited to its indexable editions, og:locale:alternate
 * limited to real editions, the fairs hub's "Notícies recents" line, and the
 * photograph reuse warning.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");
const DRAFT = newsDraftSchema.parse(JSON.parse(read("drafts/news/que-obre-8-desembre-2026-barcelona.json"))) as NewsDraft;
const NOW = new Date("2026-12-04T12:00:00+01:00");

function newsEntry(overrides: Partial<EntryDetail> = {}): EntryDetail {
  const a = article.draftToArticle(DRAFT, { publishedAt: "2026-12-04T09:31:17.525Z", corrections: [] });
  const ca = a.editions.ca!;
  return {
    entryId: "e1",
    translationId: "t1",
    type: "news",
    locale: "ca",
    title: ca.title,
    path: ca.path,
    href: `/ca/${ca.path}/`,
    excerpt: ca.excerpt,
    hero: null,
    publishedAt: new Date("2026-12-04T09:31:17.525Z"),
    updatedAt: new Date("2026-12-04T09:31:17.525Z"),
    lastVerifiedAt: new Date("2026-12-04T09:31:17.525Z"),
    readingMinutes: 2,
    category: { id: "c1", key: "public-services", section: "news", name: "Serveis públics", slug: "serveis-publics", description: null },
    authorName: null,
    isFeatured: false,
    key: a.entryKey,
    status: "published",
    body: ca.blocks,
    noindex: false,
    canonicalUrl: null,
    seoTitle: ca.seoTitle,
    seoDescription: ca.seoDescription,
    og: null,
    author: null,
    tags: [],
    categories: [],
    sources: [],
    related: [],
    translations: {},
    place: null,
    event: null,
    route: null,
    isDemo: false,
    breadcrumbs: [],
    ...overrides,
  } as EntryDetail;
}

test("NewsArticle names its section (the category printed above the H1); an Article does not get one", () => {
  const json = articleSchema(newsEntry()) as Record<string, unknown>;
  assert.equal(json["@type"], "NewsArticle");
  assert.equal(json.articleSection, "Serveis públics");
  assert.equal(json.isAccessibleForFree, true);
  assert.equal(json.inLanguage, "ca");
  const guide = articleSchema(newsEntry({ type: "guide", key: "guide-barcelona-metro-hours" })) as Record<string, unknown>;
  assert.equal(guide["@type"], "Article");
  assert.equal(guide.articleSection, undefined);
  assert.equal((articleSchema(newsEntry({ category: null })) as Record<string, unknown>).articleSection, undefined);
});

test("a piece's hub is read back from its body and shown under the byline with the hub's own name", () => {
  const link = hubLine.newsHubLink(newsEntry().body, "ca");
  assert.deepEqual(link, { label: DRAFT.hubLabel!.ca, href: "/ca/festius/dia/8-desembre-2026/" });
  assert.equal(hubLine.newsHubTopLine("ca", link!), `**Guia completa:** [${DRAFT.hubLabel!.ca}](/ca/festius/dia/8-desembre-2026/)`);
  // Spanish edition: its own hub and label.
  const es = article.editionBlocks(DRAFT, "es", []);
  assert.equal(hubLine.newsHubLink(es, "es")?.href, "/es/festivos/dia/8-diciembre-2026/");
  // No hubLabel: the generic label alone, capitalised, never "Guia completa: la guia completa".
  const generic = article.editionBlocks({ ...DRAFT, hubLabel: undefined }, "ca", []);
  const g = hubLine.newsHubLink(generic, "ca")!;
  assert.equal(hubLine.newsHubTopLine("ca", g), "[La guia completa, actualitzada](/ca/festius/dia/8-desembre-2026/)");
  // A body without the closing line (an older piece): nothing.
  assert.equal(hubLine.newsHubLink([{ type: "paragraph", text: "Res." }] as never, "ca"), null);
  // The article template renders it for news pieces.
  const tpl = read("src/components/pages/EntryArticle.tsx");
  assert.match(tpl, /newsHubTopLine\(locale, newsHub\)/);
});

test("the Christmas fairs hub prints the 'Notícies recents' line (it has no PageByline)", () => {
  const tpl = read("src/components/programmatic/christmas-fairs/HubPage.tsx");
  assert.match(tpl, /<RecentNews locale=\{locale\} path=\{fairsHubPath\(locale\)\}/);
});

test("news sitemap: only NewsArticle pages, never an evergreen guide or a noindex page", () => {
  const never = () => false;
  assert.equal(inNewsSitemap({ type: "news", key: "news-x", locale: "ca", path: "actualitat/x" }, never), true);
  assert.equal(inNewsSitemap({ type: "guide", key: "guide-what-changes-1-january", locale: "ca", path: "guies/que-canvia-1-gener-catalunya" }, never), false);
  assert.equal(inNewsSitemap({ type: "guide", key: "guide-strikes-catalonia-today", locale: "ca", path: "guies/vaga-avui-catalunya" }, never), true);
  assert.equal(inNewsSitemap({ type: "news", key: "news-x", locale: "ca", path: "actualitat/x" }, (p) => p === "/ca/actualitat/x/"), false);
  assert.match(read("src/app/news-sitemap.xml/route.ts"), /rows\.filter\(\(row\) => inNewsSitemap\(/);
});

test("news index hreflang: only the indexable editions; the noindex English index is never an alternate or x-default", () => {
  const all = { ca: "/ca/actualitat/", es: "/es/actualidad/", en: "/en/news/" };
  const cluster = newsIndexTranslations(all, { ca: true, es: true, en: false });
  assert.deepEqual(cluster, { ca: "/ca/actualitat/", es: "/es/actualidad/" });
  const meta = buildMetadata({ locale: "ca", path: "/ca/actualitat/", title: "Actualitat", translations: cluster });
  const languages = meta.alternates?.languages as Record<string, string>;
  assert.equal(languages.en, undefined);
  assert.equal(languages["x-default"], "https://www.catalunyainfo.com/ca/actualitat/");
  assert.equal(languages.es, "https://www.catalunyainfo.com/es/actualidad/");
  // The sitemap entry follows the same rule.
  const sitemap = read("src/app/sitemap.ts");
  assert.match(sitemap, /listedHubEditions\(translateSystemPath\(path, locale\), populatedHubs\)/);
  assert.match(read("src/app/(public)/[locale]/[...slug]/page.tsx"), /newsIndexTranslations\(allTranslations, newsIndexable\)/);
});

test("og:locale:alternate lists only the languages the page exists in", () => {
  const piece = buildMetadata({
    locale: "ca",
    path: "/ca/actualitat/que-obre-8-desembre-2026-barcelona/",
    title: "Què obre",
    translations: { ca: "/ca/actualitat/que-obre-8-desembre-2026-barcelona/", es: "/es/actualidad/que-abre-8-diciembre-2026-barcelona/" },
    type: "article",
  });
  assert.deepEqual((piece.openGraph as { alternateLocale?: string[] }).alternateLocale, ["es_ES"]);
  const three = buildMetadata({ locale: "es", path: "/es/", title: "Inicio", translations: { ca: "/ca/", es: "/es/", en: "/en/" } });
  assert.deepEqual((three.openGraph as { alternateLocale?: string[] }).alternateLocale, ["ca_ES", "en_GB"]);
});

function item(id: string, image: string | undefined, publishedAt: string, extra: Partial<LedgerItem> = {}): LedgerItem {
  return { id, entryKey: `news-${id}`, publishedAt, updatedAt: publishedAt, fingerprint: "x", hrefs: {}, titles: {}, hubs: {}, corrections: [], ...(image ? { image } : {}), ...extra };
}

test("photograph reuse: a photo of a piece of the last 7 days, or of a pending draft, is flagged; older or withdrawn ones are not", async () => {
  const key = "botigues-llums-nadal-barcelona";
  const ledger: Ledger = {
    version: 1,
    items: [
      item("programa-nadal", key, "2026-12-04T10:15:19.446Z"),
      item("vell", key, "2026-11-20T10:00:00Z"),
      item("retirat", key, "2026-12-03T10:00:00Z", { withdrawnAt: "2026-12-03T12:00:00Z" }),
      // Published before the ledger kept images: known through its draft.
      item("marato", undefined, "2026-12-04T18:50:36.815Z"),
    ],
  };
  const otherDrafts = [
    { id: "marato", hrefs: {}, image: `/img/16x9/${key}.jpg` },
    { id: "pendent", hrefs: {}, image: `/img/16x9/${key}.jpg` },
    { id: "vell", hrefs: {}, image: `/img/16x9/${key}.jpg` },
    { id: "altre", hrefs: {}, image: "/img/16x9/trains-hero.jpg" },
  ];
  assert.deepEqual(photoReuse("nova", key, { now: NOW, ledger, otherDrafts }), ["marato", "pendent", "programa-nadal"]);
  assert.deepEqual(photoReuse("programa-nadal", key, { now: NOW, ledger, otherDrafts: [] }), []);
  // In the check: a warning (the owner decides), never an error; the summary says what the photo shows.
  const draft = { ...DRAFT, id: "nova", image: `/img/16x9/${key}.jpg` };
  const result = await checkDraft(draft, { now: NOW, ledger, otherDrafts, hubExists: async () => true, pathState: async () => "free" });
  assert.ok(result.warnings.some((w) => /also the photograph of "programa-nadal"/.test(w)), result.warnings.join("\n"));
  assert.ok(!result.errors.some((e) => /photograph of/.test(e)));
  assert.match(draftSummary(result), /Imatge: \/img\/16x9\/botigues-llums-nadal-barcelona\.jpg \(Entrada del mercat de la Boqueria/);
});

test("publish records the photograph in the ledger, so the endpoint's check sees it too", async () => {
  let ledger: Ledger = { version: 1, items: [] };
  const out = await engine.publishNews(DRAFT.id, {
    now: () => NOW,
    readDraft: async () => structuredClone(DRAFT),
    readLedger: async () => structuredClone(ledger),
    writeLedger: async (next) => {
      ledger = structuredClone(next);
    },
    check: (raw, l, id) => checkDraft(raw, { now: NOW, ledger: l, expectedId: id, hubExists: async () => true, pathState: async () => "free" }),
    publish: async (a: B2UnkeyedArticle) => ({ publishedAt: a.publishedAt }),
  });
  assert.equal(out.ok, true, out.errors.join("\n"));
  assert.equal(ledger.items[0]?.image, "mercats-boqueria-rotol");
});

test("every photograph in the runbook's approved table is a licensed 16:9 crop of 1,200 px or more", async () => {
  const { servableCrop } = await import("../src/lib/seo/discover-images.ts");
  const runbook = read("docs/NEWS_RUNBOOK.md");
  const table = runbook.slice(runbook.indexOf("Approved photographs by topic"), runbook.indexOf("Not covered yet"));
  const keys = [...table.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]!).filter((k) => !k.includes("<"));
  assert.ok(keys.length >= 30, `${keys.length} keys`);
  for (const key of keys) assert.ok(servableCrop("16x9", `${key}.jpg`), `${key} is not servable`);
});

test("lot 47B: every news piece says, under its byline, that the founder approves it (and nothing more)", () => {
  assert.equal(hubLine.NEWS_APPROVAL_NOTE.ca, "Cada notícia l'aprova el fundador abans de publicar-se.");
  assert.equal(hubLine.NEWS_APPROVAL_NOTE.es, "Cada noticia la aprueba el fundador antes de publicarse.");
  assert.equal(hubLine.NEWS_APPROVAL_NOTE.en, "Every news story is approved by the founder before it is published.");
  for (const line of Object.values(hubLine.NEWS_APPROVAL_NOTE)) assert.doesNotMatch(line, /hum[àa]|human|revis|review/i);
  const tpl = read("src/components/pages/EntryArticle.tsx");
  // Only on the news engine's pieces (type "news"), right after the byline and before the hub line.
  const branch = tpl.slice(tpl.indexOf('{entry.type === "news" ? ('), tpl.indexOf("<RecentNews locale={locale} path={entry.href}"));
  assert.match(branch, /NEWS_APPROVAL_NOTE\[locale\]/);
  assert.ok(branch.indexOf("NEWS_APPROVAL_NOTE[locale]") < branch.indexOf("newsHubTopLine(locale, newsHub)"));
  assert.equal(tpl.match(/NEWS_APPROVAL_NOTE\[locale\]/g)?.length, 1);
});

test("lot 47B: the new news photographs are licensed, credited 16:9 crops of 1,200 px or more", async () => {
  const { servableCrop } = await import("../src/lib/seo/discover-images.ts");
  const { IMAGE_BY_KEY } = await import("../src/lib/content/images.ts");
  for (const key of [
    "pessebre-vivent-corbera-maria-josep",
    "marato-tv3-seu-sant-joan-despi",
    "transit-ap7-vilafranca-penedes-cua",
    "loteria-nadal-cua-madrid",
    "salut-cuap-granollers",
  ]) {
    const image = IMAGE_BY_KEY.get(key);
    assert.ok(image?.credit && image.creditUrl?.startsWith("https://commons.wikimedia.org/wiki/File:") && image.license, `${key} credit`);
    const found = servableCrop("16x9", `${key}.jpg`);
    assert.ok(found && found.crop.width >= 1200, `${key} not servable at 16:9`);
  }
  for (const [file, key] of [
    ["pessebres-vivents-pont-5-8-desembre-2026", "pessebre-vivent-corbera-maria-josep"],
    ["marato-3cat-2026-13-desembre-com-donar", "marato-tv3-seu-sant-joan-despi"],
    ["transit-pont-desembre-2026-operacio-sortida", "transit-ap7-vilafranca-penedes-cua"],
  ]) {
    assert.equal(JSON.parse(read(`drafts/news/${file}.json`)).image, `/img/16x9/${key}.jpg`);
  }
});

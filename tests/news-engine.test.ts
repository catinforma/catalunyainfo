import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

// Absolute URLs and robots directives are built for production only (as in discover-news.test.ts).
process.env.VERCEL_ENV = "production";
process.env.NEXT_PUBLIC_ALLOW_INDEXING = "true";
delete process.env.DATABASE_URL;

const { bodySchema } = await import("../src/lib/content/blocks.ts");
const { IMAGES } = await import("../src/lib/content/images.ts");
const article = await import("../src/lib/news/article.ts");
const draftMod = await import("../src/lib/news/draft.ts");
const engine = await import("../src/lib/news/engine.ts");
const ledgerMod = await import("../src/lib/news/ledger.ts");
const hubLine = await import("../src/lib/news/hub-line.ts");
const { isOfficialSourceUrl } = await import("../src/lib/news/official-hosts.ts");
const { checkDraft, draftSummary } = await import("../src/lib/news/validate.ts");
const { buildNewsSitemap } = await import("../src/lib/seo/feeds.ts");
const { articleSchema } = await import("../src/lib/seo/jsonld.ts");
const { isNewsArticle } = await import("../src/lib/seo/news-cycle.ts");
const { strikeNewsItem } = await import("../src/lib/content/batch02/strike-news.ts");

import type { B2UnkeyedArticle } from "../src/lib/content/batch02/shared.ts";
import type { EntryDetail } from "../src/lib/content/types.ts";
import type { NewsDraft } from "../src/lib/news/draft.ts";
import type { Ledger } from "../src/lib/news/ledger.ts";
import type { CheckDeps } from "../src/lib/news/validate.ts";

/**
 * The service-news engine (lot 38A, 3 Dec 2026): the draft validator, the
 * publish/withdraw logic with the store mocked, the hubs' line, the news
 * sitemap window and the NewsArticle markup of a published piece. Nothing
 * here touches the network or a database.
 */

const NOW = new Date("2026-12-03T10:00:00+01:00");
const IMAGE_KEY = "horaris-metro-catalunya-l1";
const UNLICENSED = IMAGES.find((image) => !image.license)!;

function fixture(overrides: Partial<NewsDraft> = {}): NewsDraft {
  return {
    id: "l2-metro-15-desembre",
    hub: { ca: "/ca/guies/vaga-avui-catalunya/", es: "/es/guias/huelga-hoy-cataluna/" },
    // The hub's name for its links (validate.ts warns without it since lot 46C).
    hubLabel: { ca: "Vaga avui a Catalunya", es: "Huelga hoy en Cataluña" },
    image: `/img/16x9/${IMAGE_KEY}.jpg`,
    sources: [{ url: "https://www.tmb.cat/ca/noticies", publisher: "TMB", quote: "Servei de metro alterat a la L2", readAt: "2026-12-03" }],
    ca: {
      title: "La L2 del metro de Barcelona tanca tres estacions el 15 de desembre",
      seoTitle: "L2 del metro: estacions tancades el 15 de desembre",
      description: "TMB tanca tres estacions de la L2 el 15 de desembre per obres: quines són, en quin horari i quins autobusos fan el recorregut.",
      lead: "TMB tanca tres estacions de la L2 del metro de Barcelona el dimarts 15 de desembre per obres de manteniment.",
      body: "Les estacions afectades són tres, segons l'avís de l'operador.\n\n## Alternatives\n\n- Bus V15\n- Bus H12\n\nEl detall és a la [pàgina de TMB](https://www.tmb.cat/ca/noticies) i a la [guia del dia](/ca/guies/vaga-avui-catalunya/).",
      slug: "l2-metro-barcelona-tanca-estacions-15-desembre",
    },
    es: {
      title: "La L2 del metro de Barcelona cierra tres estaciones el 15 de diciembre",
      seoTitle: "L2 del metro: estaciones cerradas el 15 de diciembre",
      description: "TMB cierra tres estaciones de la L2 el 15 de diciembre por obras: cuáles son, en qué horario y qué autobuses hacen el recorrido.",
      lead: "TMB cierra tres estaciones de la L2 del metro de Barcelona el martes 15 de diciembre por obras de mantenimiento.",
      body: "Las estaciones afectadas son tres, según el aviso del operador.\n\n## Alternativas\n\n- Bus V15\n- Bus H12\n\nEl detalle está en la [página de TMB](https://www.tmb.cat/es/noticias) y en la [guía del día](/es/guias/huelga-hoy-cataluna/).",
      slug: "l2-metro-barcelona-cierra-estaciones-15-diciembre",
    },
    ...overrides,
  };
}

const EMPTY: Ledger = { version: 1, items: [] };

function deps(overrides: Partial<CheckDeps> = {}): CheckDeps {
  return { now: NOW, ledger: EMPTY, hubExists: async () => true, pathState: async () => "free", ...overrides };
}

async function errorsOf(draft: unknown, d: Partial<CheckDeps> = {}): Promise<string[]> {
  return (await checkDraft(draft, deps(d))).errors;
}

/* -------------------------------------------------------------------------- */
/* Validator                                                                  */
/* -------------------------------------------------------------------------- */

test("a good draft passes, as a new piece, and the summary carries titles, lead and sources", async () => {
  const result = await checkDraft(fixture(), deps({ expectedId: "l2-metro-15-desembre" }));
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.kind, "new");
  const summary = draftSummary(result);
  assert.match(summary, /\[ca\] La L2 del metro/);
  assert.match(summary, /\[es\] La L2 del metro/);
  assert.match(summary, /Entradeta: TMB tanca/);
  assert.match(summary, /TMB \(llegida 2026-12-03\): https:\/\/www\.tmb\.cat/);
  assert.match(summary, /CHECK: OK/);
});

test("schema: a missing field or a missing es edition is refused before anything else", async () => {
  const { es: _es, ...noEs } = fixture();
  assert.ok((await errorsOf(noEs)).some((e) => e.startsWith("schema: es")));
  assert.ok((await errorsOf({ ...fixture(), sources: [] })).some((e) => e.startsWith("schema: sources")));
});

test("headline rule, lengths, exclamation marks, emoji and hype words", async () => {
  const f = fixture();
  assert.ok((await errorsOf({ ...f, ca: { ...f.ca, title: "Increïble: la L2 tanca tres estacions el 15 de desembre" } })).some((e) => /ca\.title fails the headline rule: hype/.test(e)));
  assert.ok((await errorsOf({ ...f, ca: { ...f.ca, title: "La línia groga tanca tres estacions per obres" } })).some((e) => /no date or place/.test(e)));
  assert.ok((await errorsOf({ ...f, es: { ...f.es, seoTitle: "La L2 del metro de Barcelona cierra tres estaciones el 15 de diciembre" } })).some((e) => /es\.seoTitle: \d+ characters, at most 60/.test(e)));
  assert.ok((await errorsOf({ ...f, ca: { ...f.ca, description: "Massa curta." } })).some((e) => /ca\.description: \d+ characters, at least 70/.test(e)));
  assert.ok((await errorsOf({ ...f, ca: { ...f.ca, body: `${f.ca.body} Compte!` } })).some((e) => e === "ca.body: no exclamation marks"));
  assert.ok((await errorsOf({ ...f, ca: { ...f.ca, lead: `${f.ca.lead} 🚇` } })).some((e) => e === "ca.lead: no emoji"));
  assert.ok((await errorsOf({ ...f, es: { ...f.es, description: `Descubre qué estaciones cierra TMB el 15 de diciembre por obras y qué buses hacen el recorrido.` } })).some((e) => /es\.description: hype words \(descubre\)/.test(e)));
});

test("body: no HTML, no images, no H1, links only to own-language pages or official sources", async () => {
  const f = fixture();
  const withBody = (body: string) => ({ ...f, ca: { ...f.ca, body: `${f.ca.body}\n\n${body}` } });
  assert.ok((await errorsOf(withBody("<b>Avís</b> important per als usuaris del metro."))).some((e) => /raw HTML/.test(e)));
  assert.ok((await errorsOf(withBody("![foto](/images/x.webp)"))).some((e) => /images in the body/.test(e)));
  assert.ok((await errorsOf(withBody("# Un altre títol"))).some((e) => /H1/.test(e)));
  assert.ok((await errorsOf(withBody("Ho diu [un diari](https://www.example.com/noticia)."))).some((e) => /not.*official source/.test(e)));
  assert.ok((await errorsOf(withBody("Ho diu [la guia](/es/guias/huelga-hoy-cataluna/)."))).some((e) => /neither a \/ca\/ page/.test(e)));
});

test("markdown body becomes valid blocks: paragraphs, headings, lists", () => {
  const parsed = article.markdownToBlocks("Primer paràgraf\ncontinua.\n\n## Secció\n\n- a\n- b\n\n1. u\n2. dos\n\n### Sub\nText sota.");
  assert.deepEqual(parsed.problems, []);
  assert.deepEqual(
    parsed.blocks.map((b) => b.type),
    ["paragraph", "heading", "list", "list", "heading", "paragraph"],
  );
  assert.equal((parsed.blocks[0] as { text: string }).text, "Primer paràgraf continua.");
  assert.equal((parsed.blocks[3] as { ordered: boolean }).ordered, true);
  assert.ok(bodySchema.safeParse(parsed.blocks).success);
});

test("sources: at least one official https page, a quote and a read date that is not in the future", async () => {
  const f = fixture();
  assert.ok((await errorsOf({ ...f, sources: [{ ...f.sources[0]!, url: "https://www.lavanguardia.com/local/barcelona" }] })).some((e) => /at least one must be an official/.test(e)));
  assert.ok((await errorsOf({ ...f, sources: [{ ...f.sources[0]!, readAt: "2026-12-05" }] })).some((e) => /in the future/.test(e)));
  assert.ok((await errorsOf({ ...f, sources: [{ ...f.sources[0]!, quote: "curt" }] })).some((e) => /quote: \d+ characters, at least/.test(e)));
  const old = await checkDraft({ ...f, sources: [{ ...f.sources[0]!, readAt: "2026-11-25" }] }, deps());
  assert.ok(old.ok && old.warnings.some((w) => /re-read it/.test(w)));
  for (const url of ["https://dogc.gencat.cat/ca/document-del-dogc/", "https://www.boe.es/diario_boe/", "https://www.aemet.es/ca/", "https://www.meteo.cat/", "https://www.renfe.com/es/es/", "https://www.tmb.cat/ca/"]) {
    assert.ok(isOfficialSourceUrl(url), url);
  }
  for (const url of ["http://www.boe.es/", "https://www.elperiodico.com/", "https://boe.es.example.com/"]) assert.ok(!isOfficialSourceUrl(url), url);
});

test("image: a licensed manifest photograph with a 16:9 crop of 1,200 px or more", async () => {
  assert.equal(draftMod.draftImageKey(`/img/16x9/${IMAGE_KEY}.jpg`), IMAGE_KEY);
  assert.equal(draftMod.draftImageKey(`/images/${IMAGE_KEY}.webp`), IMAGE_KEY);
  assert.ok((await errorsOf(fixture({ image: "/img/16x9/no-such-photo.jpg" }))).some((e) => /not a licensed manifest photograph/.test(e)));
  assert.ok((await errorsOf(fixture({ image: `/img/16x9/${UNLICENSED.key}.jpg` }))).some((e) => /not a licensed manifest photograph/.test(e)));
  assert.ok((await errorsOf(fixture({ image: "/img/4x3/x.jpg" }))).some((e) => /write it as \/img\/16x9/.test(e)));
});

test("hubs: same language, existing, not a news page; every edition has one", async () => {
  const f = fixture();
  assert.ok((await errorsOf({ ...f, hub: { ...f.hub, ca: "/es/guias/huelga-hoy-cataluna/" } })).some((e) => /must be a \/ca\/ page/.test(e)));
  assert.ok((await errorsOf(f, { hubExists: async (path) => !path.startsWith("/es/") })).some((e) => /hub\.es: .* does not answer 200/.test(e)));
  assert.ok((await errorsOf({ ...f, hub: { ...f.hub, ca: "/ca/actualitat/una-altra/" } })).some((e) => /is a news page/.test(e)));
  const en = { ...f.ca, title: "Barcelona metro L2 closes three stations on December 15", seoTitle: "Barcelona L2: stations closed on December 15", slug: "barcelona-metro-l2-stations-closed-december-15" };
  assert.ok((await errorsOf({ ...f, en })).some((e) => /the en edition needs a en hub/.test(e)));
  const offline = await checkDraft(f, deps({ hubExists: async () => null, pathState: async () => "unknown" }));
  assert.ok(offline.ok && offline.warnings.length === 4, offline.warnings.join("\n"));
});

test("slugs: free on the site, not another piece's or draft's, never changed after publication", async () => {
  const f = fixture();
  const caHref = article.newsHref("ca", f.ca.slug);
  assert.ok((await errorsOf(f, { pathState: async (locale) => (locale === "ca" ? "taken" : "free") })).some((e) => /already exists on the site/.test(e)));
  assert.ok((await errorsOf(f, { otherDrafts: [{ id: "una-altra", hrefs: { ca: caHref } }] })).some((e) => /also the draft "una-altra"/.test(e)));
  const published = await publishOnce(f);
  const ledger = published.ledger;
  assert.ok((await errorsOf({ ...f, id: "copia-de-la-l2" }, { ledger })).some((e) => /already the piece "l2-metro-15-desembre"/.test(e)));
  assert.ok((await errorsOf({ ...f, ca: { ...f.ca, slug: "l2-nou-slug-15-desembre" }, corrections: [{ ca: "Canvi.", es: "Cambio." }] }, { ledger })).some((e) => /a slug never changes/.test(e)));
});

/* -------------------------------------------------------------------------- */
/* Publish, correct, withdraw (store mocked)                                  */
/* -------------------------------------------------------------------------- */

interface Harness {
  ledger: Ledger;
  published: B2UnkeyedArticle[];
  drafts: Map<string, unknown>;
  now: Date;
}

function harness(start: Ledger = EMPTY): Harness & { engineDeps: Parameters<typeof engine.publishNews>[1] } {
  const h: Harness = { ledger: start, published: [], drafts: new Map(), now: NOW };
  return Object.assign(h, {
    engineDeps: {
      now: () => h.now,
      readDraft: async (id: string) => {
        if (!h.drafts.has(id)) throw new Error("ENOENT");
        return structuredClone(h.drafts.get(id));
      },
      readLedger: async () => h.ledger,
      writeLedger: async (next: Ledger) => {
        h.ledger = structuredClone(next);
      },
      check: (raw: unknown, ledger: Ledger, id: string) => checkDraft(raw, { ...deps({ now: h.now }), ledger, expectedId: id }),
      // The shared publisher caps the publication a minute before now (publish-article.ts).
      publish: async (a: B2UnkeyedArticle) => {
        h.published.push(structuredClone(a));
        const cap = h.now.getTime() - 60_000;
        return { publishedAt: new Date(Math.min(Date.parse(a.publishedAt), cap)).toISOString() };
      },
    },
  });
}

async function publishOnce(draft: NewsDraft) {
  const h = harness();
  h.drafts.set(draft.id, draft);
  const outcome = await engine.publishNews(draft.id, h.engineDeps);
  assert.equal(outcome.ok, true, outcome.errors.join("\n"));
  return h;
}

test("publish: a type `news` entry with its real publication instant, its hub linked, then the paths to revalidate", async () => {
  const h = harness();
  const f = fixture();
  h.drafts.set(f.id, f);
  const out = await engine.publishNews(f.id, h.engineDeps);
  assert.equal(out.ok, true, out.errors.join("\n"));
  assert.equal(out.kind, "new");
  const a = h.published[0]!;
  assert.equal(a.entryKey, "news-l2-metro-15-desembre");
  assert.equal(a.entryType, "news");
  assert.equal(a.heroKey, IMAGE_KEY);
  assert.equal(a.publishedAt, NOW.toISOString(), "the real instant, never backdated");
  assert.equal(a.editions.ca?.path, `actualitat/${f.ca.slug}`);
  assert.equal(a.editions.es.path, `actualidad/${f.es.slug}`);
  assert.equal(a.editions.en, undefined);
  assert.equal(a.editions.ca?.seoTitle, f.ca.seoTitle);
  assert.equal(a.editions.ca?.seoDescription, f.ca.description);
  const blocks = a.editions.ca!.blocks;
  assert.ok(bodySchema.safeParse(blocks).success);
  assert.deepEqual(blocks[0], { type: "paragraph", text: f.ca.lead, lead: true });
  assert.match(JSON.stringify(blocks.at(-1)), /\(\/ca\/guies\/vaga-avui-catalunya\/\)/);
  assert.ok(blocks.some((b) => b.type === "quote"));
  assert.deepEqual(a.sources.map((s) => s.url), [f.sources[0]!.url]);
  assert.equal(a.verifiedAt, "2026-12-03");

  const item = h.ledger.items[0]!;
  assert.equal(item.publishedAt, new Date(NOW.getTime() - 60_000).toISOString(), "the instant the database stored");
  assert.deepEqual(item.hubs, { ca: "/ca/guies/vaga-avui-catalunya", es: "/es/guias/huelga-hoy-cataluna" });
  assert.deepEqual(out.piecePaths, [`/ca/actualitat/${f.ca.slug}`, `/es/actualidad/${f.es.slug}`]);
  assert.ok(out.hubPaths.includes("/ca/guies/vaga-avui-catalunya"));
  assert.deepEqual(out.sectionPaths, ["/ca/actualitat", "/ca", "/es/actualidad", "/es"]);
});

test("publish is idempotent: the same draft twice writes the same entry with the same publication instant", async () => {
  const h = harness();
  const f = fixture();
  h.drafts.set(f.id, f);
  await engine.publishNews(f.id, h.engineDeps);
  const ledgerAfterFirst = structuredClone(h.ledger);
  h.now = new Date(NOW.getTime() + 2 * 60 * 60 * 1000);
  const again = await engine.publishNews(f.id, h.engineDeps);
  assert.equal(again.ok, true, again.errors.join("\n"));
  assert.equal(again.kind, "unchanged");
  assert.equal(h.published.length, 2);
  assert.equal(h.published[1]!.publishedAt, ledgerAfterFirst.items[0]!.publishedAt, "second write keeps the first instant");
  assert.deepEqual({ ...h.published[1]!, publishedAt: "" }, { ...h.published[0]!, publishedAt: "" });
  assert.deepEqual(h.ledger, ledgerAfterFirst);
});

test("never a silent edit: a changed piece needs a correction note, shown with its date, and old notes never change", async () => {
  const h = harness();
  const f = fixture();
  h.drafts.set(f.id, f);
  await engine.publishNews(f.id, h.engineDeps);
  const firstAt = h.ledger.items[0]!.publishedAt;

  const edited = { ...f, ca: { ...f.ca, body: f.ca.body.replace("tres", "quatre") } };
  h.drafts.set(f.id, edited);
  const silent = await engine.publishNews(f.id, h.engineDeps);
  assert.equal(silent.ok, false);
  assert.ok(silent.errors.some((e) => /never a silent edit/.test(e)));

  h.now = new Date("2026-12-03T14:05:00+01:00");
  const corrected = { ...edited, corrections: [{ ca: "Són quatre estacions, no tres.", es: "Son cuatro estaciones, no tres." }] };
  h.drafts.set(f.id, corrected);
  const ok = await engine.publishNews(f.id, h.engineDeps);
  assert.equal(ok.ok, true, ok.errors.join("\n"));
  assert.equal(ok.kind, "correction");
  const item = h.ledger.items[0]!;
  assert.equal(item.publishedAt, firstAt, "a correction never moves the publication");
  assert.equal(item.corrections[0]!.at, h.now.toISOString());
  const top = h.published.at(-1)!.editions.ca!.blocks[0] as { type: string; title: string; text: string };
  assert.equal(top.type, "callout");
  assert.match(top.title, /^Correcció \(3 de desembre del? 2026, 14:05/);
  assert.equal(top.text, "Són quatre estacions, no tres.");

  const rewritten = { ...corrected, corrections: [{ ca: "Una altra cosa.", es: "Otra cosa." }] };
  assert.ok((await checkDraft(rewritten, deps({ ledger: h.ledger }))).errors.some((e) => /its text never changes/.test(e)));
  assert.ok((await checkDraft({ ...corrected, corrections: [] }, deps({ ledger: h.ledger }))).errors.some((e) => /never removed/.test(e)));
  // A brand-new piece has nothing to correct.
  assert.ok((await errorsOf({ ...fixture(), corrections: [{ ca: "x", es: "y" }] })).some((e) => /nothing to correct/.test(e)));
});

test("withdraw: archived, 301 to the hub, off the hub line, and never republished under the same id", async () => {
  const h = harness();
  const f = fixture();
  h.drafts.set(f.id, f);
  await engine.publishNews(f.id, h.engineDeps);
  const archived: unknown[] = [];
  const redirects: [string, string][] = [];
  const wd = {
    now: () => h.now,
    readLedger: async () => h.ledger,
    writeLedger: async (next: Ledger) => {
      h.ledger = structuredClone(next);
    },
    archive: async (paths: unknown) => {
      archived.push(paths);
    },
    redirect: async (from: string, to: string) => {
      redirects.push([from, to]);
    },
  };
  assert.equal((await engine.withdrawNews(f.id, "curt", wd)).ok, false, "a reason is required");
  const out = await engine.withdrawNews(f.id, "Duplicada amb la peça del dia 2", wd);
  assert.equal(out.ok, true);
  assert.deepEqual(archived[0], [
    { locale: "ca", path: `actualitat/${f.ca.slug}` },
    { locale: "es", path: `actualidad/${f.es.slug}` },
  ]);
  assert.deepEqual(redirects, [
    [`/ca/actualitat/${f.ca.slug}/`, "/ca/guies/vaga-avui-catalunya/"],
    [`/es/actualidad/${f.es.slug}/`, "/es/guias/huelga-hoy-cataluna/"],
  ]);
  assert.ok(h.ledger.items[0]!.withdrawnAt);
  assert.deepEqual(ledgerMod.recentNewsFor(h.ledger, "ca", "/ca/guies/vaga-avui-catalunya/", h.now), []);
  const again = await engine.publishNews(f.id, h.engineDeps);
  assert.ok(!again.ok && again.errors.some((e) => /withdrawn/.test(e)));
});

test("a bad id never reaches the disk", async () => {
  const h = harness();
  for (const id of ["../shared/.env", "_ledger", "A", ""]) {
    const out = await engine.publishNews(id, h.engineDeps);
    assert.equal(out.ok, false, id);
    assert.match(out.errors[0] ?? "", /bad id/);
  }
});

/* -------------------------------------------------------------------------- */
/* Ledger on disk                                                             */
/* -------------------------------------------------------------------------- */

test("ledger: atomic write and read back in a temporary directory; a missing file is empty", async () => {
  const dir = await mkdtemp(join(tmpdir(), "news-ledger-"));
  try {
    assert.deepEqual(await ledgerMod.readLedgerStrict(dir), EMPTY);
    const h = await publishOnce(fixture());
    await ledgerMod.writeLedger(h.ledger, dir);
    assert.deepEqual(await ledgerMod.readLedgerStrict(dir), h.ledger);
    assert.deepEqual(await ledgerMod.readLedger(dir, Date.now()), h.ledger);
    await writeFile(join(dir, ledgerMod.LEDGER_FILE), "{broken", "utf8");
    await assert.rejects(ledgerMod.readLedgerStrict(dir), "the publisher never overwrites a broken ledger blind");
    ledgerMod.forgetLedgerMemo();
    assert.deepEqual(await ledgerMod.readLedger(dir, Date.now()), EMPTY, "a page renders without it");
    assert.match(await readFile(join(dir, ledgerMod.LEDGER_FILE), "utf8"), /broken/);
  } finally {
    ledgerMod.forgetLedgerMemo();
    await rm(dir, { recursive: true, force: true });
  }
});

/* -------------------------------------------------------------------------- */
/* Hub line                                                                   */
/* -------------------------------------------------------------------------- */

test("hub line: pieces of the last 7 days whose hub is this page, newest first, at most 3", async () => {
  const h = await publishOnce(fixture());
  const ledger = h.ledger;
  const at = (days: number) => new Date(NOW.getTime() + days * 24 * 60 * 60 * 1000);
  const links = ledgerMod.recentNewsFor(ledger, "ca", "/ca/guies/vaga-avui-catalunya", at(1));
  assert.equal(links.length, 1);
  assert.equal(links[0]!.href, `/ca/actualitat/${fixture().ca.slug}/`);
  assert.equal(
    hubLine.recentNewsLine("ca", links),
    `**Notícies recents:** [${fixture().ca.title}](/ca/actualitat/${fixture().ca.slug}/)`,
  );
  assert.equal(ledgerMod.recentNewsFor(ledger, "ca", "/ca/guies/vaga-avui-catalunya/", at(6.9)).length, 1, "trailing slash is the same page");
  assert.equal(ledgerMod.recentNewsFor(ledger, "ca", "/ca/guies/vaga-avui-catalunya", at(7.1)).length, 0, "gone after 7 days");
  assert.equal(ledgerMod.recentNewsFor(ledger, "es", "/ca/guies/vaga-avui-catalunya", at(1)).length, 0, "per language");
  assert.equal(ledgerMod.recentNewsFor(ledger, "ca", "/ca/guies/altra", at(1)).length, 0, "other hubs: nothing");
  assert.equal(hubLine.recentNewsLine("ca", []), null);
  // Aged-out hubs are re-rendered by the next publish so the line leaves static hubs too.
  assert.ok(ledgerMod.hubsToRefresh(ledger, at(10)).includes("/ca/guies/vaga-avui-catalunya"));
  assert.equal(ledgerMod.hubsToRefresh(ledger, at(15)).length, 0);

  const many: Ledger = {
    version: 1,
    items: [1, 2, 3, 4].map((n) => ({ ...ledger.items[0]!, id: `p${n}`, publishedAt: at(-n / 10).toISOString(), titles: { ca: `Peça ${n}` } })),
  };
  assert.deepEqual(ledgerMod.recentNewsFor(many, "ca", "/ca/guies/vaga-avui-catalunya", NOW).map((l) => l.title), ["Peça 1", "Peça 2", "Peça 3"]);
});

test("the strike hubs' row line is the same helper", () => {
  assert.equal(hubLine.newsLinkMarkdown("es", "Huelga de Renfe el 15 de diciembre", "/es/actualidad/x/"), "**Noticia:** [Huelga de Renfe el 15 de diciembre](/es/actualidad/x/)");
  assert.deepEqual(strikeNewsItem("none", "spain", "ca", "2026-12-03", []), []);
});

/* -------------------------------------------------------------------------- */
/* News sitemap and markup                                                     */
/* -------------------------------------------------------------------------- */

test("news sitemap: the piece is listed for 48 hours from its real publication, then drops on its own", async () => {
  const h = await publishOnce(fixture());
  const item = h.ledger.items[0]!;
  const rows = (["ca", "es"] as const).map((locale) => ({
    url: `https://www.catalunyainfo.com${item.hrefs[locale]}`,
    locale,
    title: item.titles[locale]!,
    publishedAt: new Date(item.publishedAt),
    updatedAt: new Date(item.updatedAt),
  }));
  const at = (hours: number) => new Date(Date.parse(item.publishedAt) + hours * 3600_000);
  const fresh = buildNewsSitemap("CatalunyaInfo", rows, at(1));
  assert.match(fresh, new RegExp(`<loc>https://www\\.catalunyainfo\\.com/ca/actualitat/${fixture().ca.slug}/</loc>`));
  assert.match(fresh, /<news:publication_date>2026-12-03T08:59:00\.000Z<\/news:publication_date>/);
  assert.match(fresh, /<news:language>es<\/news:language>/);
  assert.match(buildNewsSitemap("CatalunyaInfo", rows, at(47.9)), /<news:news>/);
  assert.doesNotMatch(buildNewsSitemap("CatalunyaInfo", rows, at(48.1)), /<news:news>/);
});

test("NewsArticle markup of a published piece: headline, 16:9 image of 1,200 px+, dates with zone, author with url, publisher with logo", async () => {
  const h = await publishOnce(fixture());
  const a = h.published[0]!;
  const item = h.ledger.items[0]!;
  const image = IMAGES.find((i) => i.key === a.heroKey)!;
  const ca = a.editions.ca!;
  const entry: EntryDetail = {
    entryId: "e1",
    translationId: "t1",
    type: "news",
    locale: "ca",
    title: ca.title,
    path: ca.path,
    href: `/ca/${ca.path}/`,
    excerpt: ca.excerpt,
    hero: { id: "m1", url: image.url, width: image.width, height: image.height, blurDataUrl: null, alt: "Alt", caption: null, credit: image.credit ?? null, creditUrl: image.creditUrl ?? null, license: image.license ?? null, focalX: 0.5, focalY: 0.5 },
    publishedAt: new Date(item.publishedAt),
    updatedAt: new Date(item.publishedAt),
    lastVerifiedAt: new Date("2026-12-03T12:00:00+02:00"),
    readingMinutes: 2,
    category: null,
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
  } as EntryDetail;
  assert.equal(isNewsArticle(entry), true);
  const json = articleSchema(entry) as Record<string, unknown>;
  assert.equal(json["@type"], "NewsArticle");
  assert.equal(json.headline, ca.title);
  assert.equal(json.datePublished, item.publishedAt);
  assert.match(String(json.datePublished), /Z$|[+-]\d{2}:\d{2}$/);
  assert.match(String(json.dateModified), /T.*(Z|[+-]\d{2}:\d{2})$/);
  const images = json.image as { url: string; width: number; height: number }[];
  const wide = images.find((i) => i.url.includes("/img/16x9/"))!;
  assert.ok(wide && wide.width >= 1200 && Math.abs(wide.width / wide.height - 16 / 9) < 0.01, JSON.stringify(images));
  const author = json.author as { "@type": string; url?: string; name?: string };
  assert.equal(author["@type"], "Person");
  assert.match(author.url ?? "", /^https:\/\/www\.catalunyainfo\.com\//);
  const publisher = json.publisher as { "@type": string; logo?: { url: string } };
  assert.equal(publisher["@type"], "Organization");
  assert.match(publisher.logo?.url ?? "", /logo\.png$/);
});

test("quote check folds HTML entities, double-escaped ones included, and typographic quotes", async () => {
  const { decodeEntities, foldText } = await import("../src/lib/news/http-checks.ts");
  assert.equal(decodeEntities("OPERACI&Oacute;N &amp;Oacute; &#211; &#xD3; caf&egrave; pa&iacute;s pa&iuml;sos &ccedil; &laquo;x&raquo;"), "OPERACIÓN Ó Ó Ó cafè país països ç «x»");
  assert.equal(foldText("<p>L&#39;operaci&amp;oacute;  sortida&nbsp;del &laquo;pont&raquo;</p>"), "l'operació sortida del \"pont\"");
  assert.ok(foldText("<b>Pirineu365</b> obre les seves estacions").includes(foldText("Pirineu365 obre les seves estacions")));
  assert.ok(isOfficialSourceUrl("https://govern.cat/salapremsa/notes-premsa/1/x"));
  assert.ok(isOfficialSourceUrl("https://pirineu365.cat/noticia/x/"));
});

/** 4 Dec 2026 (worker 46A): La Marató's own section of 3cat.cat is official; the rest of 3cat.cat (its news) is press. */
test("official sources: 3cat.cat only under /tv3/marato/", () => {
  for (const url of ["https://www.3cat.cat/tv3/marato/", "https://www.3cat.cat/tv3/marato/2026/390/", "https://www.3cat.cat/tv3/marato/donatiu/", "https://3cat.cat/tv3/marato/"]) {
    assert.ok(isOfficialSourceUrl(url), url);
  }
  for (const url of [
    "https://www.3cat.cat/3catinfo/la-grossa-de-cap-dany-2025-data-horari-i-premis-del-sorteig/noticia/3386747/",
    "https://www.3cat.cat/tv3/",
    "https://www.3cat.cat/tv3/maratonia/",
    "http://www.3cat.cat/tv3/marato/",
    "https://3cat.cat.example.com/tv3/marato/",
    "https://fake3cat.cat/tv3/marato/",
  ]) {
    assert.ok(!isOfficialSourceUrl(url), url);
  }
});

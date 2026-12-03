import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { mock, test } from "node:test";

import { bodySchema, bodyToPlainText, wordCount, type Block } from "../src/lib/content/blocks.ts";
import { L2_WORKS } from "../src/lib/content/batch02/barcelona-december.ts";
import { CARDS } from "../src/lib/content/batch02/cards.ts";
import { SIBLING_PATHS } from "../src/lib/content/batch02/december-bridge.ts";
import { HOURS } from "../src/lib/content/batch02/hours.ts";
import {
  CLOSED_STATIONS,
  L2_CLOSURE,
  L2_CLOSURE_AS_OF,
  L2_CLOSURE_GUIDE,
  L2_CLOSURE_META,
  L2_CLOSURE_VERIFIED,
  L2_REOPENED,
  L2_URLS,
  OFFICIAL_HOSTS,
  SHUTTLE,
  buildL2Body,
  isStale,
  l2ClosureMention,
  l2Description,
  l2Meta,
  l2Phase,
  l2SeoTitle,
  l2Sources,
  reopeningProblems,
  type L2Reopening,
} from "../src/lib/content/batch02/l2-closure.ts";
import { B2_PATHS, B2_TITLES, withReadNext } from "../src/lib/content/batch02/shared.ts";
import { STRIKE_11N_DATE } from "../src/lib/content/batch02/strike-11n.ts";
import { madridDate } from "../src/lib/content/batch02/strikes.ts";
import { ARTICLE_PATHS } from "../src/lib/content/features/shared.ts";
import { shortDate, weekdayIndex } from "../src/lib/content/holidays/calendar.ts";
import { PATHS as TOOL_PATHS } from "../src/lib/content/home-tools.ts";
import { IMAGE_BY_KEY } from "../src/lib/content/images.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";
import { christmasFairsPaths } from "../src/lib/programmatic/christmas-fairs/sitemap.ts";
import { hubPath as rodaliesHubPath, linePath } from "../src/lib/programmatic/rodalies/paths.ts";

/**
 * Metro L2 between La Pau and Gorg (3 Nov 2026 page; rewritten 3 Dec 2026, lot 35C).
 *
 * The works closure is over: TMB's press note of 30 Nov 2026 (read 3 Dec 2026)
 * says "L'L2 de metro recupera la normalitat entre La Pau i Gorg aquest
 * dimecres, dos dies abans del previst" and "el servei es restablirà a les 5 de
 * la matinada del 2 de desembre"; TMB's service notice now reads "fins a la
 * finalització del servei de l'1 de desembre de 2026". So the live page, every
 * box that links it (metro hours, tickets, Barcelona in December) and its
 * titles say the line is running again since Wednesday 2 December, and keep
 * the closure only as a dated record. No test here assumes the section is
 * still closed, and no date guard waits for 4 December any more.
 */

const text = (blocks: Block[]) => bodyToPlainText(blocks);
const body = (locale: Locale) => text(L2_CLOSURE_GUIDE.editions[locale].blocks);
const json = (locale: Locale) => JSON.stringify(L2_CLOSURE_GUIDE.editions[locale].blocks);
const ROOT = new URL("..", import.meta.url);

const ALL_PATHS = [...Object.values(B2_PATHS), ...Object.values(ARTICLE_PATHS), ...Object.values(SIBLING_PATHS), ...Object.values(TOOL_PATHS)];
const PUBLISHED = new Set([
  ...ALL_PATHS.flatMap((paths) => LOCALES.map((locale) => `/${locale}/${paths[locale]}/`)),
  ...christmasFairsPaths().map((p) => p.path),
  ...LOCALES.map((locale) => rodaliesHubPath(locale)),
  linePath("ca", "R1"),
  linePath("es", "R1"),
]);

/** The live reopening (TMB, 30 Nov 2026). */
function back(): L2Reopening {
  assert.ok(L2_REOPENED, "L2_REOPENED is filled: TMB restored the service on 2 Dec 2026");
  return L2_REOPENED;
}

/* -------------------------------------------------------------------------- */
/* The official record                                                        */
/* -------------------------------------------------------------------------- */

test("the reopening is TMB's: Wednesday 2 December 2026 at 5:00, note of 30 November, read 3 December", () => {
  const r = back();
  assert.equal(r.date, "2026-12-02");
  assert.equal(weekdayIndex(r.date), 3);
  assert.equal(r.published, "2026-11-30");
  assert.equal(r.read, "2026-12-03");
  assert.equal(new URL(r.url).host, "noticies.tmb.cat");
  assert.deepEqual(reopeningProblems(r), []);
  assert.equal(l2Phase(), "reopened");
  // Two days before the plan the council and TMB gave on 29 Oct (trains back Friday 4 December).
  assert.ok(r.date < L2_CLOSURE.back, "an early reopening");
  assert.equal(L2_CLOSURE.from, "2026-11-02");
});

test("the plan of 29 October stays the record Barcelona in December cites, and the two modules agree", () => {
  assert.equal(L2_WORKS.until, L2_CLOSURE.until);
  assert.equal(L2_WORKS.back, L2_CLOSURE.back);
  assert.equal(L2_WORKS.url, L2_URLS.council);
  assert.equal(L2_WORKS.published, L2_CLOSURE.announced);
});

test("no date guard is pending: the page is not stale and the as-of date covers the reading", () => {
  const today = madridDate(new Date());
  const r = back();
  assert.ok(L2_CLOSURE_AS_OF <= today, `L2_CLOSURE_AS_OF (${L2_CLOSURE_AS_OF}) is in the future`);
  assert.ok(L2_CLOSURE_AS_OF >= r.read, "move L2_CLOSURE_AS_OF to the day the reopening was read");
  assert.equal(L2_CLOSURE_VERIFIED, L2_CLOSURE_AS_OF);
  assert.equal(L2_CLOSURE_GUIDE.verifiedAt, L2_CLOSURE_AS_OF);
  for (const day of ["2026-12-03", "2026-12-04", "2027-01-10", today]) assert.equal(isStale(day), false, day);
});

/* -------------------------------------------------------------------------- */
/* Structure, paths, SEO                                                      */
/* -------------------------------------------------------------------------- */

test("three valid editions on the same year-free registry paths", () => {
  const expected: Record<Locale, string> = { ca: "guies/l2-metro-tall-la-pau-gorg", es: "guias/l2-metro-cortada-la-pau-gorg", en: "guides/barcelona-metro-l2-closure" };
  for (const locale of LOCALES) {
    const edition = L2_CLOSURE_GUIDE.editions[locale];
    const parsed = bodySchema.safeParse(edition.blocks);
    assert.ok(parsed.success, `${locale}: ${JSON.stringify(parsed.error?.issues?.slice(0, 2))}`);
    assert.ok(wordCount(text(edition.blocks)) > 200, `${locale} is thin`);
    assert.equal(edition.path, expected[locale]);
    assert.equal(edition.path, B2_PATHS.l2Closure[locale]);
    assert.equal(edition.path, L2_CLOSURE_META[locale].path);
    assert.ok(!/\d{4}/.test(edition.path), `${edition.path} carries a year`);
  }
  assert.equal(L2_CLOSURE_GUIDE.key, "l2Closure");
  assert.ok(B2_TITLES.l2Closure, "a related-rail title");
});

test("the paths collide with no registry path, no route folder and no legacy redirect", () => {
  for (const locale of LOCALES) {
    const path = B2_PATHS.l2Closure[locale];
    assert.equal(ALL_PATHS.filter((paths) => paths[locale] === path).length, 1, `${locale}: ${path}`);
    assert.ok(!christmasFairsPaths().some((p) => p.path === `/${locale}/${path}/`), path);
  }
  const app = join(ROOT.pathname.replace(/^\/([A-Za-z]:)/, "$1"), "src/app/(public)/[locale]");
  const folders = readdirSync(app).filter((name) => statSync(join(app, name)).isDirectory());
  for (const segment of ["guies", "guias", "guides"]) assert.ok(!folders.includes(segment), `a route folder shadows ${segment}/`);
  const redirects = readFileSync(new URL("../migration/redirects.csv", import.meta.url), "utf8");
  for (const locale of LOCALES) assert.ok(!redirects.includes(B2_PATHS.l2Closure[locale]), locale);
});

test("title, description, H1 and excerpt say the line is running again since 2 December (factual correction, 3 Dec 2026)", () => {
  const titleWords: Record<Locale, RegExp> = { ca: /^L2 La Pau–Gorg reoberta el 2 de desembre/, es: /^L2 La Pau–Gorg reabierta el 2 de diciembre/, en: /reopened on 2 December/ };
  const closedWords = /tallada|cortada|closed La Pau|fins al 3|hasta el 3|until 3 December|bus llançadora|bus lanzadera|shuttle/i;
  for (const locale of LOCALES) {
    const { seoTitle, seoDescription, title, excerpt } = L2_CLOSURE_GUIDE.editions[locale];
    assert.match(seoTitle, titleWords[locale]);
    assert.ok(seoTitle.length > 20 && seoTitle.length <= 60, `${locale} title ${seoTitle.length}: ${seoTitle}`);
    assert.ok(seoDescription.length > 80 && seoDescription.length <= 155, `${locale} description ${seoDescription.length}`);
    for (const station of CLOSED_STATIONS) assert.ok(seoDescription.includes(station), `${locale}: ${station} in the description`);
    assert.ok(seoDescription.includes(shortDate(back().date, locale)), `${locale}: the reopening day in the description`);
    assert.doesNotMatch(`${seoTitle} ${seoDescription} ${title}`, closedWords, `${locale}: a snippet still says closed`);
    assert.ok(title.includes(shortDate(back().date, locale)), `${locale}: the H1 names the day`);
    assert.ok(excerpt.length > 30 && excerpt.length <= 200, `${locale} excerpt`);
    assert.equal(seoTitle, l2SeoTitle(locale));
    assert.equal(seoDescription, l2Description(locale));
    assert.deepEqual({ seoTitle, seoDescription, title, excerpt, path: L2_CLOSURE_GUIDE.editions[locale].path }, l2Meta(locale));
  }
});

/* -------------------------------------------------------------------------- */
/* The body                                                                   */
/* -------------------------------------------------------------------------- */

test("the lead: running again since Wednesday 2 December; closure 2 November to 1 December; planned for 4 December", () => {
  const lead: Record<Locale, RegExp[]> = {
    ca: [/torna a circular entre \*\*La Pau i Gorg\*\* des del \*\*dimecres 2 de desembre de 2026\*\*/, /del dilluns 2 de novembre al dimarts 1 de desembre de 2026/, /la preveia per al divendres 4 de desembre de 2026/],
    es: [/vuelve a circular entre \*\*La Pau y Gorg\*\* desde el \*\*miércoles 2 de diciembre de 2026\*\*/, /del lunes 2 de noviembre al martes 1 de diciembre de 2026/, /la preveía para el viernes 4 de diciembre de 2026/],
    en: [/running again between \*\*La Pau and Gorg\*\* from \*\*Wednesday 2 December 2026\*\*/, /from Monday 2 November to Tuesday 1 December 2026/, /planned it for Friday 4 December 2026/],
  };
  for (const locale of LOCALES) {
    const first = (L2_CLOSURE_GUIDE.editions[locale].blocks[0] as { type: string; lead?: boolean; text: string });
    assert.ok(first.type === "paragraph" && first.lead, `${locale}: the first block is the lead`);
    for (const pattern of lead[locale]) assert.match(first.text, pattern, locale);
    assert.ok(first.text.includes(back().url), `${locale}: the lead cites TMB's note`);
  }
});

test("nothing on the page speaks of the closure as current", () => {
  const stillClosed: Record<Locale, RegExp> = {
    ca: /no circula|es queden sense metro|Fins quan està|preveu que|continua tallada|no hi ha metro/i,
    es: /no circula|se quedan sin metro|Hasta cuándo está|prevé que|sigue cortada|no hay metro/i,
    en: /is not running|have no metro|When does the L2 reopen|expects trains|still closed|there are no trains/i,
  };
  for (const locale of LOCALES) assert.doesNotMatch(body(locale), stillClosed[locale], locale);
});

test("an FAQ for after the works, answered in plain text", () => {
  const questions: Record<Locale, string[]> = {
    ca: ["Ja funciona l'L2 entre La Pau i Gorg?", "Quant va durar el tall de l'L2?", "Quines estacions de l'L2 van estar tancades?"],
    es: ["¿Ya funciona la L2 entre La Pau y Gorg?", "¿Cuánto duró el corte de la L2?", "¿Qué estaciones de la L2 estuvieron cerradas?"],
    en: ["Is the L2 running again between La Pau and Gorg?", "How long was the L2 closed?", "Which L2 stations were closed?"],
  };
  for (const locale of LOCALES) {
    const block = L2_CLOSURE_GUIDE.editions[locale].blocks.find((b) => b.type === "faq") as { items: { question: string; answer: string }[] };
    assert.deepEqual(block.items.map((item) => item.question), questions[locale], locale);
    for (const item of block.items) {
      assert.ok(item.answer.length > 10, `${locale}: ${item.question} has an empty answer`);
      assert.doesNotMatch(item.answer, /\]\(|\*\*/, `${locale}: ${item.question} carries markdown`);
    }
    assert.match(block.items[0]!.answer, /^(Sí|Yes)\./, `${locale}: the first answer is yes`);
  }
});

test("the shuttle is described in the past, from TMB's notice: metro timetable, no validation, never 'free'", () => {
  assert.deepEqual(SHUTTLE.minutes.weekdays, [3, 5]);
  const said: Record<Locale, RegExp> = { ca: /va cobrir el tram/, es: /cubrió el tramo/, en: /covered the section/ };
  for (const locale of LOCALES) {
    assert.match(body(locale), said[locale], locale);
    assert.doesNotMatch(body(locale), /gratu[iï]t|gratis|\bfree\b|sense cost|sin coste/i, `${locale}: TMB said "no validation", not "free"`);
  }
});

test("press-only claims are never printed, and no clock time but none", () => {
  for (const locale of LOCALES) {
    const b = body(locale);
    assert.doesNotMatch(b, /esquerda|fissura|grieta|fisura|crack|Besòs|filtraci/i, `${locale}: the press's cause`);
    for (const [time] of b.matchAll(/\b\d{1,2}[:.]\d{2}\b/g)) assert.equal(time, "5:00", `${locale}: ${time} is not a published time`);
  }
});

test("sources are https, untracked, TMB's or the City Council's, listed once; the reopening note first; every external link is a source; the check date shows", () => {
  const urls = new Set<string>();
  for (const source of L2_CLOSURE_GUIDE.sources) {
    assert.match(source.url, /^https:\/\//, source.url);
    assert.ok(!/[?&]utm_|app_key|app_id/.test(source.url), source.url);
    assert.ok(!urls.has(source.url), `duplicate source ${source.url}`);
    urls.add(source.url);
    assert.match(new URL(source.url).host, OFFICIAL_HOSTS, `${source.url} is not an official source`);
  }
  assert.equal(L2_CLOSURE_GUIDE.sources[0]?.url, back().url, "the reopening note is the first source");
  assert.deepEqual(l2Sources(), L2_CLOSURE_GUIDE.sources);
  for (const url of [L2_URLS.notice.ca, L2_URLS.tmbPress, L2_URLS.council]) assert.ok(urls.has(url), `${url} is a source`);
  for (const locale of LOCALES) {
    for (const [, href] of json(locale).matchAll(/\]\((https?:[^)]+)\)/g)) assert.ok(urls.has(href!) || href === L2_URLS.serviceNotices[locale], `${locale}: ${href} is not a listed source`);
    assert.ok(body(locale).includes(shortDate(back().read, locale)), `${locale}: the check date`);
  }
});

test("internal links stay in their language, end in a slash and point at a published path; none is bold", () => {
  for (const locale of LOCALES) {
    const raw = json(locale);
    for (const [, href] of raw.matchAll(/\]\((\/[^)]*)\)/g)) {
      assert.ok(href!.startsWith(`/${locale}/`), `${locale} links to ${href}`);
      assert.ok(href!.endsWith("/"), href);
      assert.ok(PUBLISHED.has(href!), `${locale}: ${href} is not a published path`);
    }
    assert.doesNotMatch(raw, /\*\*\[[^\]]+\]\([^)]+\)\*\*/, locale);
    for (const key of ["hours", "transport", "strikes", "barcelonaDecember"] as const) {
      assert.ok(raw.includes(`](/${locale}/${B2_PATHS[key][locale]}/)`), `${locale}: links ${key}`);
    }
  }
});

test("a read-next box, when the page is long enough for one, only repeats links from the related rail", () => {
  for (const locale of LOCALES) {
    const before = L2_CLOSURE_GUIDE.editions[locale].blocks;
    const after = withReadNext([...before], locale);
    const related = before[before.length - 1] as { items?: string[] };
    const box = after.find((b) => b.type === "callout" && (b as { tone?: string }).tone === "tip") as { text: string } | undefined;
    for (const link of box?.text.match(/\]\(([^)]+)\)/g) ?? []) assert.ok(related.items?.some((item) => item.includes(link)), `${locale}: ${link}`);
  }
});

test("no new photograph: the hero is the metro hours guide's file with its exact alt and caption", () => {
  assert.equal(L2_CLOSURE_GUIDE.heroKey, HOURS.heroKey);
  assert.ok(L2_CLOSURE_GUIDE.heroKey && IMAGE_BY_KEY.has(L2_CLOSURE_GUIDE.heroKey));
  assert.deepEqual(L2_CLOSURE_GUIDE.heroAlt, HOURS.heroAlt);
  assert.deepEqual(L2_CLOSURE_GUIDE.heroCaption, HOURS.heroCaption);
  for (const locale of LOCALES) assert.ok(!L2_CLOSURE_GUIDE.editions[locale].blocks.some((b) => b.type === "image" || b.type === "gallery"));
});

test("the general strike day of 11 November fell inside the closure (historical record)", () => {
  assert.ok(L2_CLOSURE.from <= STRIKE_11N_DATE && STRIKE_11N_DATE < back().date);
});

test("every weekday printed next to a day of the month matches the date", () => {
  const weekdays: Record<Locale, string[]> = {
    ca: ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"],
    es: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
    en: ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
  };
  const months: Record<Locale, Record<string, string>> = {
    ca: { octubre: "10", novembre: "11", desembre: "12" },
    es: { octubre: "10", noviembre: "11", diciembre: "12" },
    en: { october: "10", november: "11", december: "12" },
  };
  let checked = 0;
  for (const locale of LOCALES) {
    const texts = [body(locale), l2ClosureMention(locale, "hours"), l2ClosureMention(locale, "tickets")];
    for (const b of texts.map((t) => t.toLowerCase())) {
      const pattern = new RegExp(`\\b(${weekdays[locale].join("|")}),? (\\d{1,2})(?![\\d:])(?: de | d'| )(${Object.keys(months[locale]).join("|")})`, "gu");
      for (const match of b.matchAll(pattern)) {
        const iso = `2026-${months[locale][match[3]!]!}-${match[2]!.padStart(2, "0")}`;
        assert.equal(weekdays[locale][weekdayIndex(iso)], match[1], `${locale}: "${match[0]}"`);
        checked += 1;
      }
    }
  }
  assert.ok(checked > 20, `only ${checked} weekday mentions checked`);
});

test("the server HTML does not depend on the clock: no clock read, same body on any day", () => {
  const source = readFileSync(new URL("../src/lib/content/batch02/l2-closure.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /new Date\(\s*\)|Date\.now\(|todayInCatalonia\(/, "the module reads the clock");
  const stored = Object.fromEntries(LOCALES.map((l) => [l, JSON.stringify(L2_CLOSURE_GUIDE.editions[l].blocks)]));
  for (const now of ["2026-12-03T10:00:00Z", "2026-12-04T05:00:00Z", "2027-06-01T10:00:00Z"]) {
    mock.timers.enable({ apis: ["Date"], now: Date.parse(now) });
    try {
      for (const locale of LOCALES) {
        assert.equal(JSON.stringify(buildL2Body(locale)), stored[locale], `${locale} at ${now}`);
        assert.equal(l2SeoTitle(locale), L2_CLOSURE_GUIDE.editions[locale].seoTitle, `${locale} title at ${now}`);
      }
    } finally {
      mock.timers.reset();
    }
  }
});

test("reopeningProblems accepts an official page and refuses bad dates, other hosts and tracking", () => {
  const r = back();
  assert.deepEqual(reopeningProblems({ ...r, url: L2_URLS.council }), []);
  assert.ok(reopeningProblems({ ...r, url: "https://www.lavanguardia.com/l2" }).some((p) => p.includes("not TMB's")));
  assert.ok(reopeningProblems({ ...r, url: "http://www.tmb.cat/x" }).some((p) => p.includes("https")));
  assert.ok(reopeningProblems({ ...r, url: "https://www.tmb.cat/x?utm_source=a" }).some((p) => p.includes("tracking")));
  assert.ok(reopeningProblems({ ...r, date: "2026-02-31" }).length > 0);
  assert.ok(reopeningProblems({ ...r, date: "2026-10-30" }).some((p) => p.includes("not after")));
  assert.ok(reopeningProblems({ ...r, read: "2026-12-01" }).some((p) => p.includes("before the reopening")));
});

/* -------------------------------------------------------------------------- */
/* Links into the page and the publish route                                  */
/* -------------------------------------------------------------------------- */

test("the metro hours and tickets guides carry the reopening sentence once, in the body, and the rail label says restored", () => {
  for (const locale of LOCALES) {
    const here = `](/${locale}/${B2_PATHS.l2Closure[locale]}/)`;
    const hours = HOURS.editions[locale].blocks;
    const sentence = l2ClosureMention(locale, "hours");
    assert.ok(sentence.includes(shortDate(back().date, locale)), `${locale}: the reopening day in the sentence`);
    assert.doesNotMatch(sentence, /no hi ha metro|no hay metro|there are no trains|llançadora|lanzadera|shuttle/i, locale);
    const tips = hours.filter((b) => b.type === "list").map((b) => (b as { items: string[] }).items);
    assert.equal(tips.flat().filter((item) => item === sentence).length, 1, `hours/${locale}: the sentence`);
    assert.equal(JSON.stringify(hours).split(here).length - 1, 2, `hours/${locale}: tips and related rail`);
    const cards = CARDS.editions[locale].blocks;
    assert.equal(JSON.stringify(cards).split(here).length - 1, 1, `cards/${locale}`);
    assert.ok(cards.some((b) => b.type === "paragraph" && (b as { text: string }).text === l2ClosureMention(locale, "tickets")), `cards/${locale}: the sentence`);
    for (const edition of [HOURS.editions[locale], CARDS.editions[locale]]) {
      for (const field of [edition.title, edition.seoTitle, edition.seoDescription, edition.excerpt]) assert.ok(!/La Pau|Gorg/.test(field), `${locale}: ${field}`);
    }
    assert.doesNotMatch(B2_TITLES.l2Closure[locale], /llançadora|lanzadera|shuttle|closure|Tall|Corte/, `${locale}: the rail label`);
  }
});

test("the publish route has an l2-closure group, and the hours and cards groups", () => {
  const route = readFileSync(new URL("../src/app/api/admin/publish/route.ts", import.meta.url), "utf8");
  assert.match(route, /import \{ L2_CLOSURE_GUIDE \} from "@\/lib\/content\/batch02\/l2-closure";/);
  assert.match(route, /wants\("l2-closure"\)\) published\.push\(await publishB2Article\(L2_CLOSURE_GUIDE\)\)/);
  assert.match(route, /wants\("hours"\)\) published\.push\(await publishB2Article\(HOURS\)\)/);
  assert.match(route, /wants\("cards"\)\) published\.push\(await publishB2Article\(CARDS\)\)/);
});

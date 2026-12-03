import type { Block } from "@/lib/content/blocks";
import type { Locale } from "@/lib/i18n/config";
import { SECTION_SEGMENTS } from "@/lib/i18n/routes";
import { newsLinkMarkdown } from "@/lib/news/hub-line";

import { B2_TITLES, b2link, paras, type B2Source, type B2UnkeyedArticle } from "./shared";
import type { Strike } from "./strikes";
import type { L, SpainStrike } from "./strikes-spain-model";

/**
 * 1 Dec 2026 (plan 4.6): a dated, signed news piece for a big strike, apart
 * from the hubs. The door to Top Stories: Google News lists pieces from the
 * news sitemap (`/news-sitemap.xml`), which takes only what was published in
 * the last 48 hours (lib/seo/feeds.ts, NEWS_WINDOW_MS), and the hubs are
 * evergreen pages first published in October and November.
 *
 * WHEN (docs/STRIKES_RUNBOOK.md, "News piece"): only for a big strike, that is
 *  - a general strike (Spain-wide or Catalonia-wide), or a strike of a whole
 *    sector across Spain or Catalonia, or
 *  - a transport strike that touches Rodalies, the metro, FGC or the
 *    airports (Renfe, Adif, TMB, FGC, Aena, air traffic control, handling),
 * officially convened (a registered call or a minimum-services order), and
 * written when there is news to report: the order that sets the minimum
 * services, usually 3 to 7 days before the strike. Never one piece per
 * strike: everything else goes into the hub's row (no new URL per strike).
 *
 * WHAT: one entry of type `news` (URL under /ca/actualitat/, /es/actualidad/,
 * /en/news/), in three languages. The template signs it with the site's
 * author and prints its date and time (lib/content/author.ts,
 * lib/seo/article-dates.ts); its markup is NewsArticle (news-cycle.ts). The
 * facts are the hub entry's, with the same official sources, and the piece
 * ends by linking the hub; the hub's row links the piece back
 * (`strikeNewsItem`).
 *
 * HEADLINE (plan 15.4, 1 Dec 2026): title and seoTitle pass the headline rule
 * (lib/seo/headline-rule.ts: no exclamation mark, no hype word, the date or
 * the place in the headline); tests/headline-rule.test.ts runs it on every
 * piece. The section index opens to Google only from 5 such pieces
 * (lib/seo/news-section.ts).
 *
 * 48 HOURS: nothing to switch off. `publishedAt` is the real instant of
 * publication and never moves when the piece is corrected, so the news
 * sitemap drops it 48 hours later on its own (tests/strike-news.test.ts).
 *
 * AFTER: a week after the strike's last day the piece must be merged into
 * its hub (redirect, as the 63 strike URLs were on 28 Nov 2026,
 * strikes-merged.ts) or removed; a test fails until then.
 */

export type StrikeNewsHub = "spain" | "catalonia";

export interface StrikeNewsPiece {
  /** The strike it reports: an id in SPAIN_STRIKES (hub "spain") or STRIKES (hub "catalonia"). */
  strikeId: string;
  hub: StrikeNewsHub;
  /** Stable key on `entries`, "news-strike-<strikeId>". */
  entryKey: string;
  /**
   * The real instant of publication, with its offset ("2026-12-10T08:30:00+01:00"): Google News asks for a visible date
   * and time. Set when the piece is first published and never moved afterwards.
   */
  publishedAt: string;
  /** ISO day its facts were last read on the sources. */
  verifiedAt: string;
  /** Path segment after the news section, per language ("vaga-renfe-15-desembre-serveis-minims"). */
  slug: L;
  title: L;
  seoTitle: L;
  seoDescription: L;
  excerpt: L;
  /** The report in three languages: what the order or call says, each fact linked to its official source. */
  body: Record<Locale, Block[]>;
  sources: B2Source[];
  heroKey: string;
  heroAlt: L;
  heroCaption: L;
}

/**
 * The pieces. Empty on 1 Dec 2026: no big strike is officially convened for
 * the next ten days (the re-read of 1 Dec, docs/SEO_EXPERIMENTS.md).
 */
export const STRIKE_NEWS: StrikeNewsPiece[] = [];

/** A strike of the Spain hub that may have a piece: general, rail or airports. */
export function isBigSpainStrike(strike: Pick<SpainStrike, "sector">): boolean {
  return strike.sector === "general" || strike.sector === "rail" || strike.sector === "air";
}

/** A strike of the Catalan hub that may have a piece: general, rail, or one that stops Rodalies, the metro or FGC. */
export function isBigCatalanStrike(strike: Pick<Strike, "scope" | "affects">): boolean {
  if (strike.scope === "general" || strike.scope === "rail") return true;
  return strike.affects.includes("rodalies") || strike.affects.includes("metroBus") || strike.affects.includes("fgcTram");
}

/** `actualitat/vaga-…`: the path after the locale, as the publisher stores it. */
export function strikeNewsPath(piece: Pick<StrikeNewsPiece, "slug">, locale: Locale): string {
  return `${SECTION_SEGMENTS.news[locale]}/${piece.slug[locale]}`;
}

/** `/ca/actualitat/vaga-…/` */
export function strikeNewsHref(piece: Pick<StrikeNewsPiece, "slug">, locale: Locale): string {
  return `/${locale}/${strikeNewsPath(piece, locale)}/`;
}

/** The civil day of an instant in Madrid ("2026-12-10"). */
export function madridDayOf(instant: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(instant));
}

/**
 * The line a hub prints in the strike's row: "**Notícia:** [title](/ca/actualitat/…/)", once the piece is out on the
 * hub's as-of day. Empty when the strike has no piece. The same line as the service-news engine's
 * (lib/news/hub-line.ts), whose hubs list their pieces from the ledger instead (components/RecentNews.tsx).
 */
export function strikeNewsItem(strikeId: string, hub: StrikeNewsHub, locale: Locale, asOf: string, pieces: StrikeNewsPiece[] = STRIKE_NEWS): string[] {
  return pieces
    .filter((piece) => piece.strikeId === strikeId && piece.hub === hub && madridDayOf(piece.publishedAt) <= asOf)
    .map((piece) => newsLinkMarkdown(locale, piece.title[locale], strikeNewsHref(piece, locale)));
}

const HUB_LINE: L = {
  ca: "Totes les vagues convocades, dia a dia i amb els serveis mínims",
  es: "Todas las huelgas convocadas, día a día y con los servicios mínimos",
  en: "Every strike called, day by day, with the minimum services",
};

/** The entry the publisher writes: type `news`, three editions, the hub linked at the end. */
export function strikeNewsArticle(piece: StrikeNewsPiece): B2UnkeyedArticle {
  const hubKey = piece.hub === "spain" ? "strikesSpain" : "strikes";
  const edition = (locale: Locale) => ({
    path: strikeNewsPath(piece, locale),
    title: piece.title[locale],
    seoTitle: piece.seoTitle[locale],
    seoDescription: piece.seoDescription[locale],
    excerpt: piece.excerpt[locale],
    blocks: [...piece.body[locale], ...paras(`${HUB_LINE[locale]}: ${b2link(hubKey, locale, B2_TITLES[hubKey][locale])}.`)],
  });
  return {
    entryKey: piece.entryKey,
    entryType: "news",
    categoryKey: "public-services",
    heroKey: piece.heroKey,
    heroAlt: piece.heroAlt,
    heroCaption: piece.heroCaption,
    sources: piece.sources,
    verifiedAt: piece.verifiedAt,
    publishedAt: piece.publishedAt,
    editions: { ca: edition("ca"), es: edition("es"), en: edition("en") },
  };
}

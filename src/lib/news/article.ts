import type { Block } from "@/lib/content/blocks";
import type { B2Source, B2UnkeyedArticle } from "@/lib/content/batch02/shared";
import { tokenize } from "@/lib/content/inline-text";
import { formatDateAndTime } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { SECTION_SEGMENTS } from "@/lib/i18n/routes";
import { madridDay, stableJson } from "@/lib/seo/article-dates";

import { draftEdition, draftImageKey, draftLocales, newsEntryKey, normalisePath, type NewsDraft } from "./draft";
import { isOfficialSourceUrl } from "./official-hosts";

/**
 * A service-news draft (draft.ts) as the entry the shared publisher writes:
 * type `news` (NewsArticle markup, news-cycle.ts; dated and signed byline,
 * lib/content/author.ts and lib/seo/article-dates.ts), one edition per
 * language under /ca/actualitat/, /es/actualidad/, /en/news/, its photograph
 * as the hero (og:image and the Article image are its 16:9 crop), its
 * official sources in the sources box, and the hub linked at the end.
 */

/** `actualitat/<slug>`: the path after the locale, as the publisher stores it. */
export function newsPath(locale: Locale, slug: string): string {
  return `${SECTION_SEGMENTS.news[locale]}/${slug}`;
}

/** `/ca/actualitat/<slug>/` */
export function newsHref(locale: Locale, slug: string): string {
  return `/${locale}/${newsPath(locale, slug)}/`;
}

/* -------------------------------------------------------------------------- */
/* Markdown body                                                               */
/* -------------------------------------------------------------------------- */

export interface BodyParse {
  blocks: Block[];
  problems: string[];
}

const ORDERED = /^\d+[.)]\s+/;
const BULLET = /^[-*]\s+/;

/**
 * The short markdown of a draft's body as blocks: paragraphs (blank line
 * between), `## ` and `### ` headings, `- ` and `1. ` lists, and the inline
 * marks the renderer knows (`**bold**`, `_italic_`, `[label](url)`). Anything
 * else is reported, not guessed: raw HTML, images, `# ` (the page has one H1,
 * the title), tables.
 */
export function markdownToBlocks(markdown: string): BodyParse {
  const blocks: Block[] = [];
  const problems: string[] = [];
  const groups = markdown
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((group) => group.split("\n").map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0);

  for (const lines of groups) {
    const first = lines[0] ?? "";
    if (/<\/?[a-z][^>]*>/i.test(lines.join(" "))) problems.push(`raw HTML is not allowed: "${first.slice(0, 60)}"`);
    if (/!\[[^\]]*\]\(/.test(lines.join(" "))) problems.push("images in the body are not allowed (the piece has one photograph, the hero)");
    if (/^#\s/.test(first)) {
      problems.push(`"# " is the page's H1 (the title); use "## " for a section: "${first.slice(0, 60)}"`);
      continue;
    }
    if (/^\|/.test(first)) {
      problems.push("tables are not supported in a news body");
      continue;
    }
    const heading = /^(#{2,3})\s+(.+)$/.exec(first);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1] === "##" ? 2 : 3, text: (heading[2] ?? "").trim() } as Block);
      const rest = lines.slice(1);
      if (rest.length > 0) blocks.push(...groupBlocks(rest));
      continue;
    }
    blocks.push(...groupBlocks(lines));
  }
  return { blocks, problems };
}

function groupBlocks(lines: string[]): Block[] {
  if (lines.every((line) => BULLET.test(line))) {
    return [{ type: "list", ordered: false, items: lines.map((line) => line.replace(BULLET, "")) } as Block];
  }
  if (lines.every((line) => ORDERED.test(line))) {
    return [{ type: "list", ordered: true, items: lines.map((line) => line.replace(ORDERED, "")) } as Block];
  }
  return [{ type: "paragraph", text: lines.join(" ") } as Block];
}

/** Every `[label](href)` in a text. */
export function inlineLinks(text: string): string[] {
  return tokenize(text).flatMap((token) => (token.kind === "link" ? [token.href] : []));
}

/** A link a piece may carry: an internal page of its own language, or an official source. */
export function allowedBodyLink(href: string, locale: Locale): boolean {
  if (href.startsWith(`/${locale}/`)) return true;
  return isOfficialSourceUrl(href);
}

/* -------------------------------------------------------------------------- */
/* Fixed copy                                                                  */
/* -------------------------------------------------------------------------- */

const HUB_INTRO: Record<Locale, string> = {
  ca: "Més informació",
  es: "Más información",
  en: "More information",
};

const HUB_LABEL: Record<Locale, string> = {
  ca: "la guia completa, actualitzada",
  es: "la guía completa, actualizada",
  en: "the full guide, kept up to date",
};

const CORRECTION_TITLE: Record<Locale, string> = {
  ca: "Correcció",
  es: "Corrección",
  en: "Correction",
};

const QUOTE_LEAD: Record<Locale, string> = {
  ca: "Text oficial",
  es: "Texto oficial",
  en: "Official text",
};

/* -------------------------------------------------------------------------- */
/* Draft -> entry                                                              */
/* -------------------------------------------------------------------------- */

export interface StampedCorrection {
  /** The real instant it was published (the ledger's stamp). */
  at: string;
  text: Partial<Record<Locale, string>>;
}

export interface NewsArticleInput {
  /** The real instant of first publication; never moves. */
  publishedAt: string;
  corrections: StampedCorrection[];
}

/** The day the sources were last read: the latest `readAt`, as a Madrid day. */
export function draftVerifiedAt(draft: Pick<NewsDraft, "sources">): string {
  const days = draft.sources.map((source) =>
    /^\d{4}-\d{2}-\d{2}$/.test(source.readAt) ? source.readAt : madridDay(new Date(source.readAt)),
  );
  return days.sort().at(-1) ?? "";
}

/** "Correcció (3 de desembre de 2026, 14:05): …" as the callout's text. */
export function correctionBlock(correction: StampedCorrection, locale: Locale): Block | null {
  const note = correction.text[locale] ?? correction.text.es;
  if (!note) return null;
  return {
    type: "callout",
    tone: "warning",
    title: `${CORRECTION_TITLE[locale]} (${formatDateAndTime(new Date(correction.at), locale)})`,
    text: note,
  } as Block;
}

/** The line that closes every piece: its hub. */
export function hubLine(locale: Locale, hubPath: string, label?: string): Block {
  const href = `${normalisePath(hubPath)}/`;
  return { type: "paragraph", text: `**${HUB_INTRO[locale]}:** [${label ?? HUB_LABEL[locale]}](${href}).` } as Block;
}

/** The body of one edition: corrections (newest first), lead, body, the first official source's words, the hub. */
export function editionBlocks(draft: NewsDraft, locale: Locale, corrections: StampedCorrection[]): Block[] {
  const edition = draftEdition(draft, locale);
  const hub = draft.hub[locale];
  if (!edition || !hub) throw new Error(`${draft.id}: no ${locale} edition or hub`);
  const blocks: Block[] = [];
  for (const correction of [...corrections].reverse()) {
    const block = correctionBlock(correction, locale);
    if (block) blocks.push(block);
  }
  blocks.push({ type: "paragraph", text: edition.lead, lead: true } as Block);
  blocks.push(...markdownToBlocks(edition.body).blocks);
  const official = draft.sources.find((source) => isOfficialSourceUrl(source.url));
  if (official) {
    blocks.push({
      type: "quote",
      text: official.quote,
      cite: `${QUOTE_LEAD[locale]}: ${official.title ?? official.publisher}`.slice(0, 240),
      citeUrl: official.url,
    } as Block);
  }
  blocks.push(hubLine(locale, hub, draft.hubLabel?.[locale]));
  return blocks;
}

export function draftSources(draft: NewsDraft): B2Source[] {
  return draft.sources.map((source) => ({
    name: source.title ?? source.publisher,
    url: source.url,
    publisher: source.publisher,
    ref: null,
  }));
}

/** The entry the publisher writes (publishB2UnkeyedArticle). */
export function draftToArticle(draft: NewsDraft, input: NewsArticleInput): B2UnkeyedArticle {
  const heroKey = draftImageKey(draft.image);
  if (!heroKey) throw new Error(`${draft.id}: image ${draft.image} is not /img/16x9/<key>.jpg`);
  const locales = draftLocales(draft);
  const alt = Object.fromEntries(
    (["ca", "es", "en"] as const).map((locale) => [locale, draft.imageAlt?.[locale] ?? draftEdition(draft, locale)?.title ?? draft.es.title]),
  ) as Record<Locale, string>;
  const editions = Object.fromEntries(
    locales.map((locale) => {
      const edition = draftEdition(draft, locale);
      if (!edition) throw new Error(`${draft.id}: no ${locale} edition`);
      return [
        locale,
        {
          path: newsPath(locale, edition.slug),
          title: edition.title,
          seoTitle: edition.seoTitle,
          seoDescription: edition.description,
          excerpt: edition.description,
          blocks: editionBlocks(draft, locale, input.corrections),
        },
      ];
    }),
  ) as B2UnkeyedArticle["editions"];
  return {
    entryKey: newsEntryKey(draft.id),
    entryType: "news",
    categoryKey: draft.category ?? "public-services",
    heroKey,
    heroAlt: alt,
    sources: draftSources(draft),
    verifiedAt: draftVerifiedAt(draft),
    publishedAt: input.publishedAt,
    editions,
  };
}

/**
 * What a reader sees of the piece, minus the corrections and the read dates:
 * if this changes after publication, the change needs a correction note
 * (never a silent edit). A re-read of the sources that changes nothing else
 * needs none.
 */
export function draftFingerprint(draft: NewsDraft): string {
  return stableJson({
    hub: draft.hub,
    image: draftImageKey(draft.image),
    imageAlt: draft.imageAlt ?? null,
    hubLabel: draft.hubLabel ?? null,
    category: draft.category ?? null,
    sources: draft.sources.map((source) => ({ url: source.url, publisher: source.publisher, quote: source.quote, title: source.title ?? null })),
    ca: draft.ca,
    es: draft.es,
    en: draft.en ?? null,
  });
}

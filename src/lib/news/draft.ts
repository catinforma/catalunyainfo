import { z } from "zod";

import type { Locale } from "@/lib/i18n/config";

/**
 * The service-news engine (lot 38A, 3 Dec 2026): one JSON file per piece,
 * written by the head into the drafts directory on the server
 * (`/srv/catalunyainfo/live/news-drafts/<id>.json`, `NEWS_DRAFTS_DIR`), checked
 * with `npm run -s news:check <file>`, shown to the owner, and published only
 * after his «ok» with `ops/vps/news-publish.sh <id>`, without a deploy.
 * docs/NEWS_RUNBOOK.md has the daily flow and the rules.
 *
 * The field names are a contract with whoever drafts the pieces (lot 38B):
 * never rename one; a new field must be optional.
 */

/** Slug-safe: lowercase letters, digits and single hyphens. Never starts with `_` (the ledger file is `_ledger.json`). */
export const NEWS_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const NEWS_SLUG_PATTERN = NEWS_ID_PATTERN;

export const NEWS_LIMITS = {
  idMax: 80,
  slugMax: 90,
  titleMax: 110,
  seoTitleMax: 60,
  descriptionMin: 70,
  descriptionMax: 160,
  leadMin: 60,
  leadMax: 420,
  bodyMin: 200,
  /** "Short": a service piece says what changed, for whom, from when, and where the official text is. */
  bodyMax: 3000,
  quoteMin: 12,
  quoteMax: 600,
} as const;

const text = z.string().trim().min(1);

/** One language's edition of a piece. */
export const newsEditionSchema = z.object({
  title: text,
  seoTitle: text,
  description: text,
  lead: text,
  /** Markdown, short: paragraphs, `## ` headings, `- ` or `1. ` lists, `**bold**`, `_italic_`, `[label](url)`. No HTML, no images. */
  body: text,
  slug: text,
});

export type NewsEdition = z.infer<typeof newsEditionSchema>;

export const newsSourceSchema = z.object({
  url: z.string().trim().url(),
  /** "Generalitat de Catalunya", "BOE", "TMB"… */
  publisher: text,
  /** Words copied from the source, which `news:check` looks for on the page. */
  quote: text,
  /** When the head read it: "2026-12-03" or "2026-12-03T09:40:00+01:00". */
  readAt: text,
  /** Optional: the document's own title or reference ("DOGC núm. 9551, 27.11.2025"). */
  title: z.string().trim().min(1).optional(),
});

export type NewsSource = z.infer<typeof newsSourceSchema>;

const localized = z.object({ ca: text, es: text, en: text.optional() });

export const newsDraftSchema = z.object({
  id: text,
  /** The hub each edition links and that links the piece back: internal paths, "/ca/guies/vagues-catalunya/". */
  hub: z.object({ ca: text, es: text, en: text.optional() }),
  /** A 16:9 crop of a licensed manifest photograph: "/img/16x9/<key>.jpg" (app/img/[ratio]/[file]). */
  image: text,
  sources: z.array(newsSourceSchema).min(1),
  ca: newsEditionSchema,
  es: newsEditionSchema,
  en: newsEditionSchema.optional(),
  /* ---- optional additions (never required by the drafting side) ---- */
  /** The image's alt text; the edition's title when absent. */
  imageAlt: localized.optional(),
  /** The link text of the hub line at the end of the piece; a generic label when absent. */
  hubLabel: localized.optional(),
  /** Category key on `entries`; "public-services" when absent. */
  category: z.string().trim().regex(/^[a-z0-9-]+$/).optional(),
  /**
   * Corrections, oldest first, one per correction ever made: never edited or
   * removed once published. The publisher stamps each new one with the real
   * instant and the page prints them with that date and time.
   */
  corrections: z.array(localized).optional(),
});

export type NewsDraft = z.infer<typeof newsDraftSchema>;

export type NewsLocale = Locale;

/** The languages a draft is written in: ca and es always, en when present. */
export function draftLocales(draft: Pick<NewsDraft, "en">): Locale[] {
  return draft.en ? ["ca", "es", "en"] : ["ca", "es"];
}

export function draftEdition(draft: NewsDraft, locale: Locale): NewsEdition | undefined {
  return locale === "en" ? draft.en : draft[locale];
}

/** `news-<id>`: the stable key on `entries`. */
export function newsEntryKey(id: string): string {
  return `news-${id}`;
}

/**
 * The manifest key of the draft's image. "/img/16x9/<key>.jpg" is the form to
 * write; "/images/<key>.webp" (the manifest URL) is read as the same photograph.
 */
export function draftImageKey(image: string): string | null {
  const path = image.replace(/^https:\/\/www\.catalunyainfo\.com/, "");
  const crop = /^\/img\/16x9\/([a-z0-9-]+)\.jpg$/.exec(path);
  if (crop?.[1]) return crop[1];
  const original = /^\/images\/([a-z0-9-]+)\.webp$/.exec(path);
  return original?.[1] ?? null;
}

/** "/ca/guies/x/" and "/ca/guies/x" are the same page. */
export function normalisePath(path: string): string {
  const trimmed = path.trim().replace(/[?#].*$/, "");
  const withLead = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLead.length > 1 ? withLead.replace(/\/+$/, "") : withLead;
}

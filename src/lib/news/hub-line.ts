import type { Block } from "@/lib/content/blocks";
import { tokenize } from "@/lib/content/inline-text";
import type { Locale } from "@/lib/i18n/config";

import type { HubNewsLink } from "./ledger";

/**
 * The line a hub prints to link its dated news pieces (lot 38A, generalised
 * from the strike hubs' `strikeNewsItem`, lib/content/batch02/strike-news.ts):
 * "**Notícia:** [title](/ca/actualitat/…/)" for one piece in a row of a hub,
 * "**Notícies recents:** [title](…) · [title](…)" under a hub's byline for
 * the pieces of the last 7 days (components/RecentNews.tsx). It adds a link;
 * it never changes the hub's title, H1 or lead.
 */

export const NEWS_LABEL: Record<Locale, string> = { ca: "Notícia", es: "Noticia", en: "News" };

export const RECENT_NEWS_LABEL: Record<Locale, string> = { ca: "Notícies recents", es: "Noticias recientes", en: "Recent news" };

/** `**Notícia:** [title](href)` */
export function newsLinkMarkdown(locale: Locale, title: string, href: string, label: string = NEWS_LABEL[locale]): string {
  return `**${label}:** [${title.replace(/[[\]]/g, "")}](${href})`;
}

/** `**Notícies recents:** [a](…) · [b](…)`, or null when there is none. */
export function recentNewsLine(locale: Locale, links: readonly HubNewsLink[]): string | null {
  if (links.length === 0) return null;
  return `**${RECENT_NEWS_LABEL[locale]}:** ${links.map((link) => `[${link.title.replace(/[[\]]/g, "")}](${link.href})`).join(" · ")}`;
}

/** "Més informació:", the intro of the line that closes every piece (lib/news/article.ts hubLine). */
export const HUB_INTRO: Record<Locale, string> = {
  ca: "Més informació",
  es: "Más información",
  en: "More information",
};

/** The hub link's text when the draft gives no `hubLabel`. */
export const HUB_LABEL: Record<Locale, string> = {
  ca: "la guia completa, actualitzada",
  es: "la guía completa, actualizada",
  en: "the full guide, kept up to date",
};

/** The label of the hub link under a piece's byline (NewsHubLine). */
export const HUB_TOP_LABEL: Record<Locale, string> = {
  ca: "Guia completa",
  es: "Guía completa",
  en: "Full guide",
};

/**
 * The line under a news piece's byline (lot 47B, 5 Dec 2026). True of every
 * piece of the news engine: none goes out without the founder's «ok»
 * (docs/NEWS_RUNBOOK.md, step 4). Only on `type: "news"` entries, not on the
 * strike and election guides marked up as NewsArticle (lib/seo/news-cycle.ts),
 * which predate that rule. It claims that approval and nothing more.
 */
export const NEWS_APPROVAL_NOTE: Record<Locale, string> = {
  ca: "Cada notícia l'aprova el fundador abans de publicar-se.",
  es: "Cada noticia la aprueba el fundador antes de publicarse.",
  en: "Every news story is approved by the founder before it is published.",
};

/**
 * The hub a published piece links at its end ("**Més informació:** [label](/ca/…/)."),
 * read back from the piece's stored body, so the line under the byline works
 * for every piece already live without a re-publish (which would move its
 * dateModified). Null when the body has no such line.
 */
export function newsHubLink(body: readonly Block[], locale: Locale): { label: string; href: string } | null {
  const intro = `**${HUB_INTRO[locale]}:**`;
  for (let i = body.length - 1; i >= 0; i -= 1) {
    const block = body[i] as { type?: string; text?: unknown };
    if (block?.type !== "paragraph" || typeof block.text !== "string" || !block.text.startsWith(intro)) continue;
    const link = tokenize(block.text).find((token) => token.kind === "link");
    if (link && link.kind === "link" && link.href.startsWith(`/${locale}/`)) return { label: link.label, href: link.href };
  }
  return null;
}

/**
 * The hub line under a piece's byline (4 Dec 2026, lot 46C): the reader who
 * wants the evergreen guide (every town, every date) finds it on the first
 * screen, not only after the sources. "**Guia completa:** [label](href)", or
 * the bare generic label when the draft named none.
 */
export function newsHubTopLine(locale: Locale, link: { label: string; href: string }): string {
  const label = link.label.replace(/[[\]]/g, "");
  if (label === HUB_LABEL[locale]) return `[${label.charAt(0).toUpperCase()}${label.slice(1)}](${link.href})`;
  return `**${HUB_TOP_LABEL[locale]}:** [${label}](${link.href})`;
}

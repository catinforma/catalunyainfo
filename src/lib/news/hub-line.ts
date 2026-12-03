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

import { renderInline } from "@/lib/content/inline";
import type { Locale } from "@/lib/i18n/config";
import { recentNewsLine } from "@/lib/news/hub-line";
import { readLedger, recentNewsFor } from "@/lib/news/ledger";

/**
 * "Notícies recents: …": the service-news pieces of the last 7 days whose
 * hub is this page (lot 38A), from the news ledger on the server's disk
 * (lib/news/ledger.ts), so a piece published without a deploy is linked
 * from its hub as soon as the publish endpoint revalidates the hub.
 *
 * Rendered under the byline of every article (EntryArticle) and every
 * code-built page (PageByline); on the pages that are no piece's hub, which
 * is nearly all of them, it renders nothing. A small text line: it never
 * touches the title, the H1 or the lead.
 */
export async function RecentNews({ locale, path, className = "mt-2" }: { locale: Locale; path: string; className?: string }) {
  if (!path) return null;
  const line = recentNewsLine(locale, recentNewsFor(await readLedger(), locale, path, new Date()));
  if (!line) return null;
  return <p className={`${className} text-sm text-[var(--color-ink-soft)]`}>{renderInline(line)}</p>;
}

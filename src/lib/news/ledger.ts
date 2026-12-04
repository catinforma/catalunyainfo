import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { Locale } from "@/lib/i18n/config";

import { normalisePath } from "./draft";

/**
 * The ledger of published service-news pieces: `_ledger.json` in the drafts
 * directory, written only by the publish endpoint (app/api/admin/news) after
 * the database write succeeded.
 *
 * It holds what the database cannot say without a migration: the real
 * instant each piece first went out (so a re-publish never moves it), the
 * fingerprint of what was published (so an edit without a correction note is
 * refused), the instant of each correction, the hub each edition belongs to
 * (the hubs' "Notícies recents" line reads it, RecentNews.tsx), and whether
 * the piece was withdrawn.
 *
 * Like the lottery feed (lib/programmatic/lottery-live/feed.ts), the
 * directory lives under /srv/catalunyainfo/live, owned by the deploy user
 * the service runs as, never under shared/.
 */

export const DEFAULT_NEWS_DRAFTS_DIR = "/srv/catalunyainfo/live/news-drafts";
export const LEDGER_FILE = "_ledger.json";

/** How long a piece is listed on its hub. */
export const HUB_NEWS_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
/** At most this many pieces on one hub line. */
export const HUB_NEWS_MAX = 3;

export function newsDraftsDir(): string {
  return process.env.NEWS_DRAFTS_DIR || DEFAULT_NEWS_DRAFTS_DIR;
}

export interface LedgerCorrection {
  at: string;
  text: Partial<Record<Locale, string>>;
}

export interface LedgerItem {
  id: string;
  entryKey: string;
  /** The real instant of first publication, as the database stored it. Never moves. */
  publishedAt: string;
  /** The last publish that changed what a reader sees. */
  updatedAt: string;
  /** draftFingerprint of the last published draft. */
  fingerprint: string;
  /** Public paths per language, "/ca/actualitat/<slug>/". */
  hrefs: Partial<Record<Locale, string>>;
  titles: Partial<Record<Locale, string>>;
  /** The hub of each language, normalised ("/ca/guies/vagues-catalunya"). */
  hubs: Partial<Record<Locale, string>>;
  /** The photograph's key (lib/content/images.ts), for the reuse check (validate.ts); absent before 4 Dec 2026, lot 46C. */
  image?: string;
  corrections: LedgerCorrection[];
  withdrawnAt?: string;
  withdrawnNote?: string;
}

export interface Ledger {
  version: 1;
  items: LedgerItem[];
}

export const EMPTY_LEDGER: Ledger = { version: 1, items: [] };

export function parseLedger(raw: string): Ledger {
  const parsed = JSON.parse(raw) as Partial<Ledger>;
  if (parsed?.version !== 1 || !Array.isArray(parsed.items)) throw new Error("not a news ledger (version 1)");
  return { version: 1, items: parsed.items };
}

export function ledgerItem(ledger: Ledger, id: string): LedgerItem | undefined {
  return ledger.items.find((item) => item.id === id);
}

/** The ledger with `item` in place of the one with its id (or added). */
export function withItem(ledger: Ledger, item: LedgerItem): Ledger {
  const rest = ledger.items.filter((existing) => existing.id !== item.id);
  return { version: 1, items: [...rest, item].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt)) };
}

/* -------------------------------------------------------------------------- */
/* The hubs' line                                                              */
/* -------------------------------------------------------------------------- */

export interface HubNewsLink {
  title: string;
  href: string;
  publishedAt: string;
}

/**
 * The pieces a hub lists in `locale`: those whose hub is this page, published
 * in the last 7 days (and not in the future), not withdrawn; newest first, at
 * most HUB_NEWS_MAX.
 */
export function recentNewsFor(ledger: Ledger, locale: Locale, hubPath: string, now: Date): HubNewsLink[] {
  const hub = normalisePath(hubPath);
  const since = now.getTime() - HUB_NEWS_WINDOW_MS;
  return ledger.items
    .filter((item) => !item.withdrawnAt && item.hubs[locale] && normalisePath(item.hubs[locale] ?? "") === hub)
    .filter((item) => {
      const at = Date.parse(item.publishedAt);
      return at >= since && at <= now.getTime();
    })
    .flatMap((item) => {
      const href = item.hrefs[locale];
      const title = item.titles[locale];
      return href && title ? [{ title, href, publishedAt: item.publishedAt }] : [];
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, HUB_NEWS_MAX);
}

/**
 * Hubs to re-render on any publish: those of pieces from the last 14 days,
 * so a piece that has just aged out of the 7-day line also leaves its hub
 * (static hubs are only rebuilt when revalidated).
 */
export function hubsToRefresh(ledger: Ledger, now: Date): string[] {
  const since = now.getTime() - 2 * HUB_NEWS_WINDOW_MS;
  const hubs = new Set<string>();
  for (const item of ledger.items) {
    if (Date.parse(item.publishedAt) < since) continue;
    for (const hub of Object.values(item.hubs)) if (hub) hubs.add(normalisePath(hub));
  }
  return [...hubs];
}

/* -------------------------------------------------------------------------- */
/* Disk                                                                        */
/* -------------------------------------------------------------------------- */

let memo: { dir: string; at: number; ledger: Ledger } | null = null;
const MEMO_MS = 60_000;

/**
 * The ledger, or an empty one when the file is missing or unreadable (a page
 * must render without it). Kept in memory for a minute per process; the
 * publish endpoint runs in the same process and drops the memo when it writes.
 */
export async function readLedger(dir: string = newsDraftsDir(), now: number = Date.now()): Promise<Ledger> {
  if (memo && memo.dir === dir && now - memo.at < MEMO_MS) return memo.ledger;
  let ledger: Ledger = EMPTY_LEDGER;
  try {
    ledger = parseLedger(await readFile(join(dir, LEDGER_FILE), "utf8"));
  } catch {
    ledger = EMPTY_LEDGER;
  }
  memo = { dir, at: now, ledger };
  return ledger;
}

/** Strict read for the publisher: a missing file is an empty ledger, a broken one an error (never overwrite it blind). */
export async function readLedgerStrict(dir: string = newsDraftsDir()): Promise<Ledger> {
  let raw: string;
  try {
    raw = await readFile(join(dir, LEDGER_FILE), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") return EMPTY_LEDGER;
    throw error;
  }
  return parseLedger(raw);
}

/** Atomic write (temporary file + rename), then the memo is dropped. */
export async function writeLedger(ledger: Ledger, dir: string = newsDraftsDir()): Promise<void> {
  await mkdir(dir, { recursive: true });
  const tmp = join(dir, `.${LEDGER_FILE}.${process.pid}.tmp`);
  await writeFile(tmp, `${JSON.stringify(ledger, null, 2)}\n`, "utf8");
  await rename(tmp, join(dir, LEDGER_FILE));
  memo = null;
}

export function forgetLedgerMemo(): void {
  memo = null;
}

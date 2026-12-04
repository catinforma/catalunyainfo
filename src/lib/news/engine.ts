import type { B2UnkeyedArticle } from "@/lib/content/batch02/shared";
import type { Locale } from "@/lib/i18n/config";
import { SECTION_SEGMENTS } from "@/lib/i18n/routes";

import { draftFingerprint, draftToArticle, newsHref, type StampedCorrection } from "./article";
import { NEWS_ID_PATTERN, draftEdition, draftImageKey, draftLocales, newsEntryKey, normalisePath } from "./draft";
import { hubsToRefresh, ledgerItem, withItem, type Ledger, type LedgerItem } from "./ledger";
import type { CheckResult, PublishKind } from "./validate";

/**
 * Publish and withdraw a service-news piece (lot 38A), with the database,
 * the disk and the checks passed in, so the logic is tested without any of
 * them (tests/news-engine.test.ts) and the endpoint (app/api/admin/news)
 * only wires the real ones.
 *
 * Idempotent: publishing the same approved draft twice writes the same rows
 * (the shared publisher upserts on the entry key and leaves `updated_at`
 * alone when nothing changed) with the same `publishedAt`, the real instant
 * of the first publication, kept in the ledger and never moved.
 */

export interface EngineDeps {
  now: () => Date;
  readDraft: (id: string) => Promise<unknown>;
  readLedger: () => Promise<Ledger>;
  writeLedger: (ledger: Ledger) => Promise<void>;
  /** checkDraft with the endpoint's network and database checks bound. */
  check: (raw: unknown, ledger: Ledger, id: string) => Promise<CheckResult>;
  /** The shared publisher (publishB2UnkeyedArticle): returns the publication instant it stored. */
  publish: (article: B2UnkeyedArticle) => Promise<{ publishedAt: string }>;
}

export interface WithdrawDeps {
  now: () => Date;
  readLedger: () => Promise<Ledger>;
  writeLedger: (ledger: Ledger) => Promise<void>;
  /** Takes the editions out of every listing (archiveTranslations). */
  archive: (paths: { locale: Locale; path: string }[]) => Promise<unknown>;
  /** A permanent redirect from the piece's URL to its hub (the `redirects` table). */
  redirect: (from: string, to: string, note: string) => Promise<void>;
}

export interface EngineOutcome {
  ok: boolean;
  action: "publish" | "withdraw" | "check";
  kind: PublishKind | null;
  errors: string[];
  warnings: string[];
  item: LedgerItem | null;
  /** Public paths to revalidate, purge (and, for the pieces, ping). */
  piecePaths: string[];
  hubPaths: string[];
  sectionPaths: string[];
}

function fail(action: EngineOutcome["action"], errors: string[], warnings: string[] = []): EngineOutcome {
  return { ok: false, action, kind: null, errors, warnings, item: null, piecePaths: [], hubPaths: [], sectionPaths: [] };
}

/** The news index of each language, and the home pages that list the newest pieces. */
export function newsSectionPaths(locales: readonly Locale[]): string[] {
  return locales.flatMap((locale) => [`/${locale}/${SECTION_SEGMENTS.news[locale]}`, `/${locale}`]);
}

/** Validation only, as `news:check` runs it, but against the server's ledger and database. */
export async function checkNews(id: string, deps: Pick<EngineDeps, "readDraft" | "readLedger" | "check">): Promise<EngineOutcome> {
  if (!NEWS_ID_PATTERN.test(id)) return fail("check", [`bad id "${id}"`]);
  const ledger = await deps.readLedger();
  let raw: unknown;
  try {
    raw = await deps.readDraft(id);
  } catch (error) {
    return fail("check", [`cannot read the draft ${id}.json: ${(error as Error).message}`]);
  }
  const result = await deps.check(raw, ledger, id);
  return { ...fail("check", result.errors, result.warnings), ok: result.ok, kind: result.kind };
}

export async function publishNews(id: string, deps: EngineDeps): Promise<EngineOutcome> {
  if (!NEWS_ID_PATTERN.test(id)) return fail("publish", [`bad id "${id}"`]);
  const ledger = await deps.readLedger();
  let raw: unknown;
  try {
    raw = await deps.readDraft(id);
  } catch (error) {
    return fail("publish", [`cannot read the draft ${id}.json: ${(error as Error).message}`]);
  }
  const result = await deps.check(raw, ledger, id);
  if (!result.ok || !result.draft) return { ...fail("publish", result.errors, result.warnings), kind: result.kind };
  const draft = result.draft;
  const now = deps.now();
  const previous = ledgerItem(ledger, draft.id);

  // Corrections already out keep their instant; a new one gets this one.
  const corrections: StampedCorrection[] = (draft.corrections ?? []).map((text, index) => ({
    at: previous?.corrections[index]?.at ?? now.toISOString(),
    text: { ca: text.ca, es: text.es, ...(text.en ? { en: text.en } : {}) },
  }));

  const article = draftToArticle(draft, { publishedAt: previous?.publishedAt ?? now.toISOString(), corrections });
  const stored = await deps.publish(article);

  const locales = draftLocales(draft);
  const hrefs: LedgerItem["hrefs"] = {};
  const titles: LedgerItem["titles"] = {};
  const hubs: LedgerItem["hubs"] = {};
  for (const locale of locales) {
    const edition = draftEdition(draft, locale);
    const hub = draft.hub[locale];
    if (!edition || !hub) continue;
    hrefs[locale] = newsHref(locale, edition.slug);
    titles[locale] = edition.title;
    hubs[locale] = normalisePath(hub);
  }
  const item: LedgerItem = {
    id: draft.id,
    entryKey: newsEntryKey(draft.id),
    publishedAt: previous?.publishedAt ?? stored.publishedAt,
    updatedAt: result.kind === "unchanged" && previous ? previous.updatedAt : now.toISOString(),
    fingerprint: draftFingerprint(draft),
    hrefs,
    titles,
    hubs,
    ...(draftImageKey(draft.image) ? { image: draftImageKey(draft.image) ?? undefined } : {}),
    corrections,
  };
  const next = withItem(ledger, item);
  await deps.writeLedger(next);

  const piecePaths = Object.values(hrefs).map((href) => normalisePath(href ?? ""));
  const hubPaths = [...new Set([...Object.values(hubs).map((hub) => hub ?? ""), ...hubsToRefresh(next, now)])].filter(Boolean);
  return {
    ok: true,
    action: "publish",
    kind: result.kind,
    errors: [],
    warnings: result.warnings,
    item,
    piecePaths,
    hubPaths,
    sectionPaths: newsSectionPaths(locales),
  };
}

/**
 * Withdraw a piece (a serious error that a correction cannot fix, or a
 * duplicate): its editions leave every listing, sitemap and feed, its URLs
 * answer with a permanent redirect to the hub, it leaves the hub's line, and
 * the ledger keeps when and why. The database rows are kept (archived), so
 * the record of what was published stays.
 */
export async function withdrawNews(id: string, note: string, deps: WithdrawDeps): Promise<EngineOutcome> {
  if (!NEWS_ID_PATTERN.test(id)) return fail("withdraw", [`bad id "${id}"`]);
  if (note.trim().length < 10) return fail("withdraw", ["a withdrawal needs a reason (at least 10 characters)"]);
  const ledger = await deps.readLedger();
  const previous = ledgerItem(ledger, id);
  if (!previous) return fail("withdraw", [`"${id}" was never published`]);
  const now = deps.now();
  const locales = (Object.keys(previous.hrefs) as Locale[]).filter((locale) => previous.hrefs[locale]);
  const paths = locales.map((locale) => ({ locale, path: normalisePath(previous.hrefs[locale] ?? "").replace(`/${locale}/`, "") }));
  await deps.archive(paths);
  for (const locale of locales) {
    const from = previous.hrefs[locale];
    const hub = previous.hubs[locale];
    if (from && hub) await deps.redirect(from, `${hub}/`, `news withdrawn ${now.toISOString().slice(0, 10)}: ${note}`.slice(0, 300));
  }
  const item: LedgerItem = previous.withdrawnAt ? previous : { ...previous, withdrawnAt: now.toISOString(), withdrawnNote: note.trim() };
  const next = withItem(ledger, item);
  await deps.writeLedger(next);
  return {
    ok: true,
    action: "withdraw",
    kind: "withdrawn",
    errors: [],
    warnings: previous.withdrawnAt ? [`already withdrawn on ${previous.withdrawnAt}`] : [],
    item,
    piecePaths: locales.map((locale) => normalisePath(previous.hrefs[locale] ?? "")),
    hubPaths: Object.values(previous.hubs).filter((hub): hub is string => Boolean(hub)),
    sectionPaths: newsSectionPaths(locales),
  };
}

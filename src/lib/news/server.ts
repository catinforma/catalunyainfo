import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { archiveTranslations } from "@/lib/content/archive-paths";
import { publishB2UnkeyedArticle } from "@/lib/content/batch02/publish";
import { resolvePath } from "@/lib/content/repository";
import { requireDb, schema } from "@/lib/db/client";
import type { Locale } from "@/lib/i18n/config";

import { newsEntryKey } from "./draft";
import type { EngineDeps, WithdrawDeps } from "./engine";
import { hubExistsOnSite } from "./http-checks";
import { newsDraftsDir, readLedgerStrict, writeLedger } from "./ledger";
import { checkDraft, type PathState } from "./validate";

/**
 * The real dependencies of the news engine (engine.ts) inside the running
 * site: drafts and ledger on the server's disk (NEWS_DRAFTS_DIR), the shared
 * publisher, and the database for slug collisions. The hubs are checked on
 * the public site (a code-built hub has no database row).
 */

/** A piece URL is free when no published page has it, or the page there is this piece. */
async function pathState(locale: Locale, href: string, id: string): Promise<PathState> {
  const path = href.replace(new RegExp(`^/${locale}/`), "").replace(/\/$/, "");
  try {
    const entry = await resolvePath(locale, path);
    if (!entry) return "free";
    return entry.key === newsEntryKey(id) ? "free" : "taken";
  } catch {
    return "unknown";
  }
}

export function engineDeps(dir: string = newsDraftsDir()): EngineDeps {
  const hubExists = hubExistsOnSite();
  return {
    now: () => new Date(),
    readDraft: async (id) => JSON.parse(await readFile(join(dir, `${id}.json`), "utf8")),
    readLedger: () => readLedgerStrict(dir),
    writeLedger: (ledger) => writeLedger(ledger, dir),
    check: (raw, ledger, id) =>
      checkDraft(raw, {
        now: new Date(),
        ledger,
        expectedId: id,
        hubExists,
        pathState: (locale, href) => pathState(locale, href, id),
      }),
    publish: async (article) => {
      const result = await publishB2UnkeyedArticle(article);
      return { publishedAt: result.publishedAt };
    },
  };
}

export function withdrawDeps(dir: string = newsDraftsDir()): WithdrawDeps {
  return {
    now: () => new Date(),
    readLedger: () => readLedgerStrict(dir),
    writeLedger: (ledger) => writeLedger(ledger, dir),
    archive: (paths) => archiveTranslations(paths),
    redirect: async (from, to, note) => {
      const db = requireDb();
      await db
        .insert(schema.redirects)
        .values({ fromPath: from, toPath: to, kind: "permanent", note })
        .onConflictDoUpdate({ target: schema.redirects.fromPath, set: { toPath: to, kind: "permanent", note } });
    },
  };
}

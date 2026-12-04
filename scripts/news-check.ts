/**
 * `npm run -s news:check -- <file.json> [--offline] [--no-quotes]` (the `--` keeps npm from taking the flags)
 *
 * Checks one service-news draft (src/lib/news/draft.ts) before the owner sees
 * it, and prints the summary the head pastes to him in chat
 * (docs/NEWS_RUNBOOK.md). Exit 0 when it passes, 1 when it does not.
 *
 * Same checks as the publish endpoint (src/lib/news/validate.ts), plus:
 *  - the slugs of the other drafts in the same directory and the ledger
 *    there (`_ledger.json`, read when it exists);
 *  - against the live site (NEWS_CHECK_ORIGIN, www by default): each hub
 *    answers 200 and each new piece URL is still free (`--offline` skips both;
 *    they become warnings);
 *  - each source page still carries its quote (`--no-quotes` skips; a PDF or
 *    a blocked page is a warning, a page without the words an error).
 */
import { readFile, readdir } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

import { newsHref } from "../src/lib/news/article.ts";
import { draftEdition, draftLocales, newsDraftSchema } from "../src/lib/news/draft.ts";
import { LIVE_ORIGIN, hubExistsOnSite, pathStateOnSite, quoteOnPage } from "../src/lib/news/http-checks.ts";
import { EMPTY_LEDGER, LEDGER_FILE, parseLedger, type Ledger } from "../src/lib/news/ledger.ts";
import { checkDraft, draftSummary } from "../src/lib/news/validate.ts";

const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith("--"));
const offline = args.includes("--offline");
const noQuotes = args.includes("--no-quotes") || offline;

if (!file) {
  console.error("usage: npm run -s news:check -- <draft.json> [--offline] [--no-quotes]");
  process.exit(2);
}

const dir = dirname(file);
const origin = process.env.NEWS_CHECK_ORIGIN || LIVE_ORIGIN;

let raw: unknown;
try {
  raw = JSON.parse(await readFile(file, "utf8"));
} catch (error) {
  console.error(`cannot read ${file}: ${(error as Error).message}`);
  process.exit(1);
}

let ledger: Ledger = EMPTY_LEDGER;
try {
  ledger = parseLedger(await readFile(join(dir, LEDGER_FILE), "utf8"));
} catch (error) {
  if ((error as NodeJS.ErrnoException)?.code !== "ENOENT") console.error(`warning: ${LEDGER_FILE} unreadable (${(error as Error).message}); checked as if nothing were published`);
}

const otherDrafts: { id: string; hrefs: Partial<Record<"ca" | "es" | "en", string>>; image?: string | null }[] = [];
for (const name of await readdir(dir).catch(() => [] as string[])) {
  if (!name.endsWith(".json") || name.startsWith("_") || name.startsWith(".") || join(dir, name) === join(dir, basename(file))) continue;
  try {
    const other = newsDraftSchema.safeParse(JSON.parse(await readFile(join(dir, name), "utf8")));
    if (!other.success) continue;
    const hrefs: Partial<Record<"ca" | "es" | "en", string>> = {};
    for (const locale of draftLocales(other.data)) {
      const edition = draftEdition(other.data, locale);
      if (edition) hrefs[locale] = newsHref(locale, edition.slug);
    }
    otherDrafts.push({ id: other.data.id, hrefs, image: other.data.image });
  } catch {
    // Not a draft: skipped.
  }
}

const result = await checkDraft(raw, {
  now: new Date(),
  ledger,
  expectedId: basename(file).replace(/\.json$/, ""),
  otherDrafts,
  hubExists: offline ? async () => null : hubExistsOnSite(origin),
  pathState: offline ? async () => "unknown" : pathStateOnSite(origin),
});

if (result.draft && !noQuotes) {
  for (const [index, source] of result.draft.sources.entries()) {
    const found = await quoteOnPage(source.url, source.quote);
    if (found === "missing") result.errors.push(`sources[${index}].quote: not found on ${source.url} today; copy the words exactly`);
    if (found === "unreadable") result.warnings.push(`sources[${index}]: could not read ${source.url} (PDF or blocked): check the quote by hand`);
  }
  result.ok = result.errors.length === 0;
}

console.log(draftSummary(result));
process.exit(result.ok ? 0 : 1);

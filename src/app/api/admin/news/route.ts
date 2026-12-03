import { NextResponse, after } from "next/server";
import { revalidatePath } from "next/cache";

import { authoriseDeployRequest, describeError } from "@/lib/admin/deploy-auth";
import { purgeCdnPaths } from "@/lib/cdn/purge";
import { checkNews, publishNews, withdrawNews, type EngineOutcome } from "@/lib/news/engine";
import { engineDeps, withdrawDeps } from "@/lib/news/server";
import { pingIndexNow } from "@/lib/seo/indexnow";
import { revalidateSitemapAndFeeds } from "@/lib/seo/revalidate-feeds";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Service news without a deploy (lot 38A, 3 Dec 2026; docs/NEWS_RUNBOOK.md).
 *
 *   POST /api/admin/news/?id=<id>&action=check     validate the draft on the server, write nothing
 *   POST /api/admin/news/?id=<id>&action=publish   publish or correct it (idempotent)
 *   POST /api/admin/news/?id=<id>&action=withdraw  body {"note": "why"}: take it down, 301 to its hub
 *
 * Called by ops/vps/news-publish.sh and news-unpublish.sh on the server
 * itself, after the owner's «ok». Same guard as /api/admin/publish
 * (CRON_SECRET, constant-time compare, closed when unset); the secret is
 * never echoed. The draft is read from NEWS_DRAFTS_DIR by id only (the id
 * pattern forbids any path), validated again here with the same checks as
 * `npm run news:check`, written through the shared publisher, and then the
 * piece, its hubs, the news index, the home pages, the sitemap, the news
 * sitemap and the feeds are revalidated and purged, and the piece URLs are
 * sent to IndexNow.
 */
export async function POST(request: Request) {
  if (!authoriseDeployRequest(request)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const url = new URL(request.url);
  const id = url.searchParams.get("id") ?? "";
  const action = url.searchParams.get("action") ?? "check";

  try {
    let outcome: EngineOutcome;
    if (action === "check") {
      outcome = await checkNews(id, engineDeps());
      return NextResponse.json(outcome, { status: outcome.ok ? 200 : 422 });
    } else if (action === "publish") {
      outcome = await publishNews(id, engineDeps());
    } else if (action === "withdraw") {
      const body = (await request.json().catch(() => ({}))) as { note?: unknown };
      outcome = await withdrawNews(id, typeof body.note === "string" ? body.note : "", withdrawDeps());
    } else {
      return NextResponse.json({ ok: false, errors: [`unknown action "${action}"`] }, { status: 400 });
    }
    if (!outcome.ok) return NextResponse.json(outcome, { status: 422 });

    const revalidated = new Set<string>();
    for (const path of [...outcome.piecePaths, ...outcome.hubPaths, ...outcome.sectionPaths]) {
      revalidatePath(path);
      revalidated.add(path);
    }
    for (const feed of revalidateSitemapAndFeeds()) revalidated.add(feed);

    // Cloudflare does not hear revalidatePath (as in /api/admin/publish): purge now, and once more after the response.
    const cdnPurge = await purgeCdnPaths(revalidated, { label: `news ${action} ${id}` });
    if (!cdnPurge.skipped) {
      after(async () => {
        await purgeCdnPaths(revalidated, { label: `news ${action} ${id} (after revalidation)` });
      });
    }
    const indexNow = await pingIndexNow(outcome.piecePaths);
    return NextResponse.json({ ...outcome, revalidated: [...revalidated], cdnPurge, indexNow });
  } catch (error) {
    return NextResponse.json({ ok: false, errors: [describeError(error)] }, { status: 500 });
  }
}

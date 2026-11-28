import { LEGACY_REDIRECTS } from "@/lib/migration/legacy-redirects";

/**
 * URLs that `next.config.ts` answers with a permanent redirect
 * (migration/redirects.csv). They must never be listed as a sitemap <loc>, as
 * anyone's hreflang alternate or as a prerendered page: a redirecting URL in
 * the sitemap is a defect a crawler reports, and Google would keep both.
 *
 * 28 Nov 2026: the strike event pages merged into their hubs (vaga 26
 * novembre, huelga general 11 noviembre and its cities, 17N, 19N, 20N, 23N,
 * education) are rows of the CSV. Their database rows stay published until the
 * `strikes-merged` publish group archives them; this check keeps them out from
 * the deploy on, whatever the database says.
 */
const SOURCES: ReadonlySet<string> = new Set(LEGACY_REDIRECTS.map((redirect) => redirect.from));

/** The path of a URL or path, with no query or fragment, ending in "/". */
function pathOf(pathOrUrl: string): string {
  let path = pathOrUrl;
  if (/^https?:\/\//.test(path)) {
    try {
      path = new URL(path).pathname;
    } catch {
      return path;
    }
  }
  path = path.split("#")[0]?.split("?")[0] ?? path;
  return path.endsWith("/") ? path : `${path}/`;
}

/** Whether this URL (absolute or a path) is the source of a permanent redirect. */
export function isRedirectSource(pathOrUrl: string): boolean {
  return SOURCES.has(pathOf(pathOrUrl));
}

/** The destination a redirect source points to, or null. */
export function redirectTarget(pathOrUrl: string): string | null {
  const path = pathOf(pathOrUrl);
  return LEGACY_REDIRECTS.find((redirect) => redirect.from === path)?.to ?? null;
}

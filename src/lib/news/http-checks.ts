import type { Locale } from "@/lib/i18n/config";

import type { PathState } from "./validate";

/**
 * The checks `news:check` and the publish endpoint make against the live
 * site: a hub must answer 200 (no redirect), a new piece's URL must not
 * exist yet. One GET per path, no redirects followed, a short timeout; any
 * other answer is "unknown" and becomes a warning, never a pass.
 */

const USER_AGENT = "catalunyainfo-news-check";
const TIMEOUT_MS = 10_000;

export const LIVE_ORIGIN = "https://www.catalunyainfo.com";

async function statusOf(origin: string, path: string): Promise<number | null> {
  try {
    const response = await fetch(`${origin}${path}`, {
      method: "GET",
      redirect: "manual",
      headers: { "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    await response.body?.cancel();
    return response.status;
  } catch {
    return null;
  }
}

export function hubExistsOnSite(origin: string = LIVE_ORIGIN) {
  return async (path: string): Promise<boolean | null> => {
    const status = await statusOf(origin, path);
    if (status === 200) return true;
    if (status === null || status >= 500) return null;
    return false;
  };
}

export function pathStateOnSite(origin: string = LIVE_ORIGIN) {
  return async (_locale: Locale, href: string): Promise<PathState> => {
    const status = await statusOf(origin, href);
    if (status === 404 || status === 410) return "free";
    if (status === 200 || (status !== null && status >= 300 && status < 400)) return "taken";
    return "unknown";
  };
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»",
  ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", middot: "·", ndash: "–", mdash: "—", hellip: "…",
  euro: "€", ordf: "ª", ordm: "º", iexcl: "¡", iquest: "¿", ccedil: "ç", Ccedil: "Ç", ntilde: "ñ", Ntilde: "Ñ",
};

/**
 * HTML entities as characters: numeric (`&#211;`, `&#xD3;`), the named ones
 * above, and the accented letters by pattern (`&Oacute;`, `&agrave;`,
 * `&iuml;`…). Decoded repeatedly so a double-escaped `&amp;Oacute;` (seen on
 * govern.cat, 3 Dec 2026) reads as "Ó" too.
 */
export function decodeEntities(text: string): string {
  const accents: Record<string, string> = { acute: "\u0301", grave: "\u0300", uml: "\u0308", circ: "\u0302", tilde: "\u0303", cedil: "\u0327" };
  let out = text;
  for (let pass = 0; pass < 3; pass += 1) {
    const next = out.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
      if (name[0] === "#") {
        const code = name[1] === "x" || name[1] === "X" ? Number.parseInt(name.slice(2), 16) : Number.parseInt(name.slice(1), 10);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
      }
      if (Object.hasOwn(NAMED_ENTITIES, name)) return NAMED_ENTITIES[name] ?? whole;
      const accent = /^([a-z])(acute|grave|uml|circ|tilde|cedil)$/i.exec(name);
      if (accent?.[1] && accent[2]) return `${accent[1]}${accents[accent[2].toLowerCase()] ?? ""}`.normalize("NFC");
      return whole;
    });
    if (next === out) break;
    out = next;
  }
  return out;
}

/** Lowercase, single spaces, entities decoded, typographic quotes and apostrophes folded, for finding a quote in a page. */
export function foldText(text: string): string {
  return decodeEntities(text.replace(/<[^>]+>/g, " "))
    .normalize("NFC")
    .replace(/[\u00a0\u202f]/g, " ")
    .replace(/[’‘]/g, "'")
    .replace(/[«»“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Whether the source page still carries the quoted words: "found", "missing", or "unreadable" (PDF, blocked, timeout). */
export async function quoteOnPage(url: string, quote: string): Promise<"found" | "missing" | "unreadable"> {
  try {
    const response = await fetch(url, { headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(20_000) });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/text\/html|text\/plain|xml|json/.test(type)) {
      await response.body?.cancel();
      return "unreadable";
    }
    const page = foldText(await response.text());
    return page.includes(foldText(quote)) ? "found" : "missing";
  } catch {
    return "unreadable";
  }
}

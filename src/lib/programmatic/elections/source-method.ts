import { B2_PATHS, type B2Key } from "@/lib/content/batch02/shared";
import type { SourceMethodSpec } from "@/lib/content/source-method";
import { LOCALES } from "@/lib/i18n/config";
import { STATUS_2027 } from "@/lib/programmatic/iprem/rules";

import { INTERIOR_DOWNLOADS, LOREG_URL, RD_806_2026_URL } from "./model";
import { SNAPSHOT } from "./snapshot";

/**
 * "Font i mètode" of the election pages (hub, comarca, town and the election
 * guides; lib/content/source-method.ts, PLA-10K 0.6, 1 Dec 2026). Election
 * information is YMYL in Google's rater guidelines since September 2025.
 *
 * Sources: the Generalitat's open data the snapshot is built from
 * (snapshot.ts, its own URLs), the Interior Ministry's download area (the
 * 29N file) and Idescat (population). Rules: the LOREG and the decree that
 * called the 29N election, RD 806/2026 (BOE-A-2026-20742, published
 * 6 Oct 2026 as iprem/rules.ts records it). `checkedOn` is the day the page
 * already prints as "Dades llegides el …" (latestDataDate / model.dataDate).
 */
export function electionSourceMethod(checkedOn: string | null): SourceMethodSpec {
  const s = SNAPSHOT.sources;
  return {
    kind: "election",
    sources: [
      { name: { ca: "Generalitat de Catalunya: dades obertes de processos electorals", es: "Generalitat de Catalunya: datos abiertos de procesos electorales", en: "Government of Catalonia: election open data" }, url: s.votes.url },
      { name: { ca: "Ministeri de l'Interior: àrea de descàrregues", es: "Ministerio del Interior: área de descargas", en: "Interior Ministry: download area" }, url: INTERIOR_DOWNLOADS },
      { name: "Idescat", url: s.population.url },
    ],
    rules: [
      { name: "Ley Orgánica 5/1985, del Régimen Electoral General", url: LOREG_URL },
      { name: "Real Decreto 806/2026, de 5 de octubre (convocatoria del 29N)", url: RD_806_2026_URL, published: STATUS_2027.dissolution.published },
    ],
    checkedOn,
  };
}

/* -------------------------------------------------------------------------- */
/* The election guides                                                        */
/* -------------------------------------------------------------------------- */

/** The guides about voting and results (lib/content/batch02/shared.ts keys). */
export const ELECTION_GUIDE_KEYS = ["voting", "mesa", "postalVote", "candidates", "electionNight", "congressResults", "parliamentResults", "municipalResults", "foreignVote"] as const satisfies readonly B2Key[];

/** Guides about the 29N general election: the decree that called it applies. */
const GUIDES_29N: ReadonlySet<B2Key> = new Set<B2Key>(["voting", "mesa", "postalVote", "candidates", "electionNight"]);

const OFFICIAL_HOST = /(^|\.)(boe\.es|gob\.es|gencat\.cat|idescat\.cat|transparenciacatalunya\.cat|juntaelectoralcentral\.es|congreso\.es|parlament\.cat)$/;

export function isOfficialUrl(url: string): boolean {
  try {
    return OFFICIAL_HOST.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

function guideKeyOf(href: string): B2Key | null {
  for (const key of ELECTION_GUIDE_KEYS) {
    if (LOCALES.some((locale) => href === `/${locale}/${B2_PATHS[key][locale]}/`)) return key;
  }
  return null;
}

/**
 * The block of an election guide: the guide's own official sources (its
 * source list, first three on an official domain), the LOREG (plus the 29N
 * decree for the 29N guides) and the guide's verification date. Null for any
 * other entry.
 */
export function electionGuideSourceMethod(entry: {
  href: string;
  sources: readonly { name: string; publisher: string | null; url: string | null }[];
  lastVerifiedAt: Date | null;
}): SourceMethodSpec | null {
  const key = guideKeyOf(entry.href);
  if (!key) return null;
  const base = electionSourceMethod(entry.lastVerifiedAt ? entry.lastVerifiedAt.toISOString().slice(0, 10) : null);
  const own = entry.sources
    .filter((s): s is typeof s & { url: string } => Boolean(s.url && isOfficialUrl(s.url)))
    .slice(0, 3)
    .map((s) => ({ name: s.publisher ? `${s.publisher}: ${s.name}` : s.name, url: s.url }));
  return {
    ...base,
    kind: "election-guide",
    sources: own.length ? own : base.sources,
    rules: GUIDES_29N.has(key) ? base.rules : base.rules.slice(0, 1),
  };
}

import type { Locale } from "@/lib/i18n/config";
import { electionPhase } from "@/lib/programmatic/elections/election-day";

/**
 * The shops guide's search snippet from Monday 30 Nov 2026 (27 Nov 2026,
 * ci-numero1, docs/SEO_EXPERIMENTS.md). FACTUAL TENSE CORRECTION inside the
 * measurement windows (ES/EN title 11 Nov, CA title 18 Nov): the stored CA
 * title and the three descriptions open with "Sunday 29 November (election
 * day)", a day that is over from the 30th, at the start of the December
 * shopping Sundays. From the `after` phase of the 29N layer (30 Nov 00:00
 * Madrid, programmatic/elections/election-day.ts) the polling day is dropped
 * and nothing else changes: the same December days (Ordre EMT/77/2025 art. 1
 * and 6; Resolució EMT/4342/2025, Barcelona "6, 8, 13, 20 i 27 de desembre"),
 * the same closing days (Llei 18/2017 art. 36.2.d) and the same count of 30
 * towns (TOWNS_NOV_DEC). Same precedent as the postal-vote guide's
 * closed-phase title (26 Nov 2026).
 *
 * The guide carries the day-dependent `shopsToday` block, so the nightly cron
 * re-renders it at 00:05 and the head is printed from the render clock, like
 * the school calendar's live title (content/live-title.ts). Null = the stored
 * strings, as today.
 *
 * 29 Nov 2026, OWNER EXCEPTION to the 28-day rule (owner, 29 Nov 01:10; worker
 * 14A, docs/SEO_EXPERIMENTS.md): from the same 30 Nov switch, all three titles
 * and descriptions are the 28 Nov audit's ("Títols i descripcions nous"; ES
 * string verbatim, CA/EN to match). Polling day stays in the stored strings
 * for 29 Nov itself. Facts as above: Sundays 6, 13, 20, 27 and Tuesday 8
 * December 2026 (Barcelona and the towns on the default days), 25-26 closed,
 * 30 towns in TOWNS_NOV_DEC.
 */
export const SHOPS_SNIPPET_AFTER: Record<Locale, { title: string | null; description: string }> = {
  ca: {
    title: "Botigues obertes diumenges i festius, Catalunya, des. 2026",
    description: "Els diumenges 6, 13, 20 i 27 i el dimarts 8 de desembre poden obrir; el 25 i el 26, no. Data a data i els 30 municipis que canvien.",
  },
  es: {
    title: "Tiendas abiertas domingos y festivos, Cataluña, dic. 2026",
    description: "Los domingos 6, 13, 20 y 27 y el martes 8 de diciembre pueden abrir; el 25 y el 26, no. Fecha a fecha y los 30 municipios que cambian.",
  },
  en: {
    title: "Shops open on Sundays and holidays, Catalonia, Dec 2026",
    description: "Shops may open on Sundays 6, 13, 20 and 27 and Tuesday 8 December; not on the 25th or 26th. Date by date, and the 30 towns that differ.",
  },
};

/** From 8 Dec 2026 this module has served its purpose: the head re-reads the snippet (tests/shops-key-facts-27nov.test.ts). */
export const SHOPS_SNIPPET_REREAD_BY = "2026-12-09";

function afterVote(now: Date): boolean {
  const phase = electionPhase(now);
  return phase === "after" || phase === "over";
}

export function liveShopsTitle(locale: Locale, now: Date = new Date()): string | null {
  return afterVote(now) ? SHOPS_SNIPPET_AFTER[locale].title : null;
}

export function liveShopsDescription(locale: Locale, now: Date = new Date()): string | null {
  return afterVote(now) ? SHOPS_SNIPPET_AFTER[locale].description : null;
}

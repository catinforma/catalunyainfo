import type { Locale } from "@/lib/i18n/config";
import { MENU_PATHS } from "@/lib/nav/menu";

/**
 * 28 Nov 2026 (SEO audit 2026-11-28, action 3; docs/SEO_EXPERIMENTS.md): the
 * Catalan strikes hub answers "¿Hay huelga mañana en Cataluña?" in its first
 * H2 (`strikes.ts`, `strikeTomorrow` block). Three pages link that section in
 * the query's words ("vaga mañana en cataluña" 1,531 impressions at 8.7,
 * "mañana hay huelga" 8.2, "huelga mañana" 8.2): the Spain strikes calendar,
 * the homepage strikes tile and the "Hoy en Cataluña" page. Kept import-light
 * (no strike data) so the homepage does not load the strikes module for a link.
 */
export const STRIKE_TOMORROW_ID: Record<Locale, string> = { ca: "vaga-dema", es: "huelga-manana", en: "strike-tomorrow" };

/** The anchor text: the searched words. */
export const STRIKE_TOMORROW_ANCHOR: Record<Locale, string> = {
  ca: "Hi ha vaga demà a Catalunya?",
  es: "¿Hay huelga mañana en Cataluña?",
  en: "Is there a strike tomorrow in Catalonia?",
};

/** The short form, for the homepage tile. */
export const STRIKE_TOMORROW_SHORT: Record<Locale, string> = { ca: "Vaga demà?", es: "¿Huelga mañana?", en: "Strike tomorrow?" };

/** The hub's "tomorrow" section. */
export function strikeTomorrowHref(locale: Locale): string {
  return `${MENU_PATHS.strikes[locale]}#${STRIKE_TOMORROW_ID[locale]}`;
}

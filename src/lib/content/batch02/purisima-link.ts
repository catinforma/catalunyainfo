import type { Locale } from "@/lib/i18n/config";
import { GUIDES } from "@/lib/programmatic/holidays/links";
import { LOCAL_MONDAY_7 } from "./december-bridge";

/**
 * 28 Nov 2026 (SEO audit 2026-11-28, actions 4-5; docs/SEO_EXPERIMENTS.md):
 * "puente de la purisima 2026" 1,358 impressions at 6.1 and 0 clicks on
 * /es/guias/puente-diciembre-cataluna/, "pont de la purissima 2026" 1,622 at
 * 6.3 on the Catalan page (29 Oct-25 Nov). One line in the searched words,
 * linking the bridge guide, on the holidays hubs (/ca/festius/, /es/festivos/,
 * /en/holidays/) and on "Is today a holiday?" (inside a `dateWindow`, gone
 * after the 8th by the nightly cron).
 *
 * Facts are the bridge guide's own: Tuesday 8 December 2026 is a holiday in
 * all of Catalonia (the Generalitat's 2026 calendar, `holidayOn`), Monday 7
 * only in LOCAL_MONDAY_7.municipalities towns (Ordre EMT/208/2025). Every
 * line carries its year, so it stays true once the days have passed; the
 * hubs are static pages, so `tests/purisima-links-28nov.test.ts` fails from
 * PURISIMA_LINK_REMOVE_BY until the line is removed from them.
 */
/** The "Is today a holiday?" window (dateWindow): from the publish, to the end of Tuesday 8 December. */
export const PURISIMA_LINK_FROM = "2026-11-28T00:00:00+01:00";
export const PURISIMA_LINK_UNTIL = "2026-12-09T00:00:00+01:00";

/** The day the hub lines must be gone (the guard). */
export const PURISIMA_LINK_REMOVE_BY = "2026-12-10";

export const PURISIMA_ANCHOR: Record<Locale, string> = {
  ca: "pont de la Puríssima 2026",
  es: "puente de la Purísima 2026",
  en: "Purísima long weekend 2026",
};

export function purisimaLine(locale: Locale): string {
  const n = LOCAL_MONDAY_7.municipalities;
  const link = `[${PURISIMA_ANCHOR[locale]}](${GUIDES.decemberBridge[locale]})`;
  if (locale === "ca") return `**Pont de la Puríssima 2026:** el dimarts 8 de desembre de 2026 és festiu a tot Catalunya; el dilluns 7, només en ${n} municipis. Dia a dia, al ${link}.`;
  if (locale === "es") return `**Puente de la Purísima 2026:** el martes 8 de diciembre de 2026 es festivo en toda Cataluña; el lunes 7, solo en ${n} municipios. Día a día, en el ${link}.`;
  return `**Purísima long weekend 2026:** Tuesday 8 December 2026 is a public holiday across Catalonia; Monday 7 only in ${n} towns. Day by day in the ${link}.`;
}

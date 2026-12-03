import { b2href } from "@/lib/content/batch02/shared";
import { HUB_PATHS as SCHOOL_SPAIN_HUB_PATHS } from "@/lib/content/school-spain/regions";
import type { Locale } from "@/lib/i18n/config";
import { fairsHubPath, townPath } from "@/lib/programmatic/christmas-fairs/paths";

/**
 * 3 Dec 2026 (lot 34B, docs/SEO_EXPERIMENTS.md, informes/2026-12-03-distancia-atac.md):
 * one text line under the homepage search with the answers each edition's
 * readers search for most where we sit at positions 4-10 in Google (GSC,
 * 3-30 Nov 2026, query x page, past events and bare-date queries left out):
 *
 *  es: tiendas-abiertas-festivos-cataluna 4,164 impr. at 7.8 ("cuando abren las
 *      tiendas los domingos"); calendario-escolar-* ("cuando dan las vacaciones
 *      de navidad 2026", split over Andalucía 2,055 and Madrid: the Spain hub
 *      owns the national answer); mercados-navidad/espinelves 1,682 at 9.2;
 *      aparcar-barcelona-zona-azul-verde 1,666 at 8.4; horarios-metro-barcelona
 *      826 at 8.6; mercados-navidad 462 at 6.7.
 *  ca: fires-de-nadal/espinelves 1,200 at 9.6; la-grossa-cap-d-any 795 at 8.2;
 *      fires-de-nadal 780 at 5.6; fires-de-nadal/barcelona 730 at 9.3;
 *      botigues-obertes-festius-catalunya.
 *  en: barcelona-weather-by-month 3,274 at 8.6; barcelona-transport-passes
 *      1,022 at 8.3; barcelona-metro-hours 910 at 7.8;
 *      barcelona-catalonia-tourist-tax 463 at 7.5.
 *
 * Anchors are the searchers' words. A line of text links, like the
 * calculators line (owner, 12 Nov 2026: no card grid in the hero); it sits
 * under the today/tomorrow row, above the intro and the search, far from the
 * ad under the hero (the calculators line stays the hero's last line).
 * Seasonal links carry a window (Madrid dates, inclusive) and leave by
 * themselves. Review with the 28-day read on 31 Dec 2026.
 */

export interface HomeSearchLink {
  href: string;
  label: string;
  /** Inclusive Madrid dates; no window = all year. */
  from?: string;
  to?: string;
}

export const HOME_SEARCHES_REVIEW_BY = "2026-12-31";

export const HOME_SEARCHES_LEAD: Record<Locale, string> = {
  ca: "Respostes més buscades:",
  es: "Respuestas más buscadas:",
  en: "Most-searched answers:",
};

const schoolSpain = (locale: Locale) => `/${locale}/${SCHOOL_SPAIN_HUB_PATHS[locale]}/`;

export const HOME_SEARCHES: Record<Locale, readonly HomeSearchLink[]> = {
  es: [
    { href: b2href("shops", "es"), label: "¿Cuándo abren las tiendas los domingos?", to: "2027-01-10" },
    { href: schoolSpain("es"), label: "Vacaciones de Navidad 2026 por comunidades", to: "2027-01-10" },
    { href: fairsHubPath("es"), label: "Mercados de Navidad en Cataluña 2026", to: "2027-01-06" },
    { href: townPath("es", "espinelves"), label: "Feria del Abeto de Espinelves", to: "2026-12-08" },
    { href: b2href("parking", "es"), label: "Horario de la zona azul en Barcelona" },
    { href: b2href("hours", "es"), label: "¿A qué hora cierra el metro de Barcelona?" },
  ],
  ca: [
    { href: b2href("shops", "ca"), label: "Quins diumenges obren les botigues?", to: "2027-01-10" },
    { href: fairsHubPath("ca"), label: "Fires de Nadal a Catalunya 2026", to: "2027-01-06" },
    { href: townPath("ca", "espinelves"), label: "Fira de l'Avet d'Espinelves", to: "2026-12-08" },
    { href: townPath("ca", "barcelona"), label: "Fira de Santa Llúcia de Barcelona", to: "2026-12-23" },
    { href: b2href("grossa", "ca"), label: "La Grossa de Cap d'Any 2026", to: "2026-12-31" },
  ],
  en: [
    { href: b2href("climate", "en"), label: "Barcelona weather by month" },
    { href: b2href("transport", "en"), label: "T-casual and Barcelona travel passes" },
    { href: b2href("hours", "en"), label: "Barcelona metro hours" },
    { href: b2href("touristTax", "en"), label: "Barcelona city tax" },
    { href: fairsHubPath("en"), label: "Christmas markets in Catalonia 2026", to: "2027-01-06" },
  ],
};

/** The line's links for one edition on one Madrid date (YYYY-MM-DD). */
export function homeSearchLinks(locale: Locale, today: string): HomeSearchLink[] {
  return HOME_SEARCHES[locale].filter((l) => (!l.from || l.from <= today) && (!l.to || today <= l.to));
}

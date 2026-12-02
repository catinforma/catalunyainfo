import { BOE_2027 } from "@/lib/programmatic/holidays/boe-2027";
import type { DateLocale } from "@/lib/programmatic/holidays/format";
import { dayCityRows, type DayCityRow } from "@/lib/programmatic/spain-2027/day-cities";
import { dayHolidayLabel, dayPlaceLabel } from "@/lib/programmatic/spain-2027/day-faq";
import { spainDay } from "@/lib/programmatic/spain-2027/days";
import { spainDayPath } from "@/lib/programmatic/spain-2027/paths";
import { isLowDemandPath } from "@/lib/seo/low-demand";

/**
 * Top-3 portfolio, pair P4 (config/top3-portfolio.json, frozen 2 Dec 2026):
 * "17 de mayo 2027 es festivo" on /es/festivos/dia/17-mayo-2027/ (treatment);
 * /ca/festius/dia/17-maig-2027/ is its CONTROL and must render exactly as
 * before until the day-28 read (30 Dec 2026, read 2 Jan 2027). So this block
 * is drawn for Spanish (and English, outside the experiment) only, never for
 * Catalan; a test holds that.
 *
 * Why: the top 3 for the query (absentify.com, fedratecalc.com,
 * blog.mundo-r.com, all Galicia-only calendars) answer "yes, in Galicia";
 * our page answered for Catalonia and sent the rest of Spain to another
 * page. Now the rest of Spain is on the page, right under the answer: the
 * three territories of the BOE's 2027 table and every city with a page whose
 * published 2027 local days include the date. Every cell comes from the
 * data the Spain-wide day page already prints (days.ts, day-cities.ts).
 */

export const TOP3_DAY = { iso: "2027-05-17", locales: ["es", "en"] as readonly DateLocale[] } as const;

export interface Top3DayBlock {
  heading: string;
  intro: string;
  regions: { place: string; holiday: string }[];
  regionsCaption: string;
  regionHead: [string, string];
  cities: DayCityRow[];
  citiesCaption: string;
  cityHead: [string, string, string, string];
  /** Null when that language's Spain-wide day page is out of the index (low-demand.ts). */
  more: { before: string; label: string; href: string; after: string } | null;
}

export function top3DayBlock(iso: string, locale: DateLocale): Top3DayBlock | null {
  if (iso !== TOP3_DAY.iso || !TOP3_DAY.locales.includes(locale)) return null;
  const day = spainDay(iso);
  if (!day) return null;
  const regions = day.holders.filter((h) => h.basis === "boe").map((h) => ({ place: dayPlaceLabel(h.region, locale), holiday: dayHolidayLabel(h.name, locale) }));
  const cities = dayCityRows(iso, locale);
  const href = spainDayPath(iso, locale);
  const linkable = !isLowDemandPath(href);
  if (locale === "es") {
    return {
      heading: "¿Dónde es festivo el 17 de mayo de 2027 fuera de Cataluña?",
      intro: `Según la relación de fiestas de 2027 del BOE (${BOE_2027.ref}), el lunes 17 de mayo es festivo en ${regions.length} territorios: ${regions.map((r) => r.place).join(", ").replace(/, ([^,]*)$/, " y $1")}. Además es fiesta local en ${cities.length} ciudades de otras comunidades cuyas fiestas locales de 2027 ya están publicadas.`,
      regions,
      regionsCaption: "Comunidades y ciudades autónomas donde el 17 de mayo de 2027 es festivo (BOE)",
      regionHead: ["Dónde", "Festivo"],
      cities,
      citiesCaption: "Ciudades de fuera de Cataluña con fiesta local el 17 de mayo de 2027",
      cityHead: ["Ciudad", "Comunidad", "Fiesta local", "Fuente"],
      more: linkable ? { before: "Puentes y detalle por comunidad, en ", label: "dónde es festivo el 17 de mayo de 2027 en España", href, after: "." } : null,
    };
  }
  return {
    heading: "Where is 17 May 2027 a holiday outside Catalonia?",
    intro: `According to the BOE's list of 2027 holidays (${BOE_2027.ref.split(",")[0]}), Monday 17 May is a holiday in ${regions.length} territories: ${regions.map((r) => r.place).join(", ").replace(/, ([^,]*)$/, " and $1")}. It is also a local holiday in ${cities.length} cities in other regions whose 2027 local holidays have been published.`,
    regions,
    regionsCaption: "Regions and autonomous cities where 17 May 2027 is a holiday (BOE)",
    regionHead: ["Where", "Holiday"],
    cities,
    citiesCaption: "Cities outside Catalonia with a local holiday on 17 May 2027",
    cityHead: ["City", "Region", "Local holiday", "Source"],
    more: linkable ? { before: "Long weekends and detail by region: ", label: "where 17 May 2027 is a holiday in Spain", href, after: "." } : null,
  };
}

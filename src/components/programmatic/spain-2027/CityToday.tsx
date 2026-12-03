import Link from "next/link";

import { HolidayStatus } from "@/components/programmatic/holidays/HolidayStatus";
import type { DateLocale } from "@/lib/programmatic/holidays/format";
import { local2027, type City } from "@/lib/programmatic/spain-2027/cities";
import { cityListLine } from "@/lib/programmatic/spain-2027/city-copy";
import { caOf, cityListLineIntl, provinceName } from "@/lib/programmatic/spain-2027/city-copy-intl";
import { allInProvince, cityStatusCoverage, cityStatusDays, cityStatusHeading, cityStatusLabels, cityTimeZone } from "@/lib/programmatic/spain-2027/city-today";
import { YEAR } from "@/lib/programmatic/spain-2027/calendar";
import { editionCityName, editionCityPath, editionNames } from "@/lib/programmatic/spain-2027/editions";
import { cityPath } from "@/lib/programmatic/spain-2027/paths";

/**
 * "Is today a holiday in <city>? Next holiday" (3 Dec 2026, lot 37C): the
 * Catalan town pages' live box on the 2027 city pages. The page stays static
 * and date-free; the box reads the clock in the browser (city-today.ts).
 */
export function CityToday({ c, locale }: { c: City; locale: DateLocale }) {
  const place = locale === "es" ? c.name : editionCityName(c, locale);
  const id = locale === "en" ? "today" : "hoy";
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{cityStatusHeading(c, locale)}</h2>
      <HolidayStatus
        place={place}
        days={cityStatusDays(c, locale)}
        coverage={cityStatusCoverage(c)}
        locale={locale}
        labels={cityStatusLabels(c, locale)}
        timeZone={cityTimeZone(c)}
      />
    </section>
  );
}

/** Up to four other cities of the province with their 2027 local days, under the calendar table (city-today.ts). */
export function ProvinceCitiesLine({ c, cities, locale }: { c: City; cities: readonly City[]; locale: DateLocale }) {
  if (!cities.length) return null;
  const inProvince = allInProvince(c, cities);
  const lead =
    locale === "es"
      ? inProvince
        ? `Fiestas locales de ${YEAR} en otras ciudades de la provincia de ${c.province}: `
        : `Fiestas locales de ${YEAR} en otras ciudades ${c.community.de}: `
      : locale === "ca"
        ? inProvince
          ? `Festes locals del ${YEAR} en altres ciutats de la província ${caOf(provinceName(c, "ca"))}: `
          : `Festes locals del ${YEAR} en altres ciutats ${editionNames(c.region, "ca").of}: `
        : inProvince
          ? `${YEAR} local holidays in other cities of the province of ${provinceName(c, "en")}: `
          : `${YEAR} local holidays in other cities ${editionNames(c.region, "en").in}: `;
  return (
    <p data-province-cities>
      {lead}
      {cities.map((x, i) => (
        <span key={x.slug}>
          {i > 0 ? (i === cities.length - 1 ? (locale === "es" ? " y " : locale === "ca" ? " i " : " and ") : "; ") : ""}
          <Link href={locale === "es" ? cityPath(x) : editionCityPath(locale, x)}>{locale === "es" ? x.name : editionCityName(x, locale)}</Link> (
          {daysOf(x, locale)})
        </span>
      ))}
      .
    </p>
  );
}

/** The city's 2027 days as the bottom list prints them, or one word while they are pending (no nested brackets). */
function daysOf(x: City, locale: DateLocale): string {
  if (!local2027(x)) return locale === "es" ? "pendientes" : locale === "ca" ? "pendents" : "pending";
  // "14 jun y 13 sep (aprobadas por el Ayuntamiento)" goes inside brackets here: its own bracket becomes a comma.
  return (locale === "es" ? cityListLine(x) : cityListLineIntl(x, locale)).replace(/ \(([^()]*)\)$/, ", $1");
}

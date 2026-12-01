import type { Region } from "@/lib/programmatic/holidays/boe-2027";
import type { DateLocale } from "@/lib/programmatic/holidays/format";

import { communityDays, YEAR } from "./calendar";
import { commonLocalDays, holidayCount, isZoned, local2027, type City } from "./cities";
import { caIn, caOf } from "./city-copy-intl";
import { names } from "./communities";
import { editionCityName, editionNames } from "./editions";
import { SOURCES } from "./sources";

/**
 * The words around the month-by-month grid (YearGrid, 1 Dec 2026) and the
 * link to it under the calendar tools, in the three editions. Every count is
 * one the page already prints (`holidayCount`, the BOE column).
 */

export interface GridCopy {
  heading: string;
  intro: string;
  /** The line under the calendar tools that jumps to the grid. */
  link: string;
  /** Each month's working days are printed only when every day off of the place is known (the bulletin's list, one area). */
  workingDays: boolean;
}

export function cityGridCopy(c: City, locale: DateLocale): GridCopy {
  const n = holidayCount(c);
  const list = local2027(c);
  const council = c.status2027 === "council";
  const common = commonLocalDays(c).length > 0;
  const zoned = isZoned(c);
  const bulletin = SOURCES[c.region].local.bulletinShort;
  const workingDays = c.status2027 === "published" && !zoned;
  if (locale === "es") {
    const area = zoned && list?.mainArea ? ` (${list.mainArea})` : "";
    const intro = list
      ? council
        ? `Los ${n} festivos de ${YEAR} en ${c.name}, con las 2 fiestas locales que aprobó el Ayuntamiento y que aún tiene que publicar ${bulletin}.`
        : `Los ${n} festivos de ${YEAR} en ${c.name}${area}, con sus fiestas locales.`
      : common
        ? `Los ${n} festivos de ${YEAR} ya oficiales en ${c.name}; falta su fiesta local propia, que aún no se ha publicado.`
        : `Los ${n} festivos de ${YEAR} ya oficiales en ${c.name}; faltan las 2 fiestas locales, que aún no se han publicado.`;
    return { heading: `Calendario ${YEAR} de ${c.name} mes a mes`, intro, link: `Calendario ${YEAR} de ${c.name} mes a mes, para imprimir`, workingDays };
  }
  const name = editionCityName(c, locale);
  const Name = name.charAt(0).toUpperCase() + name.slice(1);
  if (locale === "ca") {
    const area = zoned && list?.mainArea ? ` (${list.mainArea})` : "";
    const intro = list
      ? council
        ? `Els ${n} festius del ${YEAR} ${caIn(name)}, amb les 2 festes locals que va aprovar l'Ajuntament i que encara ha de publicar ${bulletin}.`
        : `Els ${n} festius del ${YEAR} ${caIn(name)}${area}, amb les festes locals.`
      : common
        ? `Els ${n} festius del ${YEAR} ja oficials ${caIn(name)}; hi falta la festa local pròpia, que encara no s'ha publicat.`
        : `Els ${n} festius del ${YEAR} ja oficials ${caIn(name)}; hi falten les 2 festes locals, que encara no s'han publicat.`;
    return { heading: `Calendari ${YEAR} ${caOf(name)} mes a mes`, intro, link: `Calendari ${YEAR} ${caOf(name)} mes a mes, per imprimir`, workingDays };
  }
  const area = zoned && list?.mainArea ? ` (${list.mainArea})` : "";
  const intro = list
    ? council
      ? `${Name}'s ${n} public holidays in ${YEAR}, with the 2 local holidays the council approved and ${bulletin} has yet to publish.`
      : `${Name}'s ${n} public holidays in ${YEAR}${area}, local holidays included.`
    : common
      ? `${Name}'s ${n} public holidays in ${YEAR} that are already official; its own local holiday is not published yet.`
      : `${Name}'s ${n} public holidays in ${YEAR} that are already official; the 2 local holidays are not published yet.`;
  return { heading: `${Name} ${YEAR} calendar, month by month`, intro, link: `${Name} ${YEAR} calendar, month by month, to print`, workingDays };
}

export function communityGridCopy(region: Region, locale: DateLocale): GridCopy {
  const n = communityDays(region).length;
  const c = names(region);
  if (locale === "es") {
    return {
      heading: `Calendario laboral ${YEAR} ${c.de} mes a mes`,
      intro: `Los ${n} festivos de ${YEAR} ${c.en} que publica el BOE; cada municipio añade sus fiestas locales.`,
      link: `Calendario ${YEAR} ${c.de} mes a mes, para imprimir`,
      workingDays: false,
    };
  }
  const r = editionNames(region, locale);
  if (locale === "ca") {
    return {
      heading: `Calendari laboral ${YEAR} ${r.of} mes a mes`,
      intro: `Els ${n} festius del ${YEAR} ${r.in} que publica el BOE; cada municipi hi afegeix les seves festes locals.`,
      link: `Calendari ${YEAR} ${r.of} mes a mes, per imprimir`,
      workingDays: false,
    };
  }
  return {
    heading: `${YEAR} work calendar ${r.in}, month by month`,
    intro: `The ${n} public holidays of ${YEAR} ${r.in}, as published in the BOE; each municipality adds its own local holidays.`,
    link: `${YEAR} calendar ${r.in}, month by month, to print`,
    workingDays: false,
  };
}

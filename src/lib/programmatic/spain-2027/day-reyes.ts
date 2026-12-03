import { ANNOUNCED_2027, PARADE_DAY, allTowns, type Announced2027 } from "@/lib/content/batch02/reis";
import { REIS_TOWNS } from "@/lib/content/batch02/reis-towns";
import type { DateLocale } from "@/lib/programmatic/holidays/format";

import { YEAR } from "./calendar";
import { dayWeekdayDate } from "./day-faq";
import { spainDay } from "./days";

/**
 * 3 Dec 2026 (worker 36C): "dia de reyes 2027" 186 impressions at position
 * 10.1 on /es/festivos/2027/dia/6-enero/ (GSC 20 Nov-3 Dec). The page said
 * where the 6th is a holiday (everywhere) and linked the parade guide, but not
 * the two things the readers of that query ask next: when the parade is
 * (the eve, Tuesday 5 January) and whether that eve is a day off.
 *
 * Nothing typed: the eve is reis.ts PARADE_DAY (the day before Ordre
 * EMT/52/2026's 6 January); "not a holiday in any community" is the BOE
 * table (no `spainDay` entry for that date); the towns and times are the
 * parade guide's own 2027 rows (reis.ts ANNOUNCED_2027 and reis-towns.ts
 * `y2027`, each read on the council's page, re-read on REIS_REREAD_BY), so
 * the line grows by itself as councils publish.
 */

export interface ReyesEve {
  eve: string;
  /** True while the BOE table has no column marking the eve. */
  workingEverywhere: boolean;
  /** "Reus (18:30)", Barcelona first when it has published. */
  towns: string[];
  text: string;
}

const and = (L: DateLocale) => (L === "ca" ? " i " : L === "es" ? " y " : " and ");

function list(items: readonly string[], L: DateLocale): string {
  return items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")}${and(L)}${items[items.length - 1]}`;
}

export function reyesEve(locale: DateLocale, announced: Announced2027 = ANNOUNCED_2027): ReyesEve {
  const eve = PARADE_DAY;
  const workingEverywhere = spainDay(eve) === null;
  const towns = [
    ...(announced.barcelona ? [`Barcelona (${announced.barcelona.time})`] : []),
    ...allTowns(announced, REIS_TOWNS)
      .filter((t) => t.slot && t.slot.date === eve)
      .map((t) => `${t.name} (${t.slot!.time})`),
  ];
  const date = `${dayWeekdayDate(eve, locale)}${locale === "en" ? ` ${YEAR}` : ` de ${YEAR}`}`;
  const L = (ca: string, es: string, en: string) => (locale === "ca" ? ca : locale === "es" ? es : en);
  const first = workingEverywhere
    ? L(
        `La cavalcada és la vigília, el ${date}, que no és festiu a cap comunitat (no és a la relació del BOE).`,
        `La cabalgata es la víspera, el ${date}, que no es festivo en ninguna comunidad (no está en la relación del BOE).`,
        `The parade is on the eve, ${date}, which is not a public holiday in any region (it is not in the BOE list).`,
      )
    : L(`La cavalcada és la vigília, el ${date}.`, `La cabalgata es la víspera, el ${date}.`, `The parade is on the eve, ${date}.`);
  const second =
    towns.length > 0
      ? " " +
        L(
          `A Catalunya, ja n'han publicat l'hora del 2027: ${list(towns, locale)}.`,
          `En Cataluña ya han publicado la hora de 2027: ${list(towns, locale)}.`,
          `In Catalonia, these towns have published their 2027 start time: ${list(towns, locale)}.`,
        )
      : "";
  return { eve, workingEverywhere, towns, text: first + second };
}

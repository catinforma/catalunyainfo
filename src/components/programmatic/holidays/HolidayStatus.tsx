"use client";

import { useEffect, useState } from "react";

import { dayMonthYear, longDate, weekdayName, type DateLocale } from "@/lib/programmatic/holidays/format";
import { statusFor, todayInZone, type Coverage, type DayAnswer, type DayInfo, type Status } from "@/lib/programmatic/holidays/status";

/**
 * "Is today a holiday here?", answered in the browser.
 *
 * The page around it is static and carries no date of its own, so the answer
 * cannot come from the server without making every page day-dependent. The
 * first render (server and no-JS) shows the fallback text; once mounted, the
 * component reads the clock in Europe/Madrid and fills in today, tomorrow and
 * the next holiday from the dates embedded in the page.
 *
 * `data-nosnippet`: a crawler that runs the script sees the answer for the
 * day it crawled ("Sí: hoy es festivo…"), which a search snippet would then
 * repeat on other days. The static lines around the box carry the dated facts.
 */

export interface StatusLabels {
  /** "{place}" is replaced by the place name; "{year}" by a year. */
  fallback: string;
  todayHoliday: string;
  todayWorking: string;
  todayWeekend: string;
  todayLocalUnknown: string;
  todayUnknown: string;
  tomorrow: string;
  next: string;
  yes: string;
  no: string;
  localUnknownShort: string;
  unknownShort: string;
  inDays: string;
  inOneDay: string;
  mayBeEarlier: string;
  none: string;
  timezone: string;
}

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

function shortAnswer(answer: DayAnswer, labels: StatusLabels): string {
  switch (answer.state) {
    case "holiday":
      return `${labels.yes}: ${answer.holiday.n}`;
    case "working":
      return labels.no;
    case "local-unknown":
      return fill(labels.localUnknownShort, { year: answer.date.slice(0, 4) });
    default:
      return labels.unknownShort;
  }
}

export function HolidayStatus({
  place,
  days,
  coverage,
  locale,
  labels,
  timeZone = "Europe/Madrid",
}: {
  place: string;
  days: DayInfo[];
  coverage: Coverage;
  locale: DateLocale;
  labels: StatusLabels;
  /** The place's own zone: "Atlantic/Canary" on a Canary Islands page, where the day turns an hour later. */
  timeZone?: string;
}) {
  const [status, setStatus] = useState<{ today: string; value: Status } | null>(null);

  useEffect(() => {
    const today = todayInZone(new Date(), timeZone);
    // One state update after mount: the server render stays date-free.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus({ today, value: statusFor(today, days, coverage) });
  }, [days, coverage, timeZone]);

  if (!status) {
    /*
     * The box keeps the shape of the answer it will hold, so nothing below it
     * moves when the answer arrives. It sat right under the lead and grew from
     * one note to the full answer after hydration: Lighthouse (mobile) scored
     * that shift at 0.035 on every municipality page. The skeleton is
     * invisible and hidden from assistive tech; the fallback (the only thing
     * a reader without JavaScript sees) is laid over it.
     */
    return (
      <div className="ci-today" aria-live="polite" data-nosnippet="">
        <div className="ci-live-pending">
          <div className="ci-live-skeleton" aria-hidden="true">
            <p className="ci-today-answer is-not">
              {" "}
              <br className="sm:hidden" />
              {" "}
            </p>
            <p className="ci-today-date">{" "}</p>
            <dl className="ci-today-facts">
              <div>
                <dt>{labels.tomorrow}</dt>
                <dd>{" "}</dd>
              </div>
              <div>
                <dt>{labels.next}</dt>
                {/* "la Inmaculada: martes 8 de diciembre de 2026 (dentro de 39 días)"
                    takes three lines in its column at 390 px and at 1350 px alike. */}
                <dd>
                  {" "}
                  <br />
                  {" "}
                  <br />
                  {" "}
                </dd>
              </div>
            </dl>
            {/* Inside the skeleton, not after it: a visible node React reused for
                the answer's date line counted as a shift when it moved. */}
            <p className="ci-today-note">{labels.timezone}</p>
          </div>
          <p className="ci-today-note ci-live-placeholder">{fill(labels.fallback, { place })}</p>
        </div>
      </div>
    );
  }

  const { today, value } = status;
  const weekend = [0, 6].includes(new Date(`${today}T12:00:00Z`).getUTCDay());
  const answerText = (() => {
    switch (value.today.state) {
      case "holiday":
        return fill(labels.todayHoliday, { place, name: value.today.holiday.n });
      case "working":
        return fill(weekend ? labels.todayWeekend : labels.todayWorking, { place, weekday: weekdayName(today, locale) });
      case "local-unknown":
        return fill(labels.todayLocalUnknown, { place, year: today.slice(0, 4) });
      default:
        return fill(labels.todayUnknown, { year: today.slice(0, 4) });
    }
  })();

  const next = value.next;
  return (
    <div className="ci-today" aria-live="polite" data-nosnippet="">
      <p className={`ci-today-answer ${value.today.state === "holiday" ? "is-holiday" : "is-not"}`}>{answerText}</p>
      <p className="ci-today-date">{longDate(today, locale)}</p>
      <dl className="ci-today-facts">
        <div>
          <dt>{labels.tomorrow}</dt>
          <dd>{shortAnswer(value.tomorrow, labels)}</dd>
        </div>
        <div>
          <dt>{labels.next}</dt>
          <dd>
            {next
              ? `${next.holiday.n}: ${weekdayName(next.holiday.d, locale)} ${dayMonthYear(next.holiday.d, locale)} (${
                  next.inDays === 1 ? labels.inOneDay : fill(labels.inDays, { n: next.inDays })
                })`
              : labels.none}
          </dd>
        </div>
      </dl>
      {next && value.nextMayBeEarlier ? (
        <p className="ci-today-note">{fill(labels.mayBeEarlier, { place, year: next.holiday.d.slice(0, 4) })}</p>
      ) : null}
      <p className="ci-today-note">{labels.timezone}</p>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

import {
  centreDayText,
  centreName,
  comingAnswer,
  phoneText,
  streetText,
  comingDayLabel,
  localUnknownNote,
  nowNote,
  nowNoteLive,
  nowText,
  townLead,
} from "@/lib/programmatic/recycling-centres/copy";
import type { Hhmm } from "@/lib/programmatic/recycling-centres/hours";
import {
  centresOn,
  comingDays,
  dayFrom,
  madridNow,
  mapUrl,
  type TownDay,
} from "@/lib/programmatic/recycling-centres/today";
import type {
  Centre,
  RcLocale,
} from "@/lib/programmatic/recycling-centres/types";

/**
 * The date-dependent parts of a recycling-centre town page, redone in the
 * browser with Catalonia's clock.
 *
 * The page is ISR (revalidate 1800) and a quiet page is served stale first:
 * on 4 Dec 2026 at 13:41 the live Salt page still said "A les 12:53 h és
 * oberta: tanca a les 13 h". The first render uses the server's date and
 * time (`initial`), so the HTML a crawler or a no-JS reader gets is the
 * server's answer, unchanged, and hydration matches; on mount each island
 * reads the clock in Europe/Madrid and works the answer out again from the
 * hours and the town's holidays embedded in the page, then once a minute.
 * The lines around these islands (weekly summary, holiday rule, address)
 * hold on any day.
 */

export interface RcLiveData {
  locale: RcLocale;
  town: { name: string };
  /** Readable centres, with their council additions; waste lists and texts left out. */
  centres: Centre[];
  days: TownDay[] | null;
  localThrough: string;
  /** The server's Madrid date and time when it rendered. */
  initial: { date: string; time: Hhmm };
}

function useMadridClock(initial: { date: string; time: Hhmm }): {
  now: { date: string; time: Hhmm };
  live: boolean;
} {
  const [state, setState] = useState({ now: initial, live: false });
  useEffect(() => {
    const tick = () => setState({ now: madridNow(new Date()), live: true });
    // One state update after mount, then once a minute: the first render stays the server's.
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return state;
}

function compute(data: RcLiveData, date: string, time: Hhmm) {
  const day = dayFrom(data.days, date, data.localThrough);
  return { day, today: centresOn(data.centres, date, time, day) };
}

/** The lead's answer: "Avui, divendres 4 de desembre, la deixalleria de Salt obre …" + the now-sentence for a single centre. */
export function RcLead({ data }: { data: RcLiveData }) {
  const { now } = useMadridClock(data.initial);
  const { day, today } = compute(data, now.date, now.time);
  const single = today.length === 1 ? today[0]! : null;
  return (
    <>
      <strong>{townLead(data.town, today, day, now.date, data.locale)}</strong>
      {single?.now && single.now.state !== "closed-all-day"
        ? ` ${nowText(single.now, now.time, data.locale)}`
        : ""}
    </>
  );
}

/** "Les festes locals de 2027 encara no s'han publicat…" on a day past the published local holidays; nothing otherwise. */
export function RcLocalNote({
  data,
  className,
}: {
  data: RcLiveData;
  className?: string;
}) {
  const { now } = useMadridClock(data.initial);
  const { day } = compute(data, now.date, now.time);
  const note = localUnknownNote(day, now.date, data.locale);
  return note ? <p className={className}>{note}</p> : null;
}

/** Which clock the answer used: the server's (first HTML) or the reader's (once the script runs). */
export function RcNowNote({
  data,
  className,
}: {
  data: RcLiveData;
  className?: string;
}) {
  const { live } = useMadridClock(data.initial);
  return (
    <p className={className}>
      {live ? nowNoteLive(data.locale) : nowNote(data.locale)}
    </p>
  );
}

/** The rows of the "open today?" table of a town with several centres: name, address, map, phone, today. */
export function RcTodayRows({
  data,
  mapLabel,
}: {
  data: RcLiveData;
  mapLabel: string;
}) {
  const { now } = useMadridClock(data.initial);
  const { day, today } = compute(data, now.date, now.time);
  return (
    <>
      {today.map((ct) => {
        const text = centreDayText(ct, day, data.town, data.locale);
        const cell = (
          data.locale === "en" ? text.replace(/^it /, "") : text
        ).replace(/^./, (c) => c.toUpperCase());
        return (
          <tr key={ct.centre.id}>
            <th scope="row">
              <a href={`#centre-${ct.centre.id}`}>
                {centreName(ct.centre, data.town)}
              </a>
              <span className="block text-sm font-normal">
                {streetText(ct.centre)}
                {mapUrl(ct.centre) ? (
                  <>
                    {" "}
                    (
                    <a
                      href={mapUrl(ct.centre)!}
                      rel="noopener nofollow"
                      target="_blank"
                    >
                      {mapLabel}
                    </a>
                    )
                  </>
                ) : null}
                {ct.centre.phone ? (
                  <>
                    {" · "}
                    <a href={`tel:+34${ct.centre.phone}`}>
                      {phoneText(ct.centre.phone)}
                    </a>
                  </>
                ) : null}
              </span>
            </th>
            <td>
              {cell}
              {ct.now && ct.now.state !== "closed-all-day"
                ? ` ${nowText(ct.now, now.time, data.locale)}`
                : ""}
            </td>
          </tr>
        );
      })}
    </>
  );
}

/** The next holidays and council-dated days (45 days ahead, at most 4), each with every centre's answer. */
export function RcComing({
  data,
  title,
  officialHref,
  officialLabel,
}: {
  data: RcLiveData;
  title: string;
  officialHref: string | null;
  officialLabel: string;
}) {
  const { now } = useMadridClock(data.initial);
  const coming = comingDays(
    data.centres,
    data.days,
    now.date,
    data.localThrough,
  );
  if (!coming.length) return null;
  const many = data.centres.length > 1;
  const unknown = coming.some((c) =>
    c.centres.some((x) => x.answer.kind === "holiday-unknown"),
  );
  return (
    <div className="mt-4">
      <p className="m-0 font-semibold">{title}</p>
      <ul className="mt-1">
        {coming.map((c) => (
          <li key={c.iso}>
            {comingDayLabel(c, data.locale)}:{" "}
            {many
              ? c.centres.map((x, i) => (
                  <span key={x.centre.id}>
                    {i ? "; " : ""}
                    {centreName(x.centre, data.town)}:{" "}
                    {comingAnswer(x.answer, data.locale)}
                  </span>
                ))
              : comingAnswer(c.centres[0]!.answer, data.locale)}
          </li>
        ))}
      </ul>
      {unknown && officialHref ? (
        <p className="mt-1 text-sm">
          <a href={officialHref} rel="noopener nofollow" target="_blank">
            {officialLabel}
          </a>
        </p>
      ) : null}
    </div>
  );
}

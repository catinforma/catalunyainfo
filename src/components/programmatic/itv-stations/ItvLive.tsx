"use client";

import Link from "next/link";

import { useMadridClock } from "@/components/live/useMadridClock";
import { windowAt, type DayWindow } from "@/lib/live/town-day";
import {
  comingAnswer,
  comingDayLabel,
  comingTitle,
  hubLead,
  localUnknownNote,
  nextOpeningText,
  nowNote,
  nowNoteLive,
  nowText,
  saturdayLine,
  stationLead,
} from "@/lib/programmatic/itv-stations/copy";
import { comingDays, liveOn, nextOpening, nextSaturday, wantsNextOpening, type ItvLiveStation } from "@/lib/programmatic/itv-stations/live";
import type { Hhmm } from "@/lib/programmatic/itv-stations/schedule";
import type { ItvLocale } from "@/lib/programmatic/itv-stations/types";

/**
 * The date-dependent parts of an ITV station page and of the ITV hub, redone
 * in the browser with Catalonia's clock (worker 43C, 4 Dec 2026), like the
 * recycling-centre pages (RcLive). The pages are ISR (revalidate 1800) and a
 * quiet page is served stale first; the first render uses the server's date
 * and time (`initial`), so the HTML without JavaScript is the server's answer
 * and hydration matches. On mount each island reads the clock in
 * Europe/Madrid and works the answer out again from the station's schedule
 * and its town's holidays embedded in the page (live.ts), then once a minute.
 *
 * The hub and the nearest-stations table carry short answers the server
 * worked out for the next weeks (`DayWindow`) instead of 50 schedules; past
 * that window an island keeps the server's text.
 */

export interface ItvLiveData {
  locale: ItvLocale;
  st: ItvLiveStation;
  initial: { date: string; time: Hhmm };
}

function useStationNow(data: ItvLiveData) {
  const clock = useMadridClock(data.initial);
  const { date, time } = clock.now;
  return { ...clock, sd: liveOn(data.st, date, time) };
}

/** The lead's answer ("Avui, divendres 4 de desembre, l'ITV de Badalona obre de 7 a 21 h.") and the now-sentence. */
export function ItvLead({ data }: { data: ItvLiveData }) {
  const { now, sd } = useStationNow(data);
  return (
    <>
      <strong>{stationLead(sd, data.locale)}</strong>
      {sd.now && sd.now.state !== "closed-all-day" ? ` ${nowText(sd.now, now.time, data.locale)}` : ""}
    </>
  );
}

/** "Pròxima obertura: dilluns 7 de desembre, a les 7 h." when it is closed for the rest of the day or today has no firm answer. */
export function ItvNext({ data, className }: { data: ItvLiveData; className?: string }) {
  const { now, sd } = useStationNow(data);
  if (!wantsNextOpening(sd)) return null;
  return <p className={className}>{nextOpeningText(nextOpening(data.st, now.date, now.time), now.date, data.locale)}</p>;
}

/** "Dissabte 5 de desembre: de 8 a 14 h." (text only: the caller gives the element). */
export function ItvSaturday({ data }: { data: ItvLiveData }) {
  const { now } = useMadridClock(data.initial);
  return <>{saturdayLine(liveOn(data.st, nextSaturday(now.date)), now.date, data.locale)}</>;
}

/** On a day past the published local holidays; nothing otherwise. */
export function ItvLocalNote({ data, className }: { data: ItvLiveData; className?: string }) {
  const { now, sd } = useStationNow(data);
  const note = localUnknownNote(sd.day, now.date, data.locale);
  return note ? <p className={className}>{note}</p> : null;
}

/** The next holidays, eves and operator-dated days (31 days, at most 5), each with the station's answer. */
export function ItvComing({ data, officialHref, officialLabel, className }: { data: ItvLiveData; officialHref: string; officialLabel: string; className?: string }) {
  const { now } = useMadridClock(data.initial);
  const coming = comingDays(data.st, now.date);
  if (!coming.length) return null;
  const unknown = coming.some((c) => c.answer.kind !== "hours");
  return (
    <div className={className}>
      <p className="m-0 font-semibold">{comingTitle(data.locale)}</p>
      <ul className="mt-1">
        {coming.map((c) => (
          <li key={c.date}>
            {comingDayLabel(c, data.locale)}: {comingAnswer(c, data.locale)}
          </li>
        ))}
      </ul>
      {unknown ? (
        <p className="mt-1 text-sm">
          <a href={officialHref} rel="noopener nofollow" target="_blank">
            {officialLabel}
          </a>
        </p>
      ) : null}
    </div>
  );
}

/** Which clock the answer used: the server's (first HTML) or the reader's. */
export function ItvNowNote({ initial, locale, className }: { initial: ItvLiveData["initial"]; locale: ItvLocale; className?: string }) {
  const { live } = useMadridClock(initial);
  return <p className={className}>{live ? nowNoteLive(locale) : nowNote(locale)}</p>;
}

/** One station's short cell for today or the coming Saturday, from the server's window; the server's text outside it. */
export function ItvCell({ w, id, which, initial, fallback }: { w: DayWindow; id: string; which: "today" | "saturday"; initial: ItvLiveData["initial"]; fallback: string }) {
  const { now } = useMadridClock(initial);
  const iso = which === "today" ? now.date : nextSaturday(now.date);
  return <>{windowAt(w, id, iso)?.text ?? fallback}</>;
}

/** A province table's body on the hub: station, operator, today, Saturday, phone; the cells from the server's window. */
export function ItvHubRows({
  w,
  initial,
  rows,
}: {
  w: DayWindow;
  initial: ItvLiveData["initial"];
  rows: { id: string; href: string; label: string; brand: string; phone: string; tel: string | null; today: string; saturday: string }[];
}) {
  const { now } = useMadridClock(initial);
  const sat = nextSaturday(now.date);
  return (
    <>
      {rows.map((r) => (
        <tr key={r.id}>
          <th scope="row">
            <Link href={r.href}>{r.label}</Link>
          </th>
          <td>{r.brand}</td>
          <td>{windowAt(w, r.id, now.date)?.text ?? r.today}</td>
          <td>{windowAt(w, r.id, sat)?.text ?? r.saturday}</td>
          <td>{r.tel ? <a href={`tel:+34${r.tel}`}>{r.phone}</a> : r.phone}</td>
        </tr>
      ))}
    </>
  );
}

/** The hub's lead: how many stations open today and on Saturday. */
export function ItvHubLead({ w, initial, locale, fallback }: { w: DayWindow; initial: ItvLiveData["initial"]; locale: ItvLocale; fallback: string }) {
  const { now } = useMadridClock(initial);
  const sat = nextSaturday(now.date);
  const ids = Object.keys(w.rows);
  const today = ids.map((id) => windowAt(w, id, now.date));
  const saturday = ids.map((id) => windowAt(w, id, sat));
  if (today.some((x) => !x) || saturday.some((x) => !x)) return <>{fallback}</>;
  return <>{hubLead(locale, now.date, today.filter((x) => x!.opens).length, saturday.filter((x) => x!.opens).length, sat)}</>;
}

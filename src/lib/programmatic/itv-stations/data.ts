import { localThrough, municipalityBySlug, regionalDays, yearRows } from "@/lib/programmatic/holidays/data";
import { madridNow } from "@/lib/programmatic/recycling-centres/data";

import { dayAnswer, stationNow, weekdayIndex, type DayAnswer, type DayKind, type Hhmm, type NowState, type Schedule } from "./schedule";
import { OPERATOR_EXCEPTIONS } from "./operator-exceptions";
import { SCHEDULES } from "./schedules";
import snapshotJson from "./snapshot.json" with { type: "json" };
import type { ItvLocale, ItvSnapshot, Station } from "./types";

/**
 * The ITV station family's data: the committed snapshot of the Generalitat's
 * register of ITV stations (scripts/itv-stations-snapshot.ts), the
 * hand-structured hours (schedules.ts) and, for "is today a holiday here?",
 * the holiday family's snapshot. Server-side only: nothing here touches the
 * network.
 *
 * ## Read on 2 Dec 2026
 *
 *  - `7dyp-y4dd` "Estacions d'Inspecció Tècnica de Vehicles (ITV)"
 *    (analisi.transparenciacatalunya.cat), `npm run itv-stations:snapshot --
 *    build`: 50 stations, rowsUpdatedAt 1 Dec 2026, attribution "Departament
 *    d'Empresa i Treball", update frequency "Variable", description «Estacions
 *    autoritzades per l'òrgan competent en matèria d'Inspecció Tècnica de
 *    Vehicles (ITV) d'acord amb el Reial Decret 920/2017». Licence link: the
 *    Generalitat's open licence page, which says «Cal citar la font de la
 *    informació de la manera següent: Generalitat de Catalunya. Departament
 *    de [nom departament].» and «S'ha d'informar de la darrera data
 *    d'actualització de la informació.» (re-read 2 Dec 2026).
 *  - Two stations have no phone in the register (B16 Còrsega, B22 Sant Cugat):
 *    the pages print none (the operator's site has one; not copied).
 *  - Hours: free text, "General 2026" on the Controlauto ones; structured by
 *    hand in schedules.ts. 16 stations (TÜV Rheinland, TÜV SÜD, Itevelesa)
 *    list no special day at all: their pages say so.
 *  - Prices: the Catalonia maximums of Ordre IUE/361/2010 (DOGC 5660), in
 *    lib/programmatic/itv/prices.ts; its PDF re-read on 2 Dec 2026
 *    (portaldogc PdfProviderServlet?documentId=541600): «ITV-PP-A9 = 30,10
 *    euros», «ITV-PP-A10 = 34,22 euros», «ITV-PP-A12 = 14,14 euros».
 *
 * ## Do not print
 *
 * "Open" on a public holiday or on 24/31 Dec or 5 Jan unless the text (or
 * the operator's own station page) names the date; "open" on a day the
 * operator's page says is closed; a guaranteed appointment; prices other than
 * the official maximums. Operator pages are used only for the December 2026
 * and dated January 2027 exceptions in operator-exceptions.ts.
 */

export const SNAPSHOT = snapshotJson as unknown as ItvSnapshot;

/** The day the snapshot was read; a test fails 28 days on (the register's frequency is "Variable"). */
export const ITV_AS_OF = "2026-12-02";
export const ITV_MAX_AGE_DAYS = 28;
/** The texts say "General 2026": read the 2027 ones by this day; a test fails after it. */
export const ITV_STATIONS_REREAD_BY = "2027-01-08";

const BY_SLUG = new Map(SNAPSHOT.stations.map((s) => [s.slug, s]));
/** Each station's schedule from the register, with its operator's own December closures and short days (operator-exceptions.ts). */
const SCHEDULE_BY_ID = new Map(SCHEDULES.map((s) => [s.id, OPERATOR_EXCEPTIONS[s.id] ? { ...s, operator: OPERATOR_EXCEPTIONS[s.id] } : s]));

export function stationBySlug(slug: string): Station | null {
  return BY_SLUG.get(slug) ?? null;
}

export function scheduleOf(s: Pick<Station, "id">): Schedule {
  const sc = SCHEDULE_BY_ID.get(s.id);
  if (!sc) throw new Error(`no schedule for ${s.id}`);
  return sc;
}

export function itvDataDate(): string {
  return SNAPSHOT.readOn;
}

export { madridNow };

/* -------------------------------------------------------------------------- */
/* Today                                                                      */
/* -------------------------------------------------------------------------- */

export interface Day {
  kind: DayKind;
  /** The holiday's name in the reader's language, or null. */
  name: string | null;
  /** False when the date lies beyond the published local holidays (or the town has none published): a local holiday cannot be ruled out. */
  localKnown: boolean;
}

/**
 * Is `iso` a Catalonia-wide or local holiday in the station's town? Local days
 * from the holiday family's DOGC data (nucleus-only days do not count);
 * Catalonia-wide days for every town, also those the order leaves out
 * (Argentona in 2026).
 */
export function dayIn(s: Pick<Station, "townSlug" | "comarca">, iso: string, lang: ItvLocale): Day {
  const year = Number(iso.slice(0, 4));
  const m = municipalityBySlug(s.townSlug);
  if (m) {
    const row = yearRows(m, year, lang).find((r) => r.date === iso && !r.where);
    const localKnown = iso <= localThrough();
    if (!row) return { kind: "ordinary", name: null, localKnown };
    return { kind: row.kind === "local" ? "local" : "regional", name: row.name, localKnown };
  }
  const regional = regionalDays(year, s.comarca === "Aran").find((d) => d.date === iso);
  return regional ? { kind: "regional", name: regional.name[lang], localKnown: false } : { kind: "ordinary", name: null, localKnown: false };
}

export interface StationDay {
  station: Station;
  date: string;
  day: Day;
  answer: DayAnswer;
  /** Only for an answer with hours, at the page's time on its own date. */
  now: NowState | null;
}

export function stationOn(s: Station, iso: string, lang: ItvLocale, time: Hhmm | null = null): StationDay {
  const day = dayIn(s, iso, lang);
  const answer = dayAnswer(scheduleOf(s), iso, day.kind);
  return { station: s, date: iso, day, answer, now: time ? stationNow(answer, time) : null };
}

/** The ISO date `n` days after `iso`. */
export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The next Saturday on or after `iso` (today when it is one). */
export function nextSaturday(iso: string): string {
  return addDays(iso, (5 - weekdayIndex(iso) + 7) % 7);
}

/* -------------------------------------------------------------------------- */
/* Around                                                                     */
/* -------------------------------------------------------------------------- */

export function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.sqrt(x * x + y * y) * 6371;
}

/**
 * The `n` nearest other stations in a straight line, with the distance. When
 * none of them is another operator's, the nearest station of another operator
 * replaces the last one, so the reader sees a choice of operator.
 */
export function nearest(s: Station, n = 3): { station: Station; km: number }[] {
  const all = SNAPSHOT.stations
    .filter((o) => o.id !== s.id)
    .map((o) => ({ station: o, km: km(s, o) }))
    .sort((a, b) => a.km - b.km);
  const out = all.slice(0, n);
  if (out.every((x) => x.station.operator === s.operator)) {
    const other = all.find((x) => x.station.operator !== s.operator);
    if (other) out[out.length - 1] = other;
  }
  return out;
}

/** The one place on the map for a station (OpenStreetMap, from the register's coordinates). */
export function mapUrl(s: Pick<Station, "lat" | "lon">): string {
  return `https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lon}#map=17/${s.lat}/${s.lon}`;
}

/** Stations by province, in the register's order (Barcelona, Girona, Lleida, Tarragona). */
export function byProvince(): { province: string; stations: Station[] }[] {
  const out: { province: string; stations: Station[] }[] = [];
  for (const s of SNAPSHOT.stations) {
    const g = out.find((x) => x.province === s.province);
    if (g) g.stations.push(s);
    else out.push({ province: s.province, stations: [s] });
  }
  for (const g of out) g.stations.sort((a, b) => a.town.localeCompare(b.town, "ca") || a.name.localeCompare(b.name, "ca"));
  return out;
}

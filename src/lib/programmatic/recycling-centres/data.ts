import { localThrough, municipalityBySlug, yearRows } from "@/lib/programmatic/holidays/data";

import { dayHours, nowState, type DayAnswer, type DayKind, type Hhmm, type NowState } from "./hours";
import snapshotJson from "./snapshot.json" with { type: "json" };
import type { Centre, PilotTown, RcSnapshot } from "./types";

/**
 * The recycling-centre family's data (PLA-10K 13.2 pilot B): the committed
 * snapshot of the Generalitat's register of facilities, category
 * "Medi ambient|Deixalleries" (scripts/recycling-centres-snapshot.ts), and,
 * for "is today a holiday here?", the holiday family's snapshot. Server-side
 * only: nothing here touches the network.
 *
 * ## Read on 1 Dec 2026
 *
 *  - `8gmd-gz7i` "Equipaments de Catalunya" (analisi.transparenciacatalunya.cat),
 *    through `npm run recycling-centres:snapshot -- build`: 522 deixalleries
 *    in 359 municipalities, 425 with an "Horari" text; rowsUpdatedAt
 *    1 Dec 2026 (every row's data_modificacio is 1 Dec 2026: the register is
 *    rewritten weekly, so that date is not a check of the hours). Metadata:
 *    "Freqüència d'actualització: Setmanal", attribution "Direcció General de
 *    Serveis Digitals i Experiència Ciutadana", department "Presidència",
 *    licence link to the Generalitat's open licence page.
 *  - The licence page (web.gencat.cat, "Llicència oberta d'ús d'informació -
 *    Catalunya"): "Cal citar la font de la informació de la manera següent:
 *    Generalitat de Catalunya. Departament de [nom departament]." and "S'ha
 *    d'informar de la darrera data d'actualització de la informació." The
 *    source line gives both.
 *  - Every centre carries the same two waste lists (19 types): the pages say
 *    the list is the register's general one.
 *  - The register's latitud/longitud columns are unusable (Agramunt at
 *    37.76, 2.54); the snapshot converts its UTM instead (Girona's centre
 *    lands at 41.961, 2.807).
 *
 * ## Re-read on 2 Dec 2026
 *
 *  - `-- check`: register updated 2 Dec 2026, "0 change(s) in the pilot";
 *    `-- build` rewrote only the read and update dates (50 towns, 105 fixed
 *    centres, 100 with readable hours).
 *
 * ## Do not print
 *
 * Hours the parser refused (the text is printed as published, with "check
 * with the council"), "open on holidays" unless the text says so, stops or
 * dates of a mobile unit (the register gives none), a waste type as specific
 * to one centre.
 */

export const SNAPSHOT = snapshotJson as unknown as RcSnapshot;

/** The day the snapshot was read; a test fails 14 days on (the register is weekly). */
export const RC_AS_OF = "2026-12-02";
export const RC_MAX_AGE_DAYS = 14;

const BY_SLUG = new Map(SNAPSHOT.pilot.map((t) => [t.slug, t]));

export function rcTownBySlug(slug: string): PilotTown | null {
  return BY_SLUG.get(slug) ?? null;
}

export function rcDataDate(): string {
  return SNAPSHOT.readOn;
}

/** Fixed centres whose hours the pages can answer from. */
export function readable(t: PilotTown): Centre[] {
  return t.centres.filter((c) => c.hours);
}

/* -------------------------------------------------------------------------- */
/* Today                                                                      */
/* -------------------------------------------------------------------------- */

export interface Day {
  kind: DayKind;
  /** The holiday's name (Catalan, Spanish or English label of the holiday data). */
  name: string | null;
  /** False when `iso` lies beyond the published local holidays: a local holiday cannot be ruled out. */
  localKnown: boolean;
}

/** Is `iso` a Catalonia-wide or a local holiday in this town (holiday family's DOGC data)? Nuclei-only days do not count. */
export function dayIn(slug: string, iso: string, lang: "ca" | "es" | "en"): Day {
  const m = municipalityBySlug(slug);
  const localKnown = iso <= localThrough();
  if (!m) return { kind: "ordinary", name: null, localKnown: false };
  const row = yearRows(m, Number(iso.slice(0, 4)), lang).find((r) => r.date === iso && !r.where);
  if (!row) return { kind: "ordinary", name: null, localKnown };
  return { kind: row.kind === "local" ? "local" : "regional", name: row.name, localKnown };
}

export interface CentreToday {
  centre: Centre;
  answer: DayAnswer;
  /** Only for a day with an answer (not `holiday-unknown`). */
  now: NowState | null;
}

/** Each readable centre's hours on `iso` and where `time` falls in them. */
export function townToday(t: PilotTown, iso: string, time: Hhmm, day: Day): CentreToday[] {
  return readable(t).map((centre) => {
    const answer = dayHours(centre.hours!, iso, day.kind);
    return { centre, answer, now: answer.kind === "holiday-unknown" ? null : nowState(answer.intervals, time) };
  });
}

/** Madrid's date and time ("2026-12-01", "09:05") of a moment. */
export function madridNow(now: Date = new Date()): { date: string; time: Hhmm } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

/* -------------------------------------------------------------------------- */
/* Around                                                                     */
/* -------------------------------------------------------------------------- */

function centroid(t: PilotTown): { lat: number; lon: number } | null {
  const pts = t.centres.filter((c) => c.lat !== null && c.lon !== null);
  if (!pts.length) return null;
  return { lat: pts.reduce((s, c) => s + c.lat!, 0) / pts.length, lon: pts.reduce((s, c) => s + c.lon!, 0) / pts.length };
}

function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.sqrt(x * x + y * y) * 6371;
}

/** Up to `n` other pilot towns: the comarca's first (largest first), then the nearest by their centres. */
export function neighbours(t: PilotTown, n = 6): PilotTown[] {
  const same = SNAPSHOT.pilot.filter((o) => o.slug !== t.slug && o.comarca === t.comarca);
  const here = centroid(t);
  const rest = SNAPSHOT.pilot
    .filter((o) => o.slug !== t.slug && o.comarca !== t.comarca)
    .map((o) => ({ o, d: here && centroid(o) ? km(here, centroid(o)!) : Infinity }))
    .sort((a, b) => a.d - b.d)
    .map((x) => x.o);
  return [...same, ...rest].slice(0, n);
}

/** Mobile units the register places in the town, then those of other bodies in its comarca. */
export function mobileUnits(t: PilotTown): { own: Centre[]; comarca: Centre[] } {
  return { own: t.mobile, comarca: SNAPSHOT.comarcaMobile[t.comarca] ?? [] };
}

/** The one place on the map for a centre (OpenStreetMap, from the register's UTM). */
export function mapUrl(c: Centre): string | null {
  if (c.lat === null || c.lon === null) return null;
  return `https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lon}#map=17/${c.lat}/${c.lon}`;
}

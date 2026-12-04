import { packDays, type PackedDays } from "@/lib/live/town-day";
import { NEXT, YEAR, localThrough, municipalityBySlug, yearRows } from "@/lib/programmatic/holidays/data";

import { councilCheck } from "./council";
import type { Hhmm } from "./hours";
import snapshotJson from "./snapshot.json" with { type: "json" };
import { centresOn, dayFrom, type CentreToday, type Day, type TownDay } from "./today";
import type { Centre, PilotTown, RcSnapshot } from "./types";

export { madridNow, mapUrl } from "./today";
export type { CentreToday, Day, TownDay } from "./today";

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

/**
 * A centre with what its council's page adds (`council.ts`: holiday rule, dated hours, its own phone),
 * or as the register has it. The phone is taken even when the register's hours cannot be read.
 */
export function withCouncil(c: Centre): Centre {
  const k = councilCheck(c.id);
  if (!k) return c;
  // A council page read for a centre with readable hours is cited as the council's word on them (Manresa's confirms overrides.ts).
  const hours = !!c.hours;
  const phone = !!k.phone && k.phone !== c.phone;
  if (!hours && !phone) return c;
  return {
    ...c,
    ...(hours ? { hours: { ...c.hours!, ...(k.holidays ? { holidays: k.holidays } : {}), ...(k.onDates ? { onDates: k.onDates } : {}) } } : {}),
    ...(phone ? { phone: k.phone! } : {}),
    council: { url: k.url, readOn: k.readOn, hours, phone },
  };
}

/** Fixed centres whose hours the pages can answer from (with their council's additions). */
export function readable(t: PilotTown): Centre[] {
  return t.centres.filter((c) => c.hours).map(withCouncil);
}

/* -------------------------------------------------------------------------- */
/* Today                                                                      */
/* -------------------------------------------------------------------------- */

function rows(m: NonNullable<ReturnType<typeof municipalityBySlug>>, year: number, lang: "ca" | "es" | "en"): TownDay[] {
  return yearRows(m, year, lang)
    .filter((r) => !r.where)
    .map((r) => ({ d: r.date, k: r.kind === "local" ? ("local" as const) : ("regional" as const), n: r.name }));
}

/** The town's holidays of the holiday data's year and the next (DOGC), as the browser gets them. Nuclei-only days do not count. */
export function townDays(slug: string, lang: "ca" | "es" | "en"): TownDay[] | null {
  const m = municipalityBySlug(slug);
  return m ? [YEAR, NEXT].flatMap((y) => rows(m, y, lang)) : null;
}

/** Is `iso` a Catalonia-wide or a local holiday in this town (holiday family's DOGC data)? Nuclei-only days do not count. */
export function dayIn(slug: string, iso: string, lang: "ca" | "es" | "en"): Day {
  const m = municipalityBySlug(slug);
  if (!m) return { kind: "ordinary", name: null, localKnown: false };
  return dayFrom(rows(m, Number(iso.slice(0, 4)), lang), iso, localThrough());
}

/** Each readable centre's hours on `iso` and where `time` falls in them. */
export function townToday(t: PilotTown, iso: string, time: Hhmm, day: Day): CentreToday[] {
  return centresOn(readable(t), iso, time, day);
}

/** What the hub's browser island needs per town, in the pilot's order: the first readable centre's hours. */
export interface RcHubTown {
  slug: string;
  hours: NonNullable<Centre["hours"]> | null;
}

/** The hub's "today" data: each pilot town's first readable centre's hours and the towns' holidays, packed (names left out: the hub shows none). */
export function hubLive(lang: "ca" | "es" | "en"): { towns: RcHubTown[]; days: PackedDays; localThrough: string } {
  return {
    towns: SNAPSHOT.pilot.map((t) => ({ slug: t.slug, hours: readable(t)[0]?.hours ?? null })),
    days: packDays(SNAPSHOT.pilot.map((t) => townDays(t.slug, lang)?.map((r) => ({ ...r, n: "" })) ?? null)),
    localThrough: localThrough(),
  };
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

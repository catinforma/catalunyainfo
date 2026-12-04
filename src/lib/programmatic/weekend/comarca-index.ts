/**
 * This weekend's Generalitat agenda, comarca by comarca, for the Catalonia
 * weekend hubs (/ca/cap-de-setmana/, /es/fin-de-semana/, /en/weekend/).
 *
 * Why a section and not pages: the day-by-day list caps each group
 * (`PER_DAY_GROUP`, `PER_MULTI_GROUP`) and sends the rest to the official
 * agenda, so most activities outside Barcelona never reached the page. The
 * readers asking "què fer al Baix Empordà / al Maresme / a Osona aquest cap de
 * setmana" want those. A page per comarca would be thin (on the 20-22 Nov
 * 2026 read, 20 of 34 comarques had four activities or fewer, see
 * `agenda-snapshot.json`), and the comarques that hold up all weekends already
 * have a zone page (doorway guardrail in `zones.ts`). So the hub lists every
 * comarca with activities, each in a folded block, and links the zone page
 * where there is one.
 *
 * Pure: no network, no clock unless passed in. Same rules as `buildView`:
 * days before `today` are dropped (a page rendered on Saturday no longer
 * lists Friday-only activities), items left with no day are dropped.
 */

import { activeDays, slugify, type AgendaItem } from "./agenda-list";
import { ZONES, type ZoneDef, type ZoneId } from "./zones";

/** Activities printed per comarca; the rest are linked (zone page or the official agenda). */
export const COMARCA_CAP = 10;

/** Towns named in a comarca's folded summary line. */
export const SUMMARY_TOWNS = 3;

export interface ComarcaGroup {
  /** Idescat comarca code. */
  code: string;
  name: string;
  /** Anchor id ("comarca-alt-emporda"). */
  anchor: string;
  total: number;
  free: number;
  family: number;
  fairs: number;
  /** Municipalities with activities, most activities first (then name). */
  towns: string[];
  /** The first COMARCA_CAP items in page order. */
  items: AgendaItem[];
  /** The weekend zone page that covers this comarca best, if one ships. */
  zone: ZoneId | null;
}

/** Ordering inside a comarca: first day on, then the shorter run, then the title. */
function itemOrder(window: { from: string; to: string }, today: string) {
  return (a: AgendaItem, b: AgendaItem) => {
    const da = activeDays(a, window, today)[0] ?? "";
    const db = activeDays(b, window, today)[0] ?? "";
    return da.localeCompare(db) || a.end.localeCompare(b.end) || a.title.localeCompare(b.title, "ca");
  };
}

/**
 * The zone page a comarca row links, the first that ships (`shipped`):
 *   1. Barcelonès: the Barcelona city page (it adds the Ajuntament's agenda);
 *   2. the comarca of a province capital (Gironès, Segrià, Tarragonès): that
 *      province's page, whose H1 names the capital and which lists it first
 *      (`capitalComarca` gives a municipality's comarca by INE code);
 *   3. the comarca's own zone (Maresme, Baix Empordà, Vallès Occidental);
 *   4. a tourism brand zone that holds it (Costa Brava, Costa Daurada, Pirineu);
 *   5. the province page of the province most of its activities are in.
 */
export function zoneForComarca(
  code: string,
  provinces: readonly string[],
  shipped: readonly ZoneDef[],
  capitalComarca: (ine: string) => string | undefined = () => undefined,
): ZoneId | null {
  const live = new Set(shipped.map((z) => z.id));
  const pick = (zone: ZoneDef | undefined) => (zone && live.has(zone.id) ? zone.id : null);
  if (code === "13") {
    const city = pick(ZONES.find((z) => z.id === "barcelona"));
    if (city) return city;
  }
  const capital = pick(ZONES.find((z) => z.kind === "province" && z.capital && z.id !== "provincia-barcelona" && capitalComarca(z.capital) === code));
  if (capital) return capital;
  const own = pick(ZONES.find((z) => z.kind === "comarca" && z.comarques?.length === 1 && z.comarques[0] === code));
  if (own) return own;
  const brand = pick(ZONES.find((z) => z.kind === "brand" && z.comarques?.includes(code)));
  if (brand) return brand;
  const counts = new Map<string, number>();
  for (const p of provinces) if (p) counts.set(p, (counts.get(p) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0];
  return top ? pick(ZONES.find((z) => z.kind === "province" && (z.provinces as readonly string[] | undefined)?.includes(top))) : null;
}

/**
 * Every comarca with at least one activity on a day still to come this
 * weekend, in Catalan alphabetical order of its Idescat name. Items without a
 * comarca (rows naming only a province) are left out; an id seen twice counts
 * once.
 */
export function comarcaIndex(
  items: readonly AgendaItem[],
  window: { from: string; to: string },
  today: string,
  nameOf: (code: string) => string,
  shipped: readonly ZoneDef[],
  capitalComarca: (ine: string) => string | undefined = () => undefined,
  cap = COMARCA_CAP,
): ComarcaGroup[] {
  const seen = new Set<string>();
  const byCode = new Map<string, AgendaItem[]>();
  for (const item of items) {
    if (!/^\d{2}$/.test(item.comarca) || seen.has(item.id)) continue;
    if (activeDays(item, window, today).length === 0) continue;
    seen.add(item.id);
    const list = byCode.get(item.comarca) ?? [];
    list.push(item);
    byCode.set(item.comarca, list);
  }
  const order = itemOrder(window, today);
  const groups: ComarcaGroup[] = [];
  for (const [code, list] of byCode) {
    const sorted = [...list].sort(order);
    const townCount = new Map<string, number>();
    for (const i of list) if (i.town) townCount.set(i.town, (townCount.get(i.town) ?? 0) + 1);
    const towns = [...townCount.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ca")).map(([t]) => t);
    const name = nameOf(code);
    groups.push({
      code,
      name,
      anchor: `comarca-${slugify(name)}`,
      total: list.length,
      free: list.filter((i) => i.free).length,
      family: list.filter((i) => i.type === "family").length,
      fairs: list.filter((i) => i.type === "fairs").length,
      towns,
      items: sorted.slice(0, cap),
      zone: zoneForComarca(code, list.map((i) => i.province), shipped, capitalComarca),
    });
  }
  return groups.sort((a, b) => a.name.localeCompare(b.name, "ca"));
}

/* -------------------------------------------------------------------------- */
/* Copy (ca / es / en)                                                        */
/* -------------------------------------------------------------------------- */

type IndexLocale = "ca" | "es" | "en";

export interface ComarcaCopy {
  heading: string;
  /** Under the heading: how many activities in how many comarques, and the dates. */
  summary: (activities: number, comarques: number, dates: string) => string;
  /** The folded summary's count ("12 activitats, 4 gratuïtes"). */
  count: (total: number, free: number) => string;
  /** "Figueres, l'Escala, Roses i 3 municipis més". */
  towns: (shown: readonly string[], more: number) => string;
  /** A zone link's text ("Què fer al Baix Empordà aquest cap de setmana"). */
  zoneLink: (zoneIn: string) => string;
  /** "8 més" before the zone link or the official agenda link. */
  more: (n: number) => string;
  /** After "N més" when the comarca has no zone page: the official agenda (its search box reads
   * "Municipi o comarca", agenda.cultura.gencat.cat, read 4 Dec 2026). */
  agendaName: string;
}

const list = (items: readonly string[], and: string) =>
  items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}`;

export const COMARCA_COPY: Record<IndexLocale, ComarcaCopy> = {
  ca: {
    heading: "Què fer aquest cap de setmana per comarques",
    summary: (n, c, dates) =>
      `${n} ${n === 1 ? "activitat" : "activitats"} de l'Agenda Cultural de Catalunya en ${c} ${c === 1 ? "comarca" : "comarques"}, ${dates.charAt(0).toLowerCase()}${dates.slice(1)}. Obre la teva comarca: cada activitat porta a la seva pàgina oficial.`,
    count: (t, f) => `${t} ${t === 1 ? "activitat" : "activitats"}${f > 0 ? `, ${f} ${f === 1 ? "gratuïta" : "gratuïtes"}` : ""}`,
    towns: (shown, more) => (more > 0 ? `${shown.join(", ")} i ${more} ${more === 1 ? "municipi" : "municipis"} més` : list(shown, "i")),
    zoneLink: (zoneIn) => `Què fer ${zoneIn} aquest cap de setmana`,
    more: (n) => `${n} més`,
    agendaName: "a l'Agenda Cultural de Catalunya",
  },
  es: {
    heading: "Qué hacer este fin de semana por comarcas",
    summary: (n, c, dates) =>
      `${n} ${n === 1 ? "actividad" : "actividades"} de la Agenda Cultural de Catalunya en ${c} ${c === 1 ? "comarca" : "comarcas"}, ${dates.charAt(0).toLowerCase()}${dates.slice(1)}. Abre tu comarca: cada actividad lleva a su página oficial.`,
    count: (t, f) => `${t} ${t === 1 ? "actividad" : "actividades"}${f > 0 ? `, ${f} ${f === 1 ? "gratuita" : "gratuitas"}` : ""}`,
    towns: (shown, more) => (more > 0 ? `${shown.join(", ")} y ${more} ${more === 1 ? "municipio" : "municipios"} más` : list(shown, "y")),
    zoneLink: (zoneIn) => `Qué hacer ${zoneIn} este fin de semana`,
    more: (n) => `${n} más`,
    agendaName: "en la Agenda Cultural de Catalunya",
  },
  en: {
    heading: "What's on this weekend, comarca by comarca",
    summary: (n, c, dates) =>
      `${n} ${n === 1 ? "activity" : "activities"} in the Generalitat's Agenda Cultural de Catalunya across ${c} ${c === 1 ? "comarca" : "comarques"} (Catalonia's counties), ${dates}. Open yours: each activity links to its official page.`,
    count: (t, f) => `${t} ${t === 1 ? "activity" : "activities"}${f > 0 ? `, ${f} free` : ""}`,
    towns: (shown, more) => (more > 0 ? `${shown.join(", ")} and ${more} more ${more === 1 ? "town" : "towns"}` : list(shown, "and")),
    zoneLink: (zoneIn) => `Weekend page for ${zoneIn} (in Spanish)`,
    more: (n) => `${n} more`,
    agendaName: "in the Agenda Cultural de Catalunya",
  },
};

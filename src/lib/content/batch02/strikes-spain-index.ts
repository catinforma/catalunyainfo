import type { Locale } from "@/lib/i18n/config";
import { REGION_NAME, type Region } from "@/lib/programmatic/holidays/boe-2027";

import type { StrikeScope } from "./strikes";
import type { L, SpainRegions, SpainStrikeSector } from "./strikes-spain-model";

/**
 * 1 Dec 2026 (plan 4.4): the Spain hub ordered by sector and by community.
 *
 * Readers of "huelgas en España" look for their own case ("huelga sanidad",
 * "huelga Madrid", "huelga País Vasco"), and the calendar is ordered by date
 * only. This module groups what the hub already lists (the dated strikes
 * still to come, the open airport strikes and the Catalonia-only strikes)
 * into two indexes: one line of anchor links with counts near the top of the
 * page, and two tables (by sector, by community) whose rows are the anchors'
 * targets and link each strike's own section.
 *
 * Nothing here is a new fact: sectors and communities come from each entry
 * (`sector`, `regions`), the names from the entries' own labels. Static,
 * server-rendered links and table rows: nothing moves after load, and no ad
 * code is touched (in-article units are placed by lib/ads/placement.ts,
 * which keeps them away from link lists).
 */

/** The hub's sectors plus city and road transport, which only the Catalan hub's scopes carry today. */
export type IndexSector = SpainStrikeSector | "transport";

/** Order of the sector rows: what most readers are stopped by first. */
export const SECTOR_ORDER: readonly IndexSector[] = ["general", "rail", "air", "transport", "health", "education", "industry", "services"];

export const SECTOR_LABEL: Record<IndexSector, L> = {
  general: { ca: "Vaga general", es: "Huelga general", en: "General strike" },
  rail: { ca: "Trens", es: "Trenes", en: "Trains" },
  air: { ca: "Aeroports", es: "Aeropuertos", en: "Airports" },
  transport: { ca: "Metro, autobús i carretera", es: "Metro, autobús y carretera", en: "Metro, bus and road" },
  health: { ca: "Sanitat", es: "Sanidad", en: "Health care" },
  education: { ca: "Educació", es: "Educación", en: "Education" },
  industry: { ca: "Indústria", es: "Industria", en: "Industry" },
  services: { ca: "Altres serveis", es: "Otros servicios", en: "Other services" },
};

const SECTOR_SLUG: Record<IndexSector, L> = {
  general: { ca: "general", es: "general", en: "general" },
  rail: { ca: "trens", es: "trenes", en: "rail" },
  air: { ca: "aeroports", es: "aeropuertos", en: "airports" },
  transport: { ca: "transport", es: "transporte", en: "transport" },
  health: { ca: "sanitat", es: "sanidad", en: "health" },
  education: { ca: "educacio", es: "educacion", en: "education" },
  industry: { ca: "industria", es: "industria", en: "industry" },
  services: { ca: "altres-serveis", es: "otros-servicios", en: "other-services" },
};

const SECTOR_PREFIX: L = { ca: "sector", es: "sector", en: "sector" };
const REGION_PREFIX: L = { ca: "comunitat", es: "comunidad", en: "region" };

/** `#sector-sanitat`, `#sector-sanidad`, `#sector-health`: the sector row's id. */
export function sectorAnchor(sector: IndexSector, locale: Locale): string {
  return `${SECTOR_PREFIX[locale]}-${SECTOR_SLUG[sector][locale]}`;
}

/** "all" is the row for strikes called across Spain. */
export type IndexRegion = Region | "all";

const ALL_SPAIN: L = { ca: "Tota Espanya", es: "Toda España", en: "All of Spain" };
const ALL_SLUG: L = { ca: "tota-espanya", es: "toda-espana", en: "all-spain" };

/** A community's name for a list: REGION_NAME without the article it carries for sentences ("el País Basc" → "País Basc"). */
export function regionLabel(region: IndexRegion, locale: Locale): string {
  if (region === "all") return ALL_SPAIN[locale];
  if (region === "RI") return "La Rioja";
  const name = REGION_NAME[region][locale].replace(/^(el |la |les |l'|the )/, "");
  return name.charAt(0).toUpperCase() + name.slice(1);
}

const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** `#comunitat-pais-basc`, `#comunidad-pais-vasco`, `#region-basque-country`: the community row's id. */
export function regionAnchor(region: IndexRegion, locale: Locale): string {
  const slug = region === "all" ? ALL_SLUG[locale] : slugify(regionLabel(region, locale)).replace(/^(comunitat|comunidad|community|regio|region)-(de|of)-/, "");
  return `${REGION_PREFIX[locale]}-${slug}`;
}

/** A Catalan hub scope in the Spain hub's sectors. */
export function sectorOfCatalanScope(scope: StrikeScope): IndexSector {
  switch (scope) {
    case "general":
    case "rail":
    case "education":
    case "health":
      return scope;
    case "transport":
      return "transport";
    default:
      return "services";
  }
}

/** One strike as the indexes list it. */
export interface IndexItem {
  /** The id of the section that describes it on the hub (a strike's own section, the airports list, the Catalonia list). */
  anchor: string;
  /** Short name, the entry's own label. */
  label: string;
  /** Its days, or "open" for an airport strike with no last day. */
  when: string;
  sector: IndexSector;
  regions: SpainRegions;
}

export interface IndexRow {
  id: string;
  name: string;
  items: IndexItem[];
}

/** The sector rows that have at least one strike, in SECTOR_ORDER. */
export function sectorRows(items: IndexItem[], locale: Locale): IndexRow[] {
  return SECTOR_ORDER.map((sector) => ({
    id: sectorAnchor(sector, locale),
    name: SECTOR_LABEL[sector][locale],
    items: items.filter((item) => item.sector === sector),
  })).filter((row) => row.items.length > 0);
}

/**
 * The community rows that have at least one strike: "All of Spain" first,
 * then the communities by name. A strike in several communities is in each
 * of their rows; a Spain-wide one only in the first.
 */
export function regionRows(items: IndexItem[], locale: Locale): IndexRow[] {
  const regions = new Set<IndexRegion>();
  for (const item of items) {
    if (item.regions === "all") regions.add("all");
    else for (const region of item.regions) regions.add(region);
  }
  const rows = [...regions].map((region) => ({
    region,
    id: regionAnchor(region, locale),
    name: regionLabel(region, locale),
    items: items.filter((item) => (region === "all" ? item.regions === "all" : item.regions !== "all" && item.regions.includes(region))),
  }));
  rows.sort((a, b) => (a.region === "all" ? -1 : b.region === "all" ? 1 : a.name.localeCompare(b.name, locale)));
  return rows.map(({ id, name, items: rowItems }) => ({ id, name, items: rowItems }));
}

const INDEX_COPY: Record<
  Locale,
  {
    bySector: string;
    byRegion: string;
    heading: string;
    id: string;
    intro: (checked: string) => string;
    sectorCaption: string;
    regionCaption: string;
    sectorHeaders: string[];
    regionHeaders: string[];
  }
> = {
  ca: {
    bySector: "Per sector",
    byRegion: "Per comunitat",
    heading: "Vagues per sector i per comunitat",
    id: "per-sector-i-comunitat",
    intro: (checked) =>
      `Les mateixes vagues del calendari, les indefinides dels aeroports i les que només afecten Catalunya, agrupades per sector i per comunitat autònoma. Cada nom porta a la seva fitxa. Fonts revisades: ${checked}.`,
    sectorCaption: "Vagues convocades a Espanya per sector",
    regionCaption: "Vagues convocades a Espanya per comunitat autònoma",
    sectorHeaders: ["Sector", "Vagues"],
    regionHeaders: ["Comunitat", "Vagues"],
  },
  es: {
    bySector: "Por sector",
    byRegion: "Por comunidad",
    heading: "Huelgas por sector y por comunidad",
    id: "por-sector-y-comunidad",
    intro: (checked) =>
      `Las mismas huelgas del calendario, las indefinidas de los aeropuertos y las que solo afectan a Cataluña, agrupadas por sector y por comunidad autónoma. Cada nombre lleva a su ficha. Fuentes revisadas: ${checked}.`,
    sectorCaption: "Huelgas convocadas en España por sector",
    regionCaption: "Huelgas convocadas en España por comunidad autónoma",
    sectorHeaders: ["Sector", "Huelgas"],
    regionHeaders: ["Comunidad", "Huelgas"],
  },
  en: {
    bySector: "By sector",
    byRegion: "By region",
    heading: "Strikes by sector and by region",
    id: "by-sector-and-region",
    intro: (checked) =>
      `The same strikes as the calendar, the open-ended airport strikes and those that only affect Catalonia, grouped by sector and by region (autonomous community). Each name leads to its own entry. Sources checked: ${checked}.`,
    sectorCaption: "Strikes called in Spain by sector",
    regionCaption: "Strikes called in Spain by region",
    sectorHeaders: ["Sector", "Strikes"],
    regionHeaders: ["Region", "Strikes"],
  },
};

export const indexCopy = (locale: Locale) => INDEX_COPY[locale];

const itemLink = (item: IndexItem) => `[${item.label}](#${item.anchor}) (${item.when})`;

/** One row of a table: the group with its count, then each strike linked to its section. */
export function indexTableRows(rows: IndexRow[]): string[][] {
  return rows.map((row) => [`${row.name} (${row.items.length})`, row.items.map(itemLink).join(" · ")]);
}

/** The line of anchor links near the top of the page: "**By sector:** [Health care (1)](#sector-health), … **By region:** …". */
export function indexLine(items: IndexItem[], locale: Locale): string {
  const c = INDEX_COPY[locale];
  const links = (rows: IndexRow[]) => rows.map((row) => `[${row.name} (${row.items.length})](#${row.id})`).join(" · ");
  const sectors = sectorRows(items, locale);
  const regions = regionRows(items, locale);
  if (sectors.length === 0) return "";
  return `**${c.bySector}:** ${links(sectors)}. **${c.byRegion}:** ${links(regions)}.`;
}

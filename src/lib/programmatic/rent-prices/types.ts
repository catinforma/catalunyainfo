/**
 * Shapes of the rent-price family (PLA-10K 13.2 pilot, 1 Dec 2026). The data
 * is the Generalitat's: the average monthly rent of the leases whose deposit
 * ("fiança") was lodged with the Incasòl in a quarter, per municipality
 * (open data `qww9-bvhh`) and per comarca and Catalonia (`hepw-33ik`).
 * `snapshot.json` is written by scripts/rent-prices-snapshot.ts; the pages
 * read it and never call the API.
 */

export type RpLocale = "ca" | "es" | "en";

/** "2026-Q2". */
export type Quarter = `${number}-Q${1 | 2 | 3 | 4}`;

/** One quarter of one place, as the open data gives it. Null: the row is missing, or it has no `renda` (not published). */
export interface QuarterValue {
  q: Quarter;
  /** `habitatges`: leases whose deposit was lodged in the quarter. */
  contracts: number | null;
  /** `renda`: average monthly rent, euros, exactly as published (two decimals). */
  rent: number | null;
}

export interface SourceMeta {
  /** Socrata id. */
  id: string;
  /** The dataset's own name. */
  name: string;
  /** The dataset page on the transparency portal. */
  url: string;
  /** The JSON endpoint the snapshot read. */
  api: string;
  /** `rowsUpdatedAt` of the dataset, ISO date (Europe/Madrid). */
  updatedOn: string;
  /** `attribution`, as the portal signs it. */
  attribution: string;
}

export interface PilotTown {
  ine: string;
  /** The holiday pages' slug (lib/programmatic/holidays): the town's URL segment in every family. */
  slug: string;
  /** Official name, article first ("l'Hospitalet de Llobregat"), from the holiday snapshot. */
  name: string;
  comarca: string;
  /** Idescat population (Padró), used only to pick the 50 towns. */
  population: number;
  /** Oldest first; the last item is the latest quarter. */
  series: QuarterValue[];
}

/** A municipality of a pilot town's comarca with a published rent in the latest quarter (comparison table). */
export interface ComarcaTown {
  ine: string;
  /** As the open data writes it ("Hospitalet de Llobregat, l'"); the page shows `displayName`. */
  name: string;
  comarca: string;
  contracts: number;
  rent: number;
}

export interface RentSnapshot {
  schema: 1;
  /** The day the two datasets were read (Europe/Madrid). */
  readOn: string;
  sources: { municipal: SourceMeta; supra: SourceMeta };
  /** "Llicència oberta d'ús d'informació - Catalunya", its page, and its attribution rule, read on `readOn`. */
  licence: { name: string; url: string; quote: string };
  /** The newest quarter published; the 8 quarters every series holds, oldest first. */
  latest: Quarter;
  quarters: Quarter[];
  /** How the 50 towns were picked, in words (printed in the hub's method). */
  rule: string;
  catalonia: QuarterValue[];
  /** Comarca name → its code in `hepw-33ik` and its series. */
  comarques: Record<string, { code: string; series: QuarterValue[] }>;
  pilot: PilotTown[];
  /** Every municipality of the pilot comarques with a published rent in the latest quarter. */
  comarcaTowns: ComarcaTown[];
}

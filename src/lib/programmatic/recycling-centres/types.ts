/**
 * Types of the recycling-centre family (deixalleries, PLA-10K 13.2 pilot B,
 * 1 Dec 2026). Types only.
 */

import type { ParsedHours } from "./hours";

export type RcLocale = "ca" | "es" | "en";

export type CentreKind = "deixalleria" | "minideixalleria" | "mobil";

/** One centre of the Generalitat's register (`8gmd-gz7i`, category "Medi ambient|Deixalleries"). */
export interface Centre {
  /** `idequipament`. */
  id: string;
  /** `nom`, as published (upper case). */
  name: string;
  kind: CentreKind;
  /** `via` as published (it already carries the number), `cpostal`, `poblacio`. */
  street: string;
  postcode: string;
  town: string;
  /** INE code of the municipality (5 digits; the register's 6-digit code without its check digit). */
  ine: string;
  comarca: string;
  phone: string | null;
  email: string | null;
  web: string | null;
  /** From the register's UTM (ETRS89, zone 31N), converted by the snapshot script; its `latitud`/`longitud` columns are not usable (1 Dec 2026: swapped and off). */
  lat: number | null;
  lon: number | null;
  /** The "Horari|…" text, as published (trimmed); null when the register gives none. */
  hoursText: string | null;
  /** `hoursText` read by `parseHours` (or an override in `overrides.ts`); null when it cannot be read with certainty. */
  hours: ParsedHours | null;
  /** Set when `hours` comes from `overrides.ts`: the reason, in English, for the code reader. */
  override?: string;
  /**
   * Set when the council's own page was read for this centre (`council.ts`): its holiday or dated hours
   * are in `hours` (`hours: true`), its phone in `phone` (`phone: true`; the register's is dropped).
   */
  council?: { url: string; readOn: string; hours: boolean; phone: boolean };
  /** The register's lists, as published ("Residus Especials admesos", "Residus no Especials i inerts admesos"). */
  special: string[];
  general: string[];
  /** `data_modificacio` (ISO day). */
  modified: string;
}

export interface PilotTown {
  ine: string;
  slug: string;
  name: string;
  comarca: string;
  population: number;
  /** Fixed centres (deixalleria, minideixalleria), the ones with readable hours first. */
  centres: Centre[];
  /** Mobile units the register places in this municipality. */
  mobile: Centre[];
}

export interface RcSource {
  id: string;
  name: string;
  url: string;
  api: string;
  /** `rowsUpdatedAt` (Madrid day). */
  updatedOn: string;
  /** The dataset's `attribution`, and the department its metadata names. */
  attribution: string;
  department: string;
}

export interface RcSnapshot {
  schema: 1;
  /** The day the register was read (Madrid). */
  readOn: string;
  source: RcSource;
  licence: { name: string; url: string; quote: string };
  rule: string;
  /** Centres in the whole register, and those with an "Horari" text (for the hub's method line). */
  totals: { centres: number; withHours: number; municipalities: number };
  pilot: PilotTown[];
  /** Mobile units of consells comarcals (and other bodies) in the pilot towns' comarques, by comarca. */
  comarcaMobile: Record<string, Centre[]>;
}

/**
 * Types of the ITV station family (PLA-10K, informes/2026-12-02-temes-cotxe.md
 * brief 1, 2 Dec 2026). Types only.
 */

export type ItvLocale = "ca" | "es" | "en";

/** The five operators the Generalitat's register names, as a key. */
export type OperatorKey = "applus" | "tuv-rheinland" | "controlauto" | "itevelesa" | "tuv-sud";

/** One station of the Generalitat's register (`7dyp-y4dd`). */
export interface Station {
  /** `estaci` ("B22"): the Generalitat's station code. */
  id: string;
  /** URL segment: the town's slug, plus the station's name where the town has several (Barcelona). */
  slug: string;
  /** `denominaci`, as published ("Sant Cugat", "BCN Caracas", "Osona"). */
  name: string;
  /** `operador`, as published ("APPLUS ITV", "TuV-RHEINLAND"…), and its key. */
  operatorText: string;
  operator: OperatorKey;
  /** `adre_a`, `cp`. */
  street: string;
  postcode: string;
  /** `municipi`, article first ("el Pont de Suert" from "Pont de Suert, el"). */
  town: string;
  /** The holiday family's slug of the municipality (by INE code), or the town's own slug when it has no holiday page. */
  townSlug: string;
  /** INE code (5 digits; the register's 6-digit code without its check digit). */
  ine: string;
  /** Comarca from the holiday snapshot (by INE), or null. */
  comarca: string | null;
  /** `serveis_territorials`: Barcelona, Girona, Lleida, Tarragona. */
  province: string;
  /** `tel_atenc_public`, 9 digits, or null when the register gives none; replaced by the operator's station number (phones.ts) in `SNAPSHOT`. */
  phone: string | null;
  /** Set when `phone` is the operator's station number (phones.ts): its page, read day and words. */
  phoneFrom?: { url: string; readOn: string; quote: string };
  /** From `lat` / `long` (published without the decimal point), converted by the snapshot script. */
  lat: number;
  lon: number;
  /** `horari_de_servei`, as published (trimmed). */
  hoursText: string;
  /** `web`, as published, or null. */
  web: string | null;
}

export interface ItvSource {
  id: string;
  name: string;
  url: string;
  api: string;
  /** `rowsUpdatedAt` (Madrid day). */
  updatedOn: string;
  /** The dataset's attribution ("Departament d'Empresa i Treball"). */
  attribution: string;
}

export interface ItvSnapshot {
  schema: 1;
  /** The day the register was read (Madrid). */
  readOn: string;
  source: ItvSource;
  licence: { name: string; url: string; quote: string };
  stations: Station[];
}

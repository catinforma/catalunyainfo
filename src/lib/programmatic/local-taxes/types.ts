/**
 * Municipal taxes by town (PLA-10K 13.2, 2 Dec 2026): types of the committed
 * snapshot (scripts/local-taxes-snapshot.ts). Rates are kept as Hisenda
 * prints them, in per cent with up to five decimals ("0,76860" -> 0.7686);
 * quotas in euros with cents.
 */

export type LtLocale = "ca" | "es" | "en";

/** IVTM 2026 quotas in euros, in the order of art. 95.1 TRLRHL (and of Hisenda's 24 columns). */
export interface Ivtm {
  /** Turismes: <8, 8-11,99, 12-15,99, 16-19,99, >=20 cavalls fiscals. */
  cars: [number, number, number, number, number];
  /** Autobusos: <21, 21-50, >50 places. */
  buses: [number, number, number];
  /** Camions: <1.000, 1.000-2.999, >2.999-9.999, >9.999 kg de càrrega útil. */
  trucks: [number, number, number, number];
  /** Tractors: <16, 16-25, >25 cavalls fiscals. */
  tractors: [number, number, number];
  /** Remolcs i semiremolcs: >750-<1.000, 1.000-2.999, >2.999 kg de càrrega útil. */
  trailers: [number, number, number];
  /** Ciclomotors; motocicletes fins a 125, >125-250, >250-500, >500-1.000, >1.000 cc. */
  mopeds: number;
  motorcycles: [number, number, number, number, number];
}

export interface TownTaxes {
  slug: string;
  /** INE code (5 digits), as Hisenda's "09-PP-MMM" without the community. */
  ine: string;
  /** Official Catalan name (holiday snapshot): "l'Hospitalet de Llobregat". */
  name: string;
  /** Hisenda's spelling: "Hospitalet de Llobregat (L')". */
  hacName: string;
  comarca: string;
  /** "08", "17", "25", "43". */
  province: string;
  /** Population as Hisenda's file gives it (the order of the pilot). */
  population: number;
  ibi: {
    /** Urban, residential use: Hisenda's "Urbana". */
    urban: number;
    rustic: number;
    /** Béns immobles de característiques especials. */
    bice: number | null;
    /** Year of the last general cadastral revision (Hisenda's "Rev. Catastral"). */
    revisionYear: number | null;
  };
  iae: { max: number | null; min: number | null };
  ivtm: Ivtm;
  /** ICIO: the maximum rate the council approved, per cent. */
  icio: number | null;
}

export interface Average {
  /** Mean of the urban IBI rates of the municipalities in the file (not a mean of what is paid). */
  urban: number;
  /** Mean of the 8-11,99 CV car quota. */
  car8to12: number;
  count: number;
}

export interface LtSnapshot {
  schema: 1;
  year: 2026;
  /** The day Hisenda's file was downloaded. */
  readOn: string;
  source: {
    name: string;
    publisher: string;
    portal: string;
    /** The download, with NN for the province. */
    download: string;
    datosGob: string;
  };
  catalonia: Average;
  provinces: Record<string, Average & { name: string }>;
  comarques: Record<string, Average>;
  towns: TownTaxes[];
}

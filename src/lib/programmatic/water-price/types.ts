/**
 * Water price by town (PLA-10K 13.2 pilot B, 2 Dec 2026): types of the
 * committed snapshot (scripts/water-price-snapshot.ts). Prices are the ACA's
 * cells, in euros per m³ with up to three decimals, without VAT, for the
 * ACA's reference household (12 m³ a month, tariffs in force on 1 January).
 */

export type WpLocale = "ca" | "es" | "en";

/** One year of one town: the three parts and their sum, as the ACA publishes them. */
export interface WpYear {
  year: number;
  /** Subministrament (supply tariff or fee), €/m³. */
  supply: number;
  /** Cànon de l'aigua (the Generalitat's tax, collected by the ACA), €/m³. */
  canon: number;
  /** Clavegueram (sewerage fee), €/m³; 0 where the ACA prints 0. */
  sewer: number;
  /** Preu de l'aigua: supply + canon + sewer, €/m³. */
  total: number;
}

/** The ACA's management types ("Directa", "Indirecta", "No presta"). */
export type WpManagement = "direct" | "indirect" | "none";

export interface WpTown {
  slug: string;
  /** INE code, 5 digits (the ACA's codi_municipi without its check digit). */
  ine: string;
  /** Official Catalan name (holiday snapshot): "l'Hospitalet de Llobregat". */
  name: string;
  /** The ACA's spelling: "Hospitalet de Llobregat, l'". */
  acaName: string;
  comarca: string;
  /** 2017 first; the last is the snapshot's year. */
  series: WpYear[];
  /** "Entitat gestora principal subministrament", as the ACA writes it. */
  operator: string;
  /** The previous year's operator, when it differs. */
  operatorBefore: string | null;
  supplyManagement: WpManagement;
  sewerManagement: WpManagement;
  /** "Tarifes socials": "Sí" -> true; "N/A" (or anything else) -> null, "no consta". */
  socialTariff: true | null;
  /** 1 = the dearest of the `of` Catalan municipalities in the snapshot's year (ties share the better place). */
  rankCatalonia: { rank: number; of: number };
  /** The same within its comarca. */
  rankComarca: { rank: number; of: number };
}

/** A plain mean of the municipalities' cells (not weighted by population). */
export interface WpMean {
  supply: number;
  canon: number;
  sewer: number;
  total: number;
  count: number;
}

/** A municipality outside the pilot, for the hub's extremes and the comarca lines. */
export interface WpPlace {
  name: string;
  comarca: string;
  total: number;
}

export interface WpComarca {
  /** The comarca's municipalities, means for the last two years. */
  mean: Record<string, WpMean>;
  dearest: WpPlace;
  cheapest: WpPlace;
}

export interface WpSnapshot {
  schema: 1;
  /** The latest year in the dataset (2026). */
  year: number;
  firstYear: number;
  /** The day the dataset was downloaded. */
  readOn: string;
  /** The dataset's rowsUpdatedAt (ISO day). */
  rowsUpdatedOn: string;
  source: {
    name: string;
    publisher: string;
    department: string;
    /** The dataset page (Generalitat open data portal). */
    url: string;
    /** The JSON endpoint the build reads. */
    api: string;
  };
  /** Mean of all Catalan municipalities, per year. */
  catalonia: Record<string, WpMean>;
  /** Median of the year's totals, per year. */
  median: Record<string, number>;
  /** How many municipalities have each cànon in the latest year, most common first. */
  canonGroups: { canon: number; count: number }[];
  /** Municipalities whose supply cell is 0 in the latest year. */
  zeroSupply: number;
  /** The five dearest municipalities of the latest year. */
  dearest: WpPlace[];
  /** The five cheapest with a supply tariff above 0. */
  cheapest: WpPlace[];
  comarques: Record<string, WpComarca>;
  towns: WpTown[];
}

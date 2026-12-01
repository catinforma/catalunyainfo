// GENERATED FILE - do not edit by hand.
// Source: XEMA, via the Generalitat's open data portal.
// Regenerate with: npm run mushrooms:refresh
//
// Rainfall is measured. The condition band is derived from it by the rule in
// scripts/mushroom-conditions.ts, which the article states in full. Neither
// says anything about whether mushrooms are present: that depends on species,
// substrate and ground temperature, and a rainfall total cannot establish it.

export interface ZoneReading {
  readonly id: string;
  /** Mean accumulated rainfall across the zone's stations, in mm. */
  readonly mm: number;
  /** How many stations that mean covers. */
  readonly stations: number;
  /** Days since the wettest station last measured rain. */
  readonly daysSinceRain: number;
  readonly level: "very" | "favourable" | "interesting" | "patchy" | "low";
  readonly wettest: { readonly name: string; readonly mm: number } | null;
}

/** The window the figures cover, in days. */
export const WINDOW_DAYS = 15;

/** ISO date the data was read. This is what the page shows as last verified. */
export const READ_AT = "2026-12-01";

export const SOURCE = {
  name: "Dades meteorològiques de la XEMA",
  url: "https://analisi.transparenciacatalunya.cat/d/nzvn-apee",
  publisher: "Servei Meteorològic de Catalunya, Generalitat de Catalunya",
};

/** The thresholds, exported so the article can print them rather than restate them. */
export const LEVEL_RULE = [
  {
    "level": "very",
    "minMm": 60,
    "maxDaysSinceRain": 7
  },
  {
    "level": "favourable",
    "minMm": 35,
    "maxDaysSinceRain": 10
  },
  {
    "level": "interesting",
    "minMm": 20,
    "maxDaysSinceRain": 21
  },
  {
    "level": "patchy",
    "minMm": 8,
    "maxDaysSinceRain": 99
  },
  {
    "level": "low",
    "minMm": 0,
    "maxDaysSinceRain": 99
  }
] as const;

export const ZONE_READINGS: readonly ZoneReading[] = [
  {
    "id": "ripolles",
    "mm": 11.6,
    "stations": 5,
    "daysSinceRain": 5,
    "level": "patchy",
    "wettest": {
      "name": "Ulldeter (2.413 m)",
      "mm": 18.5
    }
  },
  {
    "id": "bergueda",
    "mm": 16.1,
    "stations": 5,
    "daysSinceRain": 6,
    "level": "patchy",
    "wettest": {
      "name": "Gisclareny",
      "mm": 25.7
    }
  },
  {
    "id": "garrotxa",
    "mm": 9.6,
    "stations": 2,
    "daysSinceRain": 6,
    "level": "patchy",
    "wettest": {
      "name": "la Vall d'en Bas",
      "mm": 11.6
    }
  },
  {
    "id": "osona",
    "mm": 10.6,
    "stations": 7,
    "daysSinceRain": 6,
    "level": "patchy",
    "wettest": {
      "name": "Cantonigròs",
      "mm": 12.8
    }
  },
  {
    "id": "pirineu",
    "mm": 27.6,
    "stations": 24,
    "daysSinceRain": 2,
    "level": "interesting",
    "wettest": {
      "name": "Espot (2.519 m)",
      "mm": 58.3
    }
  },
  {
    "id": "montseny",
    "mm": 6.6,
    "stations": 9,
    "daysSinceRain": 6,
    "level": "low",
    "wettest": {
      "name": "Tagamanent - PN del Montseny",
      "mm": 9.9
    }
  },
  {
    "id": "ports",
    "mm": 5.3,
    "stations": 19,
    "daysSinceRain": 6,
    "level": "low",
    "wettest": {
      "name": "Batea",
      "mm": 16.2
    }
  },
  {
    "id": "ponent",
    "mm": 12.6,
    "stations": 31,
    "daysSinceRain": 6,
    "level": "patchy",
    "wettest": {
      "name": "Os de Balaguer - el Monestir d'Avellanes",
      "mm": 17.5
    }
  }
];

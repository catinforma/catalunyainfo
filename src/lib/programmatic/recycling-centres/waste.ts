/**
 * The register's waste types, as published in Catalan, with the Spanish and
 * English the pages print. On 1 Dec 2026 every one of the 522 centres of
 * `8gmd-gz7i` carried the same 19 types (8 "Residus Especials", 11 "Residus
 * no Especials i inerts"): the pages say so instead of presenting the list
 * as the centre's own. A test fails when the snapshot holds a type this
 * table does not know.
 */

import type { RcLocale } from "./types";

export const WASTE: Record<string, Record<Exclude<RcLocale, "ca">, string>> = {
  "Fluorescents i llums de vapor de mercuri": { es: "Fluorescentes y lámparas de vapor de mercurio", en: "Fluorescent tubes and mercury-vapour lamps" },
  Bateries: { es: "Baterías", en: "Batteries" },
  Dissolvents: { es: "Disolventes", en: "Solvents" },
  Pintures: { es: "Pinturas", en: "Paints" },
  Vernissos: { es: "Barnices", en: "Varnishes" },
  "Piles i acumuladors": { es: "Pilas y acumuladores", en: "Small batteries and accumulators" },
  "Neveres i electrodomèstics que contenen substàncies perilloses": {
    es: "Neveras y electrodomésticos que contienen sustancias peligrosas",
    en: "Fridges and appliances containing hazardous substances",
  },
  "Olis minerals usats": { es: "Aceites minerales usados", en: "Used mineral oils" },
  "Paper i cartró": { es: "Papel y cartón", en: "Paper and cardboard" },
  Vidre: { es: "Vidrio", en: "Glass" },
  // Published as one item, without the comma.
  "Plàstics Ferralla i metalls": { es: "Plásticos, chatarra y metales", en: "Plastics, scrap and metals" },
  Fustes: { es: "Maderas", en: "Wood" },
  Tèxtils: { es: "Textiles", en: "Textiles" },
  "Electrodomèstics que no contenen substàncies perilloses": { es: "Electrodomésticos que no contienen sustancias peligrosas", en: "Appliances without hazardous substances" },
  Pneumàtics: { es: "Neumáticos", en: "Tyres" },
  "Enderrocs d'obres menors i reparació domiciliària": { es: "Escombros de obras menores y reparaciones domésticas", en: "Rubble from minor building work and home repairs" },
  "Olis vegetals": { es: "Aceites vegetales", en: "Cooking oils" },
  Voluminosos: { es: "Voluminosos (muebles y trastos)", en: "Bulky items (furniture and the like)" },
  "Residus verds (esporga)": { es: "Restos vegetales (poda)", en: "Garden waste (pruning)" },
};

/** The Catalan display form of a published item (the one without its comma gets it). */
const CA_DISPLAY: Record<string, string> = { "Plàstics Ferralla i metalls": "Plàstics, ferralla i metalls" };

export function wasteLabel(item: string, locale: RcLocale): string {
  if (locale === "ca") return CA_DISPLAY[item] ?? item;
  return WASTE[item]?.[locale] ?? item;
}

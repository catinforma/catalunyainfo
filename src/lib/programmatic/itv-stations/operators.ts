/**
 * The ITV operators of Catalonia and where each takes appointments.
 *
 * The Generalitat's ITV page (empresa.gencat.cat, "Inspecció Tècnica de
 * Vehicles (ITV)", curled 2 Dec 2026) lists the operators under «Operadors
 * del servei d'ITV de Catalunya», each linked to its website:
 *   APPLUS ITEUVE TECHNOLOGY, S.L.  -> https://www.applusiteuve.com/ca-es/
 *   TÜV RHEINLAND CERTIO, S.L.      -> https://www.itv-tuvrheinland.es/ca
 *   CONTROLAUTO ITV (R.V.S.A.)      -> https://www.controlautoitv.com/
 *   TÜV SÜD ATISAE, S.A.            -> https://www.tuvsud.com/es-es
 *   GRUPO ITEVELESA S.L.            -> https://www.itevelesa.com/cat/
 * The booking pages below are the ones each of those home pages links to,
 * fetched on 2 Dec 2026 (HTTP 200), except TÜV SÜD: tuvsud.com answers 403
 * to the server, so its entry is the home page the Generalitat links (not
 * checked from here). The pages promise no appointment: they link.
 *
 * The register's `operador` column names Controlauto by its company name
 * ("Revisions de Vehicles, S.A.").
 */

import type { ItvLocale, OperatorKey } from "./types";

export interface Operator {
  key: OperatorKey;
  /** Short brand name for running text. */
  brand: string;
  /** The company as the Generalitat's page writes it. */
  legal: string;
  /** The operator's website, as the Generalitat links it. */
  home: string;
  /** Where to book (the page the operator's home links), or null when it could not be read. */
  booking: string | null;
  /** The operator's own price page, when its home page links one (fetched 2 Dec 2026). */
  prices: string | null;
}

export const OPERATORS: Record<OperatorKey, Operator> = {
  applus: {
    key: "applus",
    brand: "Applus+ ITV",
    legal: "APPLUS ITEUVE TECHNOLOGY, S.L.",
    home: "https://www.applusiteuve.com/ca-es/",
    booking: "https://www.applusiteuve.com/ca-es/la-itv/itv-telefono-cita-previa-applus/",
    prices: "https://www.applusiteuve.com/ca-es/la-itv/precios-itv/",
  },
  "tuv-rheinland": {
    key: "tuv-rheinland",
    brand: "TÜV Rheinland",
    legal: "TÜV RHEINLAND CERTIO, S.L.",
    home: "https://www.itv-tuvrheinland.es/ca",
    booking: "https://www.itv-tuvrheinland.es/ca/cita-previa-itv",
    prices: "https://www.itv-tuvrheinland.es/ca/tarifes-itv",
  },
  controlauto: {
    key: "controlauto",
    brand: "Controlauto ITV",
    legal: "CONTROLAUTO ITV (R.V.S.A.)",
    home: "https://www.controlautoitv.com/",
    booking: "https://cita.controlautoitv.com/home/index/cat",
    prices: null,
  },
  itevelesa: {
    key: "itevelesa",
    brand: "Itevelesa",
    legal: "GRUPO ITEVELESA S.L.",
    home: "https://www.itevelesa.com/cat/",
    booking: "https://www.itevelesa.com/cat/reserva-itv",
    prices: null,
  },
  "tuv-sud": {
    key: "tuv-sud",
    brand: "TÜV SÜD",
    legal: "TÜV SÜD ATISAE, S.A.",
    home: "https://www.tuvsud.com/es-es",
    booking: null,
    prices: null,
  },
};

/** The Generalitat's ITV page, the source of the list above and of the re-inspection rules. */
export const GENCAT_ITV_PAGE = "https://empresa.gencat.cat/ca/treb_ambits_actuacio/seguretat-industrial/itv-automobil/inspeccio-tecnica-vehicles/";
export const OPERATORS_READ = "2026-12-02";

/** "Cita prèvia a Applus+ ITV" … the link label to the operator's booking (or home) page. */
export function bookingLabel(op: Operator, locale: ItvLocale): string {
  if (op.booking) return { ca: `Cita prèvia al web de ${op.brand}`, es: `Cita previa en la web de ${op.brand}`, en: `Book on the ${op.brand} website` }[locale];
  return { ca: `Web de ${op.brand} (cita prèvia)`, es: `Web de ${op.brand} (cita previa)`, en: `${op.brand} website (appointments)` }[locale];
}

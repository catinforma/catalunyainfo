/**
 * The towns whose 2026 figures were read against the council's own tax
 * ordinance (verify-official-source, 2 Dec 2026), and the three cells where
 * Hisenda's file and the ordinance disagree. Where they disagree the page
 * prints the ordinance (the rule itself) and says so; nothing else in the
 * snapshot is touched.
 *
 * Read on 2 Dec 2026, with curl + pdftotext + grep of the quoted words:
 *
 *  - Barcelona: ordinance 1.1 (IBI) "2025 y sucesivos" (BCN Portal Jurídic,
 *    PDF on the Institut Municipal d'Hisenda's site), art. 7 and the transitional
 *    provision for special-characteristics property (2026: 1,18 %); ordinance
 *    1.2 (IVTM), art. 6 table: the 24 quotas equal Hisenda's. The council's
 *    2026 amendment (Plenary 30 Jan 2026, BOPB) touched only ordinances 2.1,
 *    2.2 and 3.12, so 1.1 and 1.2 stand for 2026.
 *  - Sabadell: BOPB 24-12-2025 (CVE 202510201758), definitive approval of the
 *    2026 amendments, ordinance 2.1 art. 8, "Ha de dir": urban 0,6556 %,
 *    rustic 0,8720 %, special 1,30 %. Hisenda's file prints 0,66 and 0,87:
 *    rounded. The brief of 2 Dec flagged the 0,66 / 0,6556 discrepancy; it is
 *    resolved here in favour of the ordinance. Its IVTM quotas were not
 *    amended for 2026 (only a rebate wording), so they are not checked here.
 *  - Terrassa: BOPB 29-12-2025 (CVE 202510202388), ordinances for 2026, IBI
 *    art. 7: urban 0,7686, rustic 1,01 %, special 1,3 %. Equal.
 *  - Girona: "Ordenances fiscals 2026" (seu.girona.cat), IBI art. 7: 1,041 %
 *    for urban, rustic and special-characteristics property; IVTM art. 6.1:
 *    the 24 quotas equal Hisenda's. Hisenda prints 1,005 for the special
 *    rate: the ordinance's 1,041 is printed.
 *  - Mollet del Vallès: "Ordenances Fiscals: exercici 2026", ordinance 1.1.1
 *    art. 8.2: urban 0,898, rustic 0,309, special 1,30 per cent. Equal.
 *  - Sant Cugat del Vallès: BOPB 30-12-2025 (CVE 202510203020), ordinance 1
 *    art. 5.2: urban 0,555 %, rustic 0,90 %, special 1,30 % (0,6 % for some
 *    energy facilities). Equal.
 *  - Reus: the 2025 compiled ordinances (seu.reus.cat, v1.0 27/01/2025): urban
 *    1,2022, rustic 1,010, special 1,300 per cent; and the council's 2026
 *    presentation: "CONGELEM de TOTS ELS IMPOSTOS (IBI, ICIO, IAE i IVTM)".
 *    Equal. (Checked on the 2025 text plus the freeze, not a 2026 text.)
 *
 * ## Do not print
 *
 * The differentiated non-residential rates of each ordinance (art. 72.4
 * TRLRHL): they apply only to the costliest 10 % of each use; the pages say
 * they exist and link the ordinance. Payment dates: not read (the
 * calendars are in each council's or the ORGT's notices).
 */

import type { LtLocale } from "./types";

export interface OrdinanceCheck {
  slug: string;
  /** What was compared with Hisenda's file. */
  scope: "ibi" | "ibi+ivtm";
  /** The document, as the council or bulletin titles it. */
  document: string;
  url: string;
  /** Bulletin and date, when it is one. */
  ref: string | null;
  /** The ordinance's own words on the urban rate (original language: Catalan or Spanish). */
  quote: string;
  quoteLang: "ca" | "es";
  /** A second document (an amendment, the freeze) when the check needs it. */
  also?: { document: string; url: string; quote: string; quoteLang: "ca" | "es" };
  /** The IVTM ordinance, when it is a separate document. */
  ivtmDocument?: { document: string; url: string };
  /** The ordinance's value where Hisenda's file differs: it replaces the file's cell. */
  overrides?: { urban?: number; rustic?: number; bice?: number };
}

export const CHECKS_READ_ON = "2026-12-02";

export const ORDINANCE_CHECKS: readonly OrdinanceCheck[] = [
  {
    slug: "barcelona",
    scope: "ibi+ivtm",
    document: "Ordenanza fiscal 1.1 reguladora del impuesto sobre bienes inmuebles 2025 y sucesivos (art. 7)",
    url: "https://ajuntament.barcelona.cat/hisenda/sites/default/files/normativa/2025-05/1.1-ordenanza-ibi.pdf",
    ref: null,
    quote: "El tipo de gravamen general será el 0,66% cuando se trate de bienes inmuebles urbanos.",
    quoteLang: "es",
    ivtmDocument: {
      document: "Ordenança fiscal 1.2 reguladora de l'impost sobre vehicles de tracció mecànica (art. 6)",
      url: "https://ajuntament.barcelona.cat/hisenda/sites/default/files/normativa/2021-01/1.2-ordenanca-fiscal-reguladora-de-limpost-sobre-vehicles-de-traccio-mecanica.pdf",
    },
    also: {
      document: "Anunci d'aprovació definitiva de la modificació de les ordenances fiscals per al 2026 (Plenari de 30 de gener de 2026)",
      url: "https://ajuntament.barcelona.cat/hisenda/sites/default/files/normativa/2026-11/modificacio-ordenances-2026_0.pdf",
      quote: "APROVAR DEFINITIVAMENT la modificació per a l'exercici de 2026 i successius de les Ordenances fiscals següents 2.1. Impost sobre construccions, instal·lacions i obres; núm. 2.2 Recàrrec a l’Impost sobre Estades en Establiments Turístics; núm. 3.12.",
      quoteLang: "ca",
    },
  },
  {
    slug: "sabadell",
    scope: "ibi",
    document: "Edicte sobre l'aprovació definitiva de les modificacions de les ordenances fiscals per a l'exercici 2026 (ordenança 2.1, impost sobre béns immobles)",
    url: "https://bop.diba.cat/anuncio/descargar-pdf/3880028",
    ref: "BOPB 24-12-2025, CVE 202510201758",
    quote: "El tipus de gravamen per als béns immobles de naturalesa urbana de la resta d’usos que no s’incloguin en l’apartat 2n d’aquest article, és del 0,6556%.",
    quoteLang: "ca",
    overrides: { urban: 0.6556, rustic: 0.872 },
  },
  {
    slug: "terrassa",
    scope: "ibi",
    document: "Edicte d'aprovació definitiva de les ordenances fiscals que han de regir en l'exercici 2026 (impost sobre béns immobles, art. 7)",
    url: "https://bop.diba.cat/anuncio/descargar-pdf/3880916",
    ref: "BOPB 29-12-2025, CVE 202510202388",
    quote: "El tipus de gravamen per a béns immobles urbans serà el 0,7686.",
    quoteLang: "ca",
  },
  {
    slug: "girona",
    scope: "ibi+ivtm",
    document: "Ordenances fiscals 2026 (impost sobre béns immobles, art. 7; impost sobre vehicles de tracció mecànica, art. 6)",
    url: "https://seu.girona.cat/cdn/dades/ordenances/ordfiscals2026.pdf",
    ref: null,
    quote: "El tipus de gravamen serà el 1,041% pels béns de naturalesa urbana, de naturalesa rústica i de característiques especials",
    quoteLang: "ca",
    overrides: { bice: 1.041 },
  },
  {
    slug: "mollet-del-valles",
    scope: "ibi",
    document: "Ordenances fiscals: exercici 2026, ordenança fiscal núm. 1.1.1, impost sobre béns immobles (art. 8)",
    url: "https://seu.molletvalles.cat/documentPublic/download/1165",
    ref: null,
    quote: "El tipus de gravamen serà el 0,898 per cent quan es tracti de béns urbans, en general",
    quoteLang: "ca",
  },
  {
    slug: "sant-cugat-del-valles",
    scope: "ibi",
    document: "Aprovació definitiva de les ordenances fiscals 1 (IBI), 16 i 26 per a l'exercici 2026 (art. 5.2)",
    url: "https://bop.diba.cat/anuncio/descargar-pdf/3882040",
    ref: "BOPB 30-12-2025, CVE 202510203020",
    quote: "El tipus de gravamen serà el 0,555 % quan es tracti de béns urbans, en general",
    quoteLang: "ca",
  },
  {
    slug: "reus",
    scope: "ibi",
    document: "Ordenances fiscals 2025 (text compilat, v1.0 de 27/01/2025) i presentació de les ordenances fiscals 2026",
    url: "https://seu.reus.cat/seu/documentPublic/download/29684",
    ref: null,
    quote: "El tipus de gravamen pels béns de naturalesa urbana serà, amb caràcter general, el 1,2022 per cent",
    quoteLang: "ca",
    also: {
      document: "Ordenances fiscals 2026: presentació de l'Ajuntament de Reus",
      url: "https://www.reus.cat/sites/reus/files/Fitxers/arees/participacio_ciutadania/documents/presentacio_ooff_i_pres_2026_ap.pdf",
      quote: "CONGELEM de TOTS ELS IMPOSTOS (IBI, ICIO, IAE i IVTM)",
      quoteLang: "ca",
    },
  },
];

const BY_SLUG = new Map(ORDINANCE_CHECKS.map((c) => [c.slug, c]));

export function ordinanceCheck(slug: string): OrdinanceCheck | null {
  return BY_SLUG.get(slug) ?? null;
}

/** Hisenda's own words on what its urban column is (portal page, read 2 Dec 2026). */
export const HACIENDA_URBAN_QUOTE = "se puede consultar el tipo aplicable a los inmuebles urbanos de uso residencial y rústicos del municipio considerado";
/** Hisenda's words on the ICIO column. */
export const HACIENDA_ICIO_QUOTE = "tipo impositivo máximo aprobado por el municipio correspondiente";

export const QUOTE_LANG_NAME: Record<LtLocale, Record<"ca" | "es", string>> = {
  ca: { ca: "", es: " (en castellà)" },
  es: { ca: " (en catalán)", es: "" },
  en: { ca: " (in Catalan)", es: " (in Spanish)" },
};

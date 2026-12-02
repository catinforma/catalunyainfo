import { rulesYearOn, type RulesYear } from "@/lib/programmatic/calculators/rules-year";
import { OFFICIAL_2027 as SMI_2027 } from "@/lib/programmatic/smi/rules";

import { RATES, RATE_KEYS, SMI_ANNUAL, STATUS_2027, type RateKey } from "./rules-2026";

/**
 * The rules the self-employed calculator applies from 1 January 2027 (Madrid).
 * Client-safe. Re-read on SELF_EMPLOYED_2027_READ with curl and a grep:
 *
 *  - MEI 2027: LGSS DT 43.ª (BOE-A-2015-11724, consolidated): «En el año 2027,
 *    será de 1 punto porcentual» (STATUS_2027.intergenerationalEquity), on the
 *    whole base for the self-employed. Applied.
 *  - Flat-rate extension: the second 12 months need net earnings «inferiores
 *    al salario mínimo interprofesional anual que corresponda a este período»
 *    (Ley 20/2007 art. 38 ter.2, BOE-A-2007-13409): from 2027 the 2027 SMI,
 *    18.004 € (RD 1013/2026, BOE-A-2026-24189: «una cuantía anual inferior a
 *    18 004 euros»). Applied.
 *  - Not published for 2027: the bands and bases (a budget law or a
 *    royal decree-law; RDL 3/2026 art. 3.4 keeps the 2025 tables «hasta la
 *    aprobación de la correspondiente Ley de Presupuestos»), the other rates
 *    and the TGSS flat-rate total with the 2027 MEI (2026: 88,64 €). They stay
 *    2026's and the page says so (calculators/year-2027.ts, reta2027 and
 *    cotizacion2027).
 */

export const SELF_EMPLOYED_2027_READ = "2026-12-02";

export interface SelfEmployedRules {
  year: RulesYear;
  rates: Record<RateKey, number>;
  totalRate: number;
  /** The annual SMI the flat-rate extension is measured against. */
  smiAnnual: number;
}

const total = (rates: Record<RateKey, number>) => Math.round(RATE_KEYS.reduce((s, k) => s + rates[k], 0) * 100) / 100;

export const SELF_EMPLOYED_RULES_2026: SelfEmployedRules = { year: 2026, rates: RATES, totalRate: total(RATES), smiAnnual: SMI_ANNUAL };

const RATES_2027: Record<RateKey, number> = { ...RATES, intergenerationalEquity: STATUS_2027.intergenerationalEquity };

export const SELF_EMPLOYED_RULES_2027: SelfEmployedRules = { year: 2027, rates: RATES_2027, totalRate: total(RATES_2027), smiAnnual: SMI_2027!.annual };

export function selfEmployedRulesFor(year: RulesYear): SelfEmployedRules {
  return year === 2027 ? SELF_EMPLOYED_RULES_2027 : SELF_EMPLOYED_RULES_2026;
}

export function selfEmployedRulesOn(day: string): SelfEmployedRules {
  return selfEmployedRulesFor(rulesYearOn(day));
}

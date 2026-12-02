import { rulesYearOn, type RulesYear } from "@/lib/programmatic/calculators/rules-year";
import { OFFICIAL_2027 as SMI_2027 } from "@/lib/programmatic/smi/rules";

import { IRPF, SMI_DEDUCTION, SOCIAL_SECURITY } from "./rules-2026";

/**
 * The rules the net salary engine applies from 1 January 2027 (Madrid): the
 * 2026 set of rules-2026.ts with the 2027 figures that are already official,
 * and nothing else. Client-safe.
 *
 * Official for 2027, re-read on SALARY_2027_READ with curl and a grep of the
 * quoted words:
 *  - MEI: LGSS disposición transitoria cuadragésima tercera (BOE-A-2015-11724,
 *    consolidated): «En el año 2027, será de 1 punto porcentual, del que el
 *    0,83 corresponderá a la empresa y el 0,17 al trabajador.»
 *  - Withholding: RIRPF art. 85.3, added by Real Decreto-ley 38/2026 art. 6
 *    (BOE-A-2026-24120, BOE 18 Nov 2026; convalidated, BOE-A-2026-25021) with
 *    effects from 1 January 2027. Consolidated RIRPF (BOE-A-2007-6820), version
 *    «publicada el 18/11/2026, en vigor a partir del 01/01/2027»: «3. Cuando
 *    todo o parte de la cuantía total de las retribuciones derive de la
 *    prestación efectiva de servicios correspondientes a una relación laboral
 *    o estatutaria de cuantía total inferior a 23.171,89 euros anuales, la
 *    cuota de retención, calculada de acuerdo con lo previsto en los apartados
 *    anteriores, en la parte que proporcionalmente corresponda a tales
 *    retribuciones, se minorará en las siguientes cuantías, sin que pueda
 *    resultar negativa como consecuencia de dicha minoración: a) cuando las
 *    retribuciones a las que se refiere este apartado sean iguales o
 *    inferiores a 18.004 euros anuales: 1.033,58 euros anuales. b) [...]
 *    1.033,58 euros menos el resultado de multiplicar por 0,2 la diferencia
 *    entre los rendimientos íntegros del trabajo y 18.004 euros anuales.»
 *    And the 43 % limit, renumbered 85.4, applies to «la cuota de retención,
 *    calculada de acuerdo con lo previsto en los apartados anteriores»: so the
 *    reduction comes first, then the limit.
 *  - Annual return: DA 61.ª LIRPF as reworded by RDL 38/2026 art. 5 (same
 *    figures, «Con efectos desde el 1 de enero de 2027»).
 *
 * Not published for 2027 (re-read on SALARY_2027_READ): the AEAT's 2027
 * withholding algorithm (the Retenciones page lists only «Ejercicio 2026»),
 * the 2027 contribution order (the Seguridad Social bases page: «Este
 * contenido está en proceso de actualización. Puede consultar la Orden
 * PJC/297/2026»): maximum and minimum bases, the worker's rates and the
 * solidarity bands. Those stay the 2026 ones, and the page says so
 * (calculators/year-2027.ts, PENDING aeat2027 and cotizacion2027). The scale,
 * reductions and minimums of the 2026 algorithm are the LIRPF/RIRPF's and
 * stay until a norm changes them.
 */

/** The day the 2027 figures below and the pending sources were last read. */
export const SALARY_2027_READ = "2026-12-02";

export interface SocialSecurityRules {
  maxBaseMonthly: number;
  minBaseMonthly: number;
  rates: {
    commonContingencies: number;
    unemploymentOpenEnded: number;
    unemploymentFixedTerm: number;
    vocationalTraining: number;
    intergenerationalEquity: number;
    intergenerationalEquityTotal: number;
  };
  employerRates: {
    commonContingencies: number;
    unemploymentOpenEnded: number;
    wageGuaranteeFund: number;
    vocationalTraining: number;
    intergenerationalEquity: number;
  };
  solidarity: readonly (readonly [number, number])[];
}

export interface DeductionRule {
  full: number;
  fullUpTo: number;
  endBelow: number;
  slope: number;
  otherIncomeMax: number;
  /** The Renta (annual return) where it applies. */
  returnYear: number;
}

export interface SalaryRules {
  year: RulesYear;
  ss: SocialSecurityRules;
  irpf: typeof IRPF;
  /** DA 61.ª LIRPF, the annual return's deduction. */
  smiDeduction: DeductionRule;
  /** RIRPF art. 85.3 (from 2027): the same deduction taken off the withholding. Null in 2026 (withholding did not apply it). */
  withholdingDeduction: DeductionRule | null;
}

export const SALARY_RULES_2026: SalaryRules = {
  year: 2026,
  ss: SOCIAL_SECURITY,
  irpf: IRPF,
  smiDeduction: SMI_DEDUCTION,
  withholdingDeduction: null,
};

/** LGSS DT 43.ª, 2027: 1 point, 0,83 employer and 0,17 worker. */
export const MEI_2027_WORKER = 0.17;
export const MEI_2027_EMPLOYER = 0.83;
export const MEI_2027_TOTAL = 1;

/** RDL 38/2026 arts. 5 and 6: DA 61.ª LIRPF and RIRPF art. 85.3 from 1 January 2027. */
export const SMI_DEDUCTION_2027: DeductionRule = {
  full: 1033.58,
  fullUpTo: SMI_2027!.annual,
  endBelow: 23171.89,
  slope: 0.2,
  otherIncomeMax: 6500,
  returnYear: 2027,
};

export const SALARY_RULES_2027: SalaryRules = {
  year: 2027,
  ss: {
    ...SOCIAL_SECURITY,
    rates: { ...SOCIAL_SECURITY.rates, intergenerationalEquity: MEI_2027_WORKER, intergenerationalEquityTotal: MEI_2027_TOTAL },
    employerRates: { ...SOCIAL_SECURITY.employerRates, intergenerationalEquity: MEI_2027_EMPLOYER },
  },
  irpf: IRPF,
  smiDeduction: SMI_DEDUCTION_2027,
  withholdingDeduction: SMI_DEDUCTION_2027,
};

export function salaryRulesFor(year: RulesYear): SalaryRules {
  return year === 2027 ? SALARY_RULES_2027 : SALARY_RULES_2026;
}

/** The rules in force on a day (YYYY-MM-DD, Madrid). */
export function salaryRulesOn(day: string): SalaryRules {
  return salaryRulesFor(rulesYearOn(day));
}

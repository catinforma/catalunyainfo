import type { Block } from "@/lib/content/blocks";
import { LOCALES, type Locale } from "@/lib/i18n/config";
import { calcPath, type CalculatorId } from "@/lib/programmatic/calculators/paths";
import { IRPF_SMI_DEDUCTION_2027, MEI_2027, PENDING, SOLIDARITY_2026, SOLIDARITY_2027, SUBSIDY_INCOME_LIMIT_2027, type PendingId } from "@/lib/programmatic/calculators/year-2027";
import { caAl, caDel, caEl, dayMonth, dayMonthYear } from "@/lib/programmatic/holidays/format";
import { SMI_DEDUCTION, SOCIAL_SECURITY } from "@/lib/programmatic/net-salary/rules-2026";
import type { RateStatus } from "@/lib/programmatic/pensions-2027/engine";
import { statusOn } from "@/lib/programmatic/pensions-2027/page";
import { INE_FINAL_DAY, NOVEMBER_FLASH } from "@/lib/programmatic/pensions-2027/rules";
import { DF6_PCT, DF6_TO } from "@/lib/programmatic/rent-update/rules";
import { RENT_SNAPSHOT } from "@/lib/programmatic/rent-update/data";
import { phaseInRow, type YM } from "@/lib/programmatic/retirement-age/rules";
import { SELF_EMPLOYED_RULES_2026, SELF_EMPLOYED_RULES_2027 } from "@/lib/programmatic/self-employed/rules-2027";
import { money } from "@/lib/programmatic/smi/copy";
import { OFFICIAL_2027 as SMI_2027_OR_NULL, SMI_2026 } from "@/lib/programmatic/smi/rules";
import { INCOME_LIMIT as SUBSIDY_INCOME_LIMIT_2026 } from "@/lib/programmatic/unemployment-subsidy/rules";
import { RATE_PERIODS } from "@/lib/content/tourist-tax/rates";
import { FARES_AS_OF, FARES_RECHECK } from "@/lib/content/transport-cards/rates";

import { B2_PATHS, b2Related, b2link, callout, faq, h2, keyFacts, lead, list, paras, table, verifiedLine, type B2Article, type B2Source } from "./shared";

/**
 * «Què canvia l'1 de gener de 2027» (4 Dec 2026, lot 40A): the year-turn
 * service page. One table of what is already official for 1 January 2027,
 * one of what is not published yet (with the organ that will set it and the
 * day we last looked), and a short list of what people expect on 1 January
 * that does not happen that day. No year in the path: the page rolls to 2028.
 *
 * Every figure comes from a module that already holds it to the BOE (the
 * calculators' 2027 layer, docs/CALCULATORS_2027.md, and the rules of each
 * tool); nothing is retyped here except what only this page prints, read in
 * the BOE today and quoted below:
 *
 *  - Real Decreto-ley 43/2026, de 24 de noviembre (BOE-A-2026-24701, BOE
 *    25.11.2026; read 4 Dec 2026 02:47 Madrid, curl + grep). Art. 2.Uno, «Con
 *    efectos desde 1 de enero de 2027», LIRPF art. 101.11.a: «cuando el importe
 *    neto de cifra de negocios ... sea inferior a 250.000 euros anuales, el
 *    porcentaje de los pagos fraccionados del ejercicio será el 19 por ciento»
 *    (otherwise «El 20 por ciento»). Art. 2.Cuatro, «Con efectos desde 1 de
 *    enero de 2027», RIRPF art. 109.2: no instalment when the turnover «fuera
 *    inferior a 85.000 euros anuales» and the «cuota diferencial ... fuera
 *    negativa e igual o superior ... a la cuantía de los pagos fraccionados».
 *    The same decree-law rewrote RD 1007/2023 DF 4.ª (Verifactu): the
 *    adaptation deadline is now «el transcurso del plazo previsto en la letra
 *    b) del apartado 1 de la disposición final cuarta del Real Decreto
 *    238/2026» (BOE consolidated text of RD 1007/2023, «Última actualización,
 *    publicada el 25/11/2026», read 4 Dec), and RD 238/2026 DF 4.ª.1.b says
 *    «Veinticuatro meses después» of the ministerial order that develops it
 *    (BOE-A-2026-7295, read 4 Dec). So Verifactu does NOT start on 1 January
 *    2027, whatever the press of 2025-26 says.
 *  - Real Decreto-ley 45/2026, de 24 de noviembre (BOE-A-2026-24703, read 4 Dec):
 *    «da continuidad durante el año 2027 al sistema de ayudas ... manteniendo
 *    inalterados los porcentajes de descuento»; «el mantenimiento durante el
 *    segundo semestre de 2027 de la ayuda correspondiente al descuento del 20
 *    por ciento en los abonos y títulos multiviaje de carácter general queda
 *    sujeto a la decisión que adopte el Consejo de Ministros».
 *  - Neither decree-law was convalidated in the BOE up to the summary of
 *    3 Dec 2026 (open-data API, 25 Nov-3 Dec read; 28 Nov carried 37-41/2026
 *    only). The Congress has 30 days from promulgation (CE art. 86.2): the
 *    29 Dec guard re-reads it.
 *  - LGSS (BOE-A-2015-11724, consolidated, «Última actualización, publicada
 *    el 25/11/2026», read 4 Dec): DT 7.ª «A partir del año 2027 | 38 años y 6
 *    meses o más. | 65 años. | Menos de 38 años y 6 meses. | 67 años.»
 *    (retirement-age/rules.ts PHASE_IN holds it); DT 9.ª «A partir del año
 *    2027. Por cada mes adicional de cotización entre los meses 1 y 248, el
 *    0,19 por ciento y por cada uno de los 16 meses siguientes, el 0,18 por
 *    ciento» (2023-2026: months 1-49 at 0,21 and 209 more at 0,19); with the 50 %
 *    of the first 15 years (art. 210.1) that is 100 % at 15 years + 264 months
 *    = 37 years (2026: 15 years + 258 months = 36 years and 6 months). DT 43.ª
 *    «En el año 2027, será de 1 punto porcentual, del que el 0,83 corresponderá
 *    a la empresa y el 0,17 al trabajador»; DT 42.ª table row «2027 1,38 1,5 1,75».
 *  - RD 1013/2026 (SMI 2027; BOE-A-2026-24189, read 4 Dec): «queda fijado para
 *    2027 en 42,87 euros/día o 1 286 euros/mes», «una cuantía anual inferior a
 *    18 004 euros». RDL 38/2026 (BOE-A-2026-24120) and its convalidation
 *    (BOE-A-2026-25021): «1.033,58 euros anuales», «23.171,89 euros»; «acordó
 *    convalidar el Real Decreto-ley 38/2026» (read 4 Dec).
 *  - Pending, read 4 Dec 2026 (02:50-03:00 Madrid): the Seguridad Social bases
 *    page «This content is in the process of being updated ... Order
 *    PJC/297/2026»; AEAT withholding page lists «Retenciones Ejercicio 2026»
 *    only; SEPE «Cuantías anuales» still RD 126/2026 (2026); Seguridad Social
 *    revaluation page has no 2027; ATM home page «En vigor les tarifes de 2026»;
 *    MITECO tolls page: tolls «de aplicación a partir del 1 de enero de 2026» and
 *    charges «Orden TED/1524/2025, de 23 de diciembre» (2026), nothing for 2027.
 *    The pension percentage is the law's formula (LGSS art. 58.2) on the INE's
 *    CPI: the page prints it in the state the pensions calculator is in
 *    (provisional, flash, final, official), from the same snapshot.
 *
 * Date guards (tests/new-year-changes.test.ts): each day in `rereadBy` makes
 * a test fail until `asOf` is moved past it after re-reading the BOE daily
 * summaries, the INE (15 Dec final CPI), ATM, CNMC/MITECO and the pages above.
 */
export const NEW_YEAR_CHANGES = {
  /** The day every source of this page was last read (both tables). */
  asOf: "2026-12-04",
  /**
   * 15 Dec: INE final November CPI (pension percentage) and ATM's first window. 29 Dec: convalidation of RDL 43/2026 and
   * 45/2026, the late-December BOE (revaluation, bono social, bases), CNMC tolls, ATM fares. 4 Jan: the BOE of 31 Dec to 2 Jan.
   */
  rereadBy: ["2026-12-15", "2026-12-29", "2027-01-04"] as const,
  /** The day of the changes. */
  day: "2027-01-01",
  read: {
    boe: "2026-12-04T02:47+01:00",
    watchPages: "2026-12-04T02:55+01:00",
  },
  rdl43: {
    norm: "Real Decreto-ley 43/2026, de 24 de noviembre",
    boeId: "BOE-A-2026-24701",
    published: "2026-11-25",
    instalmentRate2027: 19,
    instalmentRateGeneral: 20,
    reducedBelowTurnover: 250_000,
    exemptBelowTurnover: 85_000,
  },
  rdl45: {
    norm: "Real Decreto-ley 45/2026, de 24 de noviembre",
    boeId: "BOE-A-2026-24703",
    published: "2026-11-25",
    generalPassDiscount: 20,
    secondHalfFrom: "2027-07-01",
  },
  /** RDL 43/2026 and 45/2026: still to be convalidated by the Congress (BOE read to 3 Dec 2026). */
  convalidated: { rdl43: false, rdl45: false },
  /** LGSS DT 9.ª: years of contributions for 100 % of the regulatory base (art. 210.1: 50 % at 15 years). */
  fullPensionYears: { 2026: { y: 36, m: 6 } as YM, 2027: { y: 37, m: 0 } as YM },
  url: {
    rdl43: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24701",
    rdl45: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24703",
    smi: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24189",
    rdl38: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24120",
    rdl38conv: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-25021",
    lgss: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724",
    verifactu: "https://www.boe.es/buscar/act.php?id=BOE-A-2023-24840",
    einvoice: "https://www.boe.es/buscar/act.php?id=BOE-A-2026-7295",
    rent: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20823",
    tolls: "https://www.miteco.gob.es/es/energia/energia-electrica/electricidad/peajes.html",
    atm: "https://www.atm.cat/",
    ine: "https://www.ine.es/",
  },
} as const;

const N = NEW_YEAR_CHANGES;
const SMI_2027 = SMI_2027_OR_NULL!;

/** The pension revaluation where the pensions calculator has it on `asOf` (same INE snapshot, same rules). */
export const PENSION_STATUS: RateStatus | null = statusOn(RENT_SNAPSHOT.series.ipc, N.asOf);

export const NEW_YEAR_CHANGES_SOURCES: B2Source[] = [
  { name: "Real Decreto 1013/2026, por el que se fija el salario mínimo interprofesional para 2027", url: N.url.smi, publisher: "BOE", ref: "BOE-A-2026-24189, 19.11.2026" },
  { name: "Real Decreto-ley 38/2026, arts. 5 y 6 (deducción por rendimientos del trabajo y retenciones del IRPF)", url: N.url.rdl38, publisher: "BOE", ref: "BOE-A-2026-24120, 18.11.2026" },
  { name: "Convalidación del Real Decreto-ley 38/2026", url: N.url.rdl38conv, publisher: "BOE (Congreso de los Diputados)", ref: "BOE-A-2026-25021, 28.11.2026" },
  { name: "Ley General de la Seguridad Social, disposiciones transitorias 7.ª, 9.ª, 42.ª y 43.ª (texto consolidado, actualizado el 25.11.2026)", url: N.url.lgss, publisher: "BOE" },
  { name: `${N.rdl43.norm} (pagos fraccionados del IRPF y Verifactu)`, url: N.url.rdl43, publisher: "BOE", ref: "BOE-A-2026-24701, 25.11.2026" },
  { name: `${N.rdl45.norm} (bonificación del transporte público en 2027)`, url: N.url.rdl45, publisher: "BOE", ref: "BOE-A-2026-24703, 25.11.2026" },
  { name: "Real Decreto 1007/2023, Reglamento de sistemas de facturación (Verifactu), disposición final cuarta (texto consolidado, actualizado el 25.11.2026)", url: N.url.verifactu, publisher: "BOE" },
  { name: "Real Decreto 238/2026, facturación electrónica obligatoria, disposición final cuarta", url: N.url.einvoice, publisher: "BOE" },
  { name: "Real Decreto-ley 29/2026, disposición final sexta (actualización de la renta del alquiler)", url: N.url.rent, publisher: "BOE", ref: "BOE-A-2026-20823, 7.10.2026" },
  { name: "Cotización a la Seguridad Social: bases y tipos (página consultada el 4.12.2026)", url: PENDING.cotizacion2027.watch, publisher: "Seguridad Social" },
  { name: "Revalorización de las pensiones (página consultada el 4.12.2026)", url: PENDING.pensions2027.watch, publisher: "Seguridad Social" },
  { name: "Retenciones: servicio de cálculo, ejercicio 2026 (página consultada el 4.12.2026)", url: PENDING.aeat2027.watch, publisher: "Agencia Tributaria" },
  { name: "Cuantías anuales (IPREM y SMI; página consultada el 4.12.2026)", url: PENDING.iprem2027.watch, publisher: "SEPE" },
  { name: "Peajes de acceso y cargos del sistema eléctrico (página consultada el 4.12.2026)", url: N.url.tolls, publisher: "Ministerio para la Transición Ecológica" },
  { name: "Títols i tarifes («En vigor les tarifes de 2026», consultat el 4.12.2026)", url: N.url.atm, publisher: "Autoritat del Transport Metropolità" },
];

/* -------------------------------------------------------------------------- */
/* Formatting                                                                 */
/* -------------------------------------------------------------------------- */

const m = (n: number, L: Locale) => money(n, L);
const dec = (n: number, L: Locale, digits = 2) => (L === "en" ? n.toFixed(digits) : n.toFixed(digits).replace(".", ","));
const pc = (n: number, L: Locale, digits = 2) => `${dec(n, L, digits)} %`;
const calc = (id: CalculatorId, L: Locale, label: string) => `[${label}](${calcPath(id, L)})`;
/** "38 anys i 6 mesos" / "38 años y 6 meses" / "38 years and 6 months"; "67 anys" when no months. */
export function ymText(p: YM, L: Locale): string {
  const w = { ca: ["anys", "mesos", "i"], es: ["años", "meses", "y"], en: ["years", "months", "and"] }[L];
  return p.m ? `${p.y} ${w[0]} ${w[2]} ${p.m} ${w[1]}` : `${p.y} ${w[0]}`;
}
const dmy = (iso: string, L: Locale) => dayMonthYear(iso, L);

const R26 = phaseInRow(2026);
const R27 = phaseInRow(2027);
const BCN_SURCHARGE_APRIL = RATE_PERIODS.find((p) => p.scope === "barcelona" && p.from === "2027-04-01")!;
const BCN_SURCHARGE_NOW = RATE_PERIODS.find((p) => p.scope === "barcelona" && p.from <= N.asOf && (p.until === null || p.until >= N.asOf))!;
/** The next ATM/TMB re-check of the 2027 fares after this page's reading. */
const NEXT_FARE_CHECK = FARES_RECHECK.find((d) => d > N.asOf) ?? FARES_RECHECK.at(-1)!;

/** The pension percentage in words, by where it stands (the pensions calculator's states). */
export function pensionLine(L: Locale, s: RateStatus | null = PENSION_STATUS): { figure: string; note: string } {
  const finalDay = dmy(INE_FINAL_DAY, L);
  if (!s) {
    return {
      ca: { figure: "pendent", note: "La llei fixa la fórmula: la mitjana de l'IPC de desembre de 2025 a novembre de 2026 (LGSS, art. 58.2)." },
      es: { figure: "pendiente", note: "La ley fija la fórmula: la media del IPC de diciembre de 2025 a noviembre de 2026 (LGSS, art. 58.2)." },
      en: { figure: "pending", note: "The law sets the formula: the average CPI from December 2025 to November 2026 (LGSS art. 58.2)." },
    }[L];
  }
  const p = pc(s.percent, L, 1);
  if (s.kind === "official" && s.official) {
    return {
      ca: { figure: `+${p}`, note: `${s.official.norm} (BOE ${caDel(dmy(s.official.published, "ca"))}).` },
      es: { figure: `+${p}`, note: `${s.official.norm} (BOE del ${dmy(s.official.published, "es")}).` },
      en: { figure: `+${p}`, note: `${s.official.norm} (BOE, ${dmy(s.official.published, "en")}).` },
    }[L];
  }
  if (s.kind === "final") {
    return {
      ca: { figure: `+${p}`, note: "Mitjana de l'IPC definitiu de l'INE de desembre de 2025 a novembre de 2026 (LGSS, art. 58.2); falta el reial decret llei al BOE." },
      es: { figure: `+${p}`, note: "Media del IPC definitivo del INE de diciembre de 2025 a noviembre de 2026 (LGSS, art. 58.2); falta el real decreto-ley en el BOE." },
      en: { figure: `+${p}`, note: "Average of the INE's final CPI from December 2025 to November 2026 (LGSS art. 58.2); the royal decree-law in the BOE is still to come." },
    }[L];
  }
  if (s.kind === "flash" && NOVEMBER_FLASH) {
    const flash = pc(NOVEMBER_FLASH.value, L, 1);
    return {
      ca: { figure: `+${p} provisional`, note: `Mitjana de l'IPC de desembre de 2025 a novembre de 2026 amb l'indicador avançat de novembre de l'INE (${flash}). La xifra definitiva de l'INE surt ${caEl(finalDay)} i el percentatge el confirma un reial decret llei al BOE.` },
      es: { figure: `+${p} provisional`, note: `Media del IPC de diciembre de 2025 a noviembre de 2026 con el indicador adelantado de noviembre del INE (${flash}). El dato definitivo del INE sale el ${finalDay} y el porcentaje lo confirma un real decreto-ley en el BOE.` },
      en: { figure: `+${p} provisional`, note: `Average CPI from December 2025 to November 2026 with the INE's November flash estimate (${flash}). The INE's final figure comes out on ${finalDay} and a royal decree-law in the BOE confirms the percentage.` },
    }[L];
  }
  return {
    ca: { figure: `+${p} provisional`, note: `Mitjana dels mesos de l'IPC ja publicats; falta novembre (INE, ${finalDay}).` },
    es: { figure: `+${p} provisional`, note: `Media de los meses del IPC ya publicados; falta noviembre (INE, ${finalDay}).` },
    en: { figure: `+${p} provisional`, note: `Average of the CPI months already published; November is missing (INE, ${finalDay}).` },
  }[L];
}

/* -------------------------------------------------------------------------- */
/* The two tables                                                             */
/* -------------------------------------------------------------------------- */

const HEAD_DONE: Record<Locale, string[]> = {
  ca: ["Què canvia", "2027 (abans, 2026)", "A qui afecta", "Norma", "Calcula-ho"],
  es: ["Qué cambia", "2027 (antes, 2026)", "A quién afecta", "Norma", "Calcúlalo"],
  en: ["What changes", "2027 (2026 before)", "Who it affects", "Rule", "Work it out"],
};

/** The rows already official for 1 January 2027 (each figure from its module). */
export function doneRows(L: Locale): string[][] {
  const s = SMI_2027;
  const d = IRPF_SMI_DEDUCTION_2027;
  const o = SMI_DEDUCTION;
  const now = SOCIAL_SECURITY.rates;
  const [a, b, c] = SOLIDARITY_2027.map((n) => dec(n, L));
  const [a0, b0, c0] = SOLIDARITY_2026.map((n) => dec(n, L));
  const r = N.rdl43;
  const t = N.rdl45;
  const pendingConv = { ca: "; pendent de convalidació al Congrés", es: "; pendiente de convalidación en el Congreso", en: "; awaiting confirmation by Congress" }[L];
  const rows: Record<Locale, string[][]> = {
    ca: [
      ["**Salari mínim (SMI)**", `**${m(s.monthly, L)} al mes** en 14 pagues, ${m(s.annual, L)} l'any (${m(SMI_2026.monthly, L)} i ${m(SMI_2026.annual, L)})`, "Qui cobra el mínim; i els llindars que en depenen (subsidi, tarifa plana)", "[Reial decret 1013/2026](" + N.url.smi + ")", calc("smi-2027", L, "Salari mínim 2027")],
      ["**IRPF dels sous baixos**", `Deducció de **${m(d.full, L)} l'any** fins a ${m(d.fullUpTo, L)} bruts, que s'acaba a ${m(d.endBelow, L)} (${m(o.full, L)} fins a ${m(o.fullUpTo, L)}); ja a la retenció del gener`, `Assalariats que guanyen menys de ${m(d.endBelow, L)} bruts l'any`, `[Reial decret llei 38/2026](${N.url.rdl38}), convalidat`, calc("net-salary", L, "Sou net")],
      ["**MEI** (cotització de jubilació)", `**1 punt**: ${dec(MEI_2027.worker, L)} el treballador i ${dec(MEI_2027.employer, L)} l'empresa (${dec(now.intergenerationalEquityTotal, L)}: ${dec(now.intergenerationalEquity, L)} el treballador)`, "Tots els assalariats i autònoms", `[LGSS, DT 43a](${N.url.lgss})`, calc("net-salary", L, "Sou net")],
      ["**Cotització de solidaritat**", `${a}, ${b} i ${c} % per trams (${a0}, ${b0} i ${c0} %)`, "Sous per sobre de la base màxima de cotització", `[LGSS, DT 42a](${N.url.lgss})`, calc("net-salary", L, "Sou net")],
      ["**Edat de jubilació**", `**${ymText(R27.age, L)}**, o 65 amb ${ymText(R27.threshold, L)} cotitzats (${ymText(R26.age, L)}, o 65 amb ${ymText(R26.threshold, L)})`, "Qui es jubila el 2027", `[LGSS, DT 7a](${N.url.lgss})`, calc("retirement-age", L, "Edat de jubilació")],
      ["**Pensió sencera (100 %)**", `${ymText(N.fullPensionYears[2027], L)} cotitzats (${ymText(N.fullPensionYears[2026], L)})`, "Qui es jubila el 2027", `[LGSS, DT 9a](${N.url.lgss})`, calc("retirement-age", L, "Edat de jubilació")],
      ["**Quota d'autònoms**", `Tipus total del **${pc(SELF_EMPLOYED_RULES_2027.totalRate, L)}** de la base (${pc(SELF_EMPLOYED_RULES_2026.totalRate, L)}), per l'MEI; la tarifa plana s'allarga 12 mesos si els rendiments no passen de l'SMI anual, ${m(SELF_EMPLOYED_RULES_2027.smiAnnual, L)}`, "Autònoms", `[LGSS, DT 43a](${N.url.lgss})`, calc("self-employed", L, "Quota d'autònoms")],
      ["**Pagaments fraccionats de l'IRPF**", `**${r.instalmentRate2027} %** (${r.instalmentRateGeneral} %) si l'últim any declarat vas facturar menys de ${m(r.reducedBelowTurnover, L)}; cap pagament si vas facturar menys de ${m(r.exemptBelowTurnover, L)} i Hisenda et va retornar tot el que havies pagat`, "Autònoms en estimació directa", `[Reial decret llei 43/2026](${N.url.rdl43})${pendingConv}`, calc("self-employed", L, "Quota d'autònoms")],
      ["**Abonaments de transport**", `L'Estat manté el **${t.generalPassDiscount} %** de descompte en abonaments i títols multiviatge tot el 2027; des de l'1 de juliol ho decideix el Consell de Ministres`, "Usuaris de transport públic", `[Reial decret llei 45/2026](${N.url.rdl45})${pendingConv}`, b2link("transport", L, "Targetes de transport")],
      ["**Subsidi d'atur: límit de rendes**", `**${m(SUBSIDY_INCOME_LIMIT_2027, L)} al mes**, el 75 % de l'SMI (${m(SUBSIDY_INCOME_LIMIT_2026, L)})`, "Qui demana o cobra el subsidi", `LGSS, art. 275, i [Reial decret 1013/2026](${N.url.smi})`, calc("unemployment-subsidy", L, "Subsidi d'atur")],
    ],
    es: [
      ["**Salario mínimo (SMI)**", `**${m(s.monthly, L)} al mes** en 14 pagas, ${m(s.annual, L)} al año (${m(SMI_2026.monthly, L)} y ${m(SMI_2026.annual, L)})`, "Quien cobra el mínimo; y los umbrales que dependen de él (subsidio, tarifa plana)", "[Real Decreto 1013/2026](" + N.url.smi + ")", calc("smi-2027", L, "Salario mínimo 2027")],
      ["**IRPF de los sueldos bajos**", `Deducción de **${m(d.full, L)} al año** hasta ${m(d.fullUpTo, L)} brutos, que se acaba en ${m(d.endBelow, L)} (${m(o.full, L)} hasta ${m(o.fullUpTo, L)}); ya en la retención de enero`, `Asalariados que ganan menos de ${m(d.endBelow, L)} brutos al año`, `[Real Decreto-ley 38/2026](${N.url.rdl38}), convalidado`, calc("net-salary", L, "Sueldo neto")],
      ["**MEI** (cotización de jubilación)", `**1 punto**: ${dec(MEI_2027.worker, L)} el trabajador y ${dec(MEI_2027.employer, L)} la empresa (${dec(now.intergenerationalEquityTotal, L)}: ${dec(now.intergenerationalEquity, L)} el trabajador)`, "Todos los asalariados y autónomos", `[LGSS, DT 43.ª](${N.url.lgss})`, calc("net-salary", L, "Sueldo neto")],
      ["**Cotización de solidaridad**", `${a}, ${b} y ${c} % por tramos (${a0}, ${b0} y ${c0} %)`, "Sueldos por encima de la base máxima de cotización", `[LGSS, DT 42.ª](${N.url.lgss})`, calc("net-salary", L, "Sueldo neto")],
      ["**Edad de jubilación**", `**${ymText(R27.age, L)}**, o 65 con ${ymText(R27.threshold, L)} cotizados (${ymText(R26.age, L)}, o 65 con ${ymText(R26.threshold, L)})`, "Quien se jubila en 2027", `[LGSS, DT 7.ª](${N.url.lgss})`, calc("retirement-age", L, "Edad de jubilación")],
      ["**Pensión completa (100 %)**", `${ymText(N.fullPensionYears[2027], L)} cotizados (${ymText(N.fullPensionYears[2026], L)})`, "Quien se jubila en 2027", `[LGSS, DT 9.ª](${N.url.lgss})`, calc("retirement-age", L, "Edad de jubilación")],
      ["**Cuota de autónomos**", `Tipo total del **${pc(SELF_EMPLOYED_RULES_2027.totalRate, L)}** de la base (${pc(SELF_EMPLOYED_RULES_2026.totalRate, L)}), por el MEI; la tarifa plana se alarga 12 meses si los rendimientos no pasan del SMI anual, ${m(SELF_EMPLOYED_RULES_2027.smiAnnual, L)}`, "Autónomos", `[LGSS, DT 43.ª](${N.url.lgss})`, calc("self-employed", L, "Cuota de autónomos")],
      ["**Pagos fraccionados del IRPF**", `**${r.instalmentRate2027} %** (${r.instalmentRateGeneral} %) si el último año declarado facturaste menos de ${m(r.reducedBelowTurnover, L)}; ningún pago si facturaste menos de ${m(r.exemptBelowTurnover, L)} y Hacienda te devolvió todo lo pagado`, "Autónomos en estimación directa", `[Real Decreto-ley 43/2026](${N.url.rdl43})${pendingConv}`, calc("self-employed", L, "Cuota de autónomos")],
      ["**Abonos de transporte**", `El Estado mantiene el **${t.generalPassDiscount} %** de descuento en abonos y títulos multiviaje todo 2027; desde el 1 de julio lo decide el Consejo de Ministros`, "Usuarios del transporte público", `[Real Decreto-ley 45/2026](${N.url.rdl45})${pendingConv}`, b2link("transport", L, "Tarjetas de transporte")],
      ["**Subsidio por desempleo: límite de rentas**", `**${m(SUBSIDY_INCOME_LIMIT_2027, L)} al mes**, el 75 % del SMI (${m(SUBSIDY_INCOME_LIMIT_2026, L)})`, "Quien pide o cobra el subsidio", `LGSS, art. 275, y [Real Decreto 1013/2026](${N.url.smi})`, calc("unemployment-subsidy", L, "Subsidio por desempleo")],
    ],
    en: [
      ["**Minimum wage (SMI)**", `**${m(s.monthly, L)} a month** in 14 payments, ${m(s.annual, L)} a year (${m(SMI_2026.monthly, L)} and ${m(SMI_2026.annual, L)})`, "Anyone on the minimum wage; and the thresholds tied to it (subsidy, flat rate)", "[Royal Decree 1013/2026](" + N.url.smi + ")", calc("smi-2027", L, "Minimum wage 2027")],
      ["**Income tax (IRPF) on low pay**", `A deduction of **${m(d.full, L)} a year** up to ${m(d.fullUpTo, L)} gross, ending at ${m(d.endBelow, L)} (${m(o.full, L)} up to ${m(o.fullUpTo, L)}); already in January's withholding`, `Employees earning less than ${m(d.endBelow, L)} gross a year`, `[Royal Decree-law 38/2026](${N.url.rdl38}), confirmed by Congress`, calc("net-salary", L, "Net salary")],
      ["**MEI** (pension contribution)", `**1 point**: ${dec(MEI_2027.worker, L)} the worker and ${dec(MEI_2027.employer, L)} the employer (${dec(now.intergenerationalEquityTotal, L)}: ${dec(now.intergenerationalEquity, L)} the worker)`, "All employees and the self-employed", `[LGSS, TP 43](${N.url.lgss})`, calc("net-salary", L, "Net salary")],
      ["**Solidarity contribution**", `${a}, ${b} and ${c} % by band (${a0}, ${b0} and ${c0} %)`, "Pay above the maximum contribution base", `[LGSS, TP 42](${N.url.lgss})`, calc("net-salary", L, "Net salary")],
      ["**Retirement age**", `**${ymText(R27.age, L)}**, or 65 with ${ymText(R27.threshold, L)} of contributions (${ymText(R26.age, L)}, or 65 with ${ymText(R26.threshold, L)})`, "People retiring in 2027", `[LGSS, TP 7](${N.url.lgss})`, calc("retirement-age", L, "Retirement age")],
      ["**Full pension (100 %)**", `${ymText(N.fullPensionYears[2027], L)} of contributions (${ymText(N.fullPensionYears[2026], L)})`, "People retiring in 2027", `[LGSS, TP 9](${N.url.lgss})`, calc("retirement-age", L, "Retirement age")],
      ["**Self-employed contributions**", `Total rate of **${pc(SELF_EMPLOYED_RULES_2027.totalRate, L)}** of the base (${pc(SELF_EMPLOYED_RULES_2026.totalRate, L)}), because of the MEI; the flat rate is extended 12 months if net earnings stay under the annual SMI, ${m(SELF_EMPLOYED_RULES_2027.smiAnnual, L)}`, "The self-employed", `[LGSS, TP 43](${N.url.lgss})`, calc("self-employed", L, "Self-employed contributions")],
      ["**IRPF instalment payments**", `**${r.instalmentRate2027} %** (${r.instalmentRateGeneral} %) if your turnover in the last year declared was under ${m(r.reducedBelowTurnover, L)}; no instalments if it was under ${m(r.exemptBelowTurnover, L)} and the Tax Agency refunded all you had paid`, "Self-employed under direct assessment", `[Royal Decree-law 43/2026](${N.url.rdl43})${pendingConv}`, calc("self-employed", L, "Self-employed contributions")],
      ["**Public transport passes**", `The State keeps the **${t.generalPassDiscount} %** discount on passes and multi-journey tickets for all of 2027; from 1 July the Council of Ministers decides`, "Public transport users", `[Royal Decree-law 45/2026](${N.url.rdl45})${pendingConv}`, b2link("transport", L, "Transport cards")],
      ["**Unemployment subsidy: income limit**", `**${m(SUBSIDY_INCOME_LIMIT_2027, L)} a month**, 75 % of the SMI (${m(SUBSIDY_INCOME_LIMIT_2026, L)})`, "Anyone claiming or receiving the subsidy", `LGSS art. 275 and [Royal Decree 1013/2026](${N.url.smi})`, calc("unemployment-subsidy", L, "Unemployment subsidy")],
    ],
  };
  return rows[L];
}

const HEAD_PENDING: Record<Locale, string[]> = {
  ca: ["Què falta", "Qui ho fixa", "L'any passat", "Mentrestant", "Calcula-ho"],
  es: ["Qué falta", "Quién lo fija", "El año pasado", "Mientras tanto", "Calcúlalo"],
  en: ["Still to come", "Who sets it", "Last year", "Meanwhile", "Work it out"],
};

/** The pending items reused from the calculators' 2027 layer, in reading order. */
export const PENDING_ROWS: readonly { id: PendingId; tool: CalculatorId }[] = [
  { id: "pensions2027", tool: "pensions-2027" },
  { id: "iprem2027", tool: "iprem" },
  { id: "cotizacion2027", tool: "net-salary" },
  { id: "reta2027", tool: "self-employed" },
  { id: "aeat2027", tool: "net-salary" },
  { id: "bono2027", tool: "bono-social" },
  { id: "taxCat", tool: "inheritance-tax" },
];

const TOOL_LABEL: Partial<Record<CalculatorId, Record<Locale, string>>> = {
  "pensions-2027": { ca: "Pujada de les pensions", es: "Subida de las pensiones", en: "Pension increase" },
  iprem: { ca: "IPREM", es: "IPREM", en: "IPREM" },
  "net-salary": { ca: "Sou net", es: "Sueldo neto", en: "Net salary" },
  "self-employed": { ca: "Quota d'autònoms", es: "Cuota de autónomos", en: "Self-employed contributions" },
  "bono-social": { ca: "Bo social elèctric", es: "Bono social eléctrico", en: "Bono social" },
  "inheritance-tax": { ca: "Impost de successions", es: "Impuesto de sucesiones", en: "Inheritance tax" },
};

/** Labels that read better out of the calculator they were written for. */
const WHAT_OVERRIDE: Partial<Record<PendingId, Record<Locale, string>>> = {
  pensions2027: { ca: "Quanties de les pensions mínimes, la màxima, la no contributiva i l'IMV", es: "Cuantías de las pensiones mínimas, la máxima, la no contributiva y el IMV", en: "Minimum, maximum and non-contributory pensions and the IMV" },
  taxCat: { ca: "Canvis del 2027 en els impostos de la Generalitat (com successions i donacions)", es: "Cambios de 2027 en los impuestos de la Generalitat (como sucesiones y donaciones)", en: "2027 changes to Generalitat taxes (such as inheritance and gift tax)" },
};

/** First letter up: the PENDING texts start in lower case ("la Ley…", "en 2026…"). */
const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function pendingRows(L: Locale): string[][] {
  const p = pensionLine(L);
  const pensionsWhat = { ca: "**Pujada de les pensions**", es: "**Subida de las pensiones**", en: "**Pension increase**" }[L];
  const rows: string[][] = [
    [pensionsWhat, up(PENDING.pensions2027.instrument[L]), up(PENDING.pensions2027.last![L]), `**${p.figure}**. ${p.note}`, calc("pensions-2027", L, TOOL_LABEL["pensions-2027"]![L])],
  ];
  for (const { id, tool } of PENDING_ROWS) {
    const item = PENDING[id];
    const what = WHAT_OVERRIDE[id]?.[L] ?? item.what[L];
    const instrument = id === "pensions2027" ? { ca: "El mateix reial decret llei i un reial decret de quanties (BOE)", es: "El mismo real decreto-ley y un real decreto de cuantías (BOE)", en: "The same royal decree-law and a royal decree with the amounts (BOE)" }[L] : up(item.instrument[L]);
    const meanwhile = item.meanwhile ? up(item.meanwhile[L]) : { ca: "Segueixen les normes vigents", es: "Siguen las normas vigentes", en: "The rules in force still apply" }[L];
    rows.push([`**${what}**`, instrument, item.last ? up(item.last[L]) : "—", meanwhile, calc(tool, L, TOOL_LABEL[tool]![L])]);
  }
  const fares = { ca: "**Preus del metro, el bus i Rodalies (ATM)** i la bonificació de la T-usual", es: "**Precios del metro, el bus y Rodalies (ATM)** y la bonificación de la T-usual", en: "**Metro, bus and Rodalies fares (ATM)** and the T-usual discount" }[L];
  const tolls = { ca: "**Peatges i càrrecs del rebut de la llum**", es: "**Peajes y cargos del recibo de la luz**", en: "**Electricity tolls and charges on the bill**" }[L];
  const checked = dmy(FARES_AS_OF, L);
  const next = dmy(NEXT_FARE_CHECK, L);
  const fareRow: Record<Locale, string[]> = {
    ca: [fares, "El consell d'administració de l'ATM", "Les tarifes del 2026 es van aprovar el desembre i van entrar en vigor el 15 de gener de 2026", `Valen les del 2026 (comprovat ${caEl(checked)}; ho tornem a mirar ${caEl(next)})`, b2link("transport", L, "Targetes de transport")],
    es: [fares, "El consejo de administración de la ATM", "Las tarifas de 2026 se aprobaron en diciembre y entraron en vigor el 15 de enero de 2026", `Valen las de 2026 (comprobado el ${checked}; lo volvemos a mirar el ${next})`, b2link("transport", L, "Tarjetas de transporte")],
    en: [fares, "ATM's board", "The 2026 fares were approved in December and came into force on 15 January 2026", `The 2026 fares apply (checked ${checked}; we look again on ${next})`, b2link("transport", L, "Transport cards")],
  };
  const tollRow: Record<Locale, string[]> = {
    ca: [tolls, "La CNMC (peatges) i el Ministeri per a la Transició Ecològica (càrrecs, per ordre al BOE)", "Càrrecs del 2026: Ordre TED/1524/2025, del 23 de desembre", "Valen els del 2026", calc("bono-social", L, "Bo social elèctric")],
    es: [tolls, "La CNMC (peajes) y el Ministerio para la Transición Ecológica (cargos, por orden en el BOE)", "Cargos de 2026: Orden TED/1524/2025, de 23 de diciembre", "Valen los de 2026", calc("bono-social", L, "Bono social eléctrico")],
    en: [tolls, "The CNMC (tolls) and the Ministry for the Ecological Transition (charges, by order in the BOE)", "2026 charges: Orden TED/1524/2025 of 23 December", "The 2026 ones apply", calc("bono-social", L, "Bono social")],
  };
  return [...rows, fareRow[L], tollRow[L]];
}

/* -------------------------------------------------------------------------- */
/* Copy                                                                       */
/* -------------------------------------------------------------------------- */

function copy(L: Locale) {
  const s = SMI_2027;
  const d = IRPF_SMI_DEDUCTION_2027;
  const p = pensionLine(L);
  const confirmed = PENSION_STATUS?.kind === "official";
  const asOf = dmy(N.asOf, L);
  const nextRead = dmy(N.rereadBy.find((x) => x > N.asOf) ?? N.rereadBy.at(-1)!, L);
  const surchargeNow = m(BCN_SURCHARGE_NOW.surcharge!, L);
  const surchargeApril = m(BCN_SURCHARGE_APRIL.surcharge!, L);
  const april = dayMonth(BCN_SURCHARGE_APRIL.from, L);
  const rentTo = dmy(DF6_TO, L);
  const doneN = doneRows(L).length;
  const pendingN = pendingRows(L).length;
  const r = N.rdl43;
  if (L === "ca") {
    return {
      lead: `**L'1 de gener de 2027 el salari mínim passa a ${m(s.monthly, L)} al mes, l'edat de jubilació arriba als ${ymText(R27.age, L)} (65 amb ${ymText(R27.threshold, L)} cotitzats) i els sous de menys de ${m(d.endBelow, L)} bruts l'any paguen menys IRPF des de la nòmina del gener.** Les pensions pugen segons la fórmula de la llei: ${p.figure}${confirmed ? "" : ", que encara ha de confirmar el BOE"}. A sota tens els ${doneN} canvis ja publicats, amb la xifra, a qui afecten i la norma, i els ${pendingN} que encara falten, amb qui els fixarà. Ho hem comprovat ${caEl(asOf)} i ho tornem a mirar ${caEl(nextRead)}.`,
      factsTitle: "L'1 de gener de 2027, d'un cop d'ull",
      facts: [
        { label: "Salari mínim", value: `${m(s.monthly, L)} al mes en 14 pagues (${m(s.annual, L)} l'any)` },
        { label: "Pensions", value: confirmed ? p.figure : `${p.figure}: falta el decret al BOE` },
        { label: "Edat de jubilació", value: `${ymText(R27.age, L)}, o 65 amb ${ymText(R27.threshold, L)} cotitzats` },
        { label: "IRPF", value: `Deducció de ${m(d.full, L)} l'any per a sous de fins a ${m(d.fullUpTo, L)}` },
        { label: "Transport", value: `Es manté el ${N.rdl45.generalPassDiscount} % de descompte estatal; les tarifes de l'ATM, pendents` },
        { label: "Encara no publicat", value: "Bases de cotització, IPREM, trams d'autònoms, bo social, peatges de la llum" },
      ],
      doneH: "Què canvia l'1 de gener de 2027: els canvis ja publicats",
      doneText: "Cada fila surt d'una norma ja publicada al BOE o de la llei mateixa, que fixa la xifra per a cada any. Entre parèntesis, la xifra del 2026. Les calculadores de la darrera columna apliquen soles les xifres del 2027 a partir de l'1 de gener.",
      doneCaption: "Canvis de l'1 de gener de 2027 ja publicats",
      doneNote: `Els decrets llei 43/2026 i 45/2026 ja són vigents, però el Congrés els ha de convalidar en 30 dies; si no ho fa, decauen. Normes llegides al BOE ${caEl(asOf)}.`,
      pendingH: "El que encara no s'ha publicat",
      pendingText: "Aquestes xifres canvien cada any per una norma que encara no ha sortit. No hi posem cap número fins que surti: et diem qui el fixarà, quan va sortir l'any passat i què s'aplica mentrestant.",
      pendingCaption: "Xifres del 2027 pendents de publicar",
      pendingNote: `Pàgines oficials consultades ${caEl(asOf)}: Seguretat Social (bases, «en procés d'actualització»), Agència Tributària (només retencions del 2026), SEPE (quanties del 2026), ATM («En vigor les tarifes de 2026») i Ministeri per a la Transició Ecològica (peatges i càrrecs del 2026).`,
      notH: "El que no canvia l'1 de gener (encara que ho llegiràs)",
      not: [
        `**Verifactu no comença l'1 de gener de 2027.** El [Reial decret llei 43/2026](${N.url.rdl43}) ha lligat la data límit dels programes de facturació a la de la factura electrònica obligatòria: 24 mesos després que entri en vigor l'ordre ministerial que la desenvolupa (Reial decret 238/2026, disposició final quarta).`,
        `**El lloguer continua amb el límit del ${DF6_PCT} %** a l'actualització anual (si no pactes una altra cosa i la renda no passa de l'índex de referència) fins ${caAl(rentTo)}: Reial decret llei 29/2026, disposició final sisena. ${calcLink("rent-update", L, "Calcula l'actualització del lloguer")}.`,
        `**La taxa turística de Barcelona canvia l'1 d'abril, no al gener:** el recàrrec municipal passa de ${surchargeNow} a ${surchargeApril} per persona i nit a partir ${caDel(april)}. Detall a ${b2link("touristTax", L, "la taxa turística")}.`,
      ],
      faqH: "Preguntes freqüents",
      faq: [
        { question: "Quant és el salari mínim el 2027?", answer: `${m(s.monthly, L)} al mes en 14 pagues, ${m(s.annual, L)} l'any o ${dec(s.daily, L)} € al dia, des de l'1 de gener de 2027 (Reial decret 1013/2026). El 2026 era de ${m(SMI_2026.monthly, L)}.` },
        { question: "Quant pugen les pensions el gener del 2027?", answer: `${p.figure}. ${p.note}` },
        { question: "A quina edat em puc jubilar el 2027?", answer: `Als ${ymText(R27.age, L)}, o als 65 si has cotitzat ${ymText(R27.threshold, L)} o més. Per cobrar el 100 % de la base reguladora calen ${ymText(N.fullPensionYears[2027], L)} cotitzats (LGSS, disposicions transitòries 7a i 9a).` },
        { question: "Cobraré més en net el gener si guanyo poc?", answer: `Si guanyes fins a ${m(d.fullUpTo, L)} bruts l'any, la deducció per rendiments del treball puja a ${m(d.full, L)} l'any i ja es descompta a la retenció del gener; s'acaba a ${m(d.endBelow, L)}. En canvi, l'MEI et treu una mica més: el ${dec(MEI_2027.worker, L)} % del sou, abans el ${dec(SOCIAL_SECURITY.rates.intergenerationalEquity, L)} % (Reial decret llei 38/2026 i LGSS, DT 43a).` },
        { question: "Pugen el metro i el bus l'1 de gener?", answer: `Encara no se sap: l'ATM no ha publicat les tarifes del 2027 (comprovat ${caEl(dmy(FARES_AS_OF, L))}). L'any passat les va aprovar el desembre i van entrar en vigor el 15 de gener. El descompte estatal del ${N.rdl45.generalPassDiscount} % als abonaments continua tot el 2027 (Reial decret llei 45/2026).` },
        { question: "Comença Verifactu l'1 de gener del 2027?", answer: "No. Des del 25 de novembre de 2026 (Reial decret llei 43/2026), la data límit per adaptar els programes de facturació és la de l'últim termini de la factura electrònica obligatòria: 24 mesos després de l'entrada en vigor de l'ordre ministerial que la desenvolupa." },
        { question: "Els autònoms paguen menys IRPF trimestral el 2027?", answer: `Els d'estimació directa que l'últim any declarat van facturar menys de ${m(r.reducedBelowTurnover, L)} paguen el ${r.instalmentRate2027} % en lloc del ${r.instalmentRateGeneral} %; i no han de fer pagaments fraccionats si van facturar menys de ${m(r.exemptBelowTurnover, L)} i Hisenda els va retornar tot el que havien pagat (Reial decret llei 43/2026, pendent de convalidació).` },
      ],
      callout: "BOE (Reial decret 1013/2026, reials decrets llei 38/2026, 43/2026 i 45/2026, Llei general de la Seguretat Social), INE, Seguretat Social, Agència Tributària, SEPE, ATM i Ministeri per a la Transició Ecològica. Cap xifra pendent no s'estima.",
    };
  }
  if (L === "es") {
    return {
      lead: `**El 1 de enero de 2027 el salario mínimo pasa a ${m(s.monthly, L)} al mes, la edad de jubilación llega a los ${ymText(R27.age, L)} (65 con ${ymText(R27.threshold, L)} cotizados) y los sueldos de menos de ${m(d.endBelow, L)} brutos al año pagan menos IRPF desde la nómina de enero.** Las pensiones suben según la fórmula de la ley: ${p.figure}${confirmed ? "" : ", que aún tiene que confirmar el BOE"}. Abajo tienes los ${doneN} cambios ya publicados, con la cifra, a quién afectan y la norma, y los ${pendingN} que aún faltan, con quién los fijará. Lo hemos comprobado el ${asOf} y lo volvemos a mirar el ${nextRead}.`,
      factsTitle: "El 1 de enero de 2027, de un vistazo",
      facts: [
        { label: "Salario mínimo", value: `${m(s.monthly, L)} al mes en 14 pagas (${m(s.annual, L)} al año)` },
        { label: "Pensiones", value: confirmed ? p.figure : `${p.figure}: falta el decreto en el BOE` },
        { label: "Edad de jubilación", value: `${ymText(R27.age, L)}, o 65 con ${ymText(R27.threshold, L)} cotizados` },
        { label: "IRPF", value: `Deducción de ${m(d.full, L)} al año para sueldos de hasta ${m(d.fullUpTo, L)}` },
        { label: "Transporte", value: `Se mantiene el ${N.rdl45.generalPassDiscount} % de descuento estatal; las tarifas de la ATM, pendientes` },
        { label: "Aún sin publicar", value: "Bases de cotización, IPREM, tramos de autónomos, bono social, peajes de la luz" },
      ],
      doneH: "Qué cambia el 1 de enero de 2027: los cambios ya publicados",
      doneText: "Cada fila sale de una norma ya publicada en el BOE o de la propia ley, que fija la cifra para cada año. Entre paréntesis, la cifra de 2026. Las calculadoras de la última columna aplican solas las cifras de 2027 a partir del 1 de enero.",
      doneCaption: "Cambios del 1 de enero de 2027 ya publicados",
      doneNote: `Los reales decretos-leyes 43/2026 y 45/2026 ya están en vigor, pero el Congreso debe convalidarlos en 30 días; si no lo hace, decaen. Normas leídas en el BOE el ${asOf}.`,
      pendingH: "Lo que aún no se ha publicado",
      pendingText: "Estas cifras cambian cada año por una norma que todavía no ha salido. No ponemos ningún número hasta que salga: te decimos quién lo fijará, cuándo salió el año pasado y qué se aplica mientras tanto.",
      pendingCaption: "Cifras de 2027 pendientes de publicar",
      pendingNote: `Páginas oficiales consultadas el ${asOf}: Seguridad Social (bases, «en proceso de actualización»), Agencia Tributaria (solo retenciones de 2026), SEPE (cuantías de 2026), ATM («En vigor les tarifes de 2026») y Ministerio para la Transición Ecológica (peajes y cargos de 2026).`,
      notH: "Lo que no cambia el 1 de enero (aunque lo leerás)",
      not: [
        `**Verifactu no empieza el 1 de enero de 2027.** El [Real Decreto-ley 43/2026](${N.url.rdl43}) ha atado la fecha límite de los programas de facturación a la de la factura electrónica obligatoria: 24 meses después de que entre en vigor la orden ministerial que la desarrolla (Real Decreto 238/2026, disposición final cuarta).`,
        `**El alquiler sigue con el límite del ${DF6_PCT} %** en la actualización anual (si no pactas otra cosa y la renta no supera el índice de referencia) hasta el ${rentTo}: Real Decreto-ley 29/2026, disposición final sexta. ${calcLink("rent-update", L, "Calcula la actualización del alquiler")}.`,
        `**La tasa turística de Barcelona cambia el 1 de abril, no en enero:** el recargo municipal pasa de ${surchargeNow} a ${surchargeApril} por persona y noche desde el ${april}. Detalle en ${b2link("touristTax", L, "la tasa turística")}.`,
      ],
      faqH: "Preguntas frecuentes",
      faq: [
        { question: "¿Cuánto es el salario mínimo en 2027?", answer: `${m(s.monthly, L)} al mes en 14 pagas, ${m(s.annual, L)} al año o ${dec(s.daily, L)} € al día, desde el 1 de enero de 2027 (Real Decreto 1013/2026). En 2026 era de ${m(SMI_2026.monthly, L)}.` },
        { question: "¿Cuánto suben las pensiones en enero de 2027?", answer: `${p.figure}. ${p.note}` },
        { question: "¿A qué edad me puedo jubilar en 2027?", answer: `A los ${ymText(R27.age, L)}, o a los 65 si has cotizado ${ymText(R27.threshold, L)} o más. Para cobrar el 100 % de la base reguladora hacen falta ${ymText(N.fullPensionYears[2027], L)} cotizados (LGSS, disposiciones transitorias 7.ª y 9.ª).` },
        { question: "¿Cobraré más en neto en enero si gano poco?", answer: `Si ganas hasta ${m(d.fullUpTo, L)} brutos al año, la deducción por rendimientos del trabajo sube a ${m(d.full, L)} al año y ya se descuenta en la retención de enero; se acaba en ${m(d.endBelow, L)}. En cambio, el MEI te quita un poco más: el ${dec(MEI_2027.worker, L)} % del sueldo, antes el ${dec(SOCIAL_SECURITY.rates.intergenerationalEquity, L)} % (Real Decreto-ley 38/2026 y LGSS, DT 43.ª).` },
        { question: "¿Suben el metro y el bus el 1 de enero?", answer: `Aún no se sabe: la ATM no ha publicado las tarifas de 2027 (comprobado el ${dmy(FARES_AS_OF, L)}). El año pasado las aprobó en diciembre y entraron en vigor el 15 de enero. El descuento estatal del ${N.rdl45.generalPassDiscount} % en los abonos sigue todo 2027 (Real Decreto-ley 45/2026).` },
        { question: "¿Empieza Verifactu el 1 de enero de 2027?", answer: "No. Desde el 25 de noviembre de 2026 (Real Decreto-ley 43/2026), la fecha límite para adaptar los programas de facturación es la del último plazo de la factura electrónica obligatoria: 24 meses después de la entrada en vigor de la orden ministerial que la desarrolla." },
        { question: "¿Los autónomos pagan menos IRPF trimestral en 2027?", answer: `Los de estimación directa que el último año declarado facturaron menos de ${m(r.reducedBelowTurnover, L)} pagan el ${r.instalmentRate2027} % en lugar del ${r.instalmentRateGeneral} %; y no tienen que hacer pagos fraccionados si facturaron menos de ${m(r.exemptBelowTurnover, L)} y Hacienda les devolvió todo lo pagado (Real Decreto-ley 43/2026, pendiente de convalidación).` },
      ],
      callout: "BOE (Real Decreto 1013/2026, reales decretos-leyes 38/2026, 43/2026 y 45/2026, Ley General de la Seguridad Social), INE, Seguridad Social, Agencia Tributaria, SEPE, ATM y Ministerio para la Transición Ecológica. Ninguna cifra pendiente se estima.",
    };
  }
  return {
    lead: `**On 1 January 2027 the minimum wage rises to ${m(s.monthly, L)} a month, the retirement age reaches ${ymText(R27.age, L)} (65 with ${ymText(R27.threshold, L)} of contributions) and pay below ${m(d.endBelow, L)} gross a year pays less income tax from the January payslip.** Pensions rise under the legal formula: ${p.figure}${confirmed ? "" : ", which the BOE has yet to confirm"}. Below are the ${doneN} changes already published, with the figure, who they affect and the rule, and the ${pendingN} still to come, with who will set them. Checked on ${asOf}; we look again on ${nextRead}.`,
    factsTitle: "1 January 2027 at a glance",
    facts: [
      { label: "Minimum wage", value: `${m(s.monthly, L)} a month in 14 payments (${m(s.annual, L)} a year)` },
      { label: "Pensions", value: confirmed ? p.figure : `${p.figure}: the decree in the BOE is still to come` },
      { label: "Retirement age", value: `${ymText(R27.age, L)}, or 65 with ${ymText(R27.threshold, L)} of contributions` },
      { label: "Income tax", value: `A ${m(d.full, L)} yearly deduction for pay up to ${m(d.fullUpTo, L)}` },
      { label: "Transport", value: `The State's ${N.rdl45.generalPassDiscount} % discount stays; ATM fares pending` },
      { label: "Not published yet", value: "Contribution bases, IPREM, self-employed bands, bono social, electricity tolls" },
    ],
    doneH: "What changes on 1 January 2027: the changes already published",
    doneText: "Each row comes from a rule already published in the BOE, or from the law itself, which sets the figure for each year. The 2026 figure is in brackets. The calculators in the last column apply the 2027 figures by themselves from 1 January.",
    doneCaption: "Changes on 1 January 2027 already published",
    doneNote: `Royal Decree-laws 43/2026 and 45/2026 are already in force, but Congress must confirm them within 30 days or they lapse. Rules read in the BOE on ${asOf}.`,
    pendingH: "What has not been published yet",
    pendingText: "These figures change every year through a rule that has not come out yet. We print no number until it does: we tell you who will set it, when it came out last year and what applies meanwhile.",
    pendingCaption: "2027 figures not published yet",
    pendingNote: `Official pages read on ${asOf}: Social Security (bases, "being updated"), Tax Agency (2026 withholding only), SEPE (2026 amounts), ATM ("En vigor les tarifes de 2026") and the Ministry for the Ecological Transition (2026 tolls and charges).`,
    notH: "What does not change on 1 January (though you will read that it does)",
    not: [
      `**Verifactu does not start on 1 January 2027.** [Royal Decree-law 43/2026](${N.url.rdl43}) tied the deadline for invoicing software to that of mandatory e-invoicing: 24 months after the ministerial order that develops it comes into force (Royal Decree 238/2026, final provision four).`,
      `**Rent stays capped at ${DF6_PCT} %** on the yearly update (unless you agree otherwise and the rent is not above the reference index) until ${rentTo}: Royal Decree-law 29/2026, final provision six. ${calcLink("rent-update", L, "Work out your rent update")}.`,
      `**Barcelona's tourist tax changes on 1 April, not in January:** the city surcharge goes from ${surchargeNow} to ${surchargeApril} per person per night from ${april}. Details in ${b2link("touristTax", L, "the tourist tax guide")}.`,
    ],
    faqH: "Questions",
    faq: [
      { question: "What is the minimum wage in 2027?", answer: `${m(s.monthly, L)} a month in 14 payments, ${m(s.annual, L)} a year or €${dec(s.daily, L)} a day, from 1 January 2027 (Royal Decree 1013/2026). In 2026 it was ${m(SMI_2026.monthly, L)}.` },
      { question: "How much do pensions rise in January 2027?", answer: `${p.figure}. ${p.note}` },
      { question: "At what age can I retire in 2027?", answer: `At ${ymText(R27.age, L)}, or at 65 if you have ${ymText(R27.threshold, L)} of contributions or more. A full pension (100 % of the regulatory base) needs ${ymText(N.fullPensionYears[2027], L)} of contributions (LGSS transitional provisions 7 and 9).` },
      { question: "Will I take home more in January if I earn little?", answer: `If you earn up to ${m(d.fullUpTo, L)} gross a year, the earned-income deduction rises to ${m(d.full, L)} a year and already comes off January's withholding; it ends at ${m(d.endBelow, L)}. The MEI, on the other hand, takes a little more: ${dec(MEI_2027.worker, L)} % of pay, up from ${dec(SOCIAL_SECURITY.rates.intergenerationalEquity, L)} % (Royal Decree-law 38/2026 and LGSS TP 43).` },
      { question: "Do metro and bus fares go up on 1 January?", answer: `Not known yet: ATM has not published the 2027 fares (checked ${dmy(FARES_AS_OF, L)}). Last year it approved them in December and they came into force on 15 January. The State's ${N.rdl45.generalPassDiscount} % discount on passes continues through 2027 (Royal Decree-law 45/2026).` },
      { question: "Does Verifactu start on 1 January 2027?", answer: "No. Since 25 November 2026 (Royal Decree-law 43/2026), the deadline to adapt invoicing software is the last deadline of mandatory e-invoicing: 24 months after the ministerial order that develops it comes into force." },
      { question: "Do the self-employed pay less quarterly income tax in 2027?", answer: `Those under direct assessment whose turnover in the last year declared was under ${m(r.reducedBelowTurnover, L)} pay ${r.instalmentRate2027} % instead of ${r.instalmentRateGeneral} %; and they need make no instalment payments if it was under ${m(r.exemptBelowTurnover, L)} and the Tax Agency refunded all they had paid (Royal Decree-law 43/2026, awaiting confirmation by Congress).` },
    ],
    callout: "BOE (Royal Decree 1013/2026, Royal Decree-laws 38/2026, 43/2026 and 45/2026, the General Social Security Act), INE, Social Security, Tax Agency, SEPE, ATM and the Ministry for the Ecological Transition. No pending figure is estimated.",
  };
}

function calcLink(id: CalculatorId, L: Locale, label: string): string {
  return calc(id, L, label);
}

export function buildNewYearChangesBody(L: Locale): Block[] {
  const t = copy(L);
  return [
    lead(t.lead),
    keyFacts(t.factsTitle, t.facts),
    ...h2(t.doneH, t.doneText),
    table(t.doneCaption, HEAD_DONE[L], doneRows(L), t.doneNote),
    ...h2(t.pendingH, t.pendingText),
    table(t.pendingCaption, HEAD_PENDING[L], pendingRows(L), t.pendingNote),
    ...h2(t.notH),
    list(...t.not),
    ...h2(t.faqH),
    faq(t.faq),
    callout("official", verifiedLine(L, N.asOf), t.callout),
    ...b2Related(["payDates", "incomeTax", "transport", "workCalendar", "newYear", "winterSales"], L),
  ];
}

/* -------------------------------------------------------------------------- */
/* Meta and article                                                           */
/* -------------------------------------------------------------------------- */

const META: Record<Locale, { title: string; seoTitle: string; seoDescription: string; excerpt: string }> = {
  ca: {
    title: "Què canvia l'1 de gener de 2027 a Catalunya: salari mínim, pensions, IRPF, jubilació i transport",
    seoTitle: "Què canvia l'1 de gener de 2027: SMI, pensions i IRPF",
    seoDescription: `Salari mínim de ${money(SMI_2027.monthly, "ca")}, jubilació als 67, menys IRPF per als sous baixos, MEI i autònoms: els canvis ja publicats al BOE i els que encara falten.`,
    excerpt: "Tot el que canvia l'1 de gener de 2027 a Catalunya amb la xifra, a qui afecta i la norma: salari mínim, pensions, IRPF, jubilació, autònoms i transport, i el que encara no s'ha publicat.",
  },
  es: {
    title: "Qué cambia el 1 de enero de 2027 en Cataluña: salario mínimo, pensiones, IRPF, jubilación y transporte",
    seoTitle: "Qué cambia el 1 de enero de 2027: SMI, pensiones e IRPF",
    seoDescription: `Salario mínimo de ${money(SMI_2027.monthly, "es")}, jubilación a los 67, menos IRPF para los sueldos bajos, MEI y autónomos: los cambios ya publicados en el BOE y los que aún faltan.`,
    excerpt: "Todo lo que cambia el 1 de enero de 2027 en Cataluña con la cifra, a quién afecta y la norma: salario mínimo, pensiones, IRPF, jubilación, autónomos y transporte, y lo que aún no se ha publicado.",
  },
  en: {
    title: "What changes on 1 January 2027 in Spain and Catalonia: minimum wage, pensions, income tax, retirement and transport",
    seoTitle: "What changes on 1 January 2027 in Spain and Catalonia",
    seoDescription: `Minimum wage of ${money(SMI_2027.monthly, "en")}, retirement at 67, less income tax on low pay, the MEI and the self-employed: the changes already in the BOE and those still to come.`,
    excerpt: "Everything that changes on 1 January 2027 in Spain and Catalonia, with the figure, who it affects and the rule: minimum wage, pensions, income tax, retirement, the self-employed and transport, and what is not published yet.",
  },
};

export const NEW_YEAR_CHANGES_GUIDE: B2Article = {
  key: "newYearChanges",
  entryKey: "guide-what-changes-1-january",
  categoryKey: "public-services",
  sources: NEW_YEAR_CHANGES_SOURCES,
  heroKey: "congres-hemicicle-sostre",
  heroAlt: {
    ca: "El sostre pintat de l'hemicicle del Congrés dels Diputats",
    es: "El techo pintado del hemiciclo del Congreso de los Diputados",
    en: "The painted ceiling of the Congress of Deputies chamber",
  },
  heroCaption: {
    ca: "El Congrés convalida els decrets llei que porten bona part dels canvis de l'1 de gener.",
    es: "El Congreso convalida los decretos-leyes que traen buena parte de los cambios del 1 de enero.",
    en: "Congress confirms the decree-laws that bring many of the 1 January changes.",
  },
  verifiedAt: N.asOf,
  publishedAt: "2026-12-04T09:00:00+01:00",
  editions: Object.fromEntries(
    LOCALES.map((locale) => [locale, { path: B2_PATHS.newYearChanges[locale], ...META[locale], blocks: buildNewYearChangesBody(locale) }]),
  ) as B2Article["editions"],
};

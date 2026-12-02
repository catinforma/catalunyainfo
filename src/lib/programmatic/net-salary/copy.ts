import type { Locale } from "@/lib/i18n/config";
import { calcPath, calculatorSlugs } from "@/lib/programmatic/calculators/paths";

import type { AgeBand, Contract, Disability, FamilySituation, SalaryInput, SalaryResult } from "./engine";
import { IRPF, SMI_DEDUCTION, SOCIAL_SECURITY } from "./rules-2026";
import { SMI_DEDUCTION_2027 } from "./rules-2027";
import { SPECIAL_REGIME } from "./special-regime";

/**
 * Paths and words of the net salary calculator, small enough for the
 * browser (the client component imports this file, the engine, the regions
 * and the rules; nothing that reads data).
 *
 *   /es/calculadoras/sueldo-neto/
 *   /ca/calculadores/sou-net/
 *   /en/calculators/net-salary-spain/
 */

export type NetLocale = Locale;
export const NET_LOCALES: readonly NetLocale[] = ["es", "ca", "en"];
/** From the family registry (lib/programmatic/calculators/paths.ts). */
export const NET_SLUG: Record<NetLocale, string> = calculatorSlugs("net-salary");

export function netSalaryPath(locale: NetLocale): string {
  return calcPath("net-salary", locale);
}

export function netSalaryEditions(): Record<NetLocale, string> {
  return { ca: netSalaryPath("ca"), es: netSalaryPath("es"), en: netSalaryPath("en") };
}

/**
 * Gross salaries of the page's table (single, no children, open-ended
 * contract, under 65): every 1,000 € from 15,000 to 60,000 € — the "X brutos
 * son cuánto netos" answers, without one page per amount — then three higher ones.
 */
export const TABLE_SALARIES: readonly number[] = [...Array.from({ length: 46 }, (_, k) => 15000 + k * 1000), 70000, 80000, 100000];

/** Gross salaries of the standard-vs-special-regime table ("how much tax will I pay on €X"): the last one crosses 600,000 €. */
export const COMPARE_SALARIES: readonly number[] = [30000, 40000, 50000, 60000, 80000, 100000, 150000, 200000, 700000];

/* -------------------------------------------------------------------------- */
/* Numbers                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * "1.628,50 €" (es, ca), "€1,628.50" (en). Written by hand, not with Intl:
 * the server and the browser must print the same characters (hydration), and
 * Spanish CLDR leaves four-digit amounts ungrouped ("1628,50"), which reads
 * oddly in a salary table.
 */
export function money(value: number, locale: NetLocale, decimals: 0 | 2 = 2): string {
  const negative = value < 0;
  const fixed = Math.abs(value).toFixed(decimals);
  const [int = "0", dec] = fixed.split(".");
  const group = locale === "en" ? "," : ".";
  const point = locale === "en" ? "." : ",";
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, group);
  const body = dec ? `${grouped}${point}${dec}` : grouped;
  const sign = negative ? "−" : "";
  return locale === "en" ? `${sign}€${body}` : `${sign}${body} €`;
}

/** "16,42 %" (es, ca), "16.42%" (en). */
export function percent(value: number, locale: NetLocale, decimals = 2): string {
  const s = value.toFixed(decimals);
  return locale === "en" ? `${s}%` : `${s.replace(".", ",")} %`;
}

/**
 * Reads what people type as euros: "30000", "30.000", "30 000 €", "30,000",
 * "30.000,50", "30,000.50", "1500,5". A separator followed by exactly three
 * digits (and nothing else after the last group) groups thousands; otherwise
 * the last separator is the decimal point.
 */
export function parseAmount(text: string): number {
  const t = text.replace(/[€\s\u00a0]/g, "");
  if (!/^\d[\d.,]*$/.test(t)) return 0;
  const grouped = /^\d{1,3}([.,]\d{3})+$/.test(t) && !(t.includes(".") && t.includes(","));
  let n: number;
  if (grouped) n = Number(t.replace(/[.,]/g, ""));
  else {
    const last = Math.max(t.lastIndexOf("."), t.lastIndexOf(","));
    n = last < 0 ? Number(t) : Number(`${t.slice(0, last).replace(/[.,]/g, "")}.${t.slice(last + 1)}`);
  }
  return Number.isFinite(n) ? n : 0;
}

/* -------------------------------------------------------------------------- */
/* Shareable state in the URL hash                                            */
/* -------------------------------------------------------------------------- */

/** "#b=30000&n=14&r=cataluna&a=0&f=3&h=0&u=0&w=0&d=0&c=i" (+ "&m=1", "&v=1", "&e=1" for the special regime). */
export function writeHash(s: SalaryInput): string {
  const p = new URLSearchParams();
  p.set("b", String(s.gross));
  p.set("n", String(s.payments));
  p.set("r", s.region);
  p.set("a", { under65: "0", "65to74": "1", "75plus": "2" }[s.age]);
  p.set("f", String(s.family));
  p.set("h", String(s.children));
  p.set("u", String(s.childrenUnder3));
  p.set("w", s.childrenWhole ? "1" : "0");
  p.set("d", { none: "0", "33": "1", "33mobility": "2", "65": "3" }[s.disability]);
  p.set("c", { "open-ended": "i", "fixed-term": "t", short: "s" }[s.contract]);
  if (s.mobility) p.set("m", "1");
  if (s.housingLoan) p.set("v", "1");
  if (s.specialRegime) p.set("e", "1");
  return `#${p.toString()}`;
}

export function readHash(hash: string, base: SalaryInput, knownRegion: (id: string) => boolean): SalaryInput {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const out: SalaryInput = { ...base };
  const num = (k: string) => (p.has(k) ? Number(p.get(k)) : NaN);
  const gross = num("b");
  if (Number.isFinite(gross) && gross >= 0 && gross <= 10_000_000) out.gross = gross;
  if (p.get("n") === "12" || p.get("n") === "14") out.payments = Number(p.get("n")) as 12 | 14;
  const region = p.get("r");
  if (region && knownRegion(region)) out.region = region;
  const age = ({ "0": "under65", "1": "65to74", "2": "75plus" } as Record<string, AgeBand>)[p.get("a") ?? ""];
  if (age) out.age = age;
  const family = num("f");
  if (family === 1 || family === 2 || family === 3) out.family = family as FamilySituation;
  const h = num("h");
  if (Number.isInteger(h) && h >= 0 && h <= 10) out.children = h;
  const u = num("u");
  if (Number.isInteger(u) && u >= 0 && u <= out.children) out.childrenUnder3 = u;
  if (p.has("w")) out.childrenWhole = p.get("w") === "1";
  const d = ({ "0": "none", "1": "33", "2": "33mobility", "3": "65" } as Record<string, Disability>)[p.get("d") ?? ""];
  if (d) out.disability = d;
  const c = ({ i: "open-ended", t: "fixed-term", s: "short" } as Record<string, Contract>)[p.get("c") ?? ""];
  if (c) out.contract = c;
  out.mobility = p.get("m") === "1";
  out.housingLoan = p.get("v") === "1";
  out.specialRegime = p.get("e") === "1";
  return out;
}

/* -------------------------------------------------------------------------- */
/* Calculator words                                                           */
/* -------------------------------------------------------------------------- */

export interface CalculatorCopy {
  title: string;
  intro: string;
  noscript: string;
  gross: string;
  grossHint: string;
  payments: string;
  paymentsOption: (n: 12 | 14) => string;
  region: string;
  age: string;
  ageOptions: Record<AgeBand, string>;
  family: string;
  familyOptions: Record<FamilySituation, string>;
  family1NeedsChild: string;
  children: string;
  childrenUnder3: string;
  childrenWhole: string;
  disability: string;
  disabilityOptions: Record<Disability, string>;
  contract: string;
  contractOptions: Record<Contract, string>;
  more: string;
  mobility: string;
  housingLoan: string;
  results: string;
  netPayment: (n: 12 | 14) => string;
  extraPayment: string;
  netAnnual: string;
  grossAnnual: string;
  ss: string;
  irpf: string;
  irpfRate: string;
  effective: string;
  ssLines: Record<"commonContingencies" | "unemployment" | "vocationalTraining" | "intergenerationalEquity" | "solidarity", string>;
  exempt: string;
  limited: string;
  minimumRate: string;
  ceuta: string;
  capped: string;
  belowMinimum: string;
  /** The SMI deduction note (DA 61.ª LIRPF): `full` up to 17,094 €, otherwise the phase-out. */
  smiNote: (f: SmiNoteFigures) => string;
  /** From 1 Jan 2027 (rules-2027.ts): what the calculator applies, in place of `intro`. */
  intro2027: string;
  /** From 1 Jan 2027: the withholding already takes the deduction off (RIRPF art. 85.3). */
  smiNote2027: (f: { reduction: string; full: string; upTo: string; end: string }) => string;
  foral: string;
  foralLinks: string;
  /** The special regime for posted workers (art. 93 LIRPF): the select and the side-by-side result. */
  regime: string;
  regimeOptions: Record<"standard" | "special", string>;
  compareTitle: string;
  compareCols: readonly [string, string, string];
  taxRow: string;
  differenceMore: (amount: string) => string;
  differenceLess: (amount: string) => string;
  differenceEqual: string;
  specialAssumptionsTitle: string;
  specialAssumptions: (f: SpecialFigures) => string[];
  specialAbove: (f: SpecialFigures) => string;
  specialMore: string;
  share: string;
  disclaimer: string;
}

/** The special regime's figures, formatted for the locale (from special-regime.ts). */
export interface SpecialFigures {
  rate: string;
  top: string;
  threshold: string;
  months: number;
  years: number;
}

export function specialFigures(locale: NetLocale): SpecialFigures {
  const S = SPECIAL_REGIME;
  return { rate: percent(S.rate, locale, 0), top: percent(S.topRate, locale, 0), threshold: money(S.threshold, locale, 0), months: S.optionMonths, years: S.followingYears + 1 };
}

export const CALC_COPY: Record<NetLocale, CalculatorCopy> = {
  es: {
    title: "Calcula tu sueldo neto",
    intro: "Escribe tu sueldo bruto anual y tu situación: el cálculo aplica las cotizaciones de 2026 y el algoritmo de retención de la Agencia Tributaria.",
    intro2027:
      "Escribe tu sueldo bruto anual y tu situación. Desde el 1 de enero de 2027 el cálculo aplica lo ya oficial para 2027 (el MEI y la deducción por rendimientos del trabajo en la retención); las bases y tipos de cotización y el algoritmo de retención de 2027 aún no se han publicado, y se usan los de 2026 (lo explica el aviso de debajo).",
    smiNote2027: (f) =>
      `La retención ya descuenta ${f.reduction} de la deducción por rendimientos del trabajo: desde 2027 la nómina la aplica (art. 85.3 del Reglamento del IRPF, Real Decreto-ley 38/2026): ${f.full} al año con un bruto de hasta ${f.upTo}, que baja hasta desaparecer en ${f.end}.`,
    noscript: "Sin JavaScript ves el ejemplo de 30.000 € en Cataluña y la tabla de sueldos de abajo; para tu caso hace falta activarlo.",
    gross: "Sueldo bruto anual",
    grossHint: "Todo lo que cobras al año antes de impuestos, pagas extra incluidas.",
    payments: "Número de pagas",
    paymentsOption: (n) => (n === 14 ? "14 pagas (12 + 2 extra)" : "12 pagas (extras prorrateadas)"),
    region: "Dónde vives",
    age: "Edad a 31 de diciembre de 2026",
    ageOptions: { under65: "Menos de 65 años", "65to74": "De 65 a 74 años", "75plus": "75 años o más" },
    family: "Situación familiar (modelo 145)",
    familyOptions: {
      1: "1. Soltero, viudo, divorciado o separado, con hijos menores que viven solo contigo",
      2: "2. Casado, y tu cónyuge no gana más de 1.500 € al año",
      3: "3. Cualquier otra situación (soltero sin hijos, casado con cónyuge que trabaja…)",
    },
    family1NeedsChild: "La situación 1 exige al menos un hijo: sin hijos se calcula como situación 3.",
    children: "Hijos menores de 25 que viven contigo",
    childrenUnder3: "De ellos, nacidos en 2024 o después",
    childrenWhole: "Solo yo tengo derecho al mínimo por estos hijos (se computan por entero, no por mitad)",
    disability: "Discapacidad reconocida",
    disabilityOptions: { none: "Ninguna", "33": "Del 33 % al 64 %", "33mobility": "Del 33 % al 64 %, con ayuda de terceros o movilidad reducida", "65": "Del 65 % o más" },
    contract: "Tipo de contrato",
    contractOptions: { "open-ended": "Indefinido (también fijo discontinuo)", "fixed-term": "Temporal de un año o más", short: "Temporal de menos de un año" },
    more: "Otras circunstancias",
    mobility: "Me he mudado de municipio por este empleo (movilidad geográfica)",
    housingLoan: "Pago una hipoteca de vivienda habitual anterior a 2013 con deducción (y gano menos de {housing})",
    results: "Resultado",
    netPayment: (n) => (n === 14 ? "Neto en cada una de las 12 nóminas ordinarias" : "Neto al mes"),
    extraPayment: "Neto en cada paga extra (junio y diciembre)",
    netAnnual: "Neto al año",
    grossAnnual: "Bruto al año",
    ss: "Seguridad Social (tu parte)",
    irpf: "Retención de IRPF",
    irpfRate: "Tipo de retención",
    effective: "Lo que se va en total",
    ssLines: {
      commonContingencies: "Contingencias comunes",
      unemployment: "Desempleo",
      vocationalTraining: "Formación profesional",
      intergenerationalEquity: "Mecanismo de equidad intergeneracional (MEI)",
      solidarity: "Cotización de solidaridad",
    },
    exempt: "Con este sueldo y esta situación no hay retención: estás por debajo del límite del artículo 81 del Reglamento del IRPF.",
    limited: "Se aplica el límite del 43 %: la retención no puede pasar del 43 % de lo que cobras por encima del mínimo exento.",
    minimumRate: "Contrato de menos de un año: la retención mínima es del 2 % (0,80 % en Ceuta, Melilla y La Palma).",
    ceuta: "Residente en Ceuta, Melilla o La Palma con ingresos obtenidos allí: la retención se reduce un 60 %. En La Palma, desde el 10 de septiembre de 2026 (Real Decreto-ley 23/2026).",
    capped: "Tu sueldo supera la base máxima de cotización: cotizas por {max} al mes, más la cotización de solidaridad sobre el exceso.",
    belowMinimum: "Por debajo de la base mínima de cotización de jornada completa ({min} al mes): solo es posible a tiempo parcial, y el cálculo usa tu sueldo real.",
    smiNote: (f) =>
      f.full
        ? `La retención puede ser mayor que el IRPF final. Con la deducción de la disposición adicional 61.ª de la Ley del IRPF (Real Decreto-ley 5/2026, art. 28), quien gana hasta ${f.upTo} brutos al año (el SMI) por un trabajo asalariado no debería pagar IRPF: la nómina no la aplica, pero la declaración de la Renta ${f.year} resta hasta ${f.ded}. Si presentas la Renta, Hacienda puede devolverte hasta los ${f.ret} retenidos; la cifra exacta depende de la escala de tu comunidad. Requisito: no tener otras rentas no exentas de más de ${f.other}.`
        : `La retención puede ser mayor que el IRPF final. La deducción de la disposición adicional 61.ª de la Ley del IRPF (Real Decreto-ley 5/2026, art. 28) no se aplica en la nómina, sino en la Renta ${f.year}: con ${f.gross} es de ${f.ded} (${f.max} hasta ${f.upTo}, menos el 20 % de lo que pase de esa cifra, y nada desde ${f.end}), sin superar tu cuota del impuesto. Lo que te devuelvan de los ${f.ret} retenidos depende de la escala de tu comunidad: esta calculadora no lo estima. Requisito: no tener otras rentas no exentas de más de ${f.other}.`,
    foral: "Navarra y el País Vasco tienen su propio IRPF y sus propias tablas de retención, que esta calculadora no incluye. Consulta la Hacienda Foral:",
    foralLinks: "Tablas y simuladores oficiales",
    regime: "Régimen del IRPF",
    regimeOptions: { standard: "General (retención de IRPF)", special: "Régimen especial de trabajadores desplazados (ley Beckham)" },
    compareTitle: "Régimen general y régimen especial, lado a lado",
    compareCols: ["", "Régimen general", "Régimen especial"],
    taxRow: "IRPF",
    differenceMore: (x) => `Con el régimen especial te quedan ${x} más al año.`,
    differenceLess: (x) => `Con el régimen especial te quedarían ${x} menos al año: con este sueldo y esta situación, el régimen general retiene menos.`,
    differenceEqual: "Con este sueldo los dos regímenes dejan el mismo neto.",
    specialAssumptionsTitle: "Qué supone el cálculo del régimen especial",
    specialAssumptions: (f) => [
      `Has optado por el régimen con el modelo 149 y has dado a tu empresa el documento de la Agencia Tributaria: no es automático. El plazo es de ${f.months} meses desde la fecha de alta en la Seguridad Social.`,
      `Todo lo que cobras es sueldo de una sola empresa. Impuesto: el ${f.rate} del bruto hasta ${f.threshold} y el ${f.top} de lo que pase de esa cifra (art. 93 de la Ley del IRPF). Del bruto no se resta nada: ni mínimo por familia, edad o discapacidad ni las cotizaciones.`,
      "Seguridad Social: las mismas cotizaciones que en el régimen general, como cualquier trabajador de alta en la Seguridad Social española. Si mantienes la de tu país de origen, el cálculo no es para tu caso.",
      "La columna general es la retención de la nómina: el IRPF final se calcula en la Renta con la escala de tu comunidad. La especial ya es el impuesto final sobre el sueldo (modelo 151), igual en toda España.",
      "No incluye otras rentas (ahorro, alquileres, ingresos del extranjero) ni la deducción por impuestos pagados fuera.",
    ],
    specialAbove: (f) => `Por encima de ${f.threshold}, el ${f.top} solo se aplica cuando la empresa ya te ha pagado ${f.threshold} en el año: el neto de cada nómina es la media del año.`,
    specialMore: "Quién puede acogerse y cómo",
    share: "El enlace de la página guarda tus datos: puedes copiarlo y compartirlo.",
    disclaimer: "Es una estimación de la retención y de las cotizaciones, no el impuesto final: lo que pagas de IRPF se decide en la declaración de la Renta, con la escala de tu comunidad y tus deducciones. Tu empresa puede aplicar un convenio, pluses o conceptos que cambian la nómina.",
  },
  ca: {
    title: "Calcula el teu sou net",
    intro: "Escriu el teu sou brut anual i la teva situació: el càlcul aplica les cotitzacions del 2026 i l'algoritme de retenció de l'Agència Tributària.",
    intro2027:
      "Escriu el teu sou brut anual i la teva situació. Des de l'1 de gener de 2027 el càlcul aplica el que ja és oficial per al 2027 (l'MEI i la deducció per rendiments del treball a la retenció); les bases i els tipus de cotització i l'algorisme de retenció del 2027 encara no s'han publicat, i s'usen els del 2026 (ho explica l'avís de sota).",
    smiNote2027: (f) =>
      `La retenció ja descompta ${f.reduction} de la deducció per rendiments del treball: des del 2027 la nòmina l'aplica (art. 85.3 del Reglament de l'IRPF, Reial decret llei 38/2026): ${f.full} l'any amb un brut de fins a ${f.upTo}, que baixa fins a desaparèixer a ${f.end}.`,
    noscript: "Sense JavaScript veus l'exemple de 30.000 € a Catalunya i la taula de sous de sota; per al teu cas cal activar-lo.",
    gross: "Sou brut anual",
    grossHint: "Tot el que cobres a l'any abans d'impostos, pagues extra incloses.",
    payments: "Nombre de pagues",
    paymentsOption: (n) => (n === 14 ? "14 pagues (12 + 2 extra)" : "12 pagues (extres prorratejades)"),
    region: "On vius",
    age: "Edat a 31 de desembre de 2026",
    ageOptions: { under65: "Menys de 65 anys", "65to74": "De 65 a 74 anys", "75plus": "75 anys o més" },
    family: "Situació familiar (model 145)",
    familyOptions: {
      1: "1. Solter, vidu, divorciat o separat, amb fills menors que viuen només amb tu",
      2: "2. Casat, i el teu cònjuge no guanya més de 1.500 € l'any",
      3: "3. Qualsevol altra situació (solter sense fills, casat amb cònjuge que treballa…)",
    },
    family1NeedsChild: "La situació 1 demana com a mínim un fill: sense fills es calcula com a situació 3.",
    children: "Fills menors de 25 anys que viuen amb tu",
    childrenUnder3: "D'aquests, nascuts el 2024 o després",
    childrenWhole: "Només jo tinc dret al mínim per aquests fills (es computen sencers, no per meitat)",
    disability: "Discapacitat reconeguda",
    disabilityOptions: { none: "Cap", "33": "Del 33 % al 64 %", "33mobility": "Del 33 % al 64 %, amb ajuda de terceres persones o mobilitat reduïda", "65": "Del 65 % o més" },
    contract: "Tipus de contracte",
    contractOptions: { "open-ended": "Indefinit (també fix discontinu)", "fixed-term": "Temporal d'un any o més", short: "Temporal de menys d'un any" },
    more: "Altres circumstàncies",
    mobility: "M'he traslladat de municipi per aquesta feina (mobilitat geogràfica)",
    housingLoan: "Pago una hipoteca d'habitatge habitual anterior al 2013 amb deducció (i guanyo menys de {housing})",
    results: "Resultat",
    netPayment: (n) => (n === 14 ? "Net a cadascuna de les 12 nòmines ordinàries" : "Net al mes"),
    extraPayment: "Net a cada paga extra (juny i desembre)",
    netAnnual: "Net a l'any",
    grossAnnual: "Brut a l'any",
    ss: "Seguretat Social (la teva part)",
    irpf: "Retenció d'IRPF",
    irpfRate: "Tipus de retenció",
    effective: "El que se'n va en total",
    ssLines: {
      commonContingencies: "Contingències comunes",
      unemployment: "Atur",
      vocationalTraining: "Formació professional",
      intergenerationalEquity: "Mecanisme d'equitat intergeneracional (MEI)",
      solidarity: "Cotització de solidaritat",
    },
    exempt: "Amb aquest sou i aquesta situació no hi ha retenció: estàs per sota del límit de l'article 81 del Reglament de l'IRPF.",
    limited: "S'aplica el límit del 43 %: la retenció no pot superar el 43 % del que cobres per sobre del mínim exempt.",
    minimumRate: "Contracte de menys d'un any: la retenció mínima és del 2 % (0,80 % a Ceuta, Melilla i La Palma).",
    ceuta: "Resident a Ceuta, Melilla o La Palma amb ingressos obtinguts allà: la retenció es redueix un 60 %. A La Palma, des del 10 de setembre de 2026 (Reial decret llei 23/2026).",
    capped: "El teu sou supera la base màxima de cotització: cotitzes per {max} al mes, més la cotització de solidaritat sobre l'excés.",
    belowMinimum: "Per sota de la base mínima de cotització de jornada completa ({min} al mes): només és possible a temps parcial, i el càlcul fa servir el teu sou real.",
    smiNote: (f) =>
      f.full
        ? `La retenció pot ser més alta que l'IRPF final. Amb la deducció de la disposició addicional 61a de la Llei de l'IRPF (Reial decret llei 5/2026, art. 28), qui guanya fins a ${f.upTo} bruts l'any (l'SMI) per una feina assalariada no hauria de pagar IRPF: la nòmina no l'aplica, però la declaració de la renda ${f.year} resta fins a ${f.ded}. Si presentes la renda, Hisenda et pot retornar fins als ${f.ret} retinguts; la xifra exacta depèn de l'escala de la teva comunitat. Requisit: no tenir altres rendes no exemptes de més de ${f.other}.`
        : `La retenció pot ser més alta que l'IRPF final. La deducció de la disposició addicional 61a de la Llei de l'IRPF (Reial decret llei 5/2026, art. 28) no s'aplica a la nòmina, sinó a la renda ${f.year}: amb ${f.gross} és de ${f.ded} (${f.max} fins a ${f.upTo}, menys el 20 % del que passi d'aquesta xifra, i res des de ${f.end}), sense superar la teva quota de l'impost. El que et retornin dels ${f.ret} retinguts depèn de l'escala de la teva comunitat: aquesta calculadora no ho estima. Requisit: no tenir altres rendes no exemptes de més de ${f.other}.`,
    foral: "Navarra i el País Basc tenen el seu propi IRPF i les seves taules de retenció, que aquesta calculadora no inclou. Consulta la Hisenda Foral:",
    foralLinks: "Taules i simuladors oficials",
    regime: "Règim de l'IRPF",
    regimeOptions: { standard: "General (retenció d'IRPF)", special: "Règim especial de treballadors desplaçats (llei Beckham)" },
    compareTitle: "Règim general i règim especial, l'un al costat de l'altre",
    compareCols: ["", "Règim general", "Règim especial"],
    taxRow: "IRPF",
    differenceMore: (x) => `Amb el règim especial et queden ${x} més l'any.`,
    differenceLess: (x) => `Amb el règim especial et quedarien ${x} menys l'any: amb aquest sou i aquesta situació, el règim general reté menys.`,
    differenceEqual: "Amb aquest sou els dos règims deixen el mateix net.",
    specialAssumptionsTitle: "Què suposa el càlcul del règim especial",
    specialAssumptions: (f) => [
      `Has optat pel règim amb el model 149 i has donat a la teva empresa el document de l'Agència Tributària: no és automàtic. El termini és de ${f.months} mesos des de la data d'alta a la Seguretat Social.`,
      `Tot el que cobres és sou d'una sola empresa. Impost: el ${f.rate} del brut fins a ${f.threshold} i el ${f.top} del que passi d'aquesta xifra (art. 93 de la Llei de l'IRPF). Del brut no es resta res: ni mínim per família, edat o discapacitat ni les cotitzacions.`,
      "Seguretat Social: les mateixes cotitzacions que al règim general, com qualsevol treballador d'alta a la Seguretat Social espanyola. Si mantens la del teu país d'origen, el càlcul no és per al teu cas.",
      "La columna general és la retenció de la nòmina: l'IRPF final es calcula a la renda amb l'escala de la teva comunitat. L'especial ja és l'impost final sobre el sou (model 151), igual a tot Espanya.",
      "No inclou altres rendes (estalvi, lloguers, ingressos de l'estranger) ni la deducció per impostos pagats fora.",
    ],
    specialAbove: (f) => `Per sobre de ${f.threshold}, el ${f.top} només s'aplica quan l'empresa ja t'ha pagat ${f.threshold} a l'any: el net de cada nòmina és la mitjana de l'any.`,
    specialMore: "Qui s'hi pot acollir i com",
    share: "L'enllaç de la pàgina guarda les teves dades: el pots copiar i compartir.",
    disclaimer: "És una estimació de la retenció i de les cotitzacions, no l'impost final: el que pagues d'IRPF es decideix a la declaració de la renda, amb l'escala de la teva comunitat i les teves deduccions. La teva empresa pot aplicar un conveni, plusos o conceptes que canvien la nòmina.",
  },
  en: {
    title: "Work out your net salary",
    intro: "Enter your gross annual salary and your situation: the result applies the 2026 Social Security contributions and the Spanish Tax Agency's withholding algorithm.",
    intro2027:
      "Enter your gross annual salary and your situation. From 1 January 2027 the result applies what is already official for 2027 (the MEI and the earned-income deduction in withholding); the 2027 contribution bases and rates and the 2027 withholding algorithm are not published yet, so the 2026 ones are used (the notice below explains).",
    smiNote2027: (f) =>
      `Withholding already takes off ${f.reduction} of the earned-income deduction: from 2027 payroll applies it (art. 85.3 of the IRPF Regulation, Royal Decree-law 38/2026): ${f.full} a year on gross pay up to ${f.upTo}, tapering to nothing at ${f.end}.`,
    noscript: "Without JavaScript you see the €30,000 Catalonia example and the salary table below; your own case needs it switched on.",
    gross: "Gross annual salary",
    grossHint: "Everything you earn in a year before tax, extra payments included.",
    payments: "Number of payments",
    paymentsOption: (n) => (n === 14 ? "14 payments (12 + 2 extra)" : "12 payments (extras spread over the year)"),
    region: "Where you live",
    age: "Age on 31 December 2026",
    ageOptions: { under65: "Under 65", "65to74": "65 to 74", "75plus": "75 or over" },
    family: "Family situation (form 145)",
    familyOptions: {
      1: "1. Single, widowed, divorced or separated, with under-age children living only with you",
      2: "2. Married, and your spouse earns no more than €1,500 a year",
      3: "3. Any other situation (single without children, married to a working spouse…)",
    },
    family1NeedsChild: "Situation 1 needs at least one child: without children it is worked out as situation 3.",
    children: "Children under 25 living with you",
    childrenUnder3: "Of them, born in 2024 or later",
    childrenWhole: "Only I claim the allowance for these children (counted in full, not by half)",
    disability: "Recognised disability",
    disabilityOptions: { none: "None", "33": "33% to 64%", "33mobility": "33% to 64%, needing help or with reduced mobility", "65": "65% or more" },
    contract: "Contract type",
    contractOptions: { "open-ended": "Open-ended (also fijo discontinuo)", "fixed-term": "Fixed-term, one year or more", short: "Fixed-term, under one year" },
    more: "Other circumstances",
    mobility: "I moved to another town for this job (geographic mobility)",
    housingLoan: "I pay a pre-2013 mortgage on my main home with the deduction (and earn under {housing})",
    results: "Result",
    netPayment: (n) => (n === 14 ? "Net in each of the 12 ordinary payslips" : "Net per month"),
    extraPayment: "Net in each extra payment (June and December)",
    netAnnual: "Net per year",
    grossAnnual: "Gross per year",
    ss: "Social Security (your share)",
    irpf: "IRPF withholding",
    irpfRate: "Withholding rate",
    effective: "Total taken off",
    ssLines: {
      commonContingencies: "Common contingencies",
      unemployment: "Unemployment",
      vocationalTraining: "Vocational training",
      intergenerationalEquity: "Intergenerational equity mechanism (MEI)",
      solidarity: "Solidarity contribution",
    },
    exempt: "With this salary and situation there is no withholding: you are under the limit of article 81 of the IRPF Regulation.",
    limited: "The 43% cap applies: withholding cannot exceed 43% of what you earn above the exempt minimum.",
    minimumRate: "Contract under one year: the minimum withholding is 2% (0.80% in Ceuta, Melilla and La Palma).",
    ceuta: "Resident in Ceuta, Melilla or La Palma with income earned there: withholding is cut by 60%. In La Palma, from 10 September 2026 (Royal Decree-law 23/2026).",
    capped: "Your salary is above the maximum contribution base: you contribute on {max} a month, plus the solidarity contribution on the excess.",
    belowMinimum: "Below the full-time minimum contribution base ({min} a month): only possible part-time, and the result uses your actual pay.",
    smiNote: (f) =>
      f.full
        ? `Withholding may be more than your final income tax. Under the deduction in additional provision 61 of the IRPF Law (Royal Decree-law 5/2026, art. 28), employees earning up to ${f.upTo} gross a year (the minimum wage) should pay no IRPF: payroll does not apply it, but the ${f.year} annual return (Renta) takes off up to ${f.ded}. If you file the return, the Tax Agency can refund up to the ${f.ret} withheld; the exact figure depends on your region's scale. Condition: no other non-exempt income above ${f.other}.`
        : `Withholding may be more than your final income tax. The deduction in additional provision 61 of the IRPF Law (Royal Decree-law 5/2026, art. 28) is not applied on the payslip but in the ${f.year} annual return (Renta): on ${f.gross} it is ${f.ded} (${f.max} up to ${f.upTo}, minus 20% of the pay above that, nothing from ${f.end}), never more than your tax due. How much of the ${f.ret} withheld comes back depends on your region's scale: this calculator does not estimate it. Condition: no other non-exempt income above ${f.other}.`,
    foral: "Navarre and the Basque Country have their own income tax and withholding tables, which this calculator does not cover. See the regional tax office:",
    foralLinks: "Official tables and simulators",
    regime: "Income tax regime",
    regimeOptions: { standard: "Standard (IRPF withholding)", special: "Special regime for posted workers (Beckham law)" },
    compareTitle: "Standard and special regime side by side",
    compareCols: ["", "Standard regime", "Special regime"],
    taxRow: "Income tax",
    differenceMore: (x) => `With the special regime you keep ${x} more a year.`,
    differenceLess: (x) => `With the special regime you would keep ${x} less a year: on this salary and situation, standard withholding is lower.`,
    differenceEqual: "On this salary both regimes leave the same net pay.",
    specialAssumptionsTitle: "What the special-regime figure assumes",
    specialAssumptions: (f) => [
      `You have opted in with modelo 149 and given your employer the Tax Agency's certificate: it is not automatic. The deadline is ${f.months} months from your Social Security registration date.`,
      `All your income is pay from one employer. Tax: ${f.rate} of gross pay up to ${f.threshold} and ${f.top} above it (article 93 of the IRPF Law). Nothing comes off the gross: no family, age or disability allowance and no deduction for Social Security.`,
      "Social Security: the same contributions as under the standard regime, as for any worker registered with Spanish Social Security. If you keep your home country's Social Security, this figure is not for you.",
      "The standard column is payslip withholding: the final IRPF is settled in the annual return with your region's scale. The special column is already the final tax on the pay (modelo 151), the same everywhere in Spain.",
      "Other income (savings, rent, foreign income) and the credit for tax paid abroad are not included.",
    ],
    specialAbove: (f) => `Above ${f.threshold}, the ${f.top} rate only applies once your employer has paid you ${f.threshold} in the year: per-payslip figures are the year's average.`,
    specialMore: "Who can opt in and how",
    share: "The page link keeps your figures: you can copy and share it.",
    disclaimer: "This estimates withholding and contributions, not your final tax: what you owe in IRPF is settled in the annual return (Renta), with your region's scale and your deductions. Your employer may apply a collective agreement, bonuses or items that change the payslip.",
  },
};

export interface SmiNoteFigures {
  full: boolean;
  gross: string;
  ret: string;
  ded: string;
  max: string;
  upTo: string;
  end: string;
  other: string;
  year: number;
}

/** The SMI deduction note for a result, or null when it does not apply (from 20,048.45 €, nothing withheld, foral). */
export function smiDeductionNote(r: SalaryResult, locale: NetLocale): string | null {
  if (!r.smiDeduction.applies) return null;
  const d = SMI_DEDUCTION;
  return CALC_COPY[locale].smiNote({
    full: r.smiDeduction.full,
    gross: money(r.input.gross, locale),
    ret: money(r.irpf.annual, locale),
    ded: money(r.smiDeduction.deduction, locale),
    max: money(d.full, locale),
    upTo: money(d.fullUpTo, locale, 0),
    end: money(d.endBelow, locale),
    other: money(d.otherIncomeMax, locale, 0),
    year: d.returnYear,
  });
}

/** From 2027: the note on the deduction the withholding already applies (RIRPF art. 85.3), or null when it took nothing off. */
export function smiWithholdingNote(r: SalaryResult, locale: NetLocale): string | null {
  if (r.rulesYear !== 2027 || !(r.irpf.smiReduction > 0)) return null;
  const d = SMI_DEDUCTION_2027;
  return CALC_COPY[locale].smiNote2027({ reduction: money(r.irpf.smiReduction, locale), full: money(d.full, locale), upTo: money(d.fullUpTo, locale, 0), end: money(d.endBelow, locale) });
}

/** The calculator's age label for the rules year ("Edad a 31 de diciembre de 2027" from 2027). */
export function ageLabel(locale: NetLocale, year: number): string {
  return CALC_COPY[locale].age.replace("2026", String(year));
}

/** Puts the order's and the algorithm's figures into a sentence: {max}, {min}, {housing}. */
export function fillFigures(text: string, locale: NetLocale): string {
  return text
    .replace("{max}", money(SOCIAL_SECURITY.maxBaseMonthly, locale))
    .replace("{min}", money(SOCIAL_SECURITY.minBaseMonthly, locale))
    .replace("{housing}", money(IRPF.housingPayUnder, locale));
}

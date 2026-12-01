import { euros, inRegion, netSalaryLink, type WageLocale } from "./copy";
import { SALARY_SNAPSHOT } from "./data";
import { find, finderData } from "./engine";
import type { RegionId, SalarySnapshot } from "./ine";

/**
 * The worked example on "Salario medio en España" (PLA-10K 6.4, 1 Dec 2026:
 * "under each result, a worked example"): one gross yearly salary placed,
 * step by step, in the EPA's national wage deciles and against the EAES
 * median and mean of Catalonia and of Spain. Catalonia because the ca
 * page's top query is "salari mitjà catalunya 2026" (GSC 4 Nov-1 Dec 2026);
 * Spain because the es and en pages' are "sueldo medio en España 2026" /
 * "average salary in spain".
 *
 * Only the example salary is typed here (the finder's default, 30.000 €);
 * every other figure is the committed INE snapshot's, through the finder's
 * own engine. Pure over a snapshot, so the tests run it on the committed one.
 */

export const EXAMPLE_SALARY = 30_000;
export const EXAMPLE_REGION: Exclude<RegionId, "es"> = "cataluna";

const L = <T>(locale: WageLocale, v: Record<WageLocale, T>): T => v[locale];

/** a − b in exact cents. */
const diff = (a: number, b: number) => (Math.round(a * 100) - Math.round(b * 100)) / 100;

export interface WageExampleFigures {
  salary: number;
  region: Exclude<RegionId, "es">;
  epaYear: number;
  eaesYear: number;
  monthly: number;
  decile: number;
  decileFrom: number | null;
  decileTo: number | null;
  /** The share of the region's workers earning less lies between these (EAES percentiles). */
  band: { from: number; to: number } | null;
  regional: { mean: number; median: number };
  spain: { mean: number; median: number };
}

export function wageExampleFigures(s: SalarySnapshot = SALARY_SNAPSHOT, salary = EXAMPLE_SALARY, region: Exclude<RegionId, "es"> = EXAMPLE_REGION): WageExampleFigures | null {
  const data = finderData(s);
  const r = find({ region, sex: "both", age: "all", sector: "all", occupation: "all", salary }, data);
  const es = s.eaes.dist.es.both;
  if (!r.position || !r.dist.mean || !r.dist.median || !es.mean || !es.median) return null;
  return {
    salary,
    region,
    epaYear: s.epa.year,
    eaesYear: s.eaes.year,
    monthly: r.position.monthly,
    decile: r.position.decile,
    decileFrom: r.position.decileFrom,
    decileTo: r.position.decileTo,
    band: r.position.band ? { from: r.position.band.from, to: r.position.band.to } : null,
    regional: { mean: r.dist.mean.v, median: r.dist.median.v },
    spain: { mean: es.mean.v, median: es.median.v },
  };
}

export interface WageExample {
  heading: string;
  steps: string[];
  netLink: { href: string; text: string };
}

export function wageExample(locale: WageLocale, s: SalarySnapshot = SALARY_SNAPSHOT, salary = EXAMPLE_SALARY, region: Exclude<RegionId, "es"> = EXAMPLE_REGION): WageExample | null {
  const f = wageExampleFigures(s, salary, region);
  if (!f) return null;
  const M = (n: number, d = 2) => euros(n, locale, d);
  const S = M(f.salary, Number.isInteger(f.salary) ? 0 : 2);
  const inR = inRegion(region, locale);
  /** "2.867,07 € por encima de la mediana" / "1.730,05 € por debajo de la media". */
  const vs = (value: number, what: Record<WageLocale, string>) => {
    const d = diff(f.salary, value);
    if (d === 0) return L(locale, { es: `igual a ${what.es}`, ca: `igual a ${what.ca}`, en: `equal to ${what.en}` });
    const a = M(Math.abs(d));
    return d > 0
      ? L(locale, { es: `${a} por encima de ${what.es}`, ca: `${a} per sobre de ${what.ca}`, en: `${a} above ${what.en}` })
      : L(locale, { es: `${a} por debajo de ${what.es}`, ca: `${a} per sota de ${what.ca}`, en: `${a} below ${what.en}` });
  };
  const mean = { es: "la media", ca: "la mitjana", en: "the mean" };
  const median = { es: "la mediana", ca: "la mediana", en: "the median" };
  const d = f.decile;
  const range = (from: number | null, to: number | null) =>
    L(locale, {
      es: from !== null && to !== null ? `de ${M(from, 1)} a menos de ${M(to, 1)} al mes` : from !== null ? `${M(from, 1)} al mes o más` : to !== null ? `menos de ${M(to, 1)} al mes` : "",
      ca: from !== null && to !== null ? `de ${M(from, 1)} a menys de ${M(to, 1)} al mes` : from !== null ? `${M(from, 1)} al mes o més` : to !== null ? `menys de ${M(to, 1)} al mes` : "",
      en: from !== null && to !== null ? `from ${M(from, 1)} to under ${M(to, 1)} a month` : from !== null ? `${M(from, 1)} a month or more` : to !== null ? `under ${M(to, 1)} a month` : "",
    });
  const share = (from: number, to: number) =>
    from === 0
      ? L(locale, { es: "menos del 10 %", ca: "menys del 10 %", en: "fewer than 10%" })
      : to === 100
        ? L(locale, { es: "más del 90 %", ca: "més del 90 %", en: "more than 90%" })
        : L(locale, { es: `entre el ${from} % y el ${to} %`, ca: `entre el ${from} % i el ${to} %`, en: `between ${from}% and ${to}%` });
  const decileShare = share((d - 1) * 10, d * 10);
  const dRange = range(f.decileFrom, f.decileTo);

  const steps = L(locale, {
    es: [
      `Al mes: ${S} ÷ 12 = ${M(f.monthly, 1)} brutos (la EPA reparte las pagas extra entre los doce meses).`,
      `Deciles de la EPA de ${f.epaYear} (todos los asalariados de España): ${M(f.monthly, 1)} cae en el decil ${d}${dRange ? `, ${dRange}` : ""}. Gana menos ${decileShare} de los asalariados.`,
      `Encuesta salarial del INE de ${f.eaesYear} ${inR}: mediana ${M(f.regional.median)} y media ${M(f.regional.mean)}. ${S} queda ${vs(f.regional.median, median)} y ${vs(f.regional.mean, mean)}${f.band ? `: gana menos ${share(f.band.from, f.band.to)} de los trabajadores ${inR}` : ""}.`,
      `En el conjunto de España (mediana ${M(f.spain.median)}, media ${M(f.spain.mean)}), ${S} queda ${vs(f.spain.median, median)} y ${vs(f.spain.mean, mean)}.`,
    ],
    ca: [
      `Al mes: ${S} ÷ 12 = ${M(f.monthly, 1)} bruts (l'EPA reparteix les pagues extres entre els dotze mesos).`,
      `Decils de l'EPA del ${f.epaYear} (tots els assalariats d'Espanya): ${M(f.monthly, 1)} cau al decil ${d}${dRange ? `, ${dRange}` : ""}. Guanya menys ${decileShare} dels assalariats.`,
      `Enquesta salarial de l'INE del ${f.eaesYear} ${inR}: mediana ${M(f.regional.median)} i mitjana ${M(f.regional.mean)}. ${S} queda ${vs(f.regional.median, median)} i ${vs(f.regional.mean, mean)}${f.band ? `: guanya menys ${share(f.band.from, f.band.to)} dels treballadors ${inR}` : ""}.`,
      `Al conjunt d'Espanya (mediana ${M(f.spain.median)}, mitjana ${M(f.spain.mean)}), ${S} queda ${vs(f.spain.median, median)} i ${vs(f.spain.mean, mean)}.`,
    ],
    en: [
      `Per month: ${S} ÷ 12 = ${M(f.monthly, 1)} gross (the EPA spreads the extra payments over the twelve months).`,
      `EPA wage deciles for ${f.epaYear} (all employees in Spain): ${M(f.monthly, 1)} falls in decile ${d}${dRange ? `, ${dRange}` : ""}. ${decileShare.charAt(0).toUpperCase() + decileShare.slice(1)} of employees earn less.`,
      `INE wage survey for ${f.eaesYear} ${inR}: median ${M(f.regional.median)}, mean ${M(f.regional.mean)}. ${S} is ${vs(f.regional.median, median)} and ${vs(f.regional.mean, mean)}${f.band ? `: ${share(f.band.from, f.band.to)} of workers ${inR} earn less` : ""}.`,
      `For Spain as a whole (median ${M(f.spain.median)}, mean ${M(f.spain.mean)}), ${S} is ${vs(f.spain.median, median)} and ${vs(f.spain.mean, mean)}.`,
    ],
  });

  return {
    heading: L(locale, {
      es: `Ejemplo: un sueldo de ${S} brutos al año ${inR}`,
      ca: `Exemple: un sou de ${S} bruts l'any ${inR}`,
      en: `Example: a gross salary of ${S} a year ${inR}`,
    }),
    steps,
    netLink: {
      href: netSalaryLink(locale, f.salary, region),
      text: L(locale, { es: `Calcula el neto de ${S} brutos ${inR}`, ca: `Calcula el net de ${S} bruts ${inR}`, en: `Work out the net pay on ${S} gross ${inR}` }),
    },
  };
}

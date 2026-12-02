import { elDay } from "@/lib/programmatic/rent-update/copy";

import type { EpLocale } from "./copy";
import { EXTRA_PAY_YEAR } from "./rules";

/**
 * "¿Cuándo se cobra la paga extra de Navidad?" on the first screen of the
 * extra pay calculator (26 Nov 2026): GSC 29 Oct-25 Nov shows the Catalan
 * page reached by "quan es cobra la paga extra de nadal" (22 impr, pos 6.6),
 * "… generalitat" (13, 7.8), "quan es cobra la paga de nadal" (10, 5.3) and
 * "quan es cobra la paga doble de nadal" (9, 6.1). One line per group, each
 * from its official text: employees (ET art. 31, already quoted on the page),
 * State civil servants (Ley 33/1987 art. 33, read 26 Nov 2026 on the BOE
 * consolidated text BOE-A-1987-28404, fixture
 * tests/fixtures/boe-ley33-1987-art33-20261126.txt) and contributory
 * pensioners (LGSS art. 46, QUOTE.lgss46). Regional and local civil servants
 * (Generalitat included) are left out: no official text for their December
 * payment was read, so nothing is said about them.
 *
 * 2 Dec 2026 (worker 26B): the Generalitat's own staff added. GSC 5 Nov-1 Dec,
 * Catalan page: "quan es cobra la paga extra de nadal generalitat" 22 impr at
 * 8.1. Read on GENERALITAT_READ_ON with curl + pdftotext on the DOGC PDF
 * (núm. 9706, 13.7.2026; fixture tests/fixtures/dogc-llei10-2026-art27-20261202.txt):
 * Llei 10/2026, de pressupostos de la Generalitat per al 2026, art. 27.1.b
 * (LLEI10_ART27, verbatim, Catalan) and 27.1.c (the period: «comprèn els sis
 * mesos immediatament anteriors als mesos de juny i desembre»; December's,
 * «des de l'1 de juny fins al 30 de novembre immediatament anterior»). The law
 * fixes the month and the reference day, not the payroll day: nothing is said
 * about the day the money arrives. Local councils, the Generalitat's contract
 * staff (their collective agreement) and other regions: still nothing.
 * The budget law is yearly: GENERALITAT_UNTIL makes a test fail in 2027.
 * Pure, client-safe.
 */

export const WHEN_READ_ON = "2026-11-26";

/** Ley 33/1987, art. 33, first sentence (BOE consolidated text, read WHEN_READ_ON). */
export const LEY33_ART33 = "Las pagas extraordinarias de los funcionarios del Estado se devengarán el primer día hábil de los meses de junio y diciembre";
export const LEY33_URL = "https://www.boe.es/buscar/act.php?id=BOE-A-1987-28404#a3-5";

export const GENERALITAT_READ_ON = "2026-12-02";
/** Llei 10/2026 is the 2026 budget: from this day the line must cite the 2027 budget law (or the extension of this one). */
/** Moved from 1 Jan 2027 (a holiday, no deploy) on 2 Dec 2026, worker 27A: from 1 Jan the calculator applies the official 2027 figures and says which 2026 ones it still uses (calculators/year-2027.ts); this guard still forces the re-read, by the PENDING recheckBy of its figures. */
export const GENERALITAT_UNTIL = "2027-01-15";
/** Llei 10/2026, art. 27.1.b, first sentence (DOGC 9706, read GENERALITAT_READ_ON). Official text in Catalan. */
export const LLEI10_ART27 =
  "Les pagues extraordinàries s'han d'acreditar els mesos de juny i desembre i, d'acord amb la situació i els drets del funcionari, els dies 1 de juny i 1 de desembre";
export const LLEI10_URL = "https://portaldogc.gencat.cat/utilsEADOP/PDF/9706/2161184.pdf";

/**
 * The first working day (Monday to Friday) of December of `year`: 1-5
 * December always hold one, and no national holiday falls on them (6 and 8
 * December are the first ones of the month).
 */
export function firstWorkingDayOfDecember(year: number = EXTRA_PAY_YEAR): string {
  for (let d = 1; d <= 7; d++) {
    const iso = `${year}-12-0${d}`;
    const wd = new Date(`${iso}T12:00:00Z`).getUTCDay();
    if (wd >= 1 && wd <= 5) return iso;
  }
  throw new Error("unreachable");
}

const L = <T>(locale: EpLocale, v: Record<EpLocale, T>): T => v[locale];

export interface WhenBox {
  title: string;
  items: { who: string; text: string }[];
}

export function whenBox(locale: EpLocale): WhenBox {
  const civil = elDay(firstWorkingDayOfDecember(), locale);
  const y = EXTRA_PAY_YEAR;
  return L(locale, {
    es: {
      title: `¿Cuándo se cobra la paga extra de Navidad de ${y}?`,
      items: [
        { who: "Trabajadores por cuenta ajena", text: "el día que fije tu convenio colectivo o tu contrato: el Estatuto de los Trabajadores (art. 31) solo dice que es «con ocasión de las fiestas de Navidad». Si la tienes prorrateada, no hay paga aparte en diciembre." },
        { who: "Funcionarios del Estado", text: `se devenga el primer día hábil de diciembre: este año, ${civil} (Ley 33/1987, art. 33).` },
        { who: "Pensionistas de la Seguridad Social", text: "la paga extra de final de año se devenga en noviembre, no en diciembre (Ley General de la Seguridad Social, art. 46)." },
        { who: "Funcionarios de la Generalitat de Cataluña", text: "se acredita en diciembre, según la situación de cada funcionario el 1 de diciembre, y cubre del 1 de junio al 30 de noviembre (Ley 10/2026 de presupuestos de la Generalitat, art. 27). La ley no fija el día de la nómina." },
      ],
    },
    ca: {
      title: `Quan es cobra la paga extra de Nadal del ${y}?`,
      items: [
        { who: "Treballadors per compte d'altri", text: "el dia que fixi el teu conveni col·lectiu o el teu contracte: l'Estatut dels Treballadors (art. 31) només diu que és amb ocasió de les festes de Nadal. Si la tens prorratejada, no hi ha paga a part al desembre." },
        { who: "Funcionaris de l'Estat", text: `es merita el primer dia hàbil de desembre: enguany, ${civil} (Llei 33/1987, art. 33).` },
        { who: "Pensionistes de la Seguretat Social", text: "la paga extra de final d'any es merita al novembre, no al desembre (Llei general de la Seguretat Social, art. 46)." },
        { who: "Funcionaris de la Generalitat", text: "s'acredita al desembre, segons la situació de cada funcionari l'1 de desembre, i cobreix de l'1 de juny al 30 de novembre (Llei 10/2026 de pressupostos de la Generalitat, art. 27). La llei no fixa el dia de la nòmina." },
      ],
    },
    en: {
      title: `When is the ${y} Christmas extra pay paid?`,
      items: [
        { who: "Employees", text: "on the day your collective agreement or contract sets: the Workers' Statute (art. 31) only says it comes at Christmas. If yours is prorated, there is no separate December payment." },
        { who: "State civil servants", text: `it accrues on the first working day of December: this year, ${civil} (Law 33/1987, art. 33).` },
        { who: "Social Security pensioners", text: "the end-of-year extra payment accrues in November, not December (General Social Security Act, art. 46)." },
        { who: "Generalitat de Catalunya civil servants", text: "it is credited in December, according to each civil servant's situation on 1 December, and covers 1 June to 30 November (Catalan 2026 Budget Act, Llei 10/2026, art. 27). The law does not set the payroll day." },
      ],
    },
  });
}

/** Two questions for the page's FAQ (State and Generalitat civil servants; the pensioners' one is already there). */
export function whenFaq(locale: EpLocale): { q: string; a: string }[] {
  const civil = elDay(firstWorkingDayOfDecember(), locale);
  return [
    L(locale, {
      es: { q: "¿Cuándo cobran la paga extra de diciembre los funcionarios?", a: `Los funcionarios del Estado la devengan el primer día hábil de diciembre, en ${EXTRA_PAY_YEAR} ${civil}: «${LEY33_ART33}» (Ley 33/1987, art. 33). Si no has trabajado los seis meses anteriores completos, se reduce en proporción (mismo artículo).` },
      ca: { q: "Quan cobren la paga extra de desembre els funcionaris?", a: `Els funcionaris de l'Estat la meriten el primer dia hàbil de desembre, el ${EXTRA_PAY_YEAR} ${civil}: «${LEY33_ART33}» (Llei 33/1987, art. 33). Si no has treballat els sis mesos anteriors complets, es redueix en proporció (mateix article).` },
      en: { q: "When do civil servants get the December extra pay?", a: `State civil servants accrue it on the first working day of December, in ${EXTRA_PAY_YEAR} ${civil}: "${LEY33_ART33}" (Law 33/1987, art. 33, in Spanish). If you have not worked the whole previous six months, it is reduced in proportion (same article).` },
    }),
    L(locale, {
      es: { q: "¿Cuándo se cobra la paga extra de Navidad en la Generalitat?", a: `Para los funcionarios de la Generalitat de Cataluña, la Ley 10/2026 de presupuestos (art. 27.1) dice, en catalán: «${LLEI10_ART27}». Es decir, va en diciembre, según tu situación el 1 de diciembre, y cubre los seis meses anteriores, del 1 de junio al 30 de noviembre; si has trabajado menos tiempo o con jornada reducida, se cobra en proporción. La ley no fija el día en que llega la nómina. El personal laboral de la Generalitat sigue su convenio colectivo.` },
      ca: { q: "Quan es cobra la paga extra de Nadal a la Generalitat?", a: `Per als funcionaris de la Generalitat, la Llei 10/2026 de pressupostos (art. 27.1) diu: «${LLEI10_ART27}». És a dir, va al desembre, segons la teva situació l'1 de desembre, i cobreix els sis mesos anteriors, de l'1 de juny al 30 de novembre; si has treballat menys temps o amb jornada reduïda, es cobra en proporció. La llei no fixa el dia que arriba la nòmina. El personal laboral de la Generalitat segueix el seu conveni col·lectiu.` },
      en: { q: "When do Generalitat de Catalunya staff get the Christmas extra pay?", a: `For the Generalitat's civil servants, the 2026 Catalan Budget Act (Llei 10/2026, art. 27.1) says, in Catalan: "${LLEI10_ART27}". In other words, it comes in December, according to your situation on 1 December, and covers the previous six months, 1 June to 30 November; if you worked less time or reduced hours, it is paid in proportion. The law does not set the day the payroll arrives. The Generalitat's contract staff follow their collective agreement.` },
    }),
  ];
}

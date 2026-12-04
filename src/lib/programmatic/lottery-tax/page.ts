import type { MetadataRoute } from "next";

import { madridToday } from "@/lib/programmatic/calculators/rules-year";
import { caDel, caEl, capitalize, dayMonth, dayMonthYear } from "@/lib/programmatic/holidays/format";
import { absoluteUrl } from "@/lib/site";

import { LT_LOCALES, lotteryTaxEditions, money, type LtLocale } from "./copy";
import { calculateOk, type LotteryInput } from "./engine";
import { DRAWS, EXEMPT_PER_TICKET, PRESETS, RULES_AS_OF, SELAE_READ, presetOf, type PresetId } from "./rules";

/**
 * Pure pieces of the lottery prize tax page: titles, the default input, the
 * prize table and the worked examples (all computed by the engine, so the
 * HTML and the calculator always agree), and the sitemap entries.
 */

/** The calculator's first render, on the server: one whole El Gordo décimo. */
export const DEFAULT_PRESET: PresetId = "gordo";

export function presetInput(id: PresetId, played?: number, tickets = 1): LotteryInput {
  const p = presetOf(id);
  const price = DRAWS[p.draw].price;
  return { prize: p.prize, price, played: played ?? price, tickets };
}

/** One whole Gordo décimo, a 5 € share of one, and the AEAT's 100,000 € example: the figures the titles and lead quote. */
export function headline() {
  const gordo = calculateOk(presetInput("gordo"));
  const share5 = calculateOk(presetInput("gordo", 5));
  const second = calculateOk(presetInput("segundo"));
  const third = calculateOk(presetInput("tercero"));
  const grossa = calculateOk(presetInput("grossa-primer"));
  return { gordo, share5, second, third, grossa };
}

export interface LtMeta {
  title: string;
  description: string;
  h1: string;
  breadcrumb: string;
  appName: string;
}

export function lotteryTaxMeta(locale: LtLocale): LtMeta {
  const h = headline();
  const M = (n: number) => money(n, locale);
  return {
    es: {
      // Owner exception 3 Dec 2026 (28-day rule; window opened only on 25 Dec, after the 22 Dec draw): see docs/SEO_EXPERIMENTS.md.
      title: "Calculadora Lotería Navidad 2026: cuánto se queda Hacienda",
      description: `Del Gordo (${M(h.gordo.total.gross)} por décimo) Hacienda se queda ${M(h.gordo.total.withholding)} y cobras ${M(h.gordo.total.net)}. Cada premio por décimo y por participación de 5 €, y calculadora.`,
      h1: "¿Cuánto se queda Hacienda de un premio de lotería? Calculadora 2026",
      breadcrumb: "Premios de lotería",
      appName: "Calculadora de premios de lotería y Hacienda (gravamen especial, Ley 35/2006)",
    },
    ca: {
      title: "Calculadora de premis de loteria: quant se'n queda Hisenda",
      description: `Un dècim del Gordo (${M(h.gordo.total.gross)}) paga ${M(h.gordo.total.withholding)} a Hisenda i en cobres ${M(h.gordo.total.net)}. Calcula el teu premi o participació: 40.000 € exempts per dècim.`,
      h1: "Quant se'n queda Hisenda d'un premi de loteria? Calculadora 2026",
      breadcrumb: "Premis de loteria",
      appName: "Calculadora de premis de loteria i Hisenda (gravamen especial, Llei 35/2006)",
    },
    en: {
      title: "Spanish lottery prize tax calculator: El Gordo after tax",
      description: `One El Gordo décimo (${M(h.gordo.total.gross)}) pays ${M(h.gordo.total.withholding)} in tax and you keep ${M(h.gordo.total.net)}. Work out your prize or share: €40,000 tax-free per décimo.`,
      h1: "Spanish lottery prize tax: how much you keep from El Gordo",
      breadcrumb: "Lottery prize tax",
      appName: "Spanish lottery prize tax calculator (special levy, Law 35/2006)",
    },
  }[locale];
}

/** Every preset as one whole décimo or ticket, for the server-rendered table. */
export function prizeTable() {
  return PRESETS.map((p) => ({ preset: p, result: calculateOk(presetInput(p.id)) }));
}

/**
 * Round prizes per décimo of 20 €, for the searchers who type the amount
 * ("cuánto se lleva Hacienda de un premio de 50.000 euros", 6.000, 20.000,
 * 30.000: GSC, 28 Oct-24 Nov 2026). Computed by the engine like every table.
 */
// 3 Dec 2026 (37A): 3,000, 5,000, 25,000, 60,000 and 500,000 added, the amounts typed in GSC 6 Nov-3 Dec ("cuanto se lleva hacienda de un premio de 3000 / 5000 / 25000 euros", "si me tocan 60000 euros", "de 500000 euros").
// 4 Dec 2026 (42A): 10,000, 1 million and 100 million added ("si me tocan 100 millones de euros cuánto se queda hacienda", 26 impressions at 10.5, and "130 millones", GSC 7 Nov-4 Dec). DA 33ª.1 taxes each "décimo, fracción o cupón de lotería o apuesta" on its own, so a SELAE bet's prize follows the same row (BOE re-read 4 Dec 2026).
export const AMOUNTS_PER_TICKET = [3_000, 5_000, 6_000, 10_000, 20_000, 25_000, 30_000, 40_000, 50_000, 60_000, 100_000, 200_000, 500_000, 1_000_000, 100_000_000] as const;

export function amountsTable() {
  return AMOUNTS_PER_TICKET.map((prize) => ({ prize, result: calculateOk({ prize, price: 20, played: 20, tickets: 1 }) }));
}

/** The sentence above the table: the amounts people ask about, said in their words. */
export function amountsLead(locale: LtLocale): string {
  const M = (n: number) => money(n, locale);
  const by = (prize: number) => amountsTable().find((a) => a.prize === prize)!.result.total;
  const p6 = by(6_000);
  const p30 = by(30_000);
  const p50 = by(50_000);
  const p100m = by(100_000_000);
  const ex = M(EXEMPT_PER_TICKET);
  return {
    es: `Si te toca un premio de ${M(p50.gross)} en un décimo, Hacienda se queda ${M(p50.withholding)} y cobras ${M(p50.net)}. Con ${M(p30.gross)} o ${M(p6.gross)} por décimo no se queda nada: están por debajo de los ${ex} exentos. Con 100 millones en una sola apuesta o un solo décimo (de al menos 0,50 €), Hacienda se queda ${M(p100m.withholding)} y cobras ${M(p100m.net)}: la ley aplica la misma regla a cada décimo o apuesta premiados de SELAE, de las loterías de las comunidades autónomas, de la ONCE y de la Cruz Roja. Es lo que paga cada décimo de 20 €; si lo compartes, mira «Décimos compartidos».`,
    ca: `Si et toca un premi de ${M(p50.gross)} en un dècim, Hisenda se'n queda ${M(p50.withholding)} i en cobres ${M(p50.net)}. Amb ${M(p30.gross)} o ${M(p6.gross)} per dècim no se'n queda res: són per sota dels ${ex} exempts. Amb 100 milions en una sola aposta o un sol dècim (d'almenys 0,50 €), Hisenda se'n queda ${M(p100m.withholding)} i en cobres ${M(p100m.net)}: la llei aplica la mateixa regla a cada dècim o aposta premiats de SELAE, de les loteries de les comunitats autònomes, de l'ONCE i de la Creu Roja. És el que paga cada dècim de 20 €; si el comparteixes, mira «Dècims compartits».`,
    en: `If a décimo wins ${M(p50.gross)}, the tax office keeps ${M(p50.withholding)} and you collect ${M(p50.net)}. A prize of ${M(p30.gross)} or ${M(p6.gross)} per décimo pays nothing: it is under the ${ex} tax-free amount. A €100 million prize on one bet or one décimo (of at least €0.50) pays ${M(p100m.withholding)} and leaves ${M(p100m.net)}: the law applies the same rule to each winning décimo or bet of SELAE, the regions' lotteries, ONCE and the Red Cross. These are the figures for each €20 décimo; if you share it, see "Shared décimos".`,
  }[locale];
}

/**
 * What a participación of El Gordo pays by the euros it plays of the 20 € décimo
 * ("cuánto te toca del Gordo si juegas 4 euros", "si tengo un décimo del Gordo cuánto
 * me toca": GSC, 12-25 Nov 2026). DA 33ª.2 splits the 40,000 € exempt part by the
 * same share, so a small share pays tax even though it collects less than 40,000 €.
 */
export const GORDO_STAKES = [1, 2, 3, 4, 5, 10, 20] as const;

export function stakesTable() {
  return GORDO_STAKES.map((played) => ({ played, result: calculateOk(presetInput("gordo", played)) }));
}

/** The share column of the answer table: a 5 € participación of a 20 € décimo ("si juegas 5 euros", GSC). */
export const SHARE_STAKE = 5;

/**
 * The answer-first table (3 Dec 2026, 37A): every Christmas 2026 prize, for one
 * whole 20 € décimo and for a 5 € share of it, gross, withheld and net. Every
 * figure from the engine on the SELAE presets, like every other table here.
 */
export function christmasTable() {
  return PRESETS.filter((p) => p.draw === "navidad-2026").map((p) => ({
    preset: p,
    decimo: calculateOk(presetInput(p.id)).total,
    share: calculateOk(presetInput(p.id, SHARE_STAKE)).total,
  }));
}

/** The one-liner above the answer table: the rule, the share split, and the 1 € share that still pays. */
export function haciendaLine(locale: LtLocale): string {
  const M = (n: number) => money(n, locale);
  const ex = M(EXEMPT_PER_TICKET);
  const price = DRAWS["navidad-2026"].price;
  const s5 = calculateOk(presetInput("gordo", SHARE_STAKE)).total;
  const s1 = calculateOk(presetInput("gordo", 1)).total;
  return {
    es: `Hacienda se queda el 20 % de lo que pasa de ${ex} en cada décimo premiado; los premios de hasta ${ex} por décimo no pagan nada. En una participación, los ${ex} exentos se reparten en la misma proporción: con ${M(SHARE_STAKE)} de un décimo de ${M(price)} tienes ${M(s5.exempt)} exentos. Por eso hasta 1 € del Gordo paga: cobras ${M(s1.gross)} y te retienen ${M(s1.withholding)}.`,
    ca: `Hisenda es queda el 20 % del que passa de ${ex} en cada dècim premiat; els premis de fins a ${ex} per dècim no paguen res. En una participació, els ${ex} exempts es reparteixen en la mateixa proporció: amb ${M(SHARE_STAKE)} d'un dècim de ${M(price)} en tens ${M(s5.exempt)} exempts. Per això fins i tot 1 € del Gordo paga: cobres ${M(s1.gross)} i et retenen ${M(s1.withholding)}.`,
    en: `The tax office keeps 20% of whatever each winning décimo pays above ${ex}; prizes of up to ${ex} per décimo pay nothing. In a share (participación) the ${ex} tax-free amount is split in the same proportion: ${M(SHARE_STAKE)} of a ${M(price)} décimo has ${M(s5.exempt)} tax-free. That is why even a €1 share of El Gordo pays: you win ${M(s1.gross)} and ${M(s1.withholding)} is withheld.`,
  }[locale];
}

/** The Christmas prizes per whole décimo, in the programme's order (no El Niño, no Grossa). */
function christmasPrizes() {
  return PRESETS.filter((p) => p.draw === "navidad-2026").map((p) => ({ id: p.id, prize: p.prize, net: calculateOk(presetInput(p.id)).total.net }));
}

export type ExampleId = "one-gordo" | "share-5" | "half-second" | "two-gordo" | "third" | "grossa" | "aeat";

/** The worked examples, in the page's order. */
export function examples(): { id: ExampleId; input: LotteryInput; result: ReturnType<typeof calculateOk> }[] {
  const list: [ExampleId, LotteryInput][] = [
    ["one-gordo", presetInput("gordo")],
    ["share-5", presetInput("gordo", 5)],
    ["half-second", presetInput("segundo", 10)],
    ["two-gordo", presetInput("gordo", 20, 2)],
    ["third", presetInput("tercero")],
    ["grossa", presetInput("grossa-primer")],
    // The Agencia Tributaria's own example (notice of 17 Dec 2024): a 100,000 € prize.
    ["aeat", { prize: 100_000, price: 20, played: 20, tickets: 1 }],
  ];
  return list.map(([id, input]) => ({ id, input, result: calculateOk(input) }));
}

/** The three editions with reciprocal hreflang; x-default English, like every page's HTML. */
export function lotteryTaxSitemapEntries(lastModified: string = RULES_AS_OF): MetadataRoute.Sitemap {
  const e = lotteryTaxEditions();
  const languages = { ca: absoluteUrl(e.ca), es: absoluteUrl(e.es), en: absoluteUrl(e.en), "x-default": absoluteUrl(e.en) };
  return LT_LOCALES.map((locale) => ({
    url: absoluteUrl(e[locale]),
    lastModified: new Date(`${lastModified}T00:00:00Z`),
    changeFrequency: "weekly" as const,
    priority: locale === "es" ? 0.8 : 0.6,
    alternates: { languages },
  }));
}

/** The FAQ, with every figure from the engine (also the FAQPage JSON-LD). */
export function lotteryTaxFaq(locale: LtLocale): { q: string; a: string }[] {
  const h = headline();
  const M = (n: number) => money(n, locale);
  const g = h.gordo.total;
  const s = h.share5.total;
  const billete = calculateOk(presetInput("gordo", 20, 10)).total;
  const two = calculateOk(presetInput("gordo", 20, 2)).total;
  const gr = h.grossa.total;
  // El Niño 2027's first prize (SELAE's Lotería Nacional page, read 31 Oct 2026): the January query, 20 Nov 2026.
  const nino = calculateOk(presetInput("nino-primero")).total;
  const fourth = presetInput("cuarto").prize;
  const fifth = presetInput("quinto").prize;
  const ex = M(EXEMPT_PER_TICKET);
  // 26 Nov 2026: "cuánto toca por décimo", "cuánto es el segundo premio" and "si juegas 4 euros" (GSC 12-25 Nov).
  const draw = dayMonthYear(DRAWS["navidad-2026"].date, locale);
  const read = dayMonthYear(SELAE_READ, locale);
  const cp = new Map(christmasPrizes().map((p) => [p.id, p]));
  const pair = (id: PresetId) => {
    const p = cp.get(id)!;
    return p.net === p.prize ? M(p.prize) : `${M(p.prize)} (${M(p.net)})`;
  };
  const st = new Map(stakesTable().map((r) => [r.played, r.result.total]));
  const s4 = st.get(4)!;
  const s2 = st.get(2)!;
  const s10 = st.get(10)!;
  const perTicket = {
    es: `En el sorteo del ${draw}, por décimo de 20 € y con lo que cobras entre paréntesis: el Gordo, ${pair("gordo")}; el segundo, ${pair("segundo")}; el tercero, ${pair("tercero")}; el cuarto, ${pair("cuarto")}; el quinto, ${pair("quinto")}; la pedrea, ${pair("pedrea")}, y el reintegro, ${pair("reintegro")}. Hasta ${ex} no hay retención. Premios del programa de SELAE, leído el ${read}.`,
    ca: `Al sorteig ${caDel(draw)}, per dècim de 20 € i amb el que cobres entre parèntesis: el Gordo, ${pair("gordo")}; el segon, ${pair("segundo")}; el tercer, ${pair("tercero")}; el quart, ${pair("cuarto")}; el cinquè, ${pair("quinto")}; la pedrea, ${pair("pedrea")}, i el reintegrament, ${pair("reintegro")}. Fins a ${ex} no hi ha retenció. Premis del programa de SELAE, llegit ${caEl(read)}.`,
    en: `In the draw on ${draw}, per €20 décimo, with what you collect in brackets: El Gordo ${pair("gordo")}; second prize ${pair("segundo")}; third ${pair("tercero")}; fourth ${pair("cuarto")}; fifth ${pair("quinto")}; the pedrea ${pair("pedrea")} and the reintegro ${pair("reintegro")}. Nothing is withheld up to ${ex}. Prizes from SELAE's programme, read on ${read}.`,
  }[locale];
  return {
    es: [
      { q: "¿Cuánto se queda Hacienda del Gordo?", a: `${M(g.withholding)} por décimo: el 20 % de lo que pasa de ${ex} (${M(g.gross)} − ${ex} = ${M(g.base)}). Del décimo del Gordo cobras ${M(g.net)}.` },
      { q: "¿Cuánto cobra un décimo del Gordo?", a: `${M(g.net)} netos de los ${M(g.gross)} del premio. Un billete entero, de diez décimos, cobra ${M(billete.net)}, porque cada décimo tiene sus propios ${ex} exentos.` },
      { q: "¿Cuánto paga a Hacienda una participación de 5 €?", a: `Si juegas 5 € de un décimo de 20 € del Gordo, tienes la cuarta parte: cobras ${M(s.gross)}, de los que ${M(s.exempt)} están exentos, y te retienen ${M(s.withholding)}. Te quedan ${M(s.net)}.` },
      { q: "¿A partir de cuánto se paga a Hacienda por un premio de lotería?", a: `A partir de ${ex} por décimo, y solo por lo que pasa de esa cifra. El cuarto premio (${M(fourth)}), el quinto (${M(fifth)}), la pedrea y el reintegro no pagan nada.` },
      { q: "¿Hay que declarar el premio de la lotería en la Renta?", a: "No. El gravamen se retiene al cobrar el premio y el premio no se integra en la base del IRPF; si te lo han retenido, no tienes que presentar ninguna otra declaración por él." },
      { q: "Si tengo varios décimos premiados, ¿se suman?", a: `No: cada décimo tiene sus propios ${ex} exentos. Dos décimos del Gordo cobran ${M(two.net)} en total y Hacienda retiene ${M(two.withholding)}.` },
      { q: "¿La Grossa de Cap d'Any paga a Hacienda?", a: `Sí, igual: es una lotería de la Generalitat y la ley incluye las de las comunidades autónomas. El primer premio, ${M(gr.gross)} por billete de 10 €, paga ${M(gr.withholding)} y deja ${M(gr.net)}.` },
      { q: "¿Cuánto se queda Hacienda del Niño?", a: `Lo mismo que en Navidad: el 20 % de lo que pasa de ${ex} por décimo. El primer premio del Niño 2027, ${M(nino.gross)} por décimo de 20 €, paga ${M(nino.withholding)} y deja ${M(nino.net)}.` },
      { q: "¿Cuánto toca por décimo en la Lotería de Navidad?", a: perTicket },
      { q: "¿Cuánto te toca del Gordo si juegas 4 €?", a: `${M(s4.gross)}: 4 € es la quinta parte de un décimo de 20 €. También te corresponde la quinta parte de los ${ex} exentos (${M(s4.exempt)}), así que te retienen ${M(s4.withholding)} y te quedan ${M(s4.net)}. Con 2 € te quedan ${M(s2.net)} y con 10 €, ${M(s10.net)}: aunque cobres menos de ${ex}, una participación paga, porque la exención se reparte en la misma proporción.` },
    ],
    ca: [
      { q: "Quant se'n queda Hisenda del Gordo?", a: `${M(g.withholding)} per dècim: el 20 % del que passa de ${ex} (${M(g.gross)} − ${ex} = ${M(g.base)}). Del dècim del Gordo en cobres ${M(g.net)}.` },
      { q: "Quant cobra un dècim del Gordo?", a: `${M(g.net)} nets dels ${M(g.gross)} del premi. Un bitllet sencer, de deu dècims, cobra ${M(billete.net)}, perquè cada dècim té els seus propis ${ex} exempts.` },
      { q: "Quant paga a Hisenda una participació de 5 €?", a: `Si jugues 5 € d'un dècim de 20 € del Gordo, en tens la quarta part: cobres ${M(s.gross)}, dels quals ${M(s.exempt)} són exempts, i et retenen ${M(s.withholding)}. Et queden ${M(s.net)}.` },
      { q: "A partir de quant es paga a Hisenda per un premi de loteria?", a: `A partir de ${ex} per dècim, i només pel que passa d'aquesta xifra. El quart premi (${M(fourth)}), el cinquè (${M(fifth)}), la pedrea i el reintegrament no paguen res.` },
      { q: "S'ha de declarar el premi de la loteria a la Renda?", a: "No. El gravamen es reté en cobrar el premi i el premi no s'integra a la base de l'IRPF; si te l'han retingut, no has de presentar cap altra declaració per aquest premi." },
      { q: "Si tinc diversos dècims premiats, se sumen?", a: `No: cada dècim té els seus propis ${ex} exempts. Dos dècims del Gordo cobren ${M(two.net)} en total i Hisenda en reté ${M(two.withholding)}.` },
      { q: "La Grossa de Cap d'Any paga a Hisenda?", a: `Sí, igual: és una loteria de la Generalitat i la llei hi inclou les de les comunitats autònomes. El primer premi, ${M(gr.gross)} per bitllet de 10 €, paga ${M(gr.withholding)} i en deixa ${M(gr.net)}.` },
      { q: "Quant se'n queda Hisenda del Nen (El Niño)?", a: `El mateix que a Nadal: el 20 % del que passa de ${ex} per dècim. El primer premi del Nen 2027, ${M(nino.gross)} per dècim de 20 €, paga ${M(nino.withholding)} i en deixa ${M(nino.net)}.` },
      { q: "Quant toca per dècim a la Loteria de Nadal?", a: perTicket },
      { q: "Quant et toca del Gordo si jugues 4 €?", a: `${M(s4.gross)}: 4 € és la cinquena part d'un dècim de 20 €. També et correspon la cinquena part dels ${ex} exempts (${M(s4.exempt)}), així que et retenen ${M(s4.withholding)} i et queden ${M(s4.net)}. Amb 2 € et queden ${M(s2.net)} i amb 10 €, ${M(s10.net)}: encara que cobris menys de ${ex}, una participació paga, perquè l'exempció es reparteix en la mateixa proporció.` },
    ],
    en: [
      { q: "How much tax is taken from El Gordo?", a: `${M(g.withholding)} per décimo: 20% of the part above ${ex} (${M(g.gross)} − ${ex} = ${M(g.base)}). You keep ${M(g.net)} from an El Gordo décimo.` },
      { q: "How much does one El Gordo décimo pay after tax?", a: `${M(g.net)} of the ${M(g.gross)} prize. A whole ticket (billete) of ten décimos pays ${M(billete.net)}, because each décimo has its own ${ex} tax-free.` },
      { q: "How much tax does a €5 share (participación) pay?", a: `A €5 stake in a €20 El Gordo décimo is a quarter of it: you win ${M(s.gross)}, ${M(s.exempt)} of it tax-free, and ${M(s.withholding)} is withheld. You keep ${M(s.net)}.` },
      { q: "From what amount is a Spanish lottery prize taxed?", a: `Above ${ex} per décimo, and only on the part above it. The fourth prize (${M(fourth)}), the fifth (${M(fifth)}), the pedrea and the reintegro pay nothing.` },
      { q: "Do I have to declare a lottery prize on my Spanish tax return?", a: "No. The levy is withheld when the prize is paid and the prize is not part of the income tax base; once it has been withheld, there is nothing else to file for it." },
      { q: "If I have several winning décimos, are they added up?", a: `No: each décimo has its own ${ex} tax-free. Two El Gordo décimos pay ${M(two.net)} in all, with ${M(two.withholding)} withheld.` },
      { q: "Is La Grossa de Cap d'Any taxed the same way?", a: `Yes: it is the Catalan government's lottery, and the law covers the regions' lotteries. Its first prize, ${M(gr.gross)} per €10 ticket, pays ${M(gr.withholding)} and leaves ${M(gr.net)}.` },
      { q: "How much tax is taken from El Niño's first prize?", a: `The same as at Christmas: 20% of the part above ${ex} per décimo. El Niño 2027's first prize, ${M(nino.gross)} per €20 décimo, pays ${M(nino.withholding)} and leaves ${M(nino.net)}.` },
      { q: "How much does each Christmas lottery prize pay per décimo?", a: perTicket },
      { q: "How much do I get from El Gordo if my share is €4?", a: `${M(s4.gross)}: €4 is a fifth of a €20 décimo. You also get a fifth of the ${ex} tax-free amount (${M(s4.exempt)}), so ${M(s4.withholding)} is withheld and you keep ${M(s4.net)}. A €2 share keeps ${M(s2.net)} and a €10 share ${M(s10.net)}: even when you collect less than ${ex}, a share pays tax, because the tax-free amount is split in the same proportion.` },
    ],
  }[locale];
}

/** A piece of the checker line: text, or a link the page resolves (checker or the "where El Gordo fell" hub). */
export type CheckerLinePart = string | { link: "check" | "gordo"; label: string };

/**
 * 4 Dec 2026 (42D, reported by 42A): the line under the Christmas prize table that sends
 * décimo holders to the checker said "El 22 de diciembre, compruébalo…" for good. Now it
 * follows the Madrid day of the render: before the draw, as it was; on the draw day,
 * "today is the draw"; from the day after, past tense with the checker and the
 * where-El-Gordo-fell hub. The page is static: it is rebuilt by the 22 Dec after-15:00
 * deploy (LOTTERY_22DEC_RUNBOOK) and by the 00:05 seasonal refresh of 23 Dec
 * (seasonal-refresh.ts), so no time of day is printed. Body only.
 */
export function checkerLine(locale: LtLocale, today: string = madridToday()): CheckerLinePart[] {
  const draw = DRAWS["navidad-2026"].date;
  const day = dayMonth(draw, locale);
  const check = { link: "check" as const, label: { es: "comprobador de la Lotería de Navidad", ca: "comprovador de la Loteria de Nadal", en: "Spanish Christmas Lottery checker" }[locale] };
  const gordo = { link: "gordo" as const, label: { es: "dónde ha tocado el Gordo", ca: "on ha tocat la loteria de Nadal", en: "where El Gordo was sold" }[locale] };
  const what = { es: ": te dice qué premio tiene, también la pedrea y el reintegro, y cuánto cobras tras Hacienda.", ca: ": et diu quin premi té, també la pedrea i el reintegrament, i quant en cobres després d'Hisenda.", en: ": it tells you what it wins, pedrea and reintegro included, and what you keep after tax." }[locale];
  const tail = { es: ". Y mira ", ca: ". I mira ", en: ". And see " }[locale];
  if (today < draw) {
    const lead = { es: `¿Ya tienes el número? El ${day}, compruébalo en el `, ca: `Ja tens el número? ${capitalize(caEl(day))}, comprova'l al `, en: `Got your number? On ${day}, check it with the ` }[locale];
    return [lead, check, what];
  }
  if (today === draw) {
    const lead = { es: `¿Ya tienes el número? Hoy, ${day}, es el sorteo: compruébalo en el `, ca: `Ja tens el número? Avui, ${day}, és el sorteig: comprova'l al `, en: `Got your number? The draw is today, ${day}: check it with the ` }[locale];
    return [lead, check, what.slice(0, -1), tail, gordo, "."];
  }
  const lead = { es: `El sorteo fue el ${day}. Comprueba tu número en el `, ca: `El sorteig va ser ${caEl(day)}. Comprova el teu número al `, en: `The draw was on ${day}. Check your number with the ` }[locale];
  return [lead, check, what.slice(0, -1), tail, gordo, "."];
}



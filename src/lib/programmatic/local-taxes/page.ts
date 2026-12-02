import type { SourceMethodSpec } from "@/lib/content/source-method";
import { caDe } from "@/lib/programmatic/holidays/names";

import { EXAMPLE_BASE, LT_AS_OF, SNAPSHOT, ibiQuota, ltTowns } from "./data";
import { money, rateText, townName, wholeEuros } from "./copy";
import type { LtLocale, TownTaxes } from "./types";

/**
 * Pure pieces of the pages: the laws they cite, the FAQ (every figure from
 * data.ts), the "Font i mètode" spec and the calculator's town list.
 */

export const TRLRHL = {
  name: "Real Decreto Legislativo 2/2004, de 5 de marzo, por el que se aprueba el texto refundido de la Ley Reguladora de las Haciendas Locales",
  url: "https://www.boe.es/buscar/act.php?id=BOE-A-2004-4214",
  published: "2004-03-09",
  ref: "BOE-A-2004-4214",
} as const;

export const CATASTRO_URL = "https://www.sedecatastro.gob.es/";

/** Quotes of the TRLRHL the pages print (consolidated text, read 2 Dec 2026). */
export const LAW_QUOTE = {
  cuota: "La cuota íntegra de este impuesto será el resultado de aplicar a la base liquidable el tipo de gravamen a que se refiere el artículo siguiente.",
  limits:
    "El tipo de gravamen mínimo y supletorio será el 0,4 por ciento cuando se trate de bienes inmuebles urbanos y el 0,3 por ciento cuando se trate de bienes inmuebles rústicos, y el máximo será el 1,10 por ciento para los urbanos y 0,90 por ciento para los rústicos.",
  differentiated:
    "los ayuntamientos podrán establecer, para los bienes inmuebles urbanos, excluidos los de uso residencial, tipos diferenciados atendiendo a los usos establecidos en la normativa catastral para la valoración de las construcciones.",
  reduction: "La reducción se aplicará durante un período de nueve años a contar desde la entrada en vigor de los nuevos valores catastrales",
  ivtmCoef: "Los ayuntamientos podrán incrementar las cuotas fijadas en el apartado 1 de este artículo mediante la aplicación sobre ellas de un coeficiente, el cual no podrá ser superior a 2.",
  ivtmProrate: "El importe de la cuota del impuesto se prorrateará por trimestres naturales en los casos de primera adquisición o baja definitiva del vehículo.",
  icio: "El tipo de gravamen del impuesto será el fijado por cada ayuntamiento, sin que dicho tipo pueda exceder del cuatro por cien.",
  iae: "Dicho coeficiente no podrá ser inferior a 0,4 ni superior a 3,8.",
} as const;

/** The calculator's options: every pilot town with the rate the page prints. Small: name and rate only. */
export interface CalcTown {
  slug: string;
  name: string;
  urban: number;
}

export function calcTowns(locale: LtLocale): CalcTown[] {
  return ltTowns()
    .map((t) => ({ slug: t.slug, name: townName(t, locale), urban: t.ibi.urban }))
    .sort((a, b) => a.name.localeCompare(b.name, locale === "en" ? "en" : "es"));
}

/** "Font i mètode": Hisenda's file, the law, the read day. */
export function ltSourceMethod(): SourceMethodSpec {
  return {
    kind: "data",
    sources: [
      {
        name: { ca: "Ministeri d'Hisenda: Imposició local, tipus de gravamen, índexs i coeficients", es: "Ministerio de Hacienda: Imposición local, tipos de gravamen, índices y coeficientes", en: "Ministry of Finance: Local taxation, rates, indices and coefficients" },
        url: SNAPSHOT.source.portal,
      },
      { name: { ca: "Ordenances fiscals dels ajuntaments (contrast)", es: "Ordenanzas fiscales de los ayuntamientos (contraste)", en: "Councils' tax ordinances (cross-check)" }, url: "https://cido.diba.cat/" },
    ],
    rules: [{ name: "Real Decreto Legislativo 2/2004, de 5 de marzo", url: TRLRHL.url, published: TRLRHL.published }],
    checkedOn: LT_AS_OF,
    note: {
      ca: "Tipus i quotes del 2026 tal com els publica Hisenda per a cada ajuntament; on l'ordenança fiscal diu una altra cosa, s'imprimeix l'ordenança i s'avisa. La calculadora multiplica la base liquidable pel tipus urbà (art. 71 de la llei).",
      es: "Tipos y cuotas de 2026 tal como los publica Hacienda para cada ayuntamiento; donde la ordenanza fiscal dice otra cosa, se imprime la ordenanza y se avisa. La calculadora multiplica la base liquidable por el tipo urbano (art. 71 de la ley).",
      en: "2026 rates and fees as the Ministry of Finance publishes them for each council; where the tax ordinance says otherwise, the ordinance is printed and flagged. The calculator multiplies the taxable base by the urban rate (art. 71 of the act).",
    },
  };
}

/** The FAQ of a town page, or of the hub when `t` is null. */
export function ltFaq(locale: LtLocale, t: TownTaxes | null): { q: string; a: string }[] {
  const n = t ? townName(t, locale) : null;
  const q = t ? ibiQuota(EXAMPLE_BASE, t.ibi.urban)! : null;
  const ex = t && q !== null ? { r: rateText(t.ibi.urban, locale), q: money(q, locale), b: wholeEuros(EXAMPLE_BASE, locale) } : null;
  const recent = t?.ibi.revisionYear && t.ibi.revisionYear + 9 > 2026 ? t.ibi.revisionYear : null;
  const out = {
    ca: [
      {
        q: "On trobo la base liquidable i el valor cadastral?",
        a: "Al rebut de l'IBI de l'any passat, o a la Seu Electrònica del Cadastre (apartat d'immobles). La base liquidable és el valor cadastral menys la reducció que la llei aplica durant nou anys després d'una revisió cadastral; si no n'hi ha, són iguals.",
      },
      {
        q: n ? `Per què el meu rebut ${caDe(n)} no és exactament base × tipus?` : "Per què el rebut no és exactament base × tipus?",
        a: `La quota íntegra és la base liquidable pel tipus (art. 71 de la llei d'hisendes locals)${ex ? `: ${ex.b} × ${ex.r} = ${ex.q}` : ""}. Després s'hi resten les bonificacions de l'ordenança (família nombrosa, plaques solars, habitatge protegit…) i s'hi poden sumar recàrrecs, com el dels habitatges buits. Els locals, oficines i naus amb més valor poden tenir un tipus més alt (art. 72.4).${recent ? ` ${caStart2(n!)} va revisar els valors cadastrals el ${recent}: la reducció de la base dura nou anys.` : ""}`,
      },
      {
        q: "Qui paga l'IBI si venc el pis a mig any?",
        a: "L'impost es merita l'1 de gener: l'ajuntament el cobra a qui n'era titular aquell dia (arts. 63 i 75 de la llei). El repartiment entre comprador i venedor que es pacti a l'escriptura és un acord entre ells.",
      },
      {
        q: "Qui paga l'impost de circulació si venc el cotxe?",
        a: "Qui en sigui titular l'1 de gener paga tot l'any. Només es prorrateja per trimestres en la primera matriculació, la baixa definitiva o la baixa per robatori (art. 96).",
      },
      {
        q: "Els cotxes elèctrics o antics paguen menys?",
        a: `Pot ser: la llei deixa que cada ordenança doni fins a un 75 % de bonificació segons el carburant o el motor i fins al 100 % als vehicles històrics o de més de 25 anys (art. 95.6). Les quotes d'aquesta pàgina són sense bonificacions; consulta l'ordenança${n ? ` ${caDe(n)}` : " del teu ajuntament"}.`,
      },
    ],
    es: [
      {
        q: "¿Dónde encuentro la base liquidable y el valor catastral?",
        a: "En el recibo del IBI del año pasado, o en la Sede Electrónica del Catastro (apartado de inmuebles). La base liquidable es el valor catastral menos la reducción que la ley aplica durante nueve años tras una revisión catastral; si no la hay, son iguales.",
      },
      {
        q: n ? `¿Por qué mi recibo de ${n} no es exactamente base × tipo?` : "¿Por qué el recibo no es exactamente base × tipo?",
        a: `La cuota íntegra es la base liquidable por el tipo (art. 71 de la ley de haciendas locales)${ex ? `: ${ex.b} × ${ex.r} = ${ex.q}` : ""}. Después se restan las bonificaciones de la ordenanza (familia numerosa, placas solares, vivienda protegida…) y se pueden sumar recargos, como el de las viviendas vacías. Los locales, oficinas y naves de más valor pueden tener un tipo más alto (art. 72.4).${recent ? ` ${n} revisó los valores catastrales en ${recent}: la reducción de la base dura nueve años.` : ""}`,
      },
      {
        q: "¿Quién paga el IBI si vendo el piso a mitad de año?",
        a: "El impuesto se devenga el 1 de enero: el ayuntamiento lo cobra a quien era titular ese día (arts. 63 y 75 de la ley). El reparto entre comprador y vendedor que se pacte en la escritura es un acuerdo entre ellos.",
      },
      {
        q: "¿Quién paga el impuesto de circulación si vendo el coche?",
        a: "Quien sea titular el 1 de enero paga todo el año. Solo se prorratea por trimestres en la primera matriculación, la baja definitiva o la baja por robo (art. 96).",
      },
      {
        q: "¿Los coches eléctricos o antiguos pagan menos?",
        a: `Puede ser: la ley deja que cada ordenanza dé hasta un 75 % de bonificación según el carburante o el motor y hasta el 100 % a los vehículos históricos o de más de 25 años (art. 95.6). Las cuotas de esta página son sin bonificaciones; consulta la ordenanza${n ? ` de ${n}` : " de tu ayuntamiento"}.`,
      },
    ],
    en: [
      {
        q: "Where do I find the taxable base and the cadastral value?",
        a: "On last year's IBI bill, or on the Catastro's e-office (property section). The taxable base (base liquidable) is the cadastral value less the reduction the law applies for nine years after a cadastral revaluation; with none, they are the same.",
      },
      {
        q: n ? `Why is my ${n} bill not exactly base × rate?` : "Why is the bill not exactly base × rate?",
        a: `The gross tax is the taxable base times the rate (art. 71 of the Local Finance Act)${ex ? `: ${ex.b} × ${ex.r} = ${ex.q}` : ""}. The ordinance's rebates (large family, solar panels, social housing…) then come off, and surcharges such as the one on empty homes may be added. The costliest shops, offices and industrial buildings can have a higher rate (art. 72.4).${recent ? ` ${n} revalued its cadastral values in ${recent}: the base reduction lasts nine years.` : ""}`,
      },
      {
        q: "Who pays the IBI if I sell the flat mid-year?",
        a: "The tax falls due on 1 January: the council charges whoever owned it that day (arts. 63 and 75 of the act). Any split between buyer and seller agreed in the deed is a matter between them.",
      },
      {
        q: "Who pays the road tax if I sell the car?",
        a: "Whoever is the registered keeper on 1 January pays the whole year. It is prorated by quarters only on first registration, permanent deregistration or deregistration after theft (art. 96).",
      },
      {
        q: "Do electric or old cars pay less?",
        a: `They may: the law lets each ordinance give up to 75% off by fuel or engine type and up to 100% for historic vehicles or those over 25 years old (art. 95.6). The fees on this page are before rebates; check ${n ? `${n}'s` : "your council's"} ordinance.`,
      },
    ],
  }[locale];
  return out;
}

/** "L'Hospitalet" at a sentence start. */
function caStart2(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

import type { SourceMethodSpec } from "@/lib/content/source-method";
import { caA, caDe, caStart } from "@/lib/programmatic/holidays/names";

import { WP_AS_OF, SNAPSHOT, latest, monthlyCost } from "./data";
import { money, perM3, townName } from "./copy";
import type { WpLocale, WpTown } from "./types";

/**
 * Pure pieces of the pages: the ACA pages they quote (read 2 Dec 2026, HTTP
 * 200, Catalan text as published), the FAQ (every figure from data.ts) and
 * the "Font i mètode" spec.
 */

export const ACA = {
  composition: "https://aca.gencat.cat/ca/laca/observatori-del-preu-de-laigua/preu-de-laigua-composicio-serveis-i-altres-conceptes/",
  byTown: "https://aca.gencat.cat/ca/laca/observatori-del-preu-de-laigua/Preu-per-municipis-i-evolucio/",
  management: "https://aca.gencat.cat/ca/laca/observatori-del-preu-de-laigua/Tipus-de-gestio/",
  bill: "https://aca.gencat.cat/ca/laca/observatori-del-preu-de-laigua/factura-de-laigua-i-estructura-de-la-tarifa/",
  socialCanon: "https://aca.gencat.cat/ca/laca/campanyes-i-divulgacio/campanyes/tarifa-social-canon-aigua/",
  canon: "https://aca.gencat.cat/ca/laca/canon-i-altres-tributs/canon-de-laigua/",
} as const;

/** Quotes of the ACA's pages (Catalan, read 2 Dec 2026). */
export const ACA_QUOTE = {
  dataset:
    "Els preus corresponen a les tarifes vigents a 1 de gener de cada any i s’expressen sense IVA. Les dades fan referència a l’ús domèstic i es calculen a partir d’un consum de referència de 12 m³ al mes.",
  household: "s’ha considerat un habitatge tipus de tres persones, situat al nucli urbà i amb comptador de tipus C.",
  who: "és cada municipi qui estableix la tarifa de subministrament i la taxa de clavegueram.",
  canon: "És un impost ambiental que grava l’ús de l’aigua i la contaminació que el seu abocament pot produir.",
  sewer: "La taxa del clavegueram es recapta per compte dels respectius ajuntaments i sol anar lligada al consum d’aigua, encara que podem trobar tarifes on la base de càlcul sigui, per exemple, el valor cadastral.",
  vat: "El tipus de l’IVA del subministrament d’aigua és del 10%. Pel que fa a les quotes de conservació de comptadors i connexions el tipus de l’IVA és del 21%.",
  management:
    "Es realitza una gestió directa quan el servei el presta el propi ens local o bé un organisme o entitat amb capital social íntegrament públic; i es realitza una gestió indirecta mitjançant qualsevol de les formes establertes en la normativa de Contractes del Sector Públic.",
  blocks: "majoritàriament és de blocs creixents, de manera que a més consum correspon un preu més elevat per metre cúbic.",
  fixed: "Aquesta part fixa es basa en un mínim de facturació, una quota fixa o ambdues.",
  socialCanon:
    "Aquesta bonificació consisteix en bonificar en un 100% el cànon de l'aigua per a les famílies més vulnerables i que consumeixen fins a 27 m3/trimestre",
  socialHow: "La tarifa social del cànon de l'aigua es pot demanar trucant al 012 o realitzant el tràmit a través del web de l'ACA i al web tràmits gencat.",
} as const;

/** "Font i mètode": the ACA's dataset and its pages, the read day. */
export function wpSourceMethod(): SourceMethodSpec {
  return {
    kind: "data",
    sources: [
      { name: { ca: "Agència Catalana de l'Aigua: Preu de l'aigua per municipi a Catalunya (dades obertes)", es: "Agència Catalana de l'Aigua: Precio del agua por municipio en Cataluña (datos abiertos)", en: "Catalan Water Agency: Water price by municipality in Catalonia (open data)" }, url: SNAPSHOT.source.url },
      { name: { ca: "ACA: preu de l'aigua, composició i conceptes", es: "ACA: precio del agua, composición y conceptos", en: "ACA: water price, what it is made of" }, url: ACA.composition },
    ],
    rules: [],
    checkedOn: WP_AS_OF,
    simulator: { name: { ca: "Simulador de la factura per municipi i consum (ACA)", es: "Simulador de la factura por municipio y consumo (ACA)", en: "Bill simulator by town and consumption (ACA)" }, url: ACA.byTown },
    note: {
      ca: "Preus en €/m³ sense IVA de les tarifes vigents l'1 de gener, per a una llar de tres persones que gasta 12 m³ al mes (la referència de l'ACA, que hi inclou les quotes fixes). La factura mensual és aquest preu per 12; les mitjanes són simples, no ponderades per població.",
      es: "Precios en €/m³ sin IVA de las tarifas vigentes el 1 de enero, para un hogar de tres personas que gasta 12 m³ al mes (la referencia de la ACA, que incluye las cuotas fijas). La factura mensual es ese precio por 12; las medias son simples, no ponderadas por población.",
      en: "Prices in €/m³ before VAT, tariffs in force on 1 January, for a three-person home using 12 m³ a month (the Agency's reference, fixed charges included). The monthly bill is that price times 12; means are plain, not weighted by population.",
    },
  };
}

/** The FAQ of a town page, or of the hub when `t` is null. */
export function wpFaq(locale: WpLocale, t: WpTown | null): { q: string; a: string }[] {
  const n = t ? townName(t, locale) : null;
  const y = t ? latest(t) : null;
  const ex = y ? { p: perM3(y.total, locale), m: money(monthlyCost(y.total), locale), c: perM3(y.canon, locale), s: perM3(y.sewer, locale) } : null;
  return {
    ca: [
      {
        q: "Què és el cànon de l'aigua?",
        a: `L'impost ambiental de la Generalitat que gestiona l'Agència Catalana de l'Aigua: grava l'ús de l'aigua i la contaminació que genera, i el paga tothom a la factura de l'aigua. ${ex ? `${caStart(caA(n!))} és de ${ex.c} el 2026; no el fixa l'ajuntament.` : "No el fixa l'ajuntament: el 2026, la majoria de municipis catalans tenen el mateix cànon per metre cúbic."}`,
      },
      {
        q: n ? `El preu ${caDe(n)} inclou l'IVA?` : "El preu inclou l'IVA?",
        a: `No. Els preus de l'ACA són sense IVA${ex ? ` (${ex.p} ${caDe(n!)})` : ""}. L'IVA del subministrament és del 10 % i el de les quotes de conservació del comptador, del 21 %; el del clavegueram depèn de com el cobra cada ajuntament. Per això no hi ha un únic «preu amb IVA».`,
      },
      {
        q: "I si gasto més o menys de 12 m³ al mes?",
        a: `El preu per metre cúbic canvia: la majoria de tarifes tenen una part fixa i blocs creixents, de manera que a més consum, més car és cada metre cúbic. ${ex ? `Els ${ex.m} al mes ${caDe(n!)} només valen per a 12 m³. ` : ""}Per a un altre consum, el simulador de l'ACA calcula la factura per municipi.`,
      },
      {
        q: "Com es demana la tarifa social?",
        a: "La del cànon, que val a tot Catalunya, es demana trucant al 012 o amb el tràmit de l'ACA: és una bonificació del 100 % del cànon per a llars vulnerables que gasten fins a 27 m³ per trimestre. Les tarifes socials del subministrament les aprova cada ajuntament: es demanen a l'ajuntament o a la companyia de l'aigua.",
      },
      {
        q: n ? `Per què el clavegueram ${caDe(n)} ${y!.sewer === 0 ? "és 0" : "es cobra per metre cúbic"}?` : "Per què en alguns municipis el clavegueram és 0?",
        a:
          y && y.sewer > 0
            ? `Perquè l'ajuntament el cobra lligat al consum: ${ex!.s} el 2026. L'ACA explica que la taxa de clavegueram es recapta per compte de cada ajuntament i sol anar lligada al consum d'aigua.`
            : "L'ACA hi posa 0 €/m³ quan no hi ha una taxa de clavegueram per metre cúbic a la factura de l'aigua. Segons l'ACA, la taxa sol anar lligada al consum, però alguns ajuntaments la calculen sobre una altra base, com el valor cadastral: en aquest cas no entra en aquest preu.",
      },
    ],
    es: [
      {
        q: "¿Qué es el canon del agua?",
        a: `El impuesto ambiental de la Generalitat que gestiona la Agència Catalana de l'Aigua: grava el uso del agua y la contaminación que genera, y lo paga todo el mundo en la factura del agua. ${ex ? `En ${n} es de ${ex.c} en 2026; no lo fija el ayuntamiento.` : "No lo fija el ayuntamiento: en 2026 la mayoría de municipios catalanes tienen el mismo canon por metro cúbico."}`,
      },
      {
        q: n ? `¿El precio de ${n} incluye el IVA?` : "¿El precio incluye el IVA?",
        a: `No. Los precios de la ACA son sin IVA${ex ? ` (${ex.p} en ${n})` : ""}. El IVA del suministro es del 10 % y el de las cuotas de conservación del contador, del 21 %; el del alcantarillado depende de cómo lo cobra cada ayuntamiento. Por eso no hay un único «precio con IVA».`,
      },
      {
        q: "¿Y si gasto más o menos de 12 m³ al mes?",
        a: `El precio por metro cúbico cambia: la mayoría de tarifas tienen una parte fija y bloques crecientes, de modo que a más consumo, más caro es cada metro cúbico. ${ex ? `Los ${ex.m} al mes de ${n} solo valen para 12 m³. ` : ""}Para otro consumo, el simulador de la ACA calcula la factura por municipio.`,
      },
      {
        q: "¿Cómo se pide la tarifa social?",
        a: "La del canon, que vale en toda Cataluña, se pide llamando al 012 o con el trámite de la ACA: es una bonificación del 100 % del canon para hogares vulnerables que gastan hasta 27 m³ por trimestre. Las tarifas sociales del suministro las aprueba cada ayuntamiento: se piden al ayuntamiento o a la compañía del agua.",
      },
      {
        q: n ? `¿Por qué el alcantarillado de ${n} ${y!.sewer === 0 ? "es 0" : "se cobra por metro cúbico"}?` : "¿Por qué en algunos municipios el alcantarillado es 0?",
        a:
          y && y.sewer > 0
            ? `Porque el ayuntamiento lo cobra ligado al consumo: ${ex!.s} en 2026. La ACA explica que la tasa de alcantarillado se recauda por cuenta de cada ayuntamiento y suele ir ligada al consumo de agua.`
            : "La ACA pone 0 €/m³ cuando no hay una tasa de alcantarillado por metro cúbico en la factura del agua. Según la ACA, la tasa suele ir ligada al consumo, pero algunos ayuntamientos la calculan sobre otra base, como el valor catastral: en ese caso no entra en este precio.",
      },
    ],
    en: [
      {
        q: "What is the cànon de l'aigua (water tax)?",
        a: `The Generalitat's environmental tax, run by the Catalan Water Agency: it taxes water use and the pollution it causes, and everyone pays it on the water bill. ${ex ? `In ${n} it is ${ex.c} in 2026; the council does not set it.` : "The council does not set it: in 2026 most Catalan towns have the same tax per cubic metre."}`,
      },
      {
        q: n ? `Does ${n}'s price include VAT?` : "Does the price include VAT?",
        a: `No. The Agency's prices are before VAT${ex ? ` (${ex.p} in ${n})` : ""}. VAT is 10% on supply and 21% on meter maintenance fees; on sewerage it depends on how each council charges it. So there is no single "price with VAT".`,
      },
      {
        q: "What if I use more or less than 12 m³ a month?",
        a: `The price per cubic metre changes: most tariffs have a fixed part and rising blocks, so the more you use, the dearer each cubic metre. ${ex ? `${n}'s ${ex.m} a month only holds for 12 m³. ` : ""}For any other use, the Agency's simulator works out the bill by town.`,
      },
      {
        q: "How do I apply for the social tariff?",
        a: "The water-tax one, valid across Catalonia, is requested by calling 012 or through the Agency's online procedure: 100% off the tax for vulnerable homes using up to 27 m³ a quarter. Social tariffs on supply are approved by each council: ask the council or the water company.",
      },
      {
        q: n ? `Why is ${n}'s sewerage ${y!.sewer === 0 ? "0" : "charged per cubic metre"}?` : "Why is sewerage 0 in some towns?",
        a:
          y && y.sewer > 0
            ? `Because the council charges it by consumption: ${ex!.s} in 2026. The Agency explains that the sewerage fee is collected on behalf of each council and is usually tied to water use.`
            : "The Agency enters 0 €/m³ when the water bill carries no sewerage fee per cubic metre. It says the fee is usually tied to consumption, but some councils base it on something else, such as the cadastral value: then it is not part of this price.",
      },
    ],
  }[locale];
}

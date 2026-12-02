import { caA, caComarca, caDe, caStart, esName } from "@/lib/programmatic/holidays/names";
import { caEl, dayMonthYear } from "@/lib/programmatic/holidays/format";
import { euros, num } from "@/lib/programmatic/rent-update/copy";

import type { LtLocale, TownTaxes } from "./types";

/**
 * Words of the municipal-taxes pages, small enough for the browser (the
 * calculator imports the formatters; nothing here reads the snapshot).
 * Every figure is passed in by the caller from data.ts.
 */

export const TITLE_MIN = 50;
export const TITLE_MAX = 60;

const L = <T,>(locale: LtLocale, v: Record<LtLocale, T>): T => v[locale];

/** "Mataró", "l'Hospitalet de Llobregat" in Catalan running text; "L'Hospitalet de Llobregat" in Spanish and English. */
export function townName(t: Pick<TownTaxes, "name">, locale: LtLocale): string {
  return locale === "ca" ? t.name : esName(t.name);
}

/** Start of a line or a table cell. */
export function displayTown(t: Pick<TownTaxes, "name">, locale: LtLocale): string {
  return caStart(townName(t, locale));
}

/** A rate as Hisenda or the ordinance prints it, trailing zeros off but at least two decimals: "0,66 %", "0,7686 %", "1,30 %". */
export function rateText(ratePct: number, locale: LtLocale): string {
  let d = 2;
  while (d < 5 && Math.abs(ratePct * 10 ** d - Math.round(ratePct * 10 ** d)) > 1e-6) d += 1;
  const s = num(ratePct, d, locale);
  return locale === "en" ? `${s}%` : `${s} %`;
}

/** A coefficient or a plain number with two decimals: "2,00", "3.80". */
export function twoDec(n: number, locale: LtLocale): string {
  return num(n, 2, locale);
}

/** "655,60 €" / "€655.60": always with cents (quotas are to the cent). */
export function money(n: number, locale: LtLocale): string {
  return euros(n, locale);
}

/** "100.000 €" / "€100,000". */
export function wholeEuros(n: number, locale: LtLocale): string {
  return locale === "en" ? `€${num(n, 0, locale)}` : `${num(n, 0, locale)} €`;
}

export function dayText(iso: string, locale: LtLocale): string {
  return dayMonthYear(iso, locale);
}

/** "el Vallès Occidental" (ca), "Vallès Occidental" (es, en). */
export function comarcaText(comarca: string, locale: LtLocale): string {
  return locale === "ca" ? caComarca(comarca) : comarca;
}

/* ------------------------------------------------------------- metadata */

/** The fullest title of 50-60 characters; else the fullest that fits in 60. */
export function pickTitle(candidates: string[]): string {
  return candidates.find((c) => c.length >= TITLE_MIN && c.length <= TITLE_MAX) ?? candidates.find((c) => c.length <= TITLE_MAX) ?? candidates.at(-1)!;
}

export function townTitle(t: Pick<TownTaxes, "name">, locale: LtLocale): string {
  const n = townName(t, locale);
  return pickTitle(
    L(locale, {
      ca: [
        `IBI i impost de circulació ${caA(n)} 2026: tipus i quotes`,
        `IBI i impost de circulació ${caA(n)} el 2026: quotes`,
        `IBI i impost de circulació ${caA(n)} 2026`,
        `IBI i IVTM ${caA(n)} 2026: tipus i quotes`,
        `IBI i IVTM ${caA(n)} 2026`,
      ],
      es: [
        `IBI e impuesto de circulación en ${n} 2026: tipos y cuotas`,
        `IBI e impuesto de circulación de ${n} 2026: cuotas`,
        `IBI e impuesto de circulación en ${n} 2026`,
        `IBI e IVTM en ${n} 2026: tipos y cuotas`,
        `IBI e IVTM en ${n} 2026`,
      ],
      en: [
        `${n} IBI property tax and road tax 2026: rates and fees`,
        `${n} IBI property tax and road tax 2026: rates`,
        `${n} property tax (IBI) and road tax 2026`,
        `${n} IBI and road tax 2026: rates and fees`,
        `${n} IBI and road tax 2026: rates`,
        `${n} IBI and road tax 2026`,
      ],
    }),
  );
}

export function townDescription(t: TownTaxes, locale: LtLocale, urban: number, car: number): string {
  const n = townName(t, locale);
  const r = rateText(urban, locale);
  const c = money(car, locale);
  return L(locale, {
    ca: `Tipus de l'IBI ${caDe(n)} el 2026: ${r} (urbà, Ministeri d'Hisenda). Impost de circulació: ${c} un cotxe de 8 a 11,99 CV; motos i furgonetes. Calculadora de l'IBI.`,
    es: `Tipo del IBI en ${n} en 2026: ${r} (urbano, Ministerio de Hacienda). Impuesto de circulación: ${c} un coche de 8 a 11,99 CV; motos y furgonetas. Calculadora del IBI.`,
    en: `${n}'s 2026 IBI property tax rate: ${r} (urban, Spain's Ministry of Finance). Road tax (IVTM): ${c} for a car of 8 to 11.99 fiscal hp; motorbikes and vans. IBI calculator.`,
  });
}

export function townH1(t: Pick<TownTaxes, "name">, locale: LtLocale): string {
  const n = townName(t, locale);
  return L(locale, {
    ca: `IBI i impost de circulació ${caA(n)}: tipus i quotes del 2026`,
    es: `IBI e impuesto de circulación en ${n}: tipos y cuotas de 2026`,
    en: `${n} property tax (IBI) and road tax (IVTM): 2026 rates and fees`,
  });
}

export function hubTitle(locale: LtLocale): string {
  return L(locale, {
    ca: "IBI i impost de circulació 2026 per municipi a Catalunya",
    es: "IBI e impuesto de circulación 2026 por municipio en Cataluña",
    en: "IBI property tax and road tax 2026 by town in Catalonia",
  });
}

export function hubH1(locale: LtLocale): string {
  return L(locale, {
    ca: "IBI i impost de circulació del 2026 als 50 municipis més poblats de Catalunya",
    es: "IBI e impuesto de circulación de 2026 en los 50 municipios más poblados de Cataluña",
    en: "IBI property tax and road tax in 2026 in Catalonia's 50 largest towns",
  });
}

export function hubDescription(locale: LtLocale, count: number): string {
  return L(locale, {
    ca: `Tipus de l'IBI urbà, rústic i especial i quota de l'impost de circulació el 2026 a ${count} municipis catalans, del Ministeri d'Hisenda, amb calculadora de l'IBI.`,
    es: `Tipo del IBI urbano, rústico y especial y cuota del impuesto de circulación en 2026 en ${count} municipios catalanes, del Ministerio de Hacienda, con calculadora del IBI.`,
    en: `Urban, rural and special IBI rates and the road tax (IVTM) in 2026 for ${count} Catalan towns, from Spain's Ministry of Finance, with an IBI calculator.`,
  });
}

/* ------------------------------------------------------------- the lead */

export function townLead(t: TownTaxes, locale: LtLocale, x: { urban: number; quota: number; car: number; carCoef: number }): string {
  const n = townName(t, locale);
  const r = rateText(x.urban, locale);
  const q = money(x.quota, locale);
  const c = money(x.car, locale);
  const atMax = x.carCoef >= 2;
  const k = twoDec(x.carCoef, locale);
  return L(locale, {
    ca: `El tipus de l'IBI urbà ${caDe(n)} el 2026 és ${caEl(r)}: amb una base liquidable de 100.000 €, la quota íntegra és de ${q} abans de bonificacions. Un cotxe de 8 a 11,99 cavalls fiscals paga ${c} d'impost de circulació, ${atMax ? "el doble de la quota mínima de la llei, el màxim permès" : `${k} vegades la quota mínima de la llei (el màxim és el doble)`}.`,
    es: `El tipo del IBI urbano en ${n} en 2026 es el ${r}: con una base liquidable de 100.000 €, la cuota íntegra es de ${q} antes de bonificaciones. Un coche de 8 a 11,99 caballos fiscales paga ${c} de impuesto de circulación, ${atMax ? "el doble de la cuota mínima de la ley, el máximo permitido" : `${k} veces la cuota mínima de la ley (el máximo es el doble)`}.`,
    en: `${n}'s urban IBI rate in 2026 is ${r}: on a €100,000 taxable base (base liquidable) the gross tax is ${q} before rebates. A car of 8 to 11.99 fiscal horsepower pays ${c} in road tax, ${atMax ? "twice the legal minimum, the highest allowed" : `${k} times the legal minimum (the cap is twice)`}.`,
  });
}

/** What the figures are and for which year: under the lead on every page. */
export function yearNote(locale: LtLocale, readOn: string): string {
  const d = dayText(readOn, locale);
  return L(locale, {
    ca: `Xifres del 2026, les que publica el Ministeri d'Hisenda per a cada ajuntament (llegides ${caEl(d)}). Els tipus del 2027 els fixen les ordenances fiscals que els ajuntaments publiquen a final de desembre: els revisarem a partir de l'1 de gener de 2027.`,
    es: `Cifras de 2026, las que publica el Ministerio de Hacienda para cada ayuntamiento (leídas el ${d}). Los tipos de 2027 los fijan las ordenanzas fiscales que los ayuntamientos publican a final de diciembre: los revisaremos a partir del 1 de enero de 2027.`,
    en: `2026 figures, as Spain's Ministry of Finance publishes them for each council (read on ${d}). The 2027 rates are set by the tax ordinances councils publish in late December: we will review them from 1 January 2027.`,
  });
}

/* ------------------------------------------------------------- labels */

export const IVTM_ROWS: Record<LtLocale, { cars: string[]; buses: string[]; trucks: string[]; tractors: string[]; trailers: string[]; mopeds: string; motorcycles: string[] }> = {
  ca: {
    cars: ["Menys de 8 cavalls fiscals", "De 8 a 11,99 cavalls fiscals", "De 12 a 15,99 cavalls fiscals", "De 16 a 19,99 cavalls fiscals", "20 cavalls fiscals o més"],
    buses: ["Menys de 21 places", "De 21 a 50 places", "Més de 50 places"],
    trucks: ["Menys de 1.000 kg de càrrega útil", "De 1.000 a 2.999 kg", "De més de 2.999 a 9.999 kg", "Més de 9.999 kg"],
    tractors: ["Menys de 16 cavalls fiscals", "De 16 a 25 cavalls fiscals", "Més de 25 cavalls fiscals"],
    trailers: ["De més de 750 a menys de 1.000 kg de càrrega útil", "De 1.000 a 2.999 kg", "Més de 2.999 kg"],
    mopeds: "Ciclomotors",
    motorcycles: ["Motos fins a 125 cc", "Motos de més de 125 a 250 cc", "Motos de més de 250 a 500 cc", "Motos de més de 500 a 1.000 cc", "Motos de més de 1.000 cc"],
  },
  es: {
    cars: ["Menos de 8 caballos fiscales", "De 8 a 11,99 caballos fiscales", "De 12 a 15,99 caballos fiscales", "De 16 a 19,99 caballos fiscales", "20 caballos fiscales o más"],
    buses: ["Menos de 21 plazas", "De 21 a 50 plazas", "Más de 50 plazas"],
    trucks: ["Menos de 1.000 kg de carga útil", "De 1.000 a 2.999 kg", "De más de 2.999 a 9.999 kg", "Más de 9.999 kg"],
    tractors: ["Menos de 16 caballos fiscales", "De 16 a 25 caballos fiscales", "Más de 25 caballos fiscales"],
    trailers: ["De más de 750 a menos de 1.000 kg de carga útil", "De 1.000 a 2.999 kg", "Más de 2.999 kg"],
    mopeds: "Ciclomotores",
    motorcycles: ["Motos hasta 125 cc", "Motos de más de 125 a 250 cc", "Motos de más de 250 a 500 cc", "Motos de más de 500 a 1.000 cc", "Motos de más de 1.000 cc"],
  },
  en: {
    cars: ["Under 8 fiscal hp", "8 to 11.99 fiscal hp", "12 to 15.99 fiscal hp", "16 to 19.99 fiscal hp", "20 fiscal hp or more"],
    buses: ["Under 21 seats", "21 to 50 seats", "Over 50 seats"],
    trucks: ["Under 1,000 kg payload", "1,000 to 2,999 kg", "Over 2,999 to 9,999 kg", "Over 9,999 kg"],
    tractors: ["Under 16 fiscal hp", "16 to 25 fiscal hp", "Over 25 fiscal hp"],
    trailers: ["Over 750 and under 1,000 kg payload", "1,000 to 2,999 kg", "Over 2,999 kg"],
    mopeds: "Mopeds",
    motorcycles: ["Motorbikes up to 125 cc", "Motorbikes over 125 to 250 cc", "Motorbikes over 250 to 500 cc", "Motorbikes over 500 to 1,000 cc", "Motorbikes over 1,000 cc"],
  },
};

export function words(locale: LtLocale) {
  return L(locale, {
    ca: {
      facts: { urban: "IBI urbà", rustic: "IBI rústic", bice: "IBI béns especials", revision: "Última revisió cadastral", car: "Cotxe de 8 a 11,99 CV", icio: "ICIO (obres)" },
      ibiH2: "Tipus de l'IBI el 2026",
      compareH2: "Comparació amb la comarca, la província i Catalunya",
      calcH2: "Calcula el teu IBI",
      ivtmH2: "Impost de circulació (IVTM) del 2026",
      carsH3: "Cotxes (turismes)",
      motosH3: "Motos i ciclomotors",
      othersH3: "Furgonetes, camions, autobusos, tractors i remolcs",
      worksH2: "Obres (ICIO) i activitats econòmiques (IAE)",
      plusH2: "Plusvàlua municipal",
      y2027H2: "I el 2027?",
      checkH2: "Contrastat amb l'ordenança fiscal",
      nearH2: "Municipis propers",
      faqH2: "Preguntes freqüents",
      methodH2: "Font i mètode",
      sourcesH2: "Fonts",
      cols: { what: "Concepte", rate: "Tipus 2026", vehicle: "Vehicle", quota: "Quota 2026", min: "Mínim de la llei", coef: "Vegades el mínim", place: "Àmbit", urban: "IBI urbà", car: "Cotxe 8-11,99 CV", town: "Municipi", comarca: "Comarca", rustic: "IBI rústic" },
      rowUrban: "Béns urbans (ús residencial)",
      rowRustic: "Béns rústics",
      rowBice: "Béns de característiques especials",
      meanOf: (n: number) => `mitjana dels tipus de ${n} municipis`,
      catalonia: "Catalunya",
      province: (p: string) => `Província de ${p}`,
      hub: "Tots els municipis",
      seeTown: "IBI i impost de circulació",
    },
    es: {
      facts: { urban: "IBI urbano", rustic: "IBI rústico", bice: "IBI bienes especiales", revision: "Última revisión catastral", car: "Coche de 8 a 11,99 CV", icio: "ICIO (obras)" },
      ibiH2: "Tipo del IBI en 2026",
      compareH2: "Comparación con la comarca, la provincia y Cataluña",
      calcH2: "Calcula tu IBI",
      ivtmH2: "Impuesto de circulación (IVTM) de 2026",
      carsH3: "Coches (turismos)",
      motosH3: "Motos y ciclomotores",
      othersH3: "Furgonetas, camiones, autobuses, tractores y remolques",
      worksH2: "Obras (ICIO) y actividades económicas (IAE)",
      plusH2: "Plusvalía municipal",
      y2027H2: "¿Y en 2027?",
      checkH2: "Contrastado con la ordenanza fiscal",
      nearH2: "Municipios cercanos",
      faqH2: "Preguntas frecuentes",
      methodH2: "Fuente y método",
      sourcesH2: "Fuentes",
      cols: { what: "Concepto", rate: "Tipo 2026", vehicle: "Vehículo", quota: "Cuota 2026", min: "Mínimo de la ley", coef: "Veces el mínimo", place: "Ámbito", urban: "IBI urbano", car: "Coche 8-11,99 CV", town: "Municipio", comarca: "Comarca", rustic: "IBI rústico" },
      rowUrban: "Bienes urbanos (uso residencial)",
      rowRustic: "Bienes rústicos",
      rowBice: "Bienes de características especiales",
      meanOf: (n: number) => `media de los tipos de ${n} municipios`,
      catalonia: "Cataluña",
      province: (p: string) => `Provincia de ${p}`,
      hub: "Todos los municipios",
      seeTown: "IBI e impuesto de circulación",
    },
    en: {
      facts: { urban: "Urban IBI", rustic: "Rural IBI", bice: "Special-property IBI", revision: "Last cadastral revaluation", car: "Car, 8 to 11.99 hp", icio: "ICIO (building works)" },
      ibiH2: "IBI rates in 2026",
      compareH2: "Compared with the comarca, the province and Catalonia",
      calcH2: "Work out your IBI",
      ivtmH2: "Road tax (IVTM) in 2026",
      carsH3: "Cars",
      motosH3: "Motorbikes and mopeds",
      othersH3: "Vans, lorries, buses, tractors and trailers",
      worksH2: "Building works (ICIO) and business tax (IAE)",
      plusH2: "Plusvalía municipal tax",
      y2027H2: "What about 2027?",
      checkH2: "Checked against the tax ordinance",
      nearH2: "Nearby towns",
      faqH2: "Questions",
      methodH2: "Source and method",
      sourcesH2: "Sources",
      cols: { what: "Item", rate: "2026 rate", vehicle: "Vehicle", quota: "2026 fee", min: "Legal minimum", coef: "Times the minimum", place: "Area", urban: "Urban IBI", car: "Car 8-11.99 hp", town: "Town", comarca: "Comarca", rustic: "Rural IBI" },
      rowUrban: "Urban property (residential use)",
      rowRustic: "Rural property",
      rowBice: "Special-characteristics property",
      meanOf: (n: number) => `mean of the rates of ${n} towns`,
      catalonia: "Catalonia",
      province: (p: string) => `Province of ${p}`,
      hub: "All towns",
      seeTown: "IBI and road tax",
    },
  });
}

/* ------------------------------------------------------------- calculator */

export const CALC_WORDS: Record<
  LtLocale,
  { title: string; intro: string; town: string; base: string; baseHint: string; result: string; rateLine: (r: string) => string; compare: (r: string, q: string) => string; invalid: string; note: string; noscript: string }
> = {
  ca: {
    title: "Calculadora de l'IBI 2026",
    intro: "Tria el municipi i escriu la base liquidable del teu rebut de l'IBI. La calculadora aplica el tipus urbà del 2026.",
    town: "Municipi",
    base: "Base liquidable",
    baseHint: "És al rebut de l'IBI. Si el teu municipi no aplica cap reducció (art. 66-68 de la llei d'hisendes locals), coincideix amb el valor cadastral.",
    result: "Quota íntegra de l'IBI 2026",
    rateLine: (r) => `Tipus urbà del 2026: ${r}`,
    compare: (r, q) => `Amb la mitjana dels tipus de Catalunya (${r}) serien ${q}.`,
    invalid: "Escriu una base liquidable més gran que zero.",
    note: "Abans de bonificacions (família nombrosa, plaques solars…) i de recàrrecs, que fixa cada ordenança. És una estimació: l'import oficial és el del rebut.",
    noscript: "Sense JavaScript, la calculadora mostra l'exemple de 100.000 €.",
  },
  es: {
    title: "Calculadora del IBI 2026",
    intro: "Elige el municipio y escribe la base liquidable de tu recibo del IBI. La calculadora aplica el tipo urbano de 2026.",
    town: "Municipio",
    base: "Base liquidable",
    baseHint: "Está en el recibo del IBI. Si tu municipio no aplica ninguna reducción (arts. 66-68 de la ley de haciendas locales), coincide con el valor catastral.",
    result: "Cuota íntegra del IBI 2026",
    rateLine: (r) => `Tipo urbano de 2026: ${r}`,
    compare: (r, q) => `Con la media de los tipos de Cataluña (${r}) serían ${q}.`,
    invalid: "Escribe una base liquidable mayor que cero.",
    note: "Antes de bonificaciones (familia numerosa, placas solares…) y de recargos, que fija cada ordenanza. Es una estimación: el importe oficial es el del recibo.",
    noscript: "Sin JavaScript, la calculadora muestra el ejemplo de 100.000 €.",
  },
  en: {
    title: "IBI property tax calculator 2026",
    intro: "Pick the town and enter the taxable base (base liquidable) on your IBI bill. The calculator applies the 2026 urban rate.",
    town: "Town",
    base: "Taxable base (base liquidable)",
    baseHint: "It is on the IBI bill. If your town applies no reduction (arts. 66-68 of the Local Finance Act), it equals the cadastral value.",
    result: "Gross IBI tax 2026 (cuota íntegra)",
    rateLine: (r) => `2026 urban rate: ${r}`,
    compare: (r, q) => `At Catalonia's mean rate (${r}) it would be ${q}.`,
    invalid: "Enter a taxable base above zero.",
    note: "Before rebates (large family, solar panels…) and surcharges, which each ordinance sets. An estimate: the official amount is the one on the bill.",
    noscript: "Without JavaScript, the calculator shows the €100,000 example.",
  },
};

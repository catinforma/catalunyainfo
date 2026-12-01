import { calcPath } from "@/lib/programmatic/calculators/paths";
import { caA, caComarca, caDe, caStart, esName } from "@/lib/programmatic/holidays/names";
import { dayMonthYear } from "@/lib/programmatic/holidays/format";
import { elDay, euros, num, pct } from "@/lib/programmatic/rent-update/copy";
import type { Verdict } from "@/lib/programmatic/zona-tensionada/copy";

import { SNAPSHOT, ZONES_AS_OF, change, comarcaSeries, latest, quarterParts, yearAgo, zoneFacts, type Change } from "./data";
import type { PilotTown, Quarter, QuarterValue, RpLocale } from "./types";

/**
 * Words of the rent-price family, in ca, es and en. Every figure comes from
 * the snapshot as published (two decimals, never rounded); the only worked-out
 * numbers are the one-year change (euros to the cent, percent to one
 * decimal) and the gap to the comarca, and the page says so.
 */

/** Title budget (characters, before the brand suffix composeTitle may add). */
export const TITLE_MAX = 60;

const L = <T,>(locale: RpLocale, v: Record<RpLocale, T>): T => v[locale];

/** "Mataró", "l'Hospitalet de Llobregat" (ca running text); "L'Hospitalet de Llobregat" (es, en). */
export function townName(t: Pick<PilotTown, "name">, locale: RpLocale): string {
  return locale === "ca" ? t.name : esName(t.name);
}

/** "805,44 €" / "€805.44". */
export const eur = (n: number, locale: RpLocale) => euros(n, locale);
const count = (n: number, locale: RpLocale) => num(n, 0, locale);

/* ------------------------------------------------------------- quarters */

const ORD: Record<RpLocale, string[]> = {
  ca: ["primer", "segon", "tercer", "quart"],
  es: ["primer", "segundo", "tercer", "cuarto"],
  en: ["first", "second", "third", "fourth"],
};
const ORD_SHORT: Record<RpLocale, string[]> = { ca: ["1r", "2n", "3r", "4t"], es: ["1.er", "2.º", "3.er", "4.º"], en: ["Q1", "Q2", "Q3", "Q4"] };
const MONTHS: Record<RpLocale, string[]> = {
  ca: ["gener-març", "abril-juny", "juliol-setembre", "octubre-desembre"],
  es: ["enero-marzo", "abril-junio", "julio-septiembre", "octubre-diciembre"],
  en: ["January-March", "April-June", "July-September", "October-December"],
};

/** "segon trimestre de 2026", "segundo trimestre de 2026", "second quarter of 2026". */
export function quarterLong(q: Quarter, locale: RpLocale): string {
  const { year, n } = quarterParts(q);
  const o = ORD[locale][n - 1]!;
  return locale === "en" ? `${o} quarter of ${year}` : `${o} trimestre de ${year}`;
}

/** "abril-juny 2026": the months, as the open data names the period. */
export function quarterMonths(q: Quarter, locale: RpLocale): string {
  const { year, n } = quarterParts(q);
  return `${MONTHS[locale][n - 1]} ${year}`;
}

/** "2n trim. 2026", "2.º trim. 2026", "Q2 2026". */
export function quarterShort(q: Quarter, locale: RpLocale): string {
  const { year, n } = quarterParts(q);
  return locale === "en" ? `Q${n} ${year}` : `${ORD_SHORT[locale][n - 1]} trim. ${year}`;
}

/** "2T 2026", "Q2 2026". */
export function quarterTiny(q: Quarter, locale: RpLocale): string {
  const { year, n } = quarterParts(q);
  return locale === "en" ? `Q${n} ${year}` : `${n}T ${year}`;
}

/* ------------------------------------------------------------- numbers */

/** "+42,04 €" / "−3,10 €" / "+€42.04". */
export function signedEur(n: number, locale: RpLocale): string {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  return `${sign}${eur(Math.abs(n), locale)}`;
}

/** "+5,5 %" / "−1,2 %" (one decimal, worked out). */
export function signedPct(n: number, locale: RpLocale): string {
  const r = Math.round(n * 10) / 10;
  const sign = r > 0 ? "+" : r < 0 ? "−" : "";
  return `${sign}${pct(Math.abs(r), 1, locale)}`;
}

function changeWords(c: Change, locale: RpLocale): string {
  const more = c.euros >= 0;
  const amount = eur(Math.abs(c.euros), locale);
  return L(locale, {
    ca: `${amount} ${more ? "més" : "menys"} (${signedPct(c.pct, locale)})`,
    es: `${amount} ${more ? "más" : "menos"} (${signedPct(c.pct, locale)})`,
    en: `${amount} ${more ? "more" : "less"} (${signedPct(c.pct, locale)})`,
  });
}

/* ------------------------------------------------------------- zone words */

/** The short answer for the hub table and the meta description. */
export const ZONE_SHORT: Record<Verdict, Record<RpLocale, string>> = {
  yes: { ca: "Sí", es: "Sí", en: "Yes" },
  partial: { ca: "En part", es: "En parte", en: "Partly" },
  pending: { ca: "Declarada, pendent del BOE", es: "Declarada, pendiente del BOE", en: "Declared, awaiting the BOE" },
  no: { ca: "No", es: "No", en: "No" },
};

function zoneMeta(v: Verdict, locale: RpLocale): string {
  return L(locale, {
    ca: { yes: "És zona tensionada.", partial: "Zona tensionada en part.", pending: "Zona tensionada pendent del BOE.", no: "No és zona tensionada." },
    es: { yes: "Es zona tensionada.", partial: "Zona tensionada en parte.", pending: "Zona tensionada pendiente del BOE.", no: "No es zona tensionada." },
    en: { yes: "A declared tight-market area.", partial: "Partly a tight-market area.", pending: "Tight-market area awaiting the BOE.", no: "Not a tight-market area." },
  })[v];
}

/* ------------------------------------------------------------- town page */

/** Shortest acceptable title first is not the aim: the fullest that fits in TITLE_MAX. */
export function townTitle(t: PilotTown, locale: RpLocale): string {
  const v = latest(t.series);
  const q = SNAPSHOT.latest;
  const price = eur(v.rent!, locale);
  const n = townName(t, locale);
  const candidates = L(locale, {
    ca: [
      `Preu del lloguer ${caA(n)} (${quarterShort(q, locale)}): ${price} al mes`,
      `Preu del lloguer ${caA(n)} (${quarterTiny(q, locale)}): ${price} al mes`,
      `Lloguer ${caA(n)} (${quarterTiny(q, locale)}): ${price} al mes`,
      `Lloguer ${caA(n)} (${quarterTiny(q, locale)}): ${price}/mes`,
      `Lloguer ${caA(n)}: ${price}/mes`,
    ],
    es: [
      `Precio del alquiler en ${n} (${quarterShort(q, locale)}): ${price} al mes`,
      `Precio del alquiler en ${n} (${quarterTiny(q, locale)}): ${price} al mes`,
      `Alquiler en ${n} (${quarterTiny(q, locale)}): ${price} al mes`,
      `Alquiler en ${n} (${quarterTiny(q, locale)}): ${price}/mes`,
      `Alquiler en ${n}: ${price}/mes`,
    ],
    en: [
      `Average rent in ${n} (${quarterShort(q, locale)}): ${price} a month`,
      `Rent in ${n} (${quarterShort(q, locale)}): ${price} a month`,
      `Rent in ${n} (${quarterShort(q, locale)}): ${price}/month`,
      `Rent in ${n}: ${price}/month`,
    ],
  });
  return candidates.find((c) => c.length <= TITLE_MAX) ?? candidates.at(-1)!;
}

export function townH1(t: PilotTown, locale: RpLocale): string {
  const n = townName(t, locale);
  return L(locale, {
    ca: `Preu del lloguer ${caA(n)}`,
    es: `Precio del alquiler en ${n}`,
    en: `Average rent in ${n}`,
  });
}

/** Meta description budget (metadata.ts clamps at 165 with an ellipsis; these never need it). */
export const DESCRIPTION_BUDGET = 165;

export function townDescription(t: PilotTown, locale: RpLocale): string {
  const v = latest(t.series);
  const c = change(t.series);
  const { n: qn, year } = quarterParts(SNAPSHOT.latest);
  const n = townName(t, locale);
  const zone = zoneMeta(zoneFacts(t, locale).answer.verdict, locale);
  const price = eur(v.rent!, locale);
  const leases = count(v.contracts ?? 0, locale);
  const yoy = c ? signedPct(c.pct, locale) : null;
  const build = (withLeases: boolean) =>
    L(locale, {
      ca: `Lloguer mitjà ${caA(n)}: ${price} al mes el ${ORD_SHORT.ca[qn - 1]} trimestre de ${year}${withLeases ? ` (${leases} contractes)` : ""}${yoy ? `, ${yoy} en un any` : ""}. ${zone} Font: Incasòl.`,
      es: `Alquiler medio en ${n}: ${price} al mes en el ${ORD_SHORT.es[qn - 1]} trimestre de ${year}${withLeases ? ` (${leases} contratos)` : ""}${yoy ? `, ${yoy} en un año` : ""}. ${zone} Fuente: Incasòl.`,
      en: `Average rent in ${n}: ${price} a month in ${quarterShort(SNAPSHOT.latest, locale)}${withLeases ? ` (${leases} leases)` : ""}${yoy ? `, ${yoy} on a year earlier` : ""}. ${zone} Source: Incasòl.`,
    });
  const full = build(true);
  return full.length <= DESCRIPTION_BUDGET ? full : build(false);
}

/** The answer, first on the page: the figure, the quarter, the leases, and the change on a year earlier. */
export function townLead(t: PilotTown, locale: RpLocale): string {
  const v = latest(t.series);
  const c = change(t.series);
  const q = SNAPSHOT.latest;
  const n = townName(t, locale);
  const contracts = count(v.contracts ?? 0, locale);
  const first = L(locale, {
    ca: `El lloguer mitjà dels contractes nous ${caA(n)} va ser de ${eur(v.rent!, locale)} al mes el ${quarterLong(q, locale)} (${MONTHS.ca[quarterParts(q).n - 1]}), segons les ${contracts} fiances dipositades a l'Incasòl.`,
    es: `El alquiler medio de los contratos nuevos en ${n} fue de ${eur(v.rent!, locale)} al mes en el ${quarterLong(q, locale)} (${MONTHS.es[quarterParts(q).n - 1]}), según las ${contracts} fianzas depositadas en el Incasòl.`,
    en: `The average rent of new leases in ${n} was ${eur(v.rent!, locale)} a month in the ${quarterLong(q, locale)} (${MONTHS.en[quarterParts(q).n - 1]}), from the ${contracts} deposits lodged with the Incasòl.`,
  });
  if (!c) {
    return `${first} ${L(locale, {
      ca: "Les dades obertes no donen el preu del mateix trimestre de l'any anterior.",
      es: "Los datos abiertos no dan el precio del mismo trimestre del año anterior.",
      en: "The open data gives no figure for the same quarter a year earlier.",
    })}`;
  }
  return `${first} ${L(locale, {
    ca: `Un any abans era de ${eur(c.from, locale)}: ${changeWords(c, locale)}.`,
    es: `Un año antes era de ${eur(c.from, locale)}: ${changeWords(c, locale)}.`,
    en: `A year earlier it was ${eur(c.from, locale)}: ${changeWords(c, locale)}.`,
  })}`;
}

export interface Fact {
  label: string;
  value: string;
  note?: string;
  href?: string;
}

function comarcaIn(comarca: string, locale: RpLocale): string {
  return L(locale, { ca: caDe(caComarca(comarca)), es: comarca, en: comarca });
}

/** The key figures beside the answer. */
export function townFacts(t: PilotTown, locale: RpLocale): Fact[] {
  const v = latest(t.series);
  const c = change(t.series);
  const q = SNAPSHOT.latest;
  const comarca = latest(comarcaSeries(t.comarca));
  const cat = latest(SNAPSHOT.catalonia);
  const zone = zoneFacts(t, locale);
  const n = townName(t, locale);
  const facts: Fact[] = [
    { label: L(locale, { ca: `Lloguer mitjà (${quarterMonths(q, locale)})`, es: `Alquiler medio (${quarterMonths(q, locale)})`, en: `Average rent (${quarterMonths(q, locale)})` }), value: `${eur(v.rent!, locale)}${L(locale, { ca: " al mes", es: " al mes", en: " a month" })}` },
  ];
  if (c)
    facts.push({
      label: L(locale, { ca: "Variació en un any", es: "Variación en un año", en: "Change on a year earlier" }),
      value: `${signedEur(c.euros, locale)} (${signedPct(c.pct, locale)})`,
      note: L(locale, { ca: `${quarterMonths(yearAgo(t.series)!.q, locale)}: ${eur(c.from, locale)}`, es: `${quarterMonths(yearAgo(t.series)!.q, locale)}: ${eur(c.from, locale)}`, en: `${quarterMonths(yearAgo(t.series)!.q, locale)}: ${eur(c.from, locale)}` }),
    });
  facts.push({ label: L(locale, { ca: "Contractes nous registrats", es: "Contratos nuevos registrados", en: "New leases registered" }), value: count(v.contracts ?? 0, locale) });
  if (comarca.rent !== null) {
    const gap = Math.round((v.rent! - comarca.rent) * 100) / 100;
    facts.push({
      label: L(locale, { ca: `Mitjana ${comarcaIn(t.comarca, locale)}`, es: `Media de la comarca (${t.comarca})`, en: `${t.comarca} (comarca) average` }),
      value: eur(comarca.rent, locale),
      note:
        gap === 0
          ? L(locale, { ca: `${caStart(n)}: igual`, es: `${n}: igual`, en: `${n}: the same` })
          : L(locale, {
              ca: `${caStart(n)}: ${eur(Math.abs(gap), locale)} ${gap > 0 ? "més" : "menys"}`,
              es: `${n}: ${eur(Math.abs(gap), locale)} ${gap > 0 ? "más" : "menos"}`,
              en: `${n}: ${eur(Math.abs(gap), locale)} ${gap > 0 ? "more" : "less"}`,
            }),
    });
  }
  if (cat.rent !== null) facts.push({ label: L(locale, { ca: "Mitjana de Catalunya", es: "Media de Cataluña", en: "Catalonia average" }), value: eur(cat.rent, locale) });
  const until = zone.act?.until && zone.answer.verdict === "yes" ? `, ${untilDay(zone.act.until, locale)}` : "";
  facts.push({
    label: L(locale, { ca: "Zona tensionada", es: "Zona tensionada", en: "Tight-market area (rent cap)" }),
    value: `${ZONE_SHORT[zone.answer.verdict][locale]}${zone.extension?.extended ? L(locale, { ca: ", prorrogada", es: ", prorrogada", en: ", extended" }) : until}`,
    href: "#zona-tensionada",
  });
  return facts;
}

export interface SeriesRow {
  q: Quarter;
  label: string;
  town: string;
  contracts: string;
  comarca: string;
  catalonia: string;
}

/** The last 8 quarters, newest first; an empty quarter says "not published", never a guess. */
export function seriesRows(t: PilotTown, locale: RpLocale): SeriesRow[] {
  const none = L(locale, { ca: "no publicat", es: "no publicado", en: "not published" });
  const cell = (v: QuarterValue | undefined) => (v?.rent == null ? none : eur(v.rent, locale));
  const com = comarcaSeries(t.comarca);
  return t.series
    .map((v, i) => ({
      q: v.q,
      label: quarterMonths(v.q, locale),
      town: cell(v),
      contracts: v.contracts == null ? none : count(v.contracts, locale),
      comarca: cell(com[i]),
      catalonia: cell(SNAPSHOT.catalonia[i]),
    }))
    .reverse();
}

export interface TownWords {
  title: string;
  description: string;
  h1: string;
  lead: string;
  headings: { zone: string; zoneMeans: string; zoneRefs: string; series: string; comarca: string; neighbours: string; tools: string; method: string; sources: string };
  cols: { quarter: string; town: string; contracts: string; comarca: string; catalonia: string };
  comarcaCols: { town: string; rent: string; contracts: string };
  seriesNote: string;
  comarcaIntro: string;
  checkerLink: string;
  rentCalc: string;
  hub: string;
  holidays: string;
  method: string[];
  readOn: string;
}

export function townWords(t: PilotTown, locale: RpLocale): TownWords {
  const n = townName(t, locale);
  const q = SNAPSHOT.latest;
  const comarca = latest(comarcaSeries(t.comarca));
  return {
    title: townTitle(t, locale),
    description: townDescription(t, locale),
    h1: townH1(t, locale),
    lead: townLead(t, locale),
    headings: L(locale, {
      ca: { zone: `És zona tensionada ${n}?`, zoneMeans: "Què vol dir per a qui lloga", zoneRefs: "Referència oficial", series: "Evolució dels últims 8 trimestres", comarca: `${caStart(n)} i la resta ${comarcaIn(t.comarca, locale)}`, neighbours: "Lloguer en altres municipis", tools: "Calcula i comprova", method: "D'on surt la xifra", sources: "Fonts" },
      es: { zone: `¿Es zona tensionada ${n}?`, zoneMeans: "Qué significa para quien alquila", zoneRefs: "Referencia oficial", series: "Evolución de los últimos 8 trimestres", comarca: `${n} y el resto de la comarca (${t.comarca})`, neighbours: "Alquiler en otros municipios", tools: "Calcula y comprueba", method: "De dónde sale la cifra", sources: "Fuentes" },
      en: { zone: `Is ${n} a tight-market area (zona tensionada)?`, zoneMeans: "What it means for tenants", zoneRefs: "Official reference", series: "The last 8 quarters", comarca: `${n} and the rest of ${t.comarca}`, neighbours: "Rent in other towns", tools: "Calculate and check", method: "Where the figure comes from", sources: "Sources" },
    }),
    cols: L(locale, {
      ca: { quarter: "Trimestre", town: caStart(n), contracts: "Contractes", comarca: caStart(caComarca(t.comarca)), catalonia: "Catalunya" },
      es: { quarter: "Trimestre", town: n, contracts: "Contratos", comarca: t.comarca, catalonia: "Cataluña" },
      en: { quarter: "Quarter", town: n, contracts: "Leases", comarca: t.comarca, catalonia: "Catalonia" },
    }),
    comarcaCols: L(locale, {
      ca: { town: "Municipi", rent: `Lloguer mitjà (${quarterTiny(q, locale)})`, contracts: "Contractes" },
      es: { town: "Municipio", rent: `Alquiler medio (${quarterTiny(q, locale)})`, contracts: "Contratos" },
      en: { town: "Town", rent: `Average rent (${quarterTiny(q, locale)})`, contracts: "Leases" },
    }),
    seriesNote: L(locale, {
      ca: "Lloguer mitjà mensual dels contractes amb la fiança dipositada a l'Incasòl cada trimestre. «No publicat»: les dades obertes no donen el preu d'aquell trimestre (passa amb gairebé tots els municipis el gener-març de 2026).",
      es: "Alquiler medio mensual de los contratos con la fianza depositada en el Incasòl cada trimestre. «No publicado»: los datos abiertos no dan el precio de ese trimestre (pasa con casi todos los municipios en enero-marzo de 2026).",
      en: "Average monthly rent of the leases whose deposit was lodged with the Incasòl in each quarter. “Not published”: the open data gives no figure for that quarter (true of almost every town for January-March 2026).",
    }),
    comarcaIntro:
      comarca.rent === null
        ? ""
        : L(locale, {
            ca: `La mitjana ${comarcaIn(t.comarca, locale)} el ${quarterLong(q, locale)} va ser de ${eur(comarca.rent, locale)} al mes (${count(comarca.contracts ?? 0, locale)} contractes). Aquests són els municipis de la comarca amb preu publicat, de més a menys contractes:`,
            es: `La media de la comarca (${t.comarca}) en el ${quarterLong(q, locale)} fue de ${eur(comarca.rent, locale)} al mes (${count(comarca.contracts ?? 0, locale)} contratos). Estos son los municipios de la comarca con precio publicado, de más a menos contratos:`,
            en: `The ${t.comarca} average in the ${quarterLong(q, locale)} was ${eur(comarca.rent, locale)} a month (${count(comarca.contracts ?? 0, locale)} leases). These are the comarca's towns with a published figure, most leases first:`,
          }),
    checkerLink: L(locale, { ca: "Comprova qualsevol municipi al cercador de zones tensionades", es: "Comprueba cualquier municipio en el buscador de zonas tensionadas", en: "Check any town in the tight-market area finder" }),
    rentCalc: L(locale, { ca: "Calcula l'actualització anual del teu lloguer (IPC o IRAV)", es: "Calcula la actualización anual de tu alquiler (IPC o IRAV)", en: "Work out your yearly rent increase (CPI or IRAV)" }),
    hub: L(locale, { ca: "Preu del lloguer als 50 municipis més poblats de Catalunya", es: "Precio del alquiler en los 50 municipios más poblados de Cataluña", en: "Average rent in Catalonia's 50 largest towns" }),
    holidays: L(locale, { ca: `Festius locals ${caDe(n)}`, es: `Festivos locales de ${n}`, en: `Public holidays in ${n}` }),
    method: methodLines(locale),
    readOn: readOnLine(locale),
  };
}

/** What the figure is and is not; shared by the hub and the town pages. */
export function methodLines(locale: RpLocale): string[] {
  return L(locale, {
    ca: [
      "És la mitjana del lloguer mensual dels contractes d'habitatge que han dipositat la fiança a l'Incasòl en el trimestre. La Generalitat la considera de caràcter censal: compta tots els contractes amb fiança dipositada.",
      "Són contractes nous de cada trimestre, no els lloguers que ja estaven signats. Per això pot pujar o baixar d'un trimestre a l'altre segons quins pisos s'hagin llogat.",
      "Les dades obertes donen el preu en euros al mes; no donen el preu per metre quadrat.",
      "La variació en un any i la diferència amb la comarca són càlculs nostres a partir de les dues xifres oficials (la variació en %, amb un decimal).",
      "No és l'índex de referència del Ministeri d'Habitatge que limita el preu a les zones tensionades: aquell índex dona un rang per a cada habitatge concret.",
    ],
    es: [
      "Es la media del alquiler mensual de los contratos de vivienda que han depositado la fianza en el Incasòl en el trimestre. La Generalitat la considera de carácter censal: cuenta todos los contratos con fianza depositada.",
      "Son contratos nuevos de cada trimestre, no los alquileres ya firmados. Por eso puede subir o bajar de un trimestre a otro según qué pisos se hayan alquilado.",
      "Los datos abiertos dan el precio en euros al mes; no dan el precio por metro cuadrado.",
      "La variación en un año y la diferencia con la comarca son cálculos nuestros a partir de las dos cifras oficiales (la variación en %, con un decimal).",
      "No es el índice de referencia del Ministerio de Vivienda que limita el precio en las zonas tensionadas: ese índice da un rango para cada vivienda concreta.",
    ],
    en: [
      "It is the average monthly rent of the residential leases whose deposit (fianza) was lodged with the Incasòl, the Catalan housing agency, in the quarter. The Generalitat treats it as a census: it counts every lease with a lodged deposit.",
      "These are each quarter's new leases, not rents already signed, so the figure can rise or fall from one quarter to the next depending on which homes were let.",
      "The open data gives the rent in euros a month; it gives no price per square metre.",
      "The one-year change and the gap to the comarca are our arithmetic on the two official figures (the change in %, to one decimal).",
      "It is not the Ministry of Housing's reference index that caps rents in tight-market areas: that index gives a range for each specific home.",
    ],
  });
}

function readOnLine(locale: RpLocale): string {
  const s = SNAPSHOT.sources.municipal;
  const on = (iso: string) => elDay(iso, locale);
  return L(locale, {
    ca: `Dades llegides ${on(SNAPSHOT.readOn)}; la Generalitat les va actualitzar ${on(s.updatedOn)}. Zones tensionades comprovades ${on(rentZonesDate())}.`,
    es: `Datos leídos ${on(SNAPSHOT.readOn)}; la Generalitat los actualizó ${on(s.updatedOn)}. Zonas tensionadas comprobadas ${on(rentZonesDate())}.`,
    en: `Data read ${on(SNAPSHOT.readOn)}; the Generalitat last updated it ${on(s.updatedOn)}. Tight-market areas checked ${on(rentZonesDate())}.`,
  });
}

/** "des del 16 de març de 2024", "des de l'1 de …", "desde el …", "from …". */
export function sinceDay(iso: string, locale: RpLocale): string {
  const d = elDay(iso, locale);
  return L(locale, { ca: `des ${d.replace(/^el /, "del ").replace(/^l'/, "de l'")}`, es: `desde ${d}`, en: `from ${dayMonthYear(iso, locale)}` });
}

/** A town's name at the start of a line or cell: "L'Hospitalet de Llobregat". */
export function displayTown(t: Pick<PilotTown, "name">, locale: RpLocale): string {
  return caStart(townName(t, locale));
}

/** "fins al 16 de març de 2027", "fins a l'1 de …", "hasta el …", "until …". */
export function untilDay(iso: string, locale: RpLocale): string {
  const d = elDay(iso, locale);
  return L(locale, { ca: `fins ${d.replace(/^el /, "al ").replace(/^l'/, "a l'")}`, es: `hasta ${d}`, en: `until ${dayMonthYear(iso, locale)}` });
}

const rentZonesDate = () => ZONES_AS_OF;

/* ------------------------------------------------------------------ hub */

export function hubTitle(locale: RpLocale): string {
  const q = SNAPSHOT.latest;
  return L(locale, {
    ca: `Preu del lloguer per municipis a Catalunya (${quarterTiny(q, locale)})`,
    es: `Precio del alquiler por municipios en Cataluña (${quarterTiny(q, locale)})`,
    en: `Average rent by town in Catalonia (${quarterShort(q, locale)})`,
  });
}

export function hubH1(locale: RpLocale): string {
  return L(locale, {
    ca: "Preu del lloguer per municipis a Catalunya",
    es: "Precio del alquiler por municipios en Cataluña",
    en: "Average rent by town in Catalonia",
  });
}

export function hubDescription(locale: RpLocale): string {
  const cat = latest(SNAPSHOT.catalonia);
  const q = SNAPSHOT.latest;
  return L(locale, {
    ca: `Lloguer mitjà a Catalunya el ${quarterLong(q, locale)}: ${eur(cat.rent!, locale)} al mes. Preu, evolució i zona tensionada dels 50 municipis més poblats, amb dades de l'Incasòl.`,
    es: `Alquiler medio en Cataluña en el ${quarterLong(q, locale)}: ${eur(cat.rent!, locale)} al mes. Precio, evolución y zona tensionada de los 50 municipios más poblados, con datos del Incasòl.`,
    en: `Average rent in Catalonia in the ${quarterLong(q, locale)}: ${eur(cat.rent!, locale)} a month. Price, trend and rent-control status of the 50 largest towns, from Incasòl data.`,
  });
}

export function hubLead(locale: RpLocale): string {
  const cat = latest(SNAPSHOT.catalonia);
  const c = change(SNAPSHOT.catalonia);
  const q = SNAPSHOT.latest;
  const base = L(locale, {
    ca: `El lloguer mitjà dels contractes nous a Catalunya va ser de ${eur(cat.rent!, locale)} al mes el ${quarterLong(q, locale)}, segons les ${count(cat.contracts ?? 0, locale)} fiances dipositades a l'Incasòl.`,
    es: `El alquiler medio de los contratos nuevos en Cataluña fue de ${eur(cat.rent!, locale)} al mes en el ${quarterLong(q, locale)}, según las ${count(cat.contracts ?? 0, locale)} fianzas depositadas en el Incasòl.`,
    en: `The average rent of new leases in Catalonia was ${eur(cat.rent!, locale)} a month in the ${quarterLong(q, locale)}, from the ${count(cat.contracts ?? 0, locale)} deposits lodged with the Incasòl.`,
  });
  if (!c) return base;
  return `${base} ${L(locale, {
    ca: `Un any abans era de ${eur(c.from, locale)}: ${changeWords(c, locale)}.`,
    es: `Un año antes era de ${eur(c.from, locale)}: ${changeWords(c, locale)}.`,
    en: `A year earlier it was ${eur(c.from, locale)}: ${changeWords(c, locale)}.`,
  })}`;
}

export interface HubRow {
  slug: string;
  name: string;
  comarca: string;
  rent: string;
  change: string;
  contracts: string;
  zone: string;
}

export function hubRows(locale: RpLocale): HubRow[] {
  return SNAPSHOT.pilot.map((t) => {
    const v = latest(t.series);
    const c = change(t.series);
    return {
      slug: t.slug,
      name: caStart(t.name),
      comarca: t.comarca,
      rent: eur(v.rent!, locale),
      change: c ? signedPct(c.pct, locale) : "—",
      contracts: count(v.contracts ?? 0, locale),
      zone: ZONE_SHORT[zoneFacts(t, locale).answer.verdict][locale],
    };
  });
}

export function hubWords(locale: RpLocale) {
  const q = SNAPSHOT.latest;
  return {
    title: hubTitle(locale),
    description: hubDescription(locale),
    h1: hubH1(locale),
    lead: hubLead(locale),
    headings: L(locale, {
      ca: { towns: `Els 50 municipis més poblats (${quarterMonths(q, locale)})`, comarques: "Per comarques", zone: "Què és una zona tensionada", method: "D'on surten les xifres", sources: "Fonts" },
      es: { towns: `Los 50 municipios más poblados (${quarterMonths(q, locale)})`, comarques: "Por comarcas", zone: "Qué es una zona tensionada", method: "De dónde salen las cifras", sources: "Fuentes" },
      en: { towns: `The 50 largest towns (${quarterMonths(q, locale)})`, comarques: "By comarca", zone: "What a tight-market area (zona tensionada) is", method: "Where the figures come from", sources: "Sources" },
    }),
    cols: L(locale, {
      ca: { town: "Municipi", comarca: "Comarca", rent: "Lloguer mitjà", change: "En un any", contracts: "Contractes", zone: "Zona tensionada" },
      es: { town: "Municipio", comarca: "Comarca", rent: "Alquiler medio", change: "En un año", contracts: "Contratos", zone: "Zona tensionada" },
      en: { town: "Town", comarca: "Comarca", rent: "Average rent", change: "On a year earlier", contracts: "Leases", zone: "Tight-market area" },
    }),
    tableNote: L(locale, {
      ca: `Ordenats per població (Idescat). «En un any»: respecte al ${quarterLong(yearAgo(SNAPSHOT.catalonia)!.q, locale)}, càlcul nostre.`,
      es: `Ordenados por población (Idescat). «En un año»: respecto al ${quarterLong(yearAgo(SNAPSHOT.catalonia)!.q, locale)}, cálculo nuestro.`,
      en: `Largest first (Idescat population). “On a year earlier”: against the ${quarterLong(yearAgo(SNAPSHOT.catalonia)!.q, locale)}, our arithmetic.`,
    }),
    zone: L(locale, {
      ca: [
        "És un municipi que la Generalitat declara amb mercat de lloguer tensat, segons la Llei estatal 12/2023 pel dret a l'habitatge. Els límits s'apliquen des de l'endemà que el Ministeri d'Habitatge el publica a la seva llista del BOE, durant tres anys prorrogables.",
        "En un contracte nou, el lloguer no pot superar el de l'últim contracte dels últims cinc anys en aquell habitatge, actualitzat; si el propietari és gran tenidor, el límit és el valor superior de l'índex de referència del Ministeri.",
        "Cada fitxa de municipi diu si ho és, des de quan i fins quan, amb la resolució del DOGC i la llista del BOE.",
      ],
      es: [
        "Es un municipio que la Generalitat declara con mercado de alquiler tensionado, según la Ley estatal 12/2023 por el derecho a la vivienda. Los límites se aplican desde el día siguiente a que el Ministerio de Vivienda lo publique en su lista del BOE, durante tres años prorrogables.",
        "En un contrato nuevo, el alquiler no puede superar el del último contrato de los últimos cinco años en esa vivienda, actualizado; si el casero es gran tenedor, el tope es el valor superior del índice de referencia del Ministerio.",
        "Cada ficha de municipio dice si lo es, desde cuándo y hasta cuándo, con la resolución del DOGC y la lista del BOE.",
      ],
      en: [
        "It is a town the Generalitat declares to have a stressed rental market under Spain's Housing Act (Ley 12/2023). The limits apply from the day after the Ministry of Housing publishes it in its list in the BOE, for three years that can be extended.",
        "On a new lease, the rent cannot exceed the last lease of the past five years on that home, updated; if the landlord is a large landlord, the cap is the upper value of the Ministry's reference index.",
        "Each town page says whether it is one, since and until when, with the DOGC resolution and the BOE list.",
      ],
    }),
    comarcaCols: L(locale, {
      ca: { comarca: "Comarca", rent: `Lloguer mitjà (${quarterTiny(q, locale)})`, contracts: "Contractes" },
      es: { comarca: "Comarca", rent: `Alquiler medio (${quarterTiny(q, locale)})`, contracts: "Contratos" },
      en: { comarca: "Comarca", rent: `Average rent (${quarterShort(q, locale)})`, contracts: "Leases" },
    }),
    comarquesNote: L(locale, {
      ca: "Les comarques dels 50 municipis, amb la mitjana que publica la Generalitat per a cada comarca (no és un càlcul nostre).",
      es: "Las comarcas de los 50 municipios, con la media que publica la Generalitat para cada comarca (no es un cálculo nuestro).",
      en: "The comarques of the 50 towns, with the average the Generalitat publishes for each comarca (not our arithmetic).",
    }),
    checkerLink: L(locale, { ca: "Comprova qualsevol municipi al cercador de zones tensionades", es: "Comprueba cualquier municipio en el buscador de zonas tensionadas", en: "Check any town in the tight-market area finder" }),
    rentCalc: L(locale, { ca: "Calcula l'actualització anual del teu lloguer (IPC o IRAV)", es: "Calcula la actualización anual de tu alquiler (IPC o IRAV)", en: "Work out your yearly rent increase (CPI or IRAV)" }),
    pilotNote: L(locale, {
      ca: "Hi ha fitxa per als 50 municipis més poblats amb preu publicat aquest trimestre. Per a la resta, consulta les dades obertes de la Generalitat (enllaç a les fonts).",
      es: "Hay ficha para los 50 municipios más poblados con precio publicado este trimestre. Para el resto, consulta los datos abiertos de la Generalitat (enlace en las fuentes).",
      en: "There is a page for the 50 largest towns with a figure published this quarter. For the others, see the Generalitat's open data (linked under sources).",
    }),
    method: methodLines(locale),
    readOn: readOnLine(locale),
  };
}

/** The comarques of the pilot with their latest published average (hepw-33ik), dearest first. */
export function hubComarques(locale: RpLocale): { comarca: string; rent: string; contracts: string }[] {
  return Object.entries(SNAPSHOT.comarques)
    .map(([comarca, c]) => ({ comarca, v: latest(c.series) }))
    .filter((x) => x.v.rent !== null)
    .sort((a, b) => b.v.rent! - a.v.rent!)
    .map((x) => ({ comarca: x.comarca, rent: eur(x.v.rent!, locale), contracts: count(x.v.contracts ?? 0, locale) }));
}

/* ------------------------------------------------------------ links out */

export function rentCalcPath(locale: RpLocale): string {
  return calcPath("rent-update", locale);
}

export function zoneCheckerPath(locale: RpLocale): string {
  return calcPath("zona-tensionada", locale);
}

/** Source line names, as the licence asks: "Generalitat de Catalunya. Departament de ...". */
export const RENT_DATA_CREATOR = `Generalitat de Catalunya. ${SNAPSHOT.sources.municipal.attribution}`;

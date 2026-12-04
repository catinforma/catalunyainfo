import { metroDay, metroDaySentence } from "@/lib/content/metro/tonight";
import { closedOn } from "@/lib/content/batch02/shops-towns-nov-dec";
import { MONDAY_7, MONDAY_7_WORKING, countWords, shortName } from "@/lib/content/batch02/december-bridge-spain";

import { BOE_2026 } from "./boe-2026";
import { SNAPSHOT, municipalities } from "./data";
import type { DateLocale } from "./format";
import { GUIDES } from "./links";
import { esName, joinList } from "./names";
import { datePath } from "./paths";
import { placesPhrase } from "./places";

/**
 * 4 Dec 2026 (worker 41A): "martes 8 de diciembre es festivo" (+88 impressions
 * on 2-3 Dec at 6.2, no click) and "el martes 8 de diciembre es festivo" (7.5, no
 * click) land on /es/festivos/dia/8-diciembre-2026/ (1,130 impressions on 2-3 Dec,
 * 6 clicks, 7.3), whose H1 asks about Catalonia. The question searched is
 * Spain-wide. Google's top 3 (read 4 Dec 2026: diainternacionalde.com, a bare
 * "en toda España" with no source and nothing on the 7th; democrata.es, a BOE
 * citation and a 7/8 table by community but nothing on what opens; idealista,
 * closures in general terms) leave out what a reader in Catalonia needs that day.
 * This block answers the question as asked, right under the Catalan answer, with
 * the BOE reference; then what opens and closes in Catalonia on the 8th; then
 * the 5-8 December bridge in Catalonia and in the rest of Spain.
 *
 * Data, none retyped:
 *  - BOE-A-2025-21667 (BOE_2026), re-read 4 Dec 2026 with curl: "8 Inmaculada
 *    Concepción." with nineteen "*" marks ("Fiesta Nacional no sustituible (*)").
 *  - Shops: `closedOn("2026-12-08")` (shops-towns-nov-dec.ts, Resolució
 *    EMT/4342/2025, DOGC 9551): the 21 towns that chose other days; the 8th is a
 *    default municipal day (Ordre EMT/77/2025, art. 6, re-read 3 Dec 2026 for the
 *    shops news piece: "s'entenen com a dates aplicables als seus municipis el dia
 *    11 de gener i el dia 8 de desembre per a l'any 2026").
 *  - Metro: TMB's standing rules (`metroDay`, metro/tonight.ts, re-read 3 Dec 2026).
 *  - Monday 7: MONDAY_7 / MONDAY_7_WORKING (the BOE's 7 December row, the same data
 *    as the 7 Dec page's table, dec7-spain.ts) and the Catalan towns with a local
 *    holiday that day (SNAPSHOT.localByDate, Ordre EMT/208/2025 + EMT/3/2026).
 *  - News pieces (owner-approved, live since 3 Dec 2026, /srv/.../news-drafts/_ledger.json):
 *    shops on 6 and 8 December, the R2 Nord / R11 works and the traffic forecast.
 */
export const DEC8_ISO = "2026-12-08";
export const DEC8_BOE_READ_ON = "2026-12-04";

export interface Dec8Link {
  label: string;
  href: string;
}

export interface Dec8Item {
  what: string;
  text: string;
  link: Dec8Link | null;
}

export interface Dec8Row {
  day: string;
  catalonia: string;
  spain: string;
}

export interface Dec8Block {
  /** The searched question, word for word, and its answer with the BOE reference linked. */
  question: string;
  answer: { before: string; boe: Dec8Link; after: string };
  opensHeading: string;
  opens: Dec8Item[];
  bridgeHeading: string;
  bridgeCaption: string;
  bridgeHead: [string, string, string];
  bridgeRows: Dec8Row[];
  bridgeAfter: { before: string; link: Dec8Link; after: string };
}

/** The news pieces published on 3 Dec 2026 (ca/es only; there is no English news section entry for them). */
const NEWS: Record<"shops" | "rodalies" | "traffic", Partial<Record<DateLocale, Dec8Link>>> = {
  shops: {
    ca: { label: "Botigues obertes el diumenge 6 i el dimarts 8 de desembre", href: "/ca/actualitat/botigues-obertes-6-8-desembre-2026-catalunya/" },
    es: { label: "Tiendas abiertas el domingo 6 y el martes 8 de diciembre", href: "/es/actualidad/tiendas-abiertas-6-8-diciembre-2026-cataluna/" },
  },
  rodalies: {
    ca: { label: "R2 Nord i R11: sense trens entre Sant Andreu i Mollet o Granollers del 5 al 14 de desembre", href: "/ca/actualitat/r2-nord-r11-tall-sant-andreu-5-14-desembre-2026/" },
    es: { label: "R2 Nord y R11: sin trenes entre Sant Andreu y Mollet o Granollers del 5 al 14 de diciembre", href: "/es/actualidad/r2-nord-r11-corte-sant-andreu-5-14-diciembre-2026/" },
  },
  traffic: {
    ca: { label: "la previsió de Trànsit per a la sortida i la tornada del pont", href: "/ca/actualitat/operacio-sortida-pont-desembre-2026-transit/" },
    es: { label: "la previsión de Trànsit para la salida y la vuelta del puente", href: "/es/actualidad/operacion-salida-puente-diciembre-2026-cataluna/" },
  },
};

/** The towns where shops may not open on the 8th, largest first (by the holiday data's rank), then the rest alphabetically. */
export function dec8ClosedTowns(): string[] {
  // The holiday data's spelling ("la Selva del Camp", article in lower case mid-sentence) where the town is listed.
  const listed = new Map(municipalities().map((m) => [m.name.toLowerCase(), m]));
  const rank = (town: string) => listed.get(town.toLowerCase())?.rank ?? Number.MAX_SAFE_INTEGER;
  return [...closedOn(DEC8_ISO)]
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, "ca"))
    .map((town) => listed.get(town.toLowerCase())?.name ?? town);
}

export function dec8Block(iso: string, locale: DateLocale): Dec8Block | null {
  if (iso !== DEC8_ISO) return null;
  const closed = dec8ClosedTowns();
  const shown = (n: string) => (locale === "es" ? esName(n) : n);
  const biggest = joinList(closed.slice(0, 3).map(shown), locale);
  const eve = SNAPSHOT.localByDate["2026-12-07"] ?? [];
  const evePlaces = placesPhrase(eve, locale);
  const regions = (list: typeof MONDAY_7) => joinList(list.map((r) => shortName(r, locale)), locale);
  const boe = { label: BOE_2026.ref.split(",")[0]!, href: BOE_2026.url };
  // TMB's rules: the 7th is the eve of a holiday (closes at 2:00), the 8th a weekday holiday (opens at 5:00, closes at midnight).
  const eveClose = metroDay("2026-12-07").close;
  const metro = `${metroDaySentence(DEC8_ISO, locale)} ${
    eveClose === "two"
      ? { ca: "La nit abans, la del dilluns 7, tanca a les 2:00.", es: "La noche antes, la del lunes 7, cierra a las 2:00.", en: "The night before, Monday 7th, it closes at 2:00." }[locale]
      : ""
  }`.trim();
  const shopsLink = NEWS.shops[locale] ?? { label: "Shops open on Sundays and holidays in Catalonia, town by town", href: GUIDES.shops.en };

  const common = {
    boe,
    bridgeHead: { ca: ["Dia", "Catalunya", "Resta d'Espanya"], es: ["Día", "Cataluña", "Resto de España"], en: ["Day", "Catalonia", "Rest of Spain"] }[locale] as [string, string, string],
  };

  if (locale === "es") {
    return {
      question: "¿El martes 8 de diciembre es festivo?",
      answer: {
        before: "Sí, en toda España, también en Cataluña. El 8 de diciembre de 2026, la Inmaculada Concepción, cae en martes y es fiesta nacional que ninguna comunidad puede cambiar: la relación de fiestas laborales de 2026 del BOE (",
        boe,
        after: ", 28 de octubre de 2025) la marca en las diecisiete comunidades autónomas y en Ceuta y Melilla.",
      },
      opensHeading: "Qué abre y qué cierra el martes 8 en Cataluña",
      opens: [
        {
          what: "Tiendas",
          text: `Pueden abrir las de horario general en Barcelona y en la mayoría de municipios: el 8 de diciembre es día de apertura por defecto (Orden EMT/77/2025). No pueden en los ${closed.length} que eligieron otros días (Resolución EMT/4342/2025), entre ellos ${biggest}. Panaderías, tiendas de conveniencia y las demás que la ley deja fuera del horario general pueden abrir igualmente.`,
          link: shopsLink,
        },
        { what: "Colegios", text: "Cerrados: es festivo y no hay clase (Orden EDF/66/2026).", link: null },
        { what: "Metro de Barcelona", text: metro, link: { label: "Horarios del metro de Barcelona", href: GUIDES.metroHours.es } },
        { what: "Rodalies", text: "Obras en la R2 Nord y la R11 durante todo el puente.", link: NEWS.rodalies.es ?? null },
        { what: "Carreteras", text: "Trànsit prevé la vuelta del puente el martes 8.", link: NEWS.traffic.es ?? null },
      ],
      bridgeHeading: "El puente del 5 al 8 de diciembre, en Cataluña y en el resto de España",
      bridgeCaption: "Puente de diciembre de 2026: qué día es festivo en Cataluña y en el resto de España",
      bridgeHead: common.bridgeHead,
      bridgeRows: [
        { day: "Domingo 6", catalonia: "Día de la Constitución en domingo: no se pasa al lunes", spain: `Se pasa al lunes 7 en ${countWords(MONDAY_7, "es")}` },
        {
          day: "Lunes 7",
          catalonia: `Laborable, salvo en los ${evePlaces} con fiesta local`,
          spain: `Festivo en ${regions(MONDAY_7)}; laborable en ${regions(MONDAY_7_WORKING.filter((r) => r !== "CT"))}`,
        },
        { day: "Martes 8", catalonia: "Festivo (Inmaculada)", spain: "Festivo en toda España" },
      ],
      bridgeAfter: {
        before: "En Cataluña, para tener cuatro días seguidos, del sábado 5 al martes 8, hay que pedir el lunes 7. Cada comunidad con el boletín que lo fija, en ",
        link: { label: "¿dónde es festivo el 7 de diciembre?", href: datePath("es", "2026-12-07") },
        after: ".",
      },
    };
  }
  if (locale === "ca") {
    return {
      question: "El dimarts 8 de desembre és festiu?",
      answer: {
        before: "Sí, a tot Espanya, també a Catalunya. El 8 de desembre de 2026, la Immaculada Concepció, cau en dimarts i és festa nacional que cap comunitat no pot canviar: la llista de festes laborals del 2026 del BOE (",
        boe,
        after: ", 28 d'octubre de 2025) la marca a les disset comunitats autònomes i a Ceuta i Melilla.",
      },
      opensHeading: "Què obre i què tanca el dimarts 8 a Catalunya",
      opens: [
        {
          what: "Botigues",
          text: `Hi poden obrir les d'horari general a Barcelona i a la majoria de municipis: el 8 de desembre és dia d'obertura per defecte (Ordre EMT/77/2025). No ho poden fer als ${closed.length} que han triat altres dies (Resolució EMT/4342/2025), entre els quals ${biggest}. Fleques, botigues de conveniència i les altres que la llei deixa fora de l'horari general poden obrir igualment.`,
          link: shopsLink,
        },
        { what: "Escoles", text: "Tancades: és festiu i no hi ha classe (Ordre EDF/66/2026).", link: null },
        { what: "Metro de Barcelona", text: metro, link: { label: "Horaris del metro de Barcelona", href: GUIDES.metroHours.ca } },
        { what: "Rodalies", text: "Obres a l'R2 Nord i l'R11 durant tot el pont.", link: NEWS.rodalies.ca ?? null },
        { what: "Carreteres", text: "Trànsit preveu la tornada del pont el dimarts 8.", link: NEWS.traffic.ca ?? null },
      ],
      bridgeHeading: "El pont del 5 al 8 de desembre, a Catalunya i a la resta d'Espanya",
      bridgeCaption: "Pont de desembre del 2026: quin dia és festiu a Catalunya i a la resta d'Espanya",
      bridgeHead: common.bridgeHead,
      bridgeRows: [
        { day: "Diumenge 6", catalonia: "Dia de la Constitució en diumenge: no es passa al dilluns", spain: `Es passa al dilluns 7 a ${countWords(MONDAY_7, "ca")}` },
        {
          day: "Dilluns 7",
          catalonia: `Feiner, tret dels ${evePlaces} amb festa local`,
          spain: `Festiu a ${regions(MONDAY_7)}; feiner a ${regions(MONDAY_7_WORKING.filter((r) => r !== "CT"))}`,
        },
        { day: "Dimarts 8", catalonia: "Festiu (Immaculada)", spain: "Festiu a tot Espanya" },
      ],
      bridgeAfter: {
        before: "A Catalunya, per tenir quatre dies seguits, del dissabte 5 al dimarts 8, cal demanar el dilluns 7. Cada comunitat amb el butlletí que ho fixa, a ",
        link: { label: "on és festiu el 7 de desembre?", href: datePath("ca", "2026-12-07") },
        after: ".",
      },
    };
  }
  return {
    question: "Is Tuesday 8 December a public holiday?",
    answer: {
      before: "Yes, across Spain, Catalonia included. 8 December 2026, the Immaculate Conception, falls on a Tuesday and is a national holiday no region can swap: the BOE's list of 2026 public holidays (",
      boe,
      after: ", 28 October 2025) marks it in all seventeen regions and in Ceuta and Melilla.",
    },
    opensHeading: "What opens and closes on Tuesday 8th in Catalonia",
    opens: [
      {
        what: "Shops",
        text: `Shops on the general timetable may open in Barcelona and most towns: 8 December is a default opening day (Order EMT/77/2025). They may not in the ${closed.length} towns that chose other days (Resolution EMT/4342/2025), including ${biggest}. Bakeries, convenience stores and the other businesses the law leaves outside the general timetable may open anyway.`,
        link: shopsLink,
      },
      { what: "Schools", text: "Closed: it is a public holiday, so there is no school (Order EDF/66/2026).", link: null },
      { what: "Barcelona metro", text: metro, link: { label: "Barcelona metro hours", href: GUIDES.metroHours.en } },
    ],
    bridgeHeading: "The 5-8 December long weekend, in Catalonia and the rest of Spain",
    bridgeCaption: "December 2026 long weekend: which day is a holiday in Catalonia and in the rest of Spain",
    bridgeHead: common.bridgeHead,
    bridgeRows: [
      { day: "Sunday 6", catalonia: "Constitution Day on a Sunday: not moved to the Monday", spain: `Moved to Monday 7th in ${countWords(MONDAY_7, "en")}` },
      {
        day: "Monday 7",
        catalonia: `Working day, except in the ${evePlaces} with a local holiday`,
        spain: `Holiday in ${regions(MONDAY_7)}; working day in ${regions(MONDAY_7_WORKING.filter((r) => r !== "CT"))}`,
      },
      { day: "Tuesday 8", catalonia: "Holiday (Immaculate Conception)", spain: "Holiday across Spain" },
    ],
    bridgeAfter: {
      before: "In Catalonia, for four days in a row, Saturday 5 to Tuesday 8, you need to book Monday 7th off. Each region with the bulletin that sets it: ",
      link: { label: "where is 7 December a holiday?", href: datePath("en", "2026-12-07") },
      after: ".",
    },
  };
}

import type { Locale } from "@/lib/i18n/config";
import { addDays, caAl, caDel, dayMonth, weekdayDayMonth, MONTHS } from "@/lib/programmatic/holidays/format";

/**
 * The 2026-27 living nativity season day by day (4 Dec 2026, worker 42C).
 *
 * ## Why
 *
 * People ask "which living nativity can I see on the 26th?", and the pages
 * that rank (femturisme.cat, escapadaambnens.com, beteve.cat; read 4 Dec)
 * give either a range per nativity or a handful with days, never the list
 * for one day. The guide's live block (agenda.ts) reads only first and last
 * day from the open data; this table is the days in between, typed from the
 * official text and re-read on the dates in SEASON_REREAD_BY.
 *
 * ## Sources (all read on 4 Dec 2026, each row carries its own quote)
 *
 * - `agenda`: the Generalitat's Agenda Cultural de Catalunya, open-data rows
 *   (rhpv-yr4f), fields `horari` (days and times), `entrades` (price) and
 *   `gratuita`; the row's link is the activity's page on
 *   agenda.cultura.gencat.cat. 38 living nativities were listed on 4 Dec.
 * - `organiser`: the organiser's or the town council's own website, used
 *   instead of the agenda for the rows of the guide's best-known table
 *   (KNOWN in batch02/pessebres.ts), and for the four the agenda does not
 *   carry (Torre del Suro, Pessebre dels Estels, Bàscara, l'Espluga).
 *
 * ## Reading rules
 *
 * - Days are the ones the source names. A range of two or three consecutive
 *   days with one daily timetable and no day list (Cànoves 5-6 Dec, Corró
 *   d'Avall 11-13 Dec…) is read as every day of the range: that is how the
 *   agenda writes a weekend run. A longer range without a day list is never
 *   filled in: `days` stays empty and the row shows the range only (la Pobla
 *   de Montornès).
 * - Where the agenda and the organiser disagree (els Prats de Rei: agenda 21,
 *   26, 28 Dec and 1, 4, 6 Jan; organiser 20, 26, 27 Dec and 1, 3, 6 Jan),
 *   the day-by-day table carries only the days both give, and the page says so.
 * - Prices are the adult general admission as written; `null` when the source
 *   gives none or only an "orientative" one (la Torreta). Free only when the
 *   source says so (`gratuita: Sí`, "L'ENTRADA ÉS LLIURE").
 * - Times are start times ("18:00"), a window ("18:00-20:00": sessions or
 *   entry throughout), or "from" ("16:30+"). No time is printed when the
 *   source gives none.
 */

export const SEASON_AS_OF = "2026-12-04";

/**
 * Re-read every row by these days (tests/living-nativities-season.test.ts fails
 * otherwise): 12 Dec, before the first big weekend (19-20 Dec), when the late
 * ones post and ticket sales close; 22 Dec, before Christmas week. Re-read the
 * agenda rows (curl the open data with `data_fi >= today` and "VIVENT") and the
 * organiser pages, update rows, readOn and SEASON_AS_OF, republish `pessebres`.
 */
export const SEASON_REREAD_BY = ["2026-12-12", "2026-12-22"] as const;

/** First and last day any row may carry. */
export const SEASON_FIRST = "2026-11-28";
export const SEASON_LAST = "2027-01-10";

/** Public holidays in all Catalonia in the season (Generalitat 2026 and 2027 calendars; 26 Dec not in Aran). */
export const SEASON_HOLIDAYS = ["2026-12-08", "2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"] as const;

export type Price = { eur: number } | { from: number; to: number } | "free" | "donation";

export interface SeasonNativity {
  id: string;
  /** The village or town people search for ("Joanetes", "Corbera de Llobregat"). */
  town: string;
  /** Municipality when the village is part of another one ("la Vall d'en Bas"). */
  municipality?: string;
  comarca: string;
  /** The organiser's own name for it, as written by the source. */
  name: string;
  /** ISO days with a performance, sorted. Empty when the source gives only a range. */
  days: string[];
  /** First and last day, only when `days` is empty. */
  range?: [string, string];
  /** Default times for every day (see the reading rules), or null if the source gives none. */
  times: string | null;
  /** Days whose times differ from `times`. */
  timesOn?: Record<string, string>;
  price: Price | null;
  source: "agenda" | "organiser";
  /** The official page: the agenda activity page or the organiser's site. */
  url: string;
  /** The ticket link the agenda row or the organiser gives, when there is one. */
  tickets?: string;
  readOn: string;
  /** What the source says, in its own words. */
  quote: string;
  /** In the guide's best-known table (KNOWN), with the same organiser URL. */
  known?: boolean;
  /** A short remark printed with the row. */
  remark?: Record<Locale, string>;
}

const AGENDA = (codi: string) => `https://agenda.cultura.gencat.cat/ca/activitat.html/${codi}`;

export const SEASON: SeasonNativity[] = [
  /* ------------------------------------------------------------------ */
  /* Organisers' sites (the guide's best-known table)                    */
  /* ------------------------------------------------------------------ */
  {
    id: "corbera",
    town: "Corbera de Llobregat",
    comarca: "Baix Llobregat",
    name: "Pessebre Vivent de Corbera de Llobregat",
    days: [
      "2026-11-28", "2026-11-29", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-12", "2026-12-13",
      "2026-12-19", "2026-12-20", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30",
      "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-05", "2027-01-09",
    ],
    times: "18:00,19:00",
    timesOn: {
      "2026-11-28": "18:00,19:00,20:00",
      "2026-12-05": "18:00,19:00,20:00",
      "2026-12-06": "18:00,19:00,20:00",
      "2026-12-12": "18:00,19:00,20:00",
      "2026-12-19": "18:00,19:00,20:00",
      "2026-12-25": "19:00,20:00",
      "2026-12-26": "18:00,19:00,20:00",
      "2027-01-01": "19:00,20:00",
      "2027-01-02": "18:00,19:00,20:00",
      "2027-01-05": "18:00",
      "2027-01-09": "18:00,19:00,20:00",
    },
    price: { eur: 17 },
    source: "organiser",
    url: "https://tickets.pessebrecorbera.cat/",
    readOn: "2026-12-04",
    quote:
      "28 nov. ds --> 18:00 19:00 20:00 29 nov. dg --> 18:00 19:00 … 5 des. ds --> 18:00 19:00 20:00 6 des. dg --> 18:00 19:00 20:00 7 des. dl --> 18:00 19:00 8 des. dt --> 18:00 19:00 … 25 des. dv --> 19:00 20:00 … 30 des. dc --> 18:00 19:00 … 1 gen. dv --> 19:00 20:00 … 5 gen. dt --> 18:00 … 9 gen. ds --> 18:00 19:00 20:00 … Adults 17 €",
    known: true,
  },
  {
    id: "tona",
    town: "Tona",
    comarca: "Osona",
    name: "55è Pessebre Vivent d'Osona",
    days: ["2026-12-20", "2026-12-25", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-03", "2027-01-06", "2027-01-10"],
    times: "18:00-20:00",
    timesOn: { "2026-12-20": "18:00-19:30", "2027-01-06": "18:00-19:30", "2027-01-10": "18:00-19:30" },
    price: { eur: 10 },
    source: "organiser",
    url: "https://pessebre-vivent-osona.cat/",
    readOn: "2026-12-04",
    quote: "55è Pessebre Vivent d'Osona (2026-2027) … 20 de Desembre de 18h a 19:30 · 25, 26 i 27 de Desembre, 1 i 3 de Gener de 18h a 20h · 6 i 10 de Gener de 18h a 19:30",
    known: true,
  },
  {
    id: "torres-de-fals",
    town: "les Torres de Fals",
    municipality: "Fonollosa",
    comarca: "Bages",
    name: "Pessebre Vivent del Bages a les Torres de Fals",
    days: ["2026-12-19", "2026-12-20", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-06"],
    times: "18:00,19:15",
    price: { eur: 15 },
    source: "organiser",
    url: "https://pessebre.cat/",
    readOn: "2026-12-04",
    quote: "Dissabte 19 de desembre 18:00 i 19:15 · Diumenge 20 de desembre 18:00 i 19:15 · Dissabte 26 … Diumenge 27 … Divendres 1 de gener … Dissabte 2 … Diumenge 3 … Dimecres 6 de gener 18:00 i 19:15 … Preu General 15 €",
    known: true,
  },
  {
    id: "sant-guim",
    town: "Sant Guim de la Plana",
    comarca: "Segarra",
    name: "Pessebre Vivent dels Oficis Perduts",
    days: ["2026-12-19", "2026-12-20", "2026-12-26", "2026-12-27", "2027-01-02", "2027-01-03", "2027-01-09", "2027-01-10"],
    times: "18:30",
    price: null,
    source: "organiser",
    url: "https://pessebre.org/",
    readOn: "2026-12-04",
    quote: "Desembre 2026: 19, 20, 26 i 27 Gener 2027: 2, 3, 9 i 10 Hora: 18.30h VENDA D'ENTRADES PROPERAMENT",
    known: true,
  },
  {
    id: "gunyoles",
    town: "les Gunyoles",
    municipality: "Avinyonet del Penedès",
    comarca: "Alt Penedès",
    name: "49è Pessebre Vivent parlat de les Gunyoles",
    days: ["2026-12-20", "2026-12-25", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-02", "2027-01-03"],
    times: "18:00,18:45,19:30",
    // Price from the agenda row 2026111000021 ("Entrada general: 10 €"); the organiser's home page gives none.
    price: { eur: 10 },
    source: "organiser",
    url: "https://pessebrelesgunyoles.cat/",
    readOn: "2026-12-04",
    quote: "Desembre 2026: 20, 25, 26 i 27 Gener 2027: 1, 2 i 3 🕕 a les 18:00h, a les 18:45h i a les 19:30h (agenda: «Entrada general: 10 €»)",
    known: true,
  },
  {
    id: "espluga",
    town: "l'Espluga de Francolí",
    comarca: "Conca de Barberà",
    name: "Pessebre Vivent de l'Espluga de Francolí",
    days: ["2026-12-27", "2026-12-28", "2026-12-29"],
    times: "18:00,18:45,19:30,20:15",
    price: null,
    source: "organiser",
    url: "https://pessebredelespluga.com/",
    readOn: "2026-12-04",
    // Read with a browser fetch: the site answered curl with HTTP 429 on 4 Dec.
    quote: "27, 28 i 29 de desembre de 2026 … A les 18h, 18.45h, 19.30h i 20.15h … ENTRADES EXHAURIDES … AFORAMENT COMPLET (no hi haurà taquilla)",
    known: true,
    remark: { ca: "entrades exhaurides", es: "entradas agotadas", en: "sold out" },
  },
  {
    id: "torre-del-suro",
    // The only one in Barcelona: the town alone reads clearly in the day table.
    town: "Barcelona",
    comarca: "Barcelonès",
    name: "33è Pessebre Vivent de la Torre del Suro",
    days: ["2026-12-21"],
    times: "18:00",
    price: "free",
    source: "organiser",
    url: "https://www.pessebrevivent.cat/",
    readOn: "2026-12-04",
    quote: "Propera representació 21 de desembre de 2026 a les 18 h … NO CAL INSCRIPCIÓ PREVIA L'ENTRADA ÉS LLIURE",
    known: true,
  },
  {
    id: "sant-fost",
    town: "Sant Fost de Campsentelles",
    comarca: "Vallès Oriental",
    name: "Pessebre Vivent de Sant Fost de Campsentelles",
    days: ["2026-12-13", "2026-12-19", "2026-12-20", "2026-12-25", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-03", "2027-01-06", "2027-01-10"],
    // Neither the organiser nor the agenda gives a time.
    times: null,
    price: { eur: 10 },
    source: "organiser",
    url: "https://www.pessebreviventsantfost.cat/",
    readOn: "2026-12-04",
    quote: "Representacions 13, 19, 20, 25, 26 i 27 DE DESEMBRE '26 1, 3, 6 i 10 DE GENER '27 … El preu de l'entrada per adults és de 10€",
    known: true,
  },
  {
    id: "estels",
    town: "Masia de Castelló",
    municipality: "Vandellòs i l'Hospitalet de l'Infant",
    comarca: "Baix Camp",
    name: "Pessebre dels Estels",
    days: ["2026-12-05", "2026-12-06", "2026-12-12", "2026-12-13"],
    times: "16:30-18:30",
    timesOn: { "2026-12-12": "10:00-13:00" },
    price: { eur: 15 },
    source: "organiser",
    url: "https://www.masiacastello.cat/entrades-del-pessebre/",
    readOn: "2026-12-04",
    quote: "Cada passi és una franja de mitja hora per entrar al pessebre. Ds 5 desembre 16:30 … 18:30 Dg 6 desembre 16:30 … 18:30 Ds 12 desembre Passi especial per a persones amb discapacitat i alta sensibilitat a partir de les 10 h. 10:00 … 13:00 Dg 13 desembre 16:30 … 18:30 … General A partir de 10 anys 15,00 €",
    known: true,
    remark: {
      ca: "el 12, passi especial per a persones amb discapacitat i alta sensibilitat",
      es: "el 12, pase especial para personas con discapacidad y alta sensibilidad",
      en: "on the 12th, a special session for people with disabilities or high sensitivity",
    },
  },
  {
    id: "bascara",
    town: "Bàscara",
    comarca: "Alt Empordà",
    name: "El Pessebre de Bàscara",
    days: ["2026-12-20", "2026-12-25", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-02", "2027-01-03"],
    times: "19:00",
    price: null,
    source: "organiser",
    url: "https://www.elpessebre.cat/",
    readOn: "2026-12-04",
    quote: "Nadal 2026–2027 · Venda d'entrades 20, 25, 26 i 27 de desembre de 2026 · 1, 2 i 3 de gener de 2027 Totes les representacions a les 19 h",
    known: true,
  },
  {
    id: "prats-de-rei",
    town: "els Prats de Rei",
    comarca: "Anoia",
    name: "55è Pessebre Vivent dels Prats de Rei",
    // Only the days the organiser (20, 26, 27 Dec; 1, 3, 6 Jan) and the agenda
    // row 2026111000027 (21, 26, 28 Dec; 1, 4, 6 Jan) both give.
    days: ["2026-12-26", "2027-01-01", "2027-01-06"],
    times: "18:30",
    price: null,
    source: "organiser",
    url: "https://www.acrsigarra.cat/pessebreprats/?page_id=69",
    readOn: "2026-12-04",
    quote: "REPRESENTACIONS 20, 26 i 27 de desembre de 2026 1,3 i 6 de gener de 2027 A 2/4 de 7 de la tarda (agenda: «21, 26 i 28 de desembre i 1, 4 i 6 de gener 18:30 h»)",
    known: true,
  },
  {
    id: "peralada",
    town: "Peralada",
    comarca: "Alt Empordà",
    name: "43è Pessebre Vivent de Peralada",
    days: ["2026-12-25", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-02", "2027-01-03"],
    times: "18:30",
    price: { eur: 6 },
    source: "organiser",
    url: "https://www.visitperalada.cat/ca/agenda/pessebre-vivent/",
    readOn: "2026-12-04",
    quote: "Venda anticipada d'entrades 25 de desembre de 2026 A les 18:30 … 26 … 27 de desembre … 1 de gener de 2027 … 2 … 3 de gener de 2027 · Casc Històric de Peralada | 6€ / 3€ de 4 a 13 anys",
    known: true,
  },
  {
    id: "rupit",
    town: "Rupit",
    municipality: "Rupit i Pruit",
    comarca: "Osona",
    name: "38è Pessebre Vivent Vila de Rupit",
    days: ["2027-01-02", "2027-01-03"],
    times: "18:00",
    // The council's page says 6 €; the agenda row 2026112500015 says 5 €. The council's is printed.
    price: { eur: 6 },
    source: "organiser",
    url: "https://www.rupitpruit.cat/pessebre-vivent",
    readOn: "2026-12-04",
    quote: "38è PESSEBRE VIVENT VILA DE RUPIT - 2 I 3 DE GENER DE 2027 - 18H … Venda d'entrades el mateix dia de les 10h fins les 18.30h a l'oficina de Turisme. NO ES VENEN ENTRADES ANTICIPADES. Preu entrades: 6€ adults / nens fins a 9 anys gratuït",
    known: true,
  },

  /* ------------------------------------------------------------------ */
  /* Agenda Cultural de Catalunya (open data rhpv-yr4f, read 4 Dec)      */
  /* ------------------------------------------------------------------ */
  {
    id: "brunyola",
    town: "Brunyola",
    comarca: "Selva",
    name: "Pessebre Vivent de Brunyola",
    // The row's start date reads 2026-11-19; its own timetable gives December days.
    days: ["2026-12-19", "2026-12-20", "2026-12-25", "2026-12-26", "2026-12-27"],
    times: "19:00",
    price: { eur: 7 },
    source: "agenda",
    url: AGENDA("2026112300005"),
    tickets: "https://pessebrebrunyola.cat/entrades/",
    readOn: "2026-12-04",
    quote: "Dies 19 (dissabte), 20 (diumenge), 25 (divendres, Nadal), 26 (dissabte, Sant Esteve) i 27 de desembre (diumenge): 19 h · Preus: 7 € (entrada ordinària)",
  },
  {
    id: "canoves",
    town: "Cànoves i Samalús",
    comarca: "Vallès Oriental",
    name: "11è Pessebre Vivent de Cànoves",
    days: ["2026-12-05", "2026-12-06"],
    times: "18:00-20:00",
    price: { eur: 4 },
    source: "agenda",
    url: AGENDA("2026111000023"),
    readOn: "2026-12-04",
    quote: "2026-12-05 → 2026-12-06 · De 18 a 20 h Pessebre Vivent Infantil: 6 de desembre de 12 a 13 h · 4 €",
  },
  {
    id: "santa-pau",
    town: "Santa Pau",
    comarca: "Garrotxa",
    name: "Pessebre Vivent de Santa Pau",
    days: ["2026-12-05", "2026-12-06"],
    times: "19:00",
    price: { eur: 7 },
    source: "agenda",
    url: AGENDA("2026111800074"),
    tickets: "https://entrades.pessebresvivents.cat/Show/Detail?Show=MzguMTIzMTIzMTMxMjM%3D",
    readOn: "2026-12-04",
    quote: "2026-12-05 → 2026-12-06 · 19 h · Preus: 7 € (entrada ordinària)",
  },
  {
    id: "navata",
    town: "Navata",
    comarca: "Alt Empordà",
    name: "XXVI Pessebre Vivent de Navata",
    days: ["2026-12-05", "2026-12-06"],
    times: "18:30",
    price: { eur: 5 },
    source: "agenda",
    url: AGENDA("2026112400057"),
    readOn: "2026-12-04",
    quote: "2026-12-05 → 2026-12-06 · Inici del pessebre: 18.30 h · Preu: 5 € (majors de 7 anys)",
  },
  {
    id: "pardines",
    town: "Pardines",
    comarca: "Ripollès",
    name: "IV Pessebre Vivent de Pardines",
    days: ["2026-12-05", "2026-12-06"],
    times: "19:00",
    price: "donation",
    source: "agenda",
    url: AGENDA("2026120300030"),
    readOn: "2026-12-04",
    quote: "Dissabte 5 i diumenge 6: 19 h · Donatiu voluntari",
  },
  {
    // Entered the agenda on 4 Dec 2026 at 17:06 (data_creacio), after the 42C read; added on 5 Dec (lot 47B).
    // A three-day range with one daily timetable: every day of it (reading rules above).
    id: "prullans",
    town: "Prullans",
    comarca: "Cerdanya",
    name: "XX Pessebre Vivent de Prullans",
    days: ["2026-12-05", "2026-12-06", "2026-12-07"],
    times: "18:00-20:00",
    price: { eur: 5 },
    source: "agenda",
    url: AGENDA("2026120400056"),
    tickets: "https://entrades.pessebresvivents.cat/Show/Detail?Show=MjguMTIzMTIzMTMxMjM%3D",
    readOn: "2026-12-05",
    quote:
      "2026-12-05 → 2026-12-07 · De 18 a 20 h · Preus: 5 € (entrada ordinària) i 3 € (nens i nenes de 5 a 12 anys) · Voltants de l'Església Parroquial de Sant Esteve",
  },
  {
    id: "corro-davall",
    town: "Corró d'Avall",
    municipality: "les Franqueses del Vallès",
    comarca: "Vallès Oriental",
    name: "28è Pessebre Vivent de Corró d'Avall",
    days: ["2026-12-11", "2026-12-12", "2026-12-13"],
    times: "17:00-20:00",
    price: { eur: 5 },
    source: "agenda",
    url: AGENDA("2026111200021"),
    tickets: "https://entrades.pessebresvivents.cat/Show/Detail?Show=OC4xMjMxMjMxMzEyMw%3D%3D",
    readOn: "2026-12-04",
    quote: "2026-12-11 → 2026-12-13 · Passis continuats cada 45 minuts, des de les 17 h fins a les 20 h. · Entrada general: 5 €",
  },
  {
    id: "palautordera",
    town: "Santa Maria de Palautordera",
    comarca: "Vallès Oriental",
    name: "6è Pessebre Vivent de Palautordera",
    days: ["2026-12-19"],
    times: "16:30+",
    price: null,
    source: "agenda",
    url: AGENDA("2026112500020"),
    readOn: "2026-12-04",
    quote: "2026-12-19 → 2026-12-19 · Comença a les 16.30 h",
  },
  {
    id: "canyelles",
    town: "Canyelles",
    comarca: "Garraf",
    name: "20è Pessebre Vivent de Canyelles",
    days: ["2026-12-19", "2026-12-20"],
    times: "18:00",
    price: { eur: 3 },
    source: "agenda",
    url: AGENDA("2026111000024"),
    readOn: "2026-12-04",
    quote: "2026-12-19 → 2026-12-20 · 18 h El públic entra de manera esglaonada cada 15 minuts aproximadament · Preu: 3 €",
  },
  {
    id: "la-torreta",
    town: "la Torreta",
    municipality: "la Roca del Vallès",
    comarca: "Vallès Oriental",
    name: "31è Pessebre Vivent de la Torreta",
    days: ["2026-12-19", "2026-12-20"],
    times: "18:00-20:00",
    // "Preu orientatiu: 5 €": not printed as a price.
    price: null,
    source: "agenda",
    url: AGENDA("2026111200018"),
    readOn: "2026-12-04",
    quote: "2026-12-19 → 2026-12-20 · S'habiliten passis cada mitja hora, arrencant el primer a les 18 h i l'últim a les 20 h · se celebra el cap de setmana abans de Nadal",
  },
  {
    id: "vilavenut",
    town: "Vilavenut",
    municipality: "Fontcoberta",
    comarca: "Pla de l'Estany",
    name: "Pessebre Vivent de Vilavenut",
    days: ["2026-12-19", "2026-12-20"],
    times: "19:00",
    price: "donation",
    source: "agenda",
    url: AGENDA("2026120100063"),
    readOn: "2026-12-04",
    quote: "2026-12-19 → 2026-12-20 · Dissabte i diumenge: 19 h · Donatiu voluntari",
  },
  {
    id: "castell-daro",
    town: "Castell d'Aro",
    municipality: "Castell-Platja d'Aro",
    comarca: "Baix Empordà",
    name: "Pessebre Vivent de Castell d'Aro",
    days: ["2026-12-19", "2026-12-20", "2026-12-25", "2026-12-26", "2026-12-27", "2027-01-01"],
    times: "19:00",
    price: { eur: 6 },
    source: "agenda",
    url: AGENDA("2026111900032"),
    tickets: "https://entrades.pessebresvivents.cat/Show/Detail?Show=Ny4xMjMxMjMxMzEyMw%3D%3D",
    readOn: "2026-12-04",
    // Days and price also on the organiser's page (pessebrevivent.com/ca/dates, read 4 Dec).
    quote: "Dissabte 19, diumenge 20, divendres 25 (Nadal), dissabte 26 (Sant Esteve) i diumenge 27 de desembre i divendres 1 de gener (Cap d'Any): 19 h · organitzador: «Adult 6 € (a partir de 14 anys)»",
  },
  {
    id: "breda",
    town: "Breda",
    comarca: "Selva",
    name: "XV Pessebre Vivent de Breda",
    days: ["2026-12-20"],
    times: "18:00-21:00",
    price: { from: 5, to: 6 },
    source: "agenda",
    url: AGENDA("2026112500057"),
    readOn: "2026-12-04",
    quote: "2026-12-20 · De 18 a 21 h · Preus: 5 € (entrada anticipada fins al 13 de desembre) 6 € (entrada anticipada a partir del 14 de desembre)",
  },
  {
    id: "sant-marti-vell",
    town: "Sant Martí Vell",
    comarca: "Gironès",
    name: "XXIX Pessebre Vivent de Sant Martí Vell",
    days: ["2026-12-20"],
    times: "18:30",
    price: { eur: 4 },
    source: "agenda",
    url: AGENDA("2026120300031"),
    readOn: "2026-12-04",
    quote: "2026-12-20 · 18.30 h · Preu: 4 €",
  },
  {
    id: "martorelles",
    town: "Martorelles",
    comarca: "Vallès Oriental",
    name: "49è Pessebre Vivent de Martorelles",
    days: ["2026-12-20", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-02", "2027-01-03"],
    times: "18:15,19:30",
    price: { eur: 8 },
    source: "agenda",
    url: AGENDA("2026112500012"),
    readOn: "2026-12-04",
    quote: "Diumenge 20, dissabte 26 i diumenge 27 de desembre Divendres 1, dissabte 2 i diumenge 3 de gener Hores d'inici de la representació: a les 18.15 i a les 19.30 h · Entrada general: 8 €",
  },
  {
    id: "llers",
    town: "Llers",
    comarca: "Alt Empordà",
    name: "Pessebre Vivent de Llers",
    days: ["2026-12-20", "2026-12-25", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-03"],
    times: "18:00,19:00",
    price: "donation",
    source: "agenda",
    url: AGENDA("2026120200010"),
    readOn: "2026-12-04",
    quote: "Dies 20 (diumenge), 25 (divendres, Nadal), 26 (dissabte, Sant Esteve) i 27 de desembre (diumenge) i 1 (divendres, Cap d'Any) i 3 de gener (diumenge): 18 i 19 h · Donatiu voluntari.",
  },
  {
    id: "pobla-de-montornes",
    town: "la Pobla de Montornès",
    comarca: "Tarragonès",
    name: "Pessebre Vivent de la Pobla de Montornès",
    // The row gives the range only: no day list, no time, no price.
    days: [],
    range: ["2026-12-20", "2027-01-06"],
    times: null,
    price: null,
    source: "agenda",
    url: AGENDA("2026112700001"),
    tickets: "https://entrades.pessebresvivents.cat/Show/Detail?Show=MTQuMTIzMTIzMTMxMjM%3D",
    readOn: "2026-12-04",
    quote: "data_inici 2026-12-20, data_fi 2027-01-06; horari and entrades empty",
  },
  {
    id: "sant-quinti",
    town: "Sant Quintí de Mediona",
    comarca: "Alt Penedès",
    name: "Pessebre Vivent de Sant Quintí de Mediona",
    days: ["2026-12-25", "2026-12-26"],
    times: "19:00-21:00",
    price: { eur: 5 },
    source: "agenda",
    url: AGENDA("2026112500019"),
    readOn: "2026-12-04",
    quote: "2026-12-25 → 2026-12-26 · des de les 19 h i fins a les 21 h · Entrada general: 5 €",
  },
  {
    id: "joanetes",
    town: "Joanetes",
    municipality: "la Vall d'en Bas",
    comarca: "Garrotxa",
    name: "Pessebre Vivent de Joanetes",
    days: ["2026-12-25", "2026-12-26", "2026-12-27"],
    times: "18:00",
    timesOn: { "2026-12-25": "19:00" },
    price: { eur: 8 },
    source: "agenda",
    url: AGENDA("2026112300043"),
    readOn: "2026-12-04",
    quote: "Dia 25 (divendres, Nadal): 19 h Dies 26 (dissabte, Sant Esteve) i 27 (diumenge): 18 h · Preus: 8 € (adults i majors de 8 anys)",
  },
  {
    id: "sant-pere-de-ribes",
    town: "Sant Pere de Ribes",
    comarca: "Garraf",
    name: "Pessebre Vivent de Sant Pere de Ribes",
    days: ["2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28"],
    times: "17:45+",
    timesOn: { "2026-12-25": "18:30+", "2026-12-26": "18:00+" },
    price: { eur: 10 },
    source: "agenda",
    url: AGENDA("2026112500018"),
    tickets: "https://entrades.pessebresvivents.cat/Show/Detail?Show=MzcuMTIzMTIzMTMxMjM%3D",
    readOn: "2026-12-04",
    quote: "25 de desembre: a partir de les 18.30 h 26 de desembre: a partir de les 18 h 27 i 28 de desembre: a partir de les 17.45 h · Entrada general: 10 €",
  },
  {
    id: "macanet",
    town: "Maçanet de la Selva",
    comarca: "Selva",
    name: "Pessebre Vivent de Maçanet de la Selva",
    days: ["2026-12-25", "2026-12-26", "2026-12-27", "2027-01-01", "2027-01-02"],
    times: "18:30-20:00",
    price: { eur: 5 },
    source: "agenda",
    url: AGENDA("2026120200013"),
    tickets: "https://entrades.pessebresvivents.cat/Show/Detail?Show=MzM5OS4xMjMxMjMxMzEyMw%3D%3D",
    readOn: "2026-12-04",
    quote: "Dies 25 (divendres, Nadal), 26 (dissabte, Sant Esteve) i 27 de desembre (diumenge) i 1 (divendres, Cap d'Any) i 2 de gener (dissabte): de 18.30 a 20 h · Preus: 5 € (entrada ordinària)",
  },
  {
    id: "celra",
    town: "Celrà",
    comarca: "Gironès",
    name: "XXXIV Pessebre Vivent de Celrà",
    days: ["2026-12-26"],
    times: "19:00",
    price: "free",
    source: "agenda",
    url: AGENDA("2026112400056"),
    readOn: "2026-12-04",
    quote: "2026-12-26 · 19 h · gratuita: Sí",
  },
  {
    id: "calonge",
    town: "Calonge",
    municipality: "Calonge i Sant Antoni",
    comarca: "Baix Empordà",
    name: "XXV Pessebre Vivent de Calonge",
    days: ["2026-12-26", "2026-12-27"],
    times: "19:00-20:00",
    price: "free",
    source: "agenda",
    url: AGENDA("2026112500060"),
    readOn: "2026-12-04",
    quote: "Dissabte 26 (Sant Esteve) i diumenge 27 de desembre: de 19 a 20 h · gratuita: Sí",
  },
  {
    id: "fontcoberta",
    town: "Fontcoberta",
    comarca: "Pla de l'Estany",
    name: "Pessebre Vivent de Fontcoberta",
    days: ["2026-12-26", "2026-12-27"],
    times: "18:30,19:00",
    price: { eur: 5 },
    source: "agenda",
    url: AGENDA("2026120100062"),
    tickets: "https://entrades.pessebresvivents.cat/Show/Detail?Show=OS4xMjMxMjMxMzEyMw%3D%3D",
    readOn: "2026-12-04",
    quote: "Dissabte 26 (Sant Esteve) i diumenge 27 de desembre: 18.30 i 19 h · Preus: 5 € (entrada ordinària)",
  },
  {
    id: "pals",
    town: "Pals",
    comarca: "Baix Empordà",
    name: "XXXIX Pessebre Vivent de Pals",
    days: ["2026-12-26", "2026-12-27", "2027-01-01", "2027-01-03"],
    times: "18:00-19:30",
    price: null,
    source: "agenda",
    url: AGENDA("2026111900036"),
    readOn: "2026-12-04",
    quote: "Dies 26 (dissabte, Sant Esteve) i 27 de desembre (diumenge) i 1 (divendres, Cap d'Any) i 3 de gener (diumenge): de 18 a 19.30 h · Compra d'entrades en línia i també el mateix dia",
  },
  {
    id: "ardevol",
    town: "Ardèvol",
    municipality: "Pinós",
    comarca: "Solsonès",
    name: "Pessebre Vivent d'Ardèvol",
    days: ["2026-12-26", "2026-12-27", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-09"],
    times: "18:30,19:30",
    price: null,
    source: "agenda",
    url: AGENDA("2026112500026"),
    tickets: "https://pessebreviventardevol.cat/entrades/",
    readOn: "2026-12-04",
    quote: "Dies: 26, 27 de desembre, i 1, 2, 3, 9 de gener Representacions: 18:30 h i 19:30 h",
  },
  {
    id: "sant-feliu-del-raco",
    town: "Sant Feliu del Racó",
    municipality: "Castellar del Vallès",
    comarca: "Vallès Occidental",
    name: "Pessebre Vivent de Sant Feliu del Racó",
    days: ["2026-12-27", "2026-12-28"],
    times: "19:00-21:00",
    price: { eur: 5 },
    source: "agenda",
    url: AGENDA("2026120200023"),
    readOn: "2026-12-04",
    quote: "2026-12-27 → 2026-12-28 · de 19 a 21 h · Adults: 5 €",
  },
  {
    id: "seu-durgell",
    town: "la Seu d'Urgell",
    comarca: "Alt Urgell",
    name: "Pessebre Vivent de la Seu d'Urgell",
    days: ["2027-01-02", "2027-01-03"],
    times: "18:00,18:45,19:30",
    price: { eur: 9 },
    source: "agenda",
    url: AGENDA("2026112500024"),
    readOn: "2026-12-04",
    quote: "2027-01-02 → 2027-01-03 · S'organitzen 3 sessions diàries … a les 18 h, 18.45 h i 19.30 h · 9€. L'entrada general inclou el berenar",
  },
  {
    id: "vila-sacra",
    town: "Vila-sacra",
    comarca: "Alt Empordà",
    name: "XII Pessebre Vivent de Vila-sacra",
    days: ["2027-01-02", "2027-01-03"],
    times: "17:30",
    timesOn: { "2027-01-02": "17:30,19:00" },
    price: { eur: 5 },
    source: "agenda",
    url: AGENDA("2026112500058"),
    tickets: "https://entrades.pessebresvivents.cat/Show/Detail?Show=MzAyMC4xMjMxMjMxMzEyMw%3D%3D",
    readOn: "2026-12-04",
    quote: "Dissabte 2 de gener: 17.30 i 19 h Diumenge 3 de gener: 17.30 h · Preu: 5 €",
  },
  {
    id: "sant-marti-de-llemena",
    town: "Sant Martí de Llémena",
    comarca: "Gironès",
    name: "Pessebre Vivent de Sant Martí de Llémena",
    days: ["2027-01-03"],
    times: "18:30",
    price: "donation",
    source: "agenda",
    url: AGENDA("2026120300032"),
    readOn: "2026-12-04",
    quote: "2027-01-03 · 18.30 h · Donatiu voluntari",
  },
];

/* -------------------------------------------------------------------------- */
/* Formatting                                                                 */
/* -------------------------------------------------------------------------- */

const AND: Record<Locale, string> = { ca: "i", es: "y", en: "and" };

/** "a, b i c" / "a, b y c" / "a, b and c". */
export function joinList(items: string[], locale: Locale): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${AND[locale]} ${items[items.length - 1]}`;
}

/** "18:00" → "18" / "18.30" (ca, es) or "18:00" / "18:30" (en). */
function clock(time: string, locale: Locale): string {
  if (locale === "en") return time;
  const [h, m] = time.split(":");
  return m === "00" ? String(Number(h)) : `${Number(h)}.${m}`;
}

/**
 * One time token list in words: "18:00,19:15" → "18 i 19.15 h"; "18:00-20:00"
 * → "18-20 h"; "16:30+" → "des de les 16.30 h". English: "18:00 and 19:15",
 * "18:00-20:00", "from 16:30".
 */
export function formatTimes(times: string, locale: Locale): string {
  const unit = locale === "en" ? "" : " h";
  if (times.endsWith("+")) {
    const t = clock(times.slice(0, -1), locale);
    return locale === "ca" ? `des de les ${t} h` : locale === "es" ? `desde las ${t} h` : `from ${t}`;
  }
  if (times.includes("-")) {
    const [a, b] = times.split("-");
    return `${clock(a!, locale)}-${clock(b!, locale)}${unit}`;
  }
  return `${joinList(times.split(",").map((t) => clock(t, locale)), locale)}${unit}`;
}

/** The times of one day, or null when the source gives none. */
export function timesOn(item: SeasonNativity, day: string): string | null {
  return item.timesOn?.[day] ?? item.times;
}

export function formatPrice(price: Price | null, locale: Locale): string | null {
  if (price === null) return null;
  if (price === "free") return { ca: "gratuït", es: "gratis", en: "free" }[locale];
  if (price === "donation") return { ca: "donatiu", es: "donativo", en: "donation" }[locale];
  if ("eur" in price) return locale === "en" ? `€${price.eur}` : `${price.eur} €`;
  return locale === "en" ? `€${price.from}-${price.to}` : `${price.from}-${price.to} €`;
}

/**
 * Days in words, the month said once per month: "20, 26 i 27 de desembre i 1, 2
 * i 3 de gener"; "20, 26 y 27 de diciembre y 1, 2 y 3 de enero"; "20, 26 and 27
 * December and 1, 2 and 3 January".
 */
export function formatDays(days: string[], locale: Locale): string {
  const byMonth = new Map<string, number[]>();
  for (const day of days) {
    const key = day.slice(0, 7);
    byMonth.set(key, [...(byMonth.get(key) ?? []), Number(day.slice(8, 10))]);
  }
  const groups = [...byMonth.entries()].map(([key, nums]) => {
    const month = MONTHS[locale][Number(key.slice(5, 7)) - 1] ?? "";
    const list = joinList(nums.map(String), locale);
    if (locale === "en") return `${list} ${month}`;
    return `${list} ${locale === "ca" && /^[aeiou]/i.test(month) ? "d'" : "de "}${month}`;
  });
  return groups.join(` ${AND[locale]} `);
}

/** "del 20 de desembre al 6 de gener" and so on, for a row with a range only. */
export function formatRange([from, to]: [string, string], locale: Locale): string {
  if (locale === "ca") return `${caDel(dayMonth(from, "ca"))} ${caAl(dayMonth(to, "ca"))}`;
  if (locale === "es") return `del ${dayMonth(from, "es")} al ${dayMonth(to, "es")}`;
  return `${dayMonth(from, "en")} to ${dayMonth(to, "en")}`;
}

/**
 * The times column: one value when every day shares it; otherwise grouped by
 * day ("25: 19 h; 26 i 27: 18 h").
 */
export function formatSchedule(item: SeasonNativity, locale: Locale): string | null {
  if (item.times === null && !item.timesOn) return null;
  const groups = new Map<string, number[]>();
  for (const day of item.days) {
    const t = timesOn(item, day);
    if (!t) continue;
    groups.set(t, [...(groups.get(t) ?? []), Number(day.slice(8, 10))]);
  }
  if (groups.size === 0) return item.times ? formatTimes(item.times, locale) : null;
  if (groups.size === 1) return formatTimes([...groups.keys()][0]!, locale);
  return [...groups.entries()].map(([t, nums]) => `${joinList(nums.map(String), locale)}: ${formatTimes(t, locale)}`).join("; ");
}

/** Where, as the table prints it: "Joanetes (la Vall d'en Bas, Garrotxa)", "Tona (Osona)". */
export function placeLabel(item: SeasonNativity): string {
  return item.municipality ? `${item.town} (${item.municipality}, ${item.comarca})` : `${item.town} (${item.comarca})`;
}

/* -------------------------------------------------------------------------- */
/* Day by day                                                                 */
/* -------------------------------------------------------------------------- */

/** Every day with at least one performance, sorted. */
export function seasonDays(rows: SeasonNativity[] = SEASON): string[] {
  return [...new Set(rows.flatMap((item) => item.days))].sort();
}

const collator = new Intl.Collator("ca");

/** The nativities on one day, by town. */
export function onDay(day: string, rows: SeasonNativity[] = SEASON): SeasonNativity[] {
  return rows.filter((item) => item.days.includes(day)).sort((a, b) => collator.compare(a.town, b.town));
}

const HOLIDAY_WORD: Record<Locale, string> = { ca: "festiu", es: "festivo", en: "public holiday" };

/** "dissabte 26 de desembre (festiu)". */
export function dayLabel(day: string, locale: Locale): string {
  const label = weekdayDayMonth(day, locale);
  return (SEASON_HOLIDAYS as readonly string[]).includes(day) ? `${label} (${HOLIDAY_WORD[locale]})` : label;
}

/** One cell: "Bàscara (19 h); Corbera de Llobregat (18, 19 i 20 h); …". */
export function dayCell(day: string, locale: Locale, rows: SeasonNativity[] = SEASON): string {
  return onDay(day, rows)
    .map((item) => {
      const t = timesOn(item, day);
      return t ? `${item.town} (${formatTimes(t, locale)})` : item.town;
    })
    .join("; ");
}

/** Madrid midnight at the start of `day` (the season is all winter time, +01:00). */
export function midnight(day: string): string {
  return `${day}T00:00:00+01:00`;
}

/**
 * The windows the day table is cut into: each shows the rows from its day on,
 * from the day after the previous table day until the end of its own day, so
 * the table drops a day at the first midnight after it. The first window opens
 * on 1 Nov 2026; after the last day nothing is shown.
 */
export function dayWindows(days: string[] = seasonDays()): { from: string; until: string; days: string[] }[] {
  return days.map((day, index) => ({
    from: index === 0 ? midnight("2026-11-01") : midnight(addDays(days[index - 1]!, 1)),
    until: midnight(addDays(day, 1)),
    days: days.slice(index),
  }));
}

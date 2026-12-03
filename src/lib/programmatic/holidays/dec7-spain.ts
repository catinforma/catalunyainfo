import { BOE_2026 } from "@/lib/programmatic/holidays/boe-2026";
import { caEl, type DateLocale } from "@/lib/programmatic/holidays/format";
import { joinList } from "@/lib/programmatic/holidays/names";
import { MONDAY_7, MONDAY_7_RULES, MONDAY_7_RULES_READ_ON, MONDAY_7_WORKING, countWords, shortName } from "@/lib/content/batch02/december-bridge-spain";

/**
 * 4 Dec 2026 (worker 39C): "¿dónde es festivo el 7 de diciembre?" (102 impressions
 * on 1-3 Dec at 8.3, no click), "donde es festivo el lunes 7 de diciembre" (29 at
 * 9.0) and "lunes 7 de diciembre es festivo" (58 at 8.0) land on the Catalan date
 * page /es/festivos/dia/7-diciembre-2026/, which answered "no, in Catalonia" and
 * named the other communities in one sentence. Google's top 3 for the question
 * (diainternacionalde.com, democrata.es, sage.com, read 4 Dec 2026) give a bare
 * list of nine communities with no source, leave out Melilla, or wrongly add
 * Catalonia and Galicia. This block puts the full answer on the date page, right
 * under the Catalan answer: the ten places in the BOE's 7 December row, each with
 * the 2026 calendar its own bulletin published, and the nine where it is a
 * working day.
 *
 * Every row comes from the December bridge page's data (december-bridge-spain.ts):
 * MONDAY_7 is the BOE row (BOE-A-2025-21667, re-read 4 Dec 2026 with curl: "Diciembre
 * 7 Lunes siguiente al Día de la Constitución Española." with ten "**" marks);
 * MONDAY_7_RULES the regional texts (read 28 Nov 2026; BOCM, BOJA and BOCYL re-read
 * 4 Dec 2026: "7 de diciembre (lunes), traslado del Día de la Constitución
 * Española", "• 7 de diciembre (lunes), Día de la Constitución Española.", "– 6 de
 * diciembre, Día de la Constitución Española. Se traslada al lunes.").
 */
export const DEC7_SPAIN_ISO = "2026-12-07";
export const DEC7_SPAIN_BOE_READ_ON = "2026-12-04";

export interface Dec7SpainRow {
  place: string;
  /** The community's own 2026 calendar, or the BOE list (La Rioja, whose bulletin the server cannot read). */
  text: { label: string; href: string };
  /** Asturias: its decree does not name 7 December; the day is in the BOE list it sent. */
  silentNote: string | null;
  bulletin: string;
}

export interface Dec7SpainBlock {
  heading: string;
  intro: string;
  caption: string;
  head: [string, string, string];
  rows: Dec7SpainRow[];
  working: string;
  note: string;
}

const WORDS: Record<
  DateLocale,
  {
    heading: string;
    intro: (on: string, list: string) => string;
    caption: string;
    head: [string, string, string];
    boe: string;
    silent: string;
    working: (count: string, list: string) => string;
    note: (read: string, boeRead: string) => string;
  }
> = {
  es: {
    heading: "¿Dónde es festivo el lunes 7 de diciembre de 2026?",
    intro: (on, list) =>
      `En ${on}: ${list}. El Día de la Constitución cae en domingo (6 de diciembre) y allí se pasa al lunes, según la relación de fiestas laborales de 2026 del BOE (${BOE_2026.ref.split(",")[0]}) y el calendario que cada una publicó en su boletín:`,
    caption: "Dónde es festivo el lunes 7 de diciembre de 2026 y la norma que lo fija",
    head: ["Dónde", "Calendario de fiestas de 2026", "Boletín"],
    boe: "Relación de fiestas laborales de 2026 del BOE",
    silent: "no nombra el 7, que figura en la relación del BOE",
    working: (count, list) =>
      `Es laborable en las otras ${count}: ${list}. Allí solo es festivo donde sea fiesta local; los municipios de Cataluña que la tienen, en la lista de más abajo.`,
    note: (read, boeRead) => `BOE leído el ${boeRead}; boletines de cada comunidad, el ${read}. La Rioja: su boletín no se puede consultar desde nuestro servidor y la fila remite a la relación del BOE.`,
  },
  ca: {
    heading: "On és festiu el dilluns 7 de desembre de 2026?",
    intro: (on, list) =>
      `A ${on}: ${list}. El Dia de la Constitució cau en diumenge (6 de desembre) i allà es passa al dilluns, segons la llista de festes laborals del 2026 del BOE (${BOE_2026.ref.split(",")[0]}) i el calendari que cadascuna va publicar al seu butlletí:`,
    caption: "On és festiu el dilluns 7 de desembre de 2026 i la norma que ho fixa",
    head: ["On", "Calendari de festes del 2026", "Butlletí"],
    boe: "Llista de festes laborals del 2026 del BOE",
    silent: "no esmenta el 7, que figura a la llista del BOE",
    working: (count, list) =>
      `És feiner a les altres ${count}: ${list}. Allà només és festiu on sigui festa local; els municipis de Catalunya que la tenen, a la llista de més avall.`,
    note: (read, boeRead) => `BOE llegit ${caEl(boeRead)}; butlletins de cada comunitat, ${caEl(read)}. La Rioja: el seu butlletí no es pot consultar des del nostre servidor i la fila remet a la llista del BOE.`,
  },
  en: {
    heading: "Where is Monday 7 December 2026 a public holiday?",
    intro: (on, list) =>
      `In ${on}: ${list}. Constitution Day falls on a Sunday (6 December) and these places move it to the Monday, according to the BOE's list of 2026 public holidays (${BOE_2026.ref.split(",")[0]}) and the calendar each one published in its own bulletin:`,
    caption: "Where Monday 7 December 2026 is a public holiday, and the text that sets it",
    head: ["Where", "2026 holiday calendar", "Bulletin"],
    boe: "BOE list of 2026 public holidays",
    silent: "does not name the 7th, which is in the BOE list",
    working: (count, list) =>
      `It is a working day in the other ${count}: ${list}. There it is a holiday only where it is a local one; the Catalan towns that have it are listed below.`,
    note: (read, boeRead) => `BOE read on ${boeRead}; each region's bulletin on ${read}. La Rioja: its bulletin cannot be read from our server, so the row points to the BOE list.`,
  },
};

const READ_DATE: Record<DateLocale, (iso: string) => string> = {
  es: (iso) => `${Number(iso.slice(8, 10))} de ${["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][Number(iso.slice(5, 7)) - 1]} de ${iso.slice(0, 4)}`,
  ca: (iso) => {
    const m = ["de gener", "de febrer", "de març", "d'abril", "de maig", "de juny", "de juliol", "d'agost", "de setembre", "d'octubre", "de novembre", "de desembre"][Number(iso.slice(5, 7)) - 1];
    return `${Number(iso.slice(8, 10))} ${m} de ${iso.slice(0, 4)}`;
  },
  en: (iso) => `${Number(iso.slice(8, 10))} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`,
};

/** The block for /<locale>/…/7-diciembre-2026/ (ca, es, en); null on any other date. */
export function dec7SpainBlock(iso: string, locale: DateLocale): Dec7SpainBlock | null {
  if (iso !== DEC7_SPAIN_ISO) return null;
  const w = WORDS[locale];
  const rows: Dec7SpainRow[] = MONDAY_7.map((region) => {
    const rule = MONDAY_7_RULES[region];
    return rule
      ? { place: shortName(region, locale), text: { label: rule.name, href: rule.url }, silentNote: rule.silent ? w.silent : null, bulletin: rule.bulletin }
      : { place: shortName(region, locale), text: { label: w.boe, href: BOE_2026.url }, silentNote: null, bulletin: "BOE núm. 259, 28.10.2025" };
  });
  const shortList = (regions: readonly (typeof MONDAY_7)[number][]) => joinList(regions.map((r) => shortName(r, locale)), locale);
  return {
    heading: w.heading,
    intro: w.intro(countWords(MONDAY_7, locale), shortList(MONDAY_7)),
    caption: w.caption,
    head: w.head,
    rows,
    working: w.working(countWords(MONDAY_7_WORKING, locale), shortList(MONDAY_7_WORKING)),
    note: w.note(READ_DATE[locale](MONDAY_7_RULES_READ_ON), READ_DATE[locale](DEC7_SPAIN_BOE_READ_ON)),
  };
}

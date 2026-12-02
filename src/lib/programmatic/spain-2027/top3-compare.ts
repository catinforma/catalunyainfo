import { BOE_2026, BOE_2026_ROWS } from "@/lib/programmatic/holidays/boe-2026";
import { MONTHS, dayMonth, weekdayName } from "@/lib/programmatic/holidays/format";

import { weekday } from "./calendar";
import { officialCalendar, type City } from "./cities";

/**
 * Top-3 portfolio, pairs P1 and P2 (config/top3-portfolio.json, frozen 2 Dec
 * 2026): "calendario laboral marbella 2027" and "calendario laboral
 * torrelavega 2027". The top 3 for both queries (cuestioneslaborales.es,
 * diainternacionalde.com) give the same 14 days, a printable grid and a
 * working-days calculator, as we do; none says how many working days the
 * year has or what changes from 2026. This block does, for the TWO
 * TREATMENT CITIES ONLY: the controls (Alcobendas, Valdemoro) must render
 * exactly as before until the day-28 read (30 Dec 2026, read 2 Jan 2027).
 * A test holds the set to these two slugs.
 *
 * Nothing is typed by hand except each city's 2026 local days, read in the
 * bulletin below; 2026's national and regional days are the BOE's own table
 * (`BOE_2026_ROWS`, BOE-A-2025-21667), 2027's the city's page calendar.
 */

export interface Local2026 {
  days: { date: string; name: string | null }[];
  ref: string;
  title: string;
  url: string;
  readOn: string;
}

export const TOP3_COMPARE_2026: Record<string, Local2026> = {
  // juntadeandalucia.es/boja/2025/197/28 (HTML of the resolution), read 2 Dec 2026:
  // «MARBELLA | 11 DE JUNIO | 19 DE OCTUBRE». The later amendments of the 2026 list (BOJA 247 of 24.12.2025,
  // 33 of 18.2.2026, 79 of 27.4.2026) were read the same day: none names Marbella.
  "andalucia/marbella": {
    days: [
      { date: "2026-06-11", name: null },
      { date: "2026-10-19", name: null },
    ],
    ref: "BOJA núm. 197, de 14.10.2025",
    title:
      "Resolución de 6 de octubre de 2025, de la Dirección General de Trabajo, Seguridad y Salud Laboral, por la que se publica la relación de fiestas locales de los municipios de la Comunidad Autónoma de Andalucía para el año 2026",
    url: "https://www.juntadeandalucia.es/boja/2025/197/28",
    readOn: "2026-12-02",
  },
  // BOC núm. 238, de 11.12.2025, CVE-2025-10276 (signed in Santander on 2.12.2025), annex, read 2 Dec 2026 in the
  // authentic PDF of the BOC (the CVE is printed on each page): «TORRELAVEGA | SAN ROQUE 17 AGOSTO |
  // SAN CIRPIANO 16 SEPTIEMBRE» ("CIRPIANO" is the bulletin's typo; the 2027 list prints SAN CIPRIANO).
  "cantabria/torrelavega": {
    days: [
      { date: "2026-08-17", name: "San Roque" },
      { date: "2026-09-16", name: "San Cipriano" },
    ],
    ref: "BOC núm. 238, de 11.12.2025",
    title: "Resolución por la que se dispone la publicación del calendario de fiestas nacionales, autonómicas y locales en el ámbito de la Comunidad Autónoma de Cantabria para el año 2026",
    url: "https://boc.cantabria.es/boces/",
    readOn: "2026-12-02",
  },
};

/** The treatment cities of pairs P1 and P2, as "<community slug>/<city slug>". */
export const TOP3_COMPARE_CITIES: readonly string[] = Object.keys(TOP3_COMPARE_2026);

export interface YearCount {
  year: 2026 | 2027;
  /** Monday to Friday, not a day off. */
  working: number;
  /** Days off of that calendar (one per date). */
  holidays: number;
  /** Days off falling on a Saturday or a Sunday: no extra day off in a Monday-to-Friday week. */
  weekend: string[];
  local: string[];
  /** Each local day's name as its bulletin gives it (null: the bulletin gives the date only). */
  localNames: (string | null)[];
  months: number[];
}

export interface CityCompare {
  y2026: YearCount;
  y2027: YearCount;
  local2026: Local2026;
  /** The 2027 local days fall on the same day and month as in 2026. */
  sameLocalDates: boolean;
}

const isWeekend = (iso: string) => weekday(iso) === 0 || weekday(iso) === 6;

function count(year: 2026 | 2027, off: readonly string[], local: readonly { date: string; name: string | null }[]): YearCount {
  const set = new Set(off);
  const months: number[] = [];
  for (let m = 0; m < 12; m++) {
    let n = 0;
    const length = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
    for (let day = 1; day <= length; day++) {
      const iso = `${year}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      if (!isWeekend(iso) && !set.has(iso)) n++;
    }
    months.push(n);
  }
  return {
    year,
    working: months.reduce((a, b) => a + b, 0),
    holidays: set.size,
    weekend: [...set].filter(isWeekend).sort(),
    local: [...local].sort((a, b) => a.date.localeCompare(b.date)).map((d) => d.date),
    localNames: [...local].sort((a, b) => a.date.localeCompare(b.date)).map((d) => d.name),
    months,
  };
}

/** The 2026/2027 comparison for a treatment city; null for every other city (the controls included). */
export function top3Compare(c: City): CityCompare | null {
  const key = `${c.community.slug}/${c.slug}`;
  const local2026 = TOP3_COMPARE_2026[key];
  if (!local2026 || c.status2027 !== "published") return null;
  const cal27 = officialCalendar(c);
  const local27 = cal27.filter((d) => d.kind === "local").map((d) => ({ date: d.date, name: d.name ?? null }));
  const region26 = BOE_2026_ROWS.filter((r) => r.marks[c.region]).map((r) => r.date);
  const y2026 = count(2026, [...region26, ...local2026.days.map((d) => d.date)], local2026.days);
  const y2027 = count(2027, cal27.map((d) => d.date), local27);
  const sameLocalDates = y2026.local.length === y2027.local.length && y2026.local.every((iso, i) => iso.slice(5) === y2027.local[i]!.slice(5));
  return { y2026, y2027, local2026, sameLocalDates };
}

export const TOP3_BOE_2026 = BOE_2026;

const wd = (iso: string) => `el ${weekdayName(iso, "es")} ${dayMonth(iso, "es")}`;

function list(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items.at(-1)}`;
}

/** The copy of the block, in Spanish (the Spain city pages are Spanish only). */
export function top3CompareCopy(c: City, x: CityCompare) {
  const diff = x.y2027.working - x.y2026.working;
  const diffWords = diff === 0 ? "los mismos que en 2026" : `${Math.abs(diff)} ${Math.abs(diff) === 1 ? "día" : "días"} ${diff > 0 ? "más" : "menos"} que en 2026 (${x.y2026.working})`;
  const weekend27 = x.y2027.weekend.map(wd);
  const weekend26 = x.y2026.weekend.map(wd);
  const named = (y: YearCount) => y.local.map((iso, i) => `${wd(iso)}${y.localNames[i] ? ` (${y.localNames[i]})` : ""}`);
  const local26 = named(x.y2026);
  const local27 = named(x.y2027);
  return {
    heading: `Días laborables de 2027 en ${c.name} y qué cambia respecto a 2026`,
    answer: `En 2027 ${c.name} tiene **${x.y2027.working} días laborables** de lunes a viernes, ${diffWords}. Los festivos son ${x.y2027.holidays} en 2027 y ${x.y2026.holidays} en 2026, pero no todos caen entre semana: en 2027 ${weekend27.length === 1 ? "cae" : "caen"} en fin de semana ${list(weekend27)}; en 2026 ${weekend26.length === 1 ? "cayó" : "cayeron"} ${list(weekend26)}.`,
    local: `Fiestas locales: en 2026 fueron ${list(local26)}, según el ${x.local2026.ref}; en 2027 son ${list(local27)}${x.sameLocalDates ? ": las mismas fechas, en otro día de la semana" : ""}.`,
    caption: `Días laborables por mes en ${c.name}, 2026 y 2027 (de lunes a viernes, sin festivos)`,
    head: ["Mes", "2026", "2027", "Diferencia"],
    rows: x.y2027.months.map((n, i) => {
      const before = x.y2026.months[i]!;
      const delta = n - before;
      return [MONTHS.es[i]!.charAt(0).toUpperCase() + MONTHS.es[i]!.slice(1), String(before), String(n), delta === 0 ? "=" : `${delta > 0 ? "+" : "−"}${Math.abs(delta)}`];
    }),
    total: ["Total", String(x.y2026.working), String(x.y2027.working), diff === 0 ? "=" : `${diff > 0 ? "+" : "−"}${Math.abs(diff)}`],
    note: `Calculado por CatalunyaInfo para una semana de lunes a viernes: 2026, con la relación del BOE (${BOE_2026.ref}) y las fiestas locales del ${x.local2026.ref}; 2027, con el calendario de arriba. No incluye turnos, convenios ni días de libre disposición.`,
  };
}

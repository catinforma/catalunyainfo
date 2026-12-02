/**
 * Builds `src/lib/programmatic/local-taxes/snapshot.json`: the 2026 municipal
 * tax parameters (IBI, IAE, IVTM, ICIO) of the 50 most populous Catalan towns,
 * plus the means per comarca, province and Catalonia, from the Ministerio de
 * Hacienda's "Imposición local. Tipos de gravamen, índices y coeficientes"
 * (datos.gob.es e05250001; one HTML table dressed as Excel per province).
 *
 *   npm run local-taxes:snapshot                    downloads the four Catalan provinces
 *   npm run local-taxes:snapshot -- --from <dir>    reads <dir>/hac-08.xls, hac-17.xls, hac-25.xls, hac-43.xls
 *
 * Nothing is computed into a rate: every rate and quota is Hisenda's cell.
 * The means are plain means of the rates of the municipalities in the file
 * ("mitjana dels tipus", not what is paid). The plusvalía (IIVTNU) columns are
 * read and checked: on 2 Dec 2026 its percentages and rates were 0 for every
 * municipality (only "% reducción" was filled, for 7 small towns outside the
 * pilot), so the snapshot carries none (the build says so if that changes).
 * Names, slugs, comarques and the pilot order come from the holiday snapshot
 * (Idescat population), matched by INE code.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import type { Average, Ivtm, LtSnapshot, TownTaxes } from "../src/lib/programmatic/local-taxes/types.ts";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "src/lib/programmatic/local-taxes/snapshot.json");
const HOLIDAYS = join(ROOT, "src/lib/programmatic/holidays/snapshot.json");
const YEAR = 2026;
const PROVINCES: Record<string, string> = { "08": "Barcelona", "17": "Girona", "25": "Lleida", "43": "Tarragona" };
const DOWNLOAD = `https://serviciostelematicosext.hacienda.gob.es/SGFAL/ConsultaTipos/aspx/ImpuestosExcel.aspx?provincia=NN&anosel=${YEAR}`;
const PILOT_SIZE = 50;
/** Hisenda's 45 columns: 4 identity, 5 IBI, 2 IAE, 24 IVTM, 9 IIVTNU, 1 ICIO. */
const COLUMNS = 45;

const num = (cell: string): number | null => {
  const s = cell.trim();
  if (!s) return null;
  const n = Number(s.replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(n)) throw new Error(`not a number: "${cell}"`);
  return n;
};
const req = (cell: string, what: string): number => {
  const n = num(cell);
  if (n === null) throw new Error(`${what}: empty cell`);
  return n;
};

/** Rows of the table as plain cell texts. */
export function parseTable(html: string): string[][] {
  const rows: string[][] = [];
  for (const tr of html.split(/<tr[\s>]/i).slice(1)) {
    const cells = [...tr.split(/<\/tr>/i)[0]!.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
      m[1]!
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim(),
    );
    rows.push(cells);
  }
  return rows;
}

interface Raw {
  ine: string;
  hacName: string;
  province: string;
  population: number;
  urban: number;
  rustic: number;
  bice: number | null;
  revisionYear: number | null;
  iae: { max: number | null; min: number | null };
  ivtm: Ivtm;
  icio: number | null;
  plusvalia: (number | null)[];
}

/** One province file's municipalities; refuses a file whose header is not the 2026 layout. */
export function parseProvince(html: string, province: string): Raw[] {
  const rows = parseTable(html);
  const head = rows.slice(0, 3).flat().join(" | ");
  for (const label of [`Datos ${YEAR}`, "IBI", "I.A.E", "IVTM", "I.V.T.N.U.", "ICIO", "Urbana", "Rev. Catastral", "Rústica", "Caract. Esp.", "< 8 CV", "De 8 a 11,99 CV", "Ciclomotor", "Motocicleta >1000 c.c."]) {
    if (!head.includes(label)) throw new Error(`province ${province}: header lacks "${label}" (layout changed?)`);
  }
  const out: Raw[] = [];
  for (const c of rows.slice(3)) {
    if (c.length === 0) continue;
    if (c.length !== COLUMNS) throw new Error(`province ${province}: a row with ${c.length} cells: ${c.slice(0, 3).join(" ")}`);
    const m = /^09-(\d{2})-(\d{3})$/.exec(c[0]!);
    if (!m || m[1] !== province) throw new Error(`province ${province}: unexpected code ${c[0]}`);
    const v = (i: number) => req(c[i]!, `${c[1]} col ${i}`);
    out.push({
      ine: `${m[1]}${m[2]}`,
      hacName: c[1]!,
      province,
      population: v(3),
      urban: v(4),
      rustic: v(7),
      bice: num(c[8]!),
      revisionYear: num(c[6]!),
      iae: { max: num(c[9]!), min: num(c[10]!) },
      ivtm: {
        cars: [v(11), v(12), v(13), v(14), v(15)],
        buses: [v(16), v(17), v(18)],
        trucks: [v(19), v(20), v(21), v(22)],
        tractors: [v(23), v(24), v(25)],
        trailers: [v(26), v(27), v(28)],
        mopeds: v(29),
        motorcycles: [v(30), v(31), v(32), v(33), v(34)],
      },
      // "% hasta 5 años", "Tipo hasta 5 años" … "Tipo hasta 20 años"; the ninth, "% reducción", is left out.
      plusvalia: c.slice(35, 43).map(num),
      icio: num(c[44]!),
    });
  }
  return out;
}

const round = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d;

function average(rows: Raw[]): Average {
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  return { urban: round(mean(rows.map((r) => r.urban)), 4), car8to12: round(mean(rows.map((r) => r.ivtm.cars[1])), 2), count: rows.length };
}

interface HolidayTown {
  slug: string;
  ine: string;
  name: string;
  comarca: string;
  population: number;
}

async function main() {
  const fromIdx = process.argv.indexOf("--from");
  const from = fromIdx > 0 ? process.argv[fromIdx + 1] : null;
  const all: Raw[] = [];
  for (const p of Object.keys(PROVINCES)) {
    const html = from ? readFileSync(join(from, `hac-${p}.xls`), "utf8") : await (await fetch(DOWNLOAD.replace("NN", p))).text();
    const rows = parseProvince(html, p);
    console.log(`${PROVINCES[p]}: ${rows.length} municipalities`);
    all.push(...rows);
  }
  const withPlusvalia = all.filter((r) => r.plusvalia.some((x) => x));
  console.log(withPlusvalia.length ? `IIVTNU percentages or rates filled for ${withPlusvalia.length} municipalities: review the pages' "no plusvalía in the file" note` : "IIVTNU percentages and rates: 0 for every municipality (as on 2 Dec 2026)");

  const holidays = JSON.parse(readFileSync(HOLIDAYS, "utf8")) as { municipalities: HolidayTown[] };
  const byIne = new Map(all.map((r) => [r.ine, r]));
  const comarcaOf = new Map(holidays.municipalities.map((m) => [m.ine, m.comarca]));
  const pilot = [...holidays.municipalities].sort((a, b) => b.population - a.population).slice(0, PILOT_SIZE);

  const comarques: Record<string, Average> = {};
  for (const c of new Set(pilot.map((t) => t.comarca))) comarques[c] = average(all.filter((r) => comarcaOf.get(r.ine) === c));

  const towns: TownTaxes[] = pilot.map((t) => {
    const r = byIne.get(t.ine);
    if (!r) throw new Error(`${t.slug} (${t.ine}) is not in Hisenda's file`);
    return {
      slug: t.slug,
      ine: t.ine,
      name: t.name,
      hacName: r.hacName,
      comarca: t.comarca,
      province: r.province,
      population: r.population,
      ibi: { urban: r.urban, rustic: r.rustic, bice: r.bice, revisionYear: r.revisionYear },
      iae: r.iae,
      ivtm: r.ivtm,
      icio: r.icio,
    };
  });

  const snapshot: LtSnapshot = {
    schema: 1,
    year: YEAR,
    readOn: new Date().toISOString().slice(0, 10),
    source: {
      name: "Imposición local. Tipos de gravamen, índices y coeficientes",
      publisher: "Ministerio de Hacienda (Secretaría General de Financiación Autonómica y Local)",
      portal: "https://serviciostelematicosext.hacienda.gob.es/SGFAL/ConsultaTipos/html/portadaconsultasm.aspx",
      download: DOWNLOAD,
      datosGob: "https://datos.gob.es/es/catalogo/e05250001-imposicion-local-tipos-de-gravamen-indices-y-coeficientes",
    },
    catalonia: average(all),
    provinces: Object.fromEntries(Object.entries(PROVINCES).map(([p, name]) => [p, { name, ...average(all.filter((r) => r.province === p)) }])),
    comarques,
    towns,
  };
  writeFileSync(OUT, `${JSON.stringify(snapshot, null, 1)}\n`);
  console.log(`${towns.length} towns, ${all.length} municipalities in the means -> ${OUT}`);
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) await main();

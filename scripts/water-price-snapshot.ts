/**
 * Builds `src/lib/programmatic/water-price/snapshot.json`: the ACA's water
 * price of the 50 pilot towns (the municipal-taxes pilot's list) for every
 * year in the dataset, plus the Catalan means, the comarca means and the
 * extremes, from the Generalitat's open dataset 6st4-ptsi "Preu de l'aigua
 * per municipi a Catalunya" (Agència Catalana de l'Aigua).
 *
 *   npm run water-price:snapshot                    downloads the dataset and its metadata
 *   npm run water-price:snapshot -- --from <dir>    reads <dir>/rows.json and <dir>/meta.json
 *
 * Nothing is computed into a town's price: every €/m³ is the ACA's cell. The
 * build refuses a row whose total is not the sum of its parts (to 0,0015).
 * The means are plain means of the municipalities' cells (not weighted by
 * population), labelled so on the pages. Names, slugs and the pilot come from
 * the holiday snapshot, matched by INE code (the ACA's 6-digit code without
 * its check digit).
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import type { WpComarca, WpManagement, WpMean, WpPlace, WpSnapshot, WpTown, WpYear } from "../src/lib/programmatic/water-price/types.ts";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "src/lib/programmatic/water-price/snapshot.json");
const HOLIDAYS = join(ROOT, "src/lib/programmatic/holidays/snapshot.json");
const PATHS = join(ROOT, "src/lib/programmatic/local-taxes/paths.ts");
const DATASET = "6st4-ptsi";
const PORTAL = "https://analisi.transparenciacatalunya.cat";
const API = `${PORTAL}/resource/${DATASET}.json`;
const META = `${PORTAL}/api/views/${DATASET}.json`;
const PAGE = `${PORTAL}/Medi-Ambient/Preu-de-l-aigua-per-municipi-a-Catalunya/${DATASET}`;
const FIELDS = [
  "any",
  "codi_municipi",
  "municipi",
  "comarca",
  "subministrament",
  "canon_aigua",
  "clavegueram",
  "preu_aigua",
  "entitat_gestora_principal_subministrament",
  "gestio_subministrament",
  "gestio_clavegueram",
  "tarifes_socials",
] as const;

export type RawRow = Record<(typeof FIELDS)[number], string>;

export interface Row {
  year: number;
  ine: string;
  acaName: string;
  comarca: string;
  supply: number;
  canon: number;
  sewer: number;
  total: number;
  operator: string;
  supplyManagement: WpManagement;
  sewerManagement: WpManagement;
  social: true | null;
}

const price = (s: string, what: string): number => {
  if (!/^\d+(\.\d{1,3})?$/.test(s.trim())) throw new Error(`${what}: not a €/m³ with up to 3 decimals: "${s}"`);
  return Number(s);
};

export function management(s: string, what: string): WpManagement {
  const v = s.trim();
  if (v === "Directa") return "direct";
  if (v === "Indirecta") return "indirect";
  if (v === "No presta") return "none";
  throw new Error(`${what}: unknown management type "${s}"`);
}

/** One dataset row, checked: every field present, prices to 3 decimals, total = the sum of the parts. */
export function parseRow(r: Partial<RawRow>): Row {
  for (const f of FIELDS) if (typeof r[f] !== "string") throw new Error(`row ${r.codi_municipi ?? "?"} ${r.any ?? "?"}: no "${f}" (layout changed?)`);
  const x = r as RawRow;
  const what = `${x.municipi} ${x.any}`;
  if (!/^\d{6}$/.test(x.codi_municipi)) throw new Error(`${what}: code "${x.codi_municipi}"`);
  const supply = price(x.subministrament, `${what} subministrament`);
  const canon = price(x.canon_aigua, `${what} canon_aigua`);
  const sewer = price(x.clavegueram, `${what} clavegueram`);
  const total = price(x.preu_aigua, `${what} preu_aigua`);
  if (Math.abs(supply + canon + sewer - total) > 0.0015) throw new Error(`${what}: ${supply} + ${canon} + ${sewer} ≠ ${total}`);
  return {
    year: Number(x.any),
    ine: x.codi_municipi.slice(0, 5),
    acaName: x.municipi.trim(),
    comarca: x.comarca.trim(),
    supply,
    canon,
    sewer,
    total,
    operator: x.entitat_gestora_principal_subministrament.trim(),
    supplyManagement: management(x.gestio_subministrament, `${what} gestio_subministrament`),
    sewerManagement: management(x.gestio_clavegueram, `${what} gestio_clavegueram`),
    social: x.tarifes_socials.trim() === "Sí" ? true : null,
  };
}

/** "Hospitalet de Llobregat, l'" -> "l'Hospitalet de Llobregat"; "Bòrdes, Es" -> "Es Bòrdes"; others as they are. */
export function acaDisplayName(aca: string): string {
  const m = /^(.+), (el|la|els|les|l'|es|eth|era|eras|eths|ets)$/i.exec(aca);
  if (!m) return aca;
  const art = m[2]!;
  return art.toLowerCase() === "l'" ? `l'${m[1]}` : `${art} ${m[1]}`;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;

export function mean(rows: readonly Row[]): WpMean {
  const m = (k: "supply" | "canon" | "sewer" | "total") => r3(rows.reduce((a, r) => a + r[k], 0) / rows.length);
  return { supply: m("supply"), canon: m("canon"), sewer: m("sewer"), total: m("total"), count: rows.length };
}

export function median(xs: readonly number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const h = Math.floor(s.length / 2);
  return s.length % 2 ? s[h]! : r3((s[h - 1]! + s[h]!) / 2);
}

/** 1 = the dearest; ties share the better place. */
export function rankOf(total: number, all: readonly number[]): { rank: number; of: number } {
  return { rank: 1 + all.filter((t) => t > total).length, of: all.length };
}

interface HolidayTown {
  slug: string;
  ine: string;
  name: string;
}

function pilotSlugs(): string[] {
  const src = readFileSync(PATHS, "utf8");
  const block = /LT_TOWN_SLUGS = \[([^\]]+)\]/.exec(src)?.[1];
  if (!block) throw new Error("LT_TOWN_SLUGS not found in local-taxes/paths.ts");
  return [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]!);
}

async function main() {
  const fromIdx = process.argv.indexOf("--from");
  const from = fromIdx > 0 ? process.argv[fromIdx + 1] : null;
  const rawRows = (from ? JSON.parse(readFileSync(join(from, "rows.json"), "utf8")) : await (await fetch(`${API}?$limit=50000&$order=any,codi_municipi`)).json()) as Partial<RawRow>[];
  const meta = (from ? JSON.parse(readFileSync(join(from, "meta.json"), "utf8")) : await (await fetch(META)).json()) as { name: string; attribution: string; rowsUpdatedAt: number; metadata?: { custom_fields?: { Actors?: { Departament?: string } } } };
  const rows = rawRows.map(parseRow);
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b);
  const year = years.at(-1)!;
  const firstYear = years[0]!;
  const byYear = (y: number) => rows.filter((r) => r.year === y);
  const latest = byYear(year);
  const previous = byYear(year - 1);
  console.log(`${rows.length} rows, ${years.join(", ")}; ${latest.length} municipalities in ${year}`);

  const holidays = JSON.parse(readFileSync(HOLIDAYS, "utf8")) as { municipalities: HolidayTown[] };
  const nameOf = new Map(holidays.municipalities.map((m) => [m.ine, m.name]));
  const display = (r: Row) => nameOf.get(r.ine) ?? acaDisplayName(r.acaName);
  const place = (r: Row): WpPlace => ({ name: display(r), comarca: r.comarca, total: r.total });

  const totals = latest.map((r) => r.total);
  const pilot = pilotSlugs();
  const bySlug = new Map(holidays.municipalities.map((m) => [m.slug, m]));
  const towns: WpTown[] = pilot.map((slug) => {
    const h = bySlug.get(slug);
    if (!h) throw new Error(`${slug}: not in the holiday snapshot`);
    const mine = rows.filter((r) => r.ine === h.ine).sort((a, b) => a.year - b.year);
    const now = mine.at(-1);
    if (!now || now.year !== year) throw new Error(`${slug} (${h.ine}): no ${year} row`);
    const before = mine.find((r) => r.year === year - 1);
    const series: WpYear[] = mine.map((r) => ({ year: r.year, supply: r.supply, canon: r.canon, sewer: r.sewer, total: r.total }));
    const inComarca = latest.filter((r) => r.comarca === now.comarca).map((r) => r.total);
    return {
      slug,
      ine: h.ine,
      name: h.name,
      acaName: now.acaName,
      comarca: now.comarca,
      series,
      operator: now.operator,
      operatorBefore: before && before.operator !== now.operator ? before.operator : null,
      supplyManagement: now.supplyManagement,
      sewerManagement: now.sewerManagement,
      socialTariff: now.social,
      rankCatalonia: rankOf(now.total, totals),
      rankComarca: rankOf(now.total, inComarca),
    };
  });

  const comarques: Record<string, WpComarca> = {};
  for (const c of new Set(towns.map((t) => t.comarca))) {
    const now = latest.filter((r) => r.comarca === c).sort((a, b) => b.total - a.total || a.acaName.localeCompare(b.acaName));
    comarques[c] = {
      mean: { [year - 1]: mean(previous.filter((r) => r.comarca === c)), [year]: mean(now) },
      dearest: place(now[0]!),
      cheapest: place(now.at(-1)!),
    };
  }

  const canonCounts = new Map<number, number>();
  for (const r of latest) canonCounts.set(r.canon, (canonCounts.get(r.canon) ?? 0) + 1);
  const byTotal = [...latest].sort((a, b) => b.total - a.total || a.acaName.localeCompare(b.acaName));

  const snapshot: WpSnapshot = {
    schema: 1,
    year,
    firstYear,
    readOn: new Date().toISOString().slice(0, 10),
    rowsUpdatedOn: new Date(meta.rowsUpdatedAt * 1000).toISOString().slice(0, 10),
    source: {
      name: meta.name,
      publisher: meta.attribution,
      department: meta.metadata?.custom_fields?.Actors?.Departament ?? "",
      url: PAGE,
      api: API,
    },
    catalonia: Object.fromEntries(years.map((y) => [String(y), mean(byYear(y))])),
    median: Object.fromEntries(years.map((y) => [String(y), median(byYear(y).map((r) => r.total))])),
    canonGroups: [...canonCounts].map(([canon, count]) => ({ canon, count })).sort((a, b) => b.count - a.count || b.canon - a.canon),
    zeroSupply: latest.filter((r) => r.supply === 0).length,
    dearest: byTotal.slice(0, 5).map(place),
    cheapest: byTotal.filter((r) => r.supply > 0).slice(-5).reverse().map(place),
    comarques,
    towns,
  };
  writeFileSync(OUT, `${JSON.stringify(snapshot, null, 1)}\n`);
  console.log(`${towns.length} towns, ${Object.keys(comarques).length} comarques -> ${OUT}`);
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) await main();

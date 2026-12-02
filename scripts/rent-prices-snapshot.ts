/**
 * Builds `src/lib/programmatic/rent-prices/snapshot.json`: the average monthly
 * rent of the last 8 quarters for the 50 most populous Catalan towns with a
 * published figure in the latest quarter (PLA-10K 13.2 pilot), their
 * comarques and Catalonia, from the Generalitat's open data:
 *
 *  - `qww9-bvhh` "Preu mitjà del lloguer d'habitatges per municipi"
 *  - `hepw-33ik` "Preu mitjà del lloguer d'habitatges per àmbits supramunicipals"
 *
 * both "Explotació estadística del registre de les fiances de lloguer
 * d'habitatges dipositades a l'Incasòl", signed by the Departament de
 * Territori, Habitatge i Transició Ecològica, under the Generalitat's open
 * licence (its page is read too, and its attribution rule must still be there).
 *
 *   npm run rent-prices:snapshot -- build    writes the snapshot
 *   npm run rent-prices:snapshot -- check    says whether a newer quarter is out; writes nothing
 *
 * Nothing is computed into the file: every figure is a `renda` or
 * `habitatges` value as published. A quarter whose row has no `renda` (the
 * open data leaves it empty, e.g. nearly every town in Jan-Mar 2026) is kept
 * as null and printed as "not published". Town names, slugs, comarques and
 * populations (Idescat, Padró) come from the holiday snapshot, matched by INE
 * code; a comarca name the supramunicipal dataset does not know stops the build.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import type { ComarcaTown, PilotTown, Quarter, QuarterValue, RentSnapshot, SourceMeta } from "../src/lib/programmatic/rent-prices/types.ts";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "src/lib/programmatic/rent-prices/snapshot.json");
const HOLIDAYS = join(ROOT, "src/lib/programmatic/holidays/snapshot.json");
const UA = { "user-agent": "CatalunyaInfo/2.0 (+https://www.catalunyainfo.com)", accept: "application/json" };
const PORTAL = "https://analisi.transparenciacatalunya.cat";
const MUNICIPAL = "qww9-bvhh";
const SUPRA = "hepw-33ik";
const LICENCE_PAGE = "https://web.gencat.cat/ca/generalitat/dades-indicadors/dades-obertes/llicencies";
/** The licence page's attribution rule (read 1 Dec 2026); the build stops if it is gone. */
const LICENCE_QUOTE = "Cal citar la font de la informació de la manera següent: Generalitat de Catalunya. Departament de [nom departament].";
const PILOT_SIZE = 50;
const QUARTERS = 8;

/** The open data's quarter names. The other periods (gener-juny, gener-setembre, gener-desembre) are cumulative and not used. */
const PERIOD: Record<1 | 2 | 3 | 4, string> = { 1: "gener-març", 2: "abril-juny", 3: "juliol-setembre", 4: "octubre-desembre" };
const QUARTER_OF = new Map(Object.entries(PERIOD).map(([n, p]) => [p, Number(n) as 1 | 2 | 3 | 4]));

interface Row {
  ambit_territorial: string;
  codi_territorial: string;
  nom_territori: string;
  any: string;
  periode: string;
  habitatges?: string;
  renda?: string;
}

async function get(url: string): Promise<string> {
  const response = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

async function rows(id: string, where: string): Promise<Row[]> {
  const url = `${PORTAL}/resource/${id}.json?${new URLSearchParams({ $where: where, $limit: "50000" })}`;
  const out = JSON.parse(await get(url)) as Row[];
  if (out.length >= 50000) throw new Error(`${id}: 50,000 rows, the query needs paging`);
  return out;
}

const madridDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(d);

async function meta(id: string): Promise<SourceMeta & { licenceLink: string }> {
  const m = JSON.parse(await get(`${PORTAL}/api/views/${id}.json`)) as { name: string; attribution: string; attributionLink: string; rowsUpdatedAt: number };
  return {
    id,
    name: m.name,
    url: `${PORTAL}/d/${id}`,
    api: `${PORTAL}/resource/${id}.json`,
    updatedOn: madridDay(new Date(m.rowsUpdatedAt * 1000)),
    attribution: m.attribution,
    licenceLink: m.attributionLink,
  };
}

const quarterOf = (r: Row): Quarter | null => {
  const n = QUARTER_OF.get(r.periode);
  return n ? (`${r.any}-Q${n}` as Quarter) : null;
};

function previous(q: Quarter): Quarter {
  const [y, n] = q.split("-Q").map(Number) as [number, number];
  return (n === 1 ? `${y - 1}-Q4` : `${y}-Q${n - 1}`) as Quarter;
}

function lastQuarters(latest: Quarter, n: number): Quarter[] {
  const out: Quarter[] = [latest];
  while (out.length < n) out.unshift(previous(out[0]!));
  return out;
}

const num = (s: string | undefined): number | null => (s === undefined || s === "" ? null : Number(s));

function series(byQuarter: Map<Quarter, Row>, quarters: Quarter[]): QuarterValue[] {
  return quarters.map((q) => {
    const r = byQuarter.get(q);
    return { q, contracts: num(r?.habitatges), rent: num(r?.renda) };
  });
}

/** The newest quarter with a Catalonia-wide rent, which the municipal dataset must also hold. */
async function latestQuarter(): Promise<Quarter> {
  const cat = await rows(SUPRA, "ambit_territorial='Catalunya'");
  const qs = cat.filter((r) => r.renda && quarterOf(r)).map((r) => quarterOf(r)!).sort();
  if (!qs.length) throw new Error(`${SUPRA}: no quarterly Catalonia row`);
  return qs.at(-1)!;
}

interface HolidayTown {
  slug: string;
  ine: string;
  name: string;
  comarca: string;
  population: number;
}

async function build(): Promise<RentSnapshot> {
  const [municipalMeta, supraMeta] = await Promise.all([meta(MUNICIPAL), meta(SUPRA)]);
  for (const m of [municipalMeta, supraMeta]) if (!/Departament de Territori, Habitatge i Transició Ecològica/.test(m.attribution)) throw new Error(`${m.id}: attribution is now "${m.attribution}"`);

  // Apostrophes unified: the page mixes ’ and ' ("d’ús d'informació").
  const apos = (t: string) => t.replace(/&#39;|&apos;|&rsquo;|’/g, "'");
  const licenceText = apos(await get(LICENCE_PAGE)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  if (!licenceText.includes(apos("Llicència oberta d’ús d'informació - Catalunya"))) throw new Error("licence page: the licence's name is gone");
  if (!licenceText.includes(apos(LICENCE_QUOTE))) throw new Error("licence page: the attribution rule is gone");

  const latest = await latestQuarter();
  const quarters = lastQuarters(latest, QUARTERS);
  const years = [...new Set(quarters.map((q) => q.slice(0, 4)))];
  const where = `any in(${years.join(",")}) AND periode in(${Object.values(PERIOD).map((p) => `'${p}'`).join(",")})`;
  const [municipal, supra] = await Promise.all([rows(MUNICIPAL, where), rows(SUPRA, where)]);

  const byPlace = (list: Row[], key: (r: Row) => string) => {
    const out = new Map<string, Map<Quarter, Row>>();
    for (const r of list) {
      const q = quarterOf(r);
      if (!q || !quarters.includes(q)) continue;
      const m = out.get(key(r)) ?? new Map<Quarter, Row>();
      if (m.has(q)) throw new Error(`duplicate row ${key(r)} ${q}`);
      m.set(q, r);
      out.set(key(r), m);
    }
    return out;
  };
  const towns = byPlace(municipal, (r) => r.codi_territorial);
  // Comarques are keyed by code, under the name most of the code's rows carry
  // (whitespace unified: "Baix  Camp" in 12 rows). A row whose name is not its
  // code's is left out and printed: on 1 Dec 2026, code 41 (Vallès Oriental)
  // had one Jan-Mar 2026 row named "Osona" with 9 leases, beside Osona's own
  // (code 24, 535 leases) and Vallès Oriental's own.
  const clean = (s: string) => s.replace(/\s+/g, " ").trim();
  const allComarca = supra.filter((r) => r.ambit_territorial === "Comarca");
  const nameOfCode = new Map<string, string>();
  for (const code of new Set(allComarca.map((r) => r.codi_territorial))) {
    const counts = new Map<string, number>();
    for (const r of allComarca.filter((x) => x.codi_territorial === code)) counts.set(clean(r.nom_territori), (counts.get(clean(r.nom_territori)) ?? 0) + 1);
    nameOfCode.set(code, [...counts].sort((a, b) => b[1] - a[1])[0]![0]);
  }
  const stray = allComarca.filter((r) => clean(r.nom_territori) !== nameOfCode.get(r.codi_territorial));
  for (const r of stray) console.log(`left out: ${SUPRA} code ${r.codi_territorial} (${nameOfCode.get(r.codi_territorial)}) row named "${r.nom_territori}", ${r.any} ${r.periode}, ${r.habitatges} leases`);
  const comarcaRows = byPlace(
    allComarca.filter((r) => !stray.includes(r)),
    (r) => nameOfCode.get(r.codi_territorial)!,
  );
  const cat = byPlace(supra.filter((r) => r.ambit_territorial === "Catalunya"), () => "Catalunya").get("Catalunya");
  if (!cat?.get(latest)?.renda) throw new Error(`no Catalonia rent for ${latest}`);
  if (![...towns.values()].some((m) => m.get(latest)?.renda)) throw new Error(`${MUNICIPAL}: no town has a rent for ${latest}`);

  const holidays = JSON.parse(readFileSync(HOLIDAYS, "utf8")) as { municipalities: HolidayTown[] };
  const ranked = [...holidays.municipalities].sort((a, b) => b.population - a.population);
  const pilot: PilotTown[] = [];
  for (const t of ranked) {
    if (pilot.length === PILOT_SIZE) break;
    const m = towns.get(t.ine);
    if (!m?.get(latest)?.renda) continue;
    if (!comarcaRows.has(t.comarca)) throw new Error(`${t.name}: comarca "${t.comarca}" is not in ${SUPRA}`);
    pilot.push({ ine: t.ine, slug: t.slug, name: t.name, comarca: t.comarca, population: t.population, series: series(m, quarters) });
  }
  if (pilot.length !== PILOT_SIZE) throw new Error(`only ${pilot.length} towns with a rent for ${latest}`);

  const pilotComarques = [...new Set(pilot.map((t) => t.comarca))].sort((a, b) => a.localeCompare(b, "ca"));
  const comarqueByIne = new Map(holidays.municipalities.map((t) => [t.ine, t.comarca]));
  const comarcaTowns: ComarcaTown[] = [];
  for (const [ine, m] of towns) {
    const r = m.get(latest);
    const comarca = comarqueByIne.get(ine);
    if (!r?.renda || !comarca || !pilotComarques.includes(comarca)) continue;
    comarcaTowns.push({ ine, name: r.nom_territori, comarca, contracts: Number(r.habitatges), rent: Number(r.renda) });
  }
  comarcaTowns.sort((a, b) => a.comarca.localeCompare(b.comarca, "ca") || b.contracts - a.contracts || a.ine.localeCompare(b.ine));

  const comarques: RentSnapshot["comarques"] = {};
  for (const c of pilotComarques) {
    const m = comarcaRows.get(c)!;
    comarques[c] = { code: [...m.values()][0]!.codi_territorial, series: series(m, quarters) };
  }

  return {
    schema: 1,
    readOn: madridDay(new Date()),
    sources: {
      municipal: { id: municipalMeta.id, name: municipalMeta.name, url: municipalMeta.url, api: municipalMeta.api, updatedOn: municipalMeta.updatedOn, attribution: municipalMeta.attribution },
      supra: { id: supraMeta.id, name: supraMeta.name, url: supraMeta.url, api: supraMeta.api, updatedOn: supraMeta.updatedOn, attribution: supraMeta.attribution },
    },
    licence: { name: "Llicència oberta d'ús d'informació - Catalunya", url: LICENCE_PAGE, quote: LICENCE_QUOTE },
    latest,
    quarters,
    rule: `The ${PILOT_SIZE} most populous municipalities (Idescat, Padró, holiday snapshot) with a published average rent in ${latest}.`,
    catalonia: series(cat, quarters),
    comarques,
    pilot,
    comarcaTowns,
  };
}

async function main() {
  const mode = process.argv[2] ?? "check";
  if (mode === "check") {
    const own = JSON.parse(readFileSync(OUT, "utf8")) as RentSnapshot;
    const live = await latestQuarter();
    const m = await meta(MUNICIPAL);
    console.log(`snapshot ${own.latest} (read ${own.readOn}, dataset updated ${own.sources.municipal.updatedOn}); live ${live} (dataset updated ${m.updatedOn})${live !== own.latest || m.updatedOn !== own.sources.municipal.updatedOn ? "  <- rebuild" : ""}`);
    return;
  }
  if (mode !== "build") throw new Error(`unknown mode ${mode}`);
  const snap = await build();
  writeFileSync(OUT, `${JSON.stringify(snap, null, 2)}\n`);
  console.log(`wrote ${OUT}: ${snap.latest}, ${snap.pilot.length} towns, ${Object.keys(snap.comarques).length} comarques, ${snap.comarcaTowns.length} comparison rows`);
}

await main();

/**
 * Builds `src/lib/programmatic/itv-stations/snapshot.json`: the 50 ITV
 * (vehicle inspection) stations of Catalonia, from the Generalitat's open
 * data "Estacions d'Inspecció Tècnica de Vehicles (ITV)" (`7dyp-y4dd`,
 * Departament d'Empresa i Treball, update frequency "Variable"), under the
 * Generalitat's open licence (its page is read too and its attribution rule
 * must still be there).
 *
 *   npm run itv-stations:snapshot -- build    writes the snapshot
 *   npm run itv-stations:snapshot -- check    says what changed in the register; writes nothing
 *
 * Nothing is invented: codes, names, operators, addresses, phones and hours
 * texts are the register's. The hours are free text; they are structured by
 * hand in `schedules.ts`, each schedule holding the exact text it was written
 * from (a test fails when the snapshot's text and the schedule's quote differ).
 * Coordinates come from the register's Google Maps locator URL
 * (`q=41.399458+2.163486`); its `lat`/`long` columns drop the decimal point.
 * Slugs, comarques and the holiday slug come from the holiday snapshot,
 * matched by INE code.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { slugify } from "../src/lib/programmatic/holidays/slug.ts";
import type { ItvSnapshot, OperatorKey, Station } from "../src/lib/programmatic/itv-stations/types.ts";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "src/lib/programmatic/itv-stations/snapshot.json");
const HOLIDAYS = join(ROOT, "src/lib/programmatic/holidays/snapshot.json");
const UA = { "user-agent": "CatalunyaInfo/2.0 (+https://www.catalunyainfo.com)", accept: "application/json" };
const PORTAL = "https://analisi.transparenciacatalunya.cat";
const ID = "7dyp-y4dd";
const LICENCE_PAGE = "https://web.gencat.cat/ca/generalitat/dades-indicadors/dades-obertes/llicencies";
/** The licence page's attribution rule (read 2 Dec 2026); the build stops if it is gone. */
const LICENCE_QUOTE = "Cal citar la font de la informació de la manera següent: Generalitat de Catalunya. Departament de [nom departament].";
const EXPECTED = 50;

const OPERATORS: Record<string, OperatorKey> = {
  "APPLUS ITV": "applus",
  "TuV-RHEINLAND": "tuv-rheinland",
  "Revisions de Vehicles, S.A.": "controlauto",
  ITEVELESA: "itevelesa",
  "TuV-SUD": "tuv-sud",
};

interface Row {
  estaci: string;
  denominaci: string;
  operador: string;
  adre_a: string;
  cp?: string;
  municipi: string;
  codi_municipi: string;
  tel_atenc_public?: string;
  lat?: string;
  long?: string;
  localitzador_a_google_maps?: { url?: string };
  serveis_territorials: string;
  horari_de_servei?: string;
  web?: { url?: string };
}

interface HolidayTown {
  ine: string;
  slug: string;
  comarca: string;
}

async function get(url: string): Promise<string> {
  const response = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

const madridDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(d);

async function meta() {
  const m = JSON.parse(await get(`${PORTAL}/api/views/${ID}.json`)) as { name: string; attribution: string; rowsUpdatedAt: number };
  return {
    id: ID,
    name: m.name,
    url: `${PORTAL}/d/${ID}`,
    api: `${PORTAL}/resource/${ID}.json`,
    updatedOn: madridDay(new Date(m.rowsUpdatedAt * 1000)),
    attribution: m.attribution,
  };
}

async function rows(): Promise<Row[]> {
  const out = JSON.parse(await get(`${PORTAL}/resource/${ID}.json?$limit=1000&$order=estaci`)) as Row[];
  if (out.length < 40 || out.length > 80) throw new Error(`${ID}: ${out.length} stations (50 on 2 Dec 2026)`);
  return out;
}

/** "Pont de Suert, el" -> "el Pont de Suert". */
export function articleFirst(name: string): string {
  const m = /^(.*), (el|la|les|els|l')$/.exec(name.trim());
  if (!m) return name.trim();
  return m[2] === "l'" ? `l'${m[1]}` : `${m[2]} ${m[1]}`;
}

/** The locator's "q=41.399458+2.163486", checked against the digit-only columns and Catalonia's box. */
function coords(r: Row): { lat: number; lon: number } {
  const q = /[?&]q=(-?\d+\.\d+)\+(-?\d+\.\d+)/.exec(r.localitzador_a_google_maps?.url ?? "");
  if (!q) throw new Error(`${r.estaci}: no locator coordinates`);
  const lat = Number(q[1]);
  const lon = Number(q[2]);
  if (lat < 40.4 || lat > 42.9 || lon < 0.1 || lon > 3.4) throw new Error(`${r.estaci}: ${lat},${lon} is outside Catalonia`);
  const digits = (n: number) => String(n).replace(".", "").replace(/^0+/, "").replace(/0+$/, "");
  const strip = (s?: string) => (s ?? "").replace(/^0+/, "").replace(/0+$/, "");
  if (strip(r.lat) !== digits(lat) || strip(r.long) !== digits(lon)) throw new Error(`${r.estaci}: locator ${lat},${lon} and columns ${r.lat},${r.long} disagree`);
  return { lat, lon };
}

function station(r: Row, holidays: Map<string, HolidayTown>, multi: Set<string>): Station {
  const operator = OPERATORS[r.operador.trim()];
  if (!operator) throw new Error(`${r.estaci}: unknown operator "${r.operador}"`);
  const ine = r.codi_municipi.trim().slice(0, 5);
  const town = articleFirst(r.municipi);
  const h = holidays.get(ine);
  const own = r.denominaci.replace(/^BCN /, "").trim();
  const slug = multi.has(ine) ? `${slugify(town)}-${slugify(own)}` : slugify(town);
  const phone = (r.tel_atenc_public ?? "").replace(/\s+/g, "");
  return {
    id: r.estaci.trim(),
    slug,
    name: r.denominaci.trim(),
    operatorText: r.operador.trim(),
    operator,
    street: r.adre_a.trim(),
    postcode: (r.cp ?? "").trim(),
    town,
    townSlug: h?.slug ?? slugify(town),
    ine,
    comarca: h?.comarca ?? null,
    province: r.serveis_territorials.trim(),
    phone: /^\d{9}$/.test(phone) ? phone : null,
    ...coords(r),
    hoursText: (r.horari_de_servei ?? "").trim(),
    web: r.web?.url?.trim() || null,
  };
}

async function build(): Promise<ItvSnapshot> {
  const m = await meta();
  if (!/Empresa i Treball/.test(m.attribution)) throw new Error(`${ID}: attribution is now "${m.attribution}"`);
  const apos = (t: string) => t.replace(/&#39;|&apos;|&rsquo;|’/g, "'");
  const licenceText = apos(await get(LICENCE_PAGE)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  if (!licenceText.includes(apos("Llicència oberta d’ús d'informació - Catalunya"))) throw new Error("licence page: the licence's name is gone");
  if (!licenceText.includes(apos(LICENCE_QUOTE))) throw new Error("licence page: the attribution rule is gone");

  const raw = await rows();
  const holidays = JSON.parse(readFileSync(HOLIDAYS, "utf8")) as { municipalities: HolidayTown[]; excluded: { ine: string; name: string; comarca: string }[] };
  // The towns the DOGC order leaves out ("proposta no formulada": Argentona in 2026) keep their comarca.
  const byIne = new Map<string, HolidayTown>([
    ...holidays.excluded.map((e) => [e.ine, { ine: e.ine, slug: slugify(e.name), comarca: e.comarca }] as const),
    ...holidays.municipalities.map((t) => [t.ine, t] as const),
  ]);
  const count = new Map<string, number>();
  for (const r of raw) count.set(r.codi_municipi.slice(0, 5), (count.get(r.codi_municipi.slice(0, 5)) ?? 0) + 1);
  const multi = new Set([...count].filter(([, n]) => n > 1).map(([ine]) => ine));
  const stations = raw.map((r) => station(r, byIne, multi)).sort((a, b) => a.id.localeCompare(b.id));
  const slugs = new Set(stations.map((s) => s.slug));
  if (slugs.size !== stations.length) throw new Error("two stations share a slug");
  if (stations.length !== EXPECTED) console.log(`NOTE: ${stations.length} stations (expected ${EXPECTED}): new or closed station, update schedules.ts and paths.ts`);
  return {
    schema: 1,
    readOn: madridDay(new Date()),
    source: m,
    licence: { name: "Llicència oberta d'ús d'informació - Catalunya", url: LICENCE_PAGE, quote: LICENCE_QUOTE },
    stations,
  };
}

async function main() {
  const mode = process.argv[2] ?? "check";
  if (mode === "check") {
    const own = JSON.parse(readFileSync(OUT, "utf8")) as ItvSnapshot;
    const m = await meta();
    const live = new Map((await rows()).map((r) => [r.estaci.trim(), r]));
    let changes = 0;
    for (const s of own.stations) {
      const r = live.get(s.id);
      if (!r) {
        console.log(`${s.id} ${s.name}: gone from the register`);
        changes++;
        continue;
      }
      if ((r.horari_de_servei ?? "").trim() !== s.hoursText) {
        console.log(`${s.id} ${s.name}: hours text changed -> re-structure schedules.ts\n  was: ${s.hoursText}\n  now: ${(r.horari_de_servei ?? "").trim()}`);
        changes++;
      }
      if (r.adre_a.trim() !== s.street || (r.tel_atenc_public ?? "").replace(/\s+/g, "") !== (s.phone ?? (r.tel_atenc_public ? "?" : "")) || r.operador.trim() !== s.operatorText) {
        console.log(`${s.id} ${s.name}: address, phone or operator changed`);
        changes++;
      }
    }
    for (const id of live.keys()) if (!own.stations.some((s) => s.id === id)) {
      console.log(`${id}: new station`);
      changes++;
    }
    console.log(`snapshot read ${own.readOn} (register updated ${own.source.updatedOn}); register now updated ${m.updatedOn}; ${changes} change(s)${changes ? "  <- rebuild" : ""}`);
    return;
  }
  if (mode !== "build") throw new Error(`unknown mode ${mode}`);
  const snap = await build();
  writeFileSync(OUT, `${JSON.stringify(snap, null, 2)}\n`);
  console.log(`wrote ${OUT}: ${snap.stations.length} stations, ${snap.stations.filter((s) => s.phone).length} with a phone`);
}

if (process.argv[1]?.endsWith("itv-stations-snapshot.ts")) await main();

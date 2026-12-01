/**
 * Builds `src/lib/programmatic/recycling-centres/snapshot.json`: the
 * recycling centres (deixalleries) of the 50 most populous Catalan towns that
 * have at least one fixed centre with opening hours the pages can read with
 * certainty (PLA-10K 13.2 pilot B), from the Generalitat's open data
 * "Equipaments de Catalunya" (`8gmd-gz7i`, category "Medi ambient|Deixalleries",
 * weekly), under the Generalitat's open licence (its page is read too and its
 * attribution rule must still be there).
 *
 *   npm run recycling-centres:snapshot -- build    writes the snapshot
 *   npm run recycling-centres:snapshot -- check    says what changed in the register for the pilot; writes nothing
 *
 * Nothing is invented: names, addresses, phones, hours texts and waste lists
 * are the register's. Hours are read by `parseHours` (strict) or by a
 * hand-written override holding the exact text it was written for; anything
 * else keeps the text and gets no "open today" answer. Coordinates come from
 * the register's UTM (ETRS89, zone 31N), converted here; its latitud/longitud
 * columns are not used (1 Dec 2026: swapped and off by ~4 degrees).
 * Town names, slugs, comarques and populations (Idescat, Padró) come from the
 * holiday snapshot, matched by INE code.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { parseHours } from "../src/lib/programmatic/recycling-centres/hours.ts";
import { OVERRIDES } from "../src/lib/programmatic/recycling-centres/overrides.ts";
import type { Centre, CentreKind, PilotTown, RcSnapshot } from "../src/lib/programmatic/recycling-centres/types.ts";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "src/lib/programmatic/recycling-centres/snapshot.json");
const HOLIDAYS = join(ROOT, "src/lib/programmatic/holidays/snapshot.json");
const UA = { "user-agent": "CatalunyaInfo/2.0 (+https://www.catalunyainfo.com)", accept: "application/json" };
const PORTAL = "https://analisi.transparenciacatalunya.cat";
const ID = "8gmd-gz7i";
const CATEGORY = "Medi ambient|Deixalleries||";
const LICENCE_PAGE = "https://web.gencat.cat/ca/generalitat/dades-indicadors/dades-obertes/llicencies";
/** The licence page's attribution rule (read 1 Dec 2026); the build stops if it is gone. */
const LICENCE_QUOTE = "Cal citar la font de la informació de la manera següent: Generalitat de Catalunya. Departament de [nom departament].";
const PILOT_SIZE = 50;

interface Row {
  idequipament: string;
  nom: string;
  categoria: string;
  via?: string;
  cpostal?: string;
  poblacio?: string;
  codi_municipi?: string;
  comarca?: string;
  telefon1?: string;
  email?: string;
  web?: { url?: string };
  utmx?: string;
  utmy?: string;
  data_modificacio?: string;
  propietats?: string;
}

async function get(url: string): Promise<string> {
  const response = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

const madridDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(d);

async function meta() {
  const m = JSON.parse(await get(`${PORTAL}/api/views/${ID}.json`)) as {
    name: string;
    attribution: string;
    rowsUpdatedAt: number;
    metadata?: { custom_fields?: { Actors?: { Departament?: string } } };
  };
  return {
    id: ID,
    name: m.name,
    url: `${PORTAL}/d/${ID}`,
    api: `${PORTAL}/resource/${ID}.json`,
    updatedOn: madridDay(new Date(m.rowsUpdatedAt * 1000)),
    attribution: m.attribution,
    department: m.metadata?.custom_fields?.Actors?.Departament ?? "",
  };
}

async function rows(): Promise<Row[]> {
  const url = `${PORTAL}/resource/${ID}.json?${new URLSearchParams({ $where: `categoria='${CATEGORY}'`, $limit: "5000", $order: "idequipament" })}`;
  const out = JSON.parse(await get(url)) as Row[];
  if (out.length >= 5000) throw new Error(`${ID}: 5,000 rows, the query needs paging`);
  if (out.length < 400) throw new Error(`${ID}: only ${out.length} deixalleries (522 on 1 Dec 2026)`);
  return out;
}

/** The register's "Clau|valor. Clau|valor." text, by key. */
function properties(text: string): Map<string, string> {
  const out = new Map<string, string>();
  const keys = ["Horari", "Residus Especials admesos", "Residus no Especials i inerts admesos"];
  const at = keys
    .map((k) => ({ k, i: text.indexOf(`${k}|`) }))
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i);
  at.forEach((x, n) => {
    const end = n + 1 < at.length ? at[n + 1]!.i : text.length;
    out.set(x.k, text.slice(x.i + x.k.length + 1, end).trim());
  });
  return out;
}

const items = (s: string | undefined) =>
  (s ?? "")
    .replace(/\.$/, "")
    .split(/;\s*/)
    .map((x) => x.trim())
    .filter(Boolean);

/** ETRS89 / UTM zone 31N to latitude and longitude (GRS80; Snyder's inverse series), 6 decimals. */
function utmToLatLon(easting: number, northing: number, zone = 31): { lat: number; lon: number } {
  const a = 6378137;
  const f = 1 / 298.257222101;
  const k0 = 0.9996;
  const e2 = f * (2 - f);
  const ep2 = e2 / (1 - e2);
  const x = easting - 500000;
  const M = northing / k0;
  const mu = M / (a * (1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256));
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const phi1 =
    mu + ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) + ((21 * e1 ** 2) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu) + ((151 * e1 ** 3) / 96) * Math.sin(6 * mu) + ((1097 * e1 ** 4) / 512) * Math.sin(8 * mu);
  const N1 = a / Math.sqrt(1 - e2 * Math.sin(phi1) ** 2);
  const T1 = Math.tan(phi1) ** 2;
  const C1 = ep2 * Math.cos(phi1) ** 2;
  const R1 = (a * (1 - e2)) / (1 - e2 * Math.sin(phi1) ** 2) ** 1.5;
  const D = x / (N1 * k0);
  const lat =
    phi1 - ((N1 * Math.tan(phi1)) / R1) * (D ** 2 / 2 - ((5 + 3 * T1 + 10 * C1 - 4 * C1 ** 2 - 9 * ep2) * D ** 4) / 24 + ((61 + 90 * T1 + 298 * C1 + 45 * T1 ** 2 - 252 * ep2 - 3 * C1 ** 2) * D ** 6) / 720);
  const lon = (D - ((1 + 2 * T1 + C1) * D ** 3) / 6 + ((5 - 2 * C1 + 28 * T1 - 3 * C1 ** 2 + 8 * ep2 + 24 * T1 ** 2) * D ** 5) / 120) / Math.cos(phi1);
  const lon0 = ((zone - 1) * 6 - 180 + 3) * (Math.PI / 180);
  const round = (v: number) => Math.round(v * 1e6) / 1e6;
  return { lat: round((lat * 180) / Math.PI), lon: round(((lon0 + lon) * 180) / Math.PI) };
}

function kindOf(name: string): CentreKind {
  if (/MÒBIL/.test(name)) return "mobil";
  if (/^MINIDEIXALLERIA/.test(name)) return "minideixalleria";
  return "deixalleria";
}

const OVERRIDE_BY_ID = new Map(OVERRIDES.map((o) => [o.id, o]));
const dropped: string[] = [];

function centre(r: Row): Centre {
  const props = properties(r.propietats ?? "");
  const hoursText = props.get("Horari")?.replace(/\s+$/, "") || null;
  const override = OVERRIDE_BY_ID.get(r.idequipament);
  let hours = hoursText ? parseHours(hoursText) : null;
  let why: string | undefined;
  if (override) {
    if (hoursText === override.text) {
      hours = override.hours;
      why = override.why;
    } else dropped.push(`${r.idequipament} ${r.nom}: the override's text is no longer the register's; re-read overrides.ts`);
  }
  const ux = Number(r.utmx);
  const uy = Number(r.utmy);
  // Catalonia in zone 31N: easting ~260-530 km, northing ~4,485-4,750 km.
  const geo = ux > 250000 && ux < 540000 && uy > 4480000 && uy < 4760000 ? utmToLatLon(ux, uy) : null;
  const ine = (r.codi_municipi ?? "").padStart(6, "0").slice(0, 5);
  return {
    id: r.idequipament,
    name: r.nom.trim(),
    kind: kindOf(r.nom),
    street: (r.via ?? "").trim(),
    // Barcelona province codes lose their leading zero in the register ("8400" for 08400).
    postcode: /^\d{4}$/.test((r.cpostal ?? "").trim()) ? `0${(r.cpostal ?? "").trim()}` : (r.cpostal ?? "").trim(),
    town: (r.poblacio ?? "").trim(),
    ine,
    comarca: (r.comarca ?? "").trim(),
    phone: r.telefon1?.trim() || null,
    email: r.email?.trim() || null,
    web: r.web?.url?.trim() || null,
    lat: geo?.lat ?? null,
    lon: geo?.lon ?? null,
    hoursText,
    hours,
    ...(why ? { override: why } : {}),
    special: items(props.get("Residus Especials admesos")),
    general: items(props.get("Residus no Especials i inerts admesos")),
    modified: (r.data_modificacio ?? "").slice(0, 10),
  };
}

interface HolidayTown {
  slug: string;
  ine: string;
  name: string;
  comarca: string;
  population: number;
}

async function build(): Promise<RcSnapshot> {
  const m = await meta();
  if (!/Direcció General de Serveis Digitals/.test(m.attribution)) throw new Error(`${ID}: attribution is now "${m.attribution}"`);

  const apos = (t: string) => t.replace(/&#39;|&apos;|&rsquo;|’/g, "'");
  const licenceText = apos(await get(LICENCE_PAGE)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  if (!licenceText.includes(apos("Llicència oberta d’ús d'informació - Catalunya"))) throw new Error("licence page: the licence's name is gone");
  if (!licenceText.includes(apos(LICENCE_QUOTE))) throw new Error("licence page: the attribution rule is gone");

  const all = (await rows()).map(centre);
  const byIne = new Map<string, Centre[]>();
  for (const c of all) byIne.set(c.ine, [...(byIne.get(c.ine) ?? []), c]);

  const holidays = JSON.parse(readFileSync(HOLIDAYS, "utf8")) as { municipalities: HolidayTown[] };
  const ranked = [...holidays.municipalities].sort((a, b) => b.population - a.population);
  const pilot: PilotTown[] = [];
  const order = (a: Centre, b: Centre) => Number(!a.hours) - Number(!b.hours) || a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name, "ca");
  for (const t of ranked) {
    if (pilot.length === PILOT_SIZE) break;
    const here = byIne.get(t.ine) ?? [];
    const fixed = here.filter((c) => c.kind !== "mobil");
    if (!fixed.some((c) => c.hours)) continue;
    pilot.push({
      ine: t.ine,
      slug: t.slug,
      name: t.name,
      comarca: t.comarca,
      population: t.population,
      centres: fixed.sort(order),
      mobile: here.filter((c) => c.kind === "mobil").sort(order),
    });
  }
  if (pilot.length !== PILOT_SIZE) throw new Error(`only ${pilot.length} towns with readable hours`);

  const pilotComarques = new Set(pilot.map((t) => t.comarca));
  const comarcaOf = new Map(holidays.municipalities.map((t) => [t.ine, t.comarca]));
  const pilotInes = new Set(pilot.map((t) => t.ine));
  const comarcaMobile: Record<string, Centre[]> = {};
  for (const c of all) {
    if (c.kind !== "mobil" || pilotInes.has(c.ine)) continue;
    const comarca = comarcaOf.get(c.ine);
    if (!comarca || !pilotComarques.has(comarca)) continue;
    (comarcaMobile[comarca] ??= []).push(c);
  }
  for (const list of Object.values(comarcaMobile)) list.sort(order);

  for (const d of dropped) console.log(`override dropped: ${d}`);
  return {
    schema: 1,
    readOn: madridDay(new Date()),
    source: m,
    licence: { name: "Llicència oberta d'ús d'informació - Catalunya", url: LICENCE_PAGE, quote: LICENCE_QUOTE },
    rule: `The ${PILOT_SIZE} most populous municipalities (Idescat, Padró, holiday snapshot) with at least one fixed recycling centre whose register hours can be read with certainty.`,
    totals: { centres: all.length, withHours: all.filter((c) => c.hoursText).length, municipalities: byIne.size },
    pilot,
    comarcaMobile,
  };
}

async function main() {
  const mode = process.argv[2] ?? "check";
  if (mode === "check") {
    const own = JSON.parse(readFileSync(OUT, "utf8")) as RcSnapshot;
    const m = await meta();
    const live = new Map((await rows()).map((r) => [r.idequipament, centre(r)]));
    let changes = 0;
    for (const t of own.pilot) {
      for (const c of [...t.centres, ...t.mobile]) {
        const now = live.get(c.id);
        if (!now) {
          console.log(`${t.name}: ${c.name} is gone from the register`);
          changes++;
        } else if (now.hoursText !== c.hoursText || now.street !== c.street || now.phone !== c.phone) {
          console.log(`${t.name}: ${c.name} changed (hours, address or phone)`);
          changes++;
        }
      }
      const known = new Set([...t.centres, ...t.mobile].map((c) => c.id));
      for (const c of live.values()) if (c.ine === t.ine && !known.has(c.id)) {
        console.log(`${t.name}: new centre ${c.name}`);
        changes++;
      }
    }
    for (const d of dropped) console.log(`override dropped: ${d}`);
    console.log(`snapshot read ${own.readOn} (register updated ${own.source.updatedOn}); register now updated ${m.updatedOn}; ${changes} change(s) in the pilot${changes ? "  <- rebuild" : ""}`);
    return;
  }
  if (mode !== "build") throw new Error(`unknown mode ${mode}`);
  const snap = await build();
  writeFileSync(OUT, `${JSON.stringify(snap, null, 2)}\n`);
  const readable = snap.pilot.reduce((n, t) => n + t.centres.filter((c) => c.hours).length, 0);
  console.log(`wrote ${OUT}: ${snap.pilot.length} towns, ${snap.pilot.reduce((n, t) => n + t.centres.length, 0)} fixed centres (${readable} with readable hours), ${Object.keys(snap.comarcaMobile).length} comarques with mobile units`);
}

await main();

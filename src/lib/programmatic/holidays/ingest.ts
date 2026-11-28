import { CA_MONTHS, nameKey, parseAmendments, parseLocalOrder, textFromDogcHtml, type OrderComarca } from "./dogc";
import { applyAmendments, rawKey } from "./match";
import { extractLocalDays } from "./prepare";
import { slugify } from "./slug";
import type { HolidaySnapshot, NextYearLocal, NucleusDays, SourceRef } from "./types";

/**
 * The day the Generalitat publishes next year's local-holiday order, in one
 * step: find it in the DOGC's own summaries, parse it, check it against the
 * snapshot and produce the `local-2027.json` content. Pure functions, no I/O:
 * `scripts/holidays-snapshot.ts` (`find`, `ingest`, `prepare2027`) feeds
 * them, and `tests/holiday-ingest.test.ts` runs them on the 2026 order's real
 * text and on real DOGC summary excerpts (9565, 17.12.2025, the issue with
 * Ordre EMT/208/2025; 9801, 24.11.2026, without any local order).
 */

/* -------------------------------------------------------------------------- */
/* Finding the order in a DOGC summary                                        */
/* -------------------------------------------------------------------------- */

export const DOGC_PAGE = "https://dogc.gencat.cat/ca/document-del-dogc/?documentId=";
export const DOGC_PDF = (documentId: string) =>
  `https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=${documentId}&type=01&language=ca_ES`;

export interface DogcDocument {
  title: string;
  documentId: string;
  numDOGC: number;
  /** ISO date of the issue. */
  date: string;
}

/** One issue of the DOGC as `summaryDOGC` / `summaryLastPublishedDOGC` (POST, `?language=ca`) returns it. */
export interface DogcIssue {
  numDOGC: number;
  /** ISO date (the "last published" call prints a long one, "Divendres, 27 de novembre de 2026", read too); null if unreadable. */
  date: string | null;
  documents: DogcDocument[];
}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

function isRecord(value: unknown): value is { [key: string]: Json } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** "24/11/2026" -> "2026-11-24". */
function isoFromDogcDate(text: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (m) return `${m[3]}-${m[2]!.padStart(2, "0")}-${m[1]!.padStart(2, "0")}`;
  // "Divendres, 27 de novembre de 2026" (summaryLastPublishedDOGC).
  const long = /(\d{1,2})\s+(?:de\s+|d['’]\s*)(\p{L}+)\s+de\s+(\d{4})\s*$/iu.exec(text.trim());
  const month = long ? CA_MONTHS.indexOf(long[2]!.toLowerCase() as (typeof CA_MONTHS)[number]) : -1;
  return long && month >= 0 ? `${long[3]}-${String(month + 1).padStart(2, "0")}-${long[1]!.padStart(2, "0")}` : null;
}

/** Every issue in a summary response, with every document under any section, header or subheader. */
export function parseSummary(json: unknown): DogcIssue[] {
  if (!isRecord(json) || !Array.isArray(json.sumaris)) throw new Error("dogc summary: no 'sumaris'");
  return json.sumaris.map((issue) => {
    if (!isRecord(issue)) throw new Error("dogc summary: malformed issue");
    // An issue can come with annexes ("9791A"): same number, same date, more documents.
    const numDOGC = Number(/^(\d+)/.exec(String(issue.numDOGC))?.[1]);
    if (!Number.isInteger(numDOGC)) throw new Error("dogc summary: no issue number");
    const documents: DogcDocument[] = [];
    const date = typeof issue.dateDOGC === "string" ? isoFromDogcDate(issue.dateDOGC) : null;
    const walk = (node: Json): void => {
      if (Array.isArray(node)) return void node.forEach(walk);
      if (!isRecord(node)) return;
      const link = node.linkDownloadDocumentPDF;
      const title = node.title;
      if (typeof link === "string" && typeof title === "string") {
        const id = /documentId=(\d+)/.exec(link)?.[1];
        if (id) documents.push({ title, documentId: id, numDOGC, date: date ?? "" });
      }
      for (const value of Object.values(node)) walk(value);
    };
    walk(issue.section ?? null);
    return { numDOGC, date, documents };
  });
}

export type LocalOrderKind = "order" | "amendment" | "correction";

export interface LocalOrderHit extends DogcDocument {
  year: number;
  kind: LocalOrderKind;
}

const LOCAL_TITLE = /calendari de festes locals a (?:la Comunitat Aut[òo]noma de )?Catalunya per a l['’]any (\d{4})/i;

/** The documents of an issue that are the local-holiday order of `year`, its amendments or its corrections. */
export function findLocalOrders(issue: DogcIssue, year: number): LocalOrderHit[] {
  return issue.documents.flatMap((doc) => {
    const match = LOCAL_TITLE.exec(doc.title);
    if (!match || Number(match[1]) !== year) return [];
    const kind: LocalOrderKind = /^Correcci[óòo] d['’]errades/i.test(doc.title)
      ? "correction"
      : /\bde modificaci[óòo] de l['’]Ordre/i.test(doc.title)
        ? "amendment"
        : /^Ordre\b/i.test(doc.title)
          ? "order"
          : "correction";
    return [{ ...doc, year, kind }];
  });
}

/** "DOGC núm. 9565, de 17.12.2025": the way snapshot.json writes a reference (no zero padding). */
export function dogcRef(hit: Pick<DogcDocument, "numDOGC" | "date">): string {
  const [y, m, d] = hit.date.split("-");
  return `DOGC núm. ${hit.numDOGC}, de ${Number(d)}.${Number(m)}.${y}`;
}

export function sourceRefOf(hit: DogcDocument): SourceRef {
  return { name: hit.title, ref: dogcRef(hit), url: `${DOGC_PAGE}${hit.documentId}` };
}

/* -------------------------------------------------------------------------- */
/* Building and checking next year's file                                     */
/* -------------------------------------------------------------------------- */

export interface IngestInput {
  /** `pdftotext` text of the order. */
  orderText: string;
  /** Texts of amending orders, applied in the order given. */
  amendmentTexts?: string[];
  snapshot: Pick<HolidaySnapshot, "municipalities" | "excluded">;
  year: number;
  source: SourceRef;
  /** ISO date the order was read. */
  readOn: string;
  /** Catalonia-wide days of `year` as ISO dates; `aran` for the Aran list (Festa d'Aran instead of one day). */
  regionalDates: (aran: boolean) => string[];
}

export interface IngestStats {
  orderEntries: number;
  amendmentsApplied: number;
  listedTowns: number;
  townsWithOwnDays: number;
  townsNucleiOnly: number;
  nuclei: number;
  /** Towns the 2026 order left out ("proposta no formulada") that this order gives two days. */
  unlistedNowListed: string[];
  /** Towns still left out. */
  unlistedStill: string[];
  aranTowns: number;
  /** Local days that fall on a Sunday (informational: the pages say so). */
  sundayDays: number;
}

export interface IngestResult {
  next: NextYearLocal;
  /** Anything here blocks `--write`. */
  errors: string[];
  /** To read before the deploy; does not block. */
  warnings: string[];
  stats: IngestStats;
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function validIso(value: string): boolean {
  return ISO.test(value) && new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value;
}

/**
 * Next year's `local-2027.json` from the order text: the same extraction as
 * `prepare2027` always did, plus the councils the previous order left out, and
 * the checks a person would otherwise do by eye (every town present, two days
 * each, right year, Aran, no day that is already a Catalonia-wide holiday,
 * nothing in the order that no town claims).
 */
export function buildNextYear(input: IngestInput): IngestResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const order = parseLocalOrder(input.orderText);
  if (order.year !== input.year) errors.push(`the order is for ${order.year}, expected ${input.year}`);

  const amendments = (input.amendmentTexts ?? []).flatMap((text) => parseAmendments(text, order.year));
  const amended = applyAmendments(order.comarques, amendments);
  for (const u of amended.unmatched) errors.push(`amendment not matched: ${u.comarca} / ${u.name} (${u.reason})`);

  const listed = extractLocalDays(amended.comarques, input.snapshot.municipalities);
  errors.push(...listed.problems);
  const municipalities = { ...listed.municipalities };

  // Councils the previous order left out. "Proposta no formulada" again is no news; a name that
  // is gone from the order altogether is worth a look; two days make the town a page.
  const unlistedNowListed: string[] = [];
  const unlistedStill: string[] = [];
  const unlisted = input.snapshot.excluded.map((e) => ({ slug: slugify(e.name), name: e.name, dogcName: e.name, comarca: e.comarca, nuclei: [] as NucleusDays[] }));
  const second = extractLocalDays(amended.comarques, unlisted);
  for (const u of unlisted) {
    const found = second.municipalities[u.slug];
    if (!found || found.local.length === 0) {
      unlistedStill.push(u.name);
      if (!found) warnings.push(`left-out council ${u.name} (${u.comarca}) is not in the order at all`);
      continue;
    }
    if (found.local.length !== 2) errors.push(`${u.name}: ${found.local.length} dates (${found.local.join(", ")}), check the text`);
    else unlistedNowListed.push(u.name);
    municipalities[u.slug] = found;
  }

  // The checks.
  const regionalFor = new Map<boolean, Set<string>>([
    [false, new Set(input.regionalDates(false))],
    [true, new Set(input.regionalDates(true))],
  ]);
  const everyTown = [...input.snapshot.municipalities.map((m) => ({ ...m, listed: true })), ...unlisted.filter((u) => unlistedNowListed.includes(u.name)).map((u) => ({ ...u, listed: false }))];
  let sundayDays = 0;
  let own = 0;
  let nucleiOnly = 0;
  let nuclei = 0;
  let aranTowns = 0;
  for (const m of everyTown) {
    const found = municipalities[m.slug];
    if (!found) {
      errors.push(`${m.name}: no entry in the result`);
      continue;
    }
    const aran = m.comarca === "Aran";
    if (aran && m.listed) aranTowns += 1;
    if (found.local.length === 0) {
      if (m.listed) nucleiOnly += 1;
      if (found.nuclei.every((n) => n.dates.length === 0)) errors.push(`${m.name}: no days of its own and none in its nuclei`);
    } else if (m.listed) own += 1;
    if (found.local.length !== 0 && found.local.length !== 2) errors.push(`${m.name}: ${found.local.length} local days`);
    for (const n of found.nuclei) {
      nuclei += 1;
      if (n.dates.length === 0) errors.push(`${m.name} / ${n.name}: no days`);
      else if (n.dates.length !== 2) warnings.push(`${m.name} / ${n.name}: ${n.dates.length} day(s), the 2026 order gave Seguer one and every other nucleus two`);
    }
    for (const d of [...found.local, ...found.nuclei.flatMap((n) => n.dates)]) {
      if (!validIso(d) || !d.startsWith(`${input.year}-`)) errors.push(`${m.name}: "${d}" is not a ${input.year} date`);
      else if (new Date(`${d}T12:00:00Z`).getUTCDay() === 0) sundayDays += 1;
    }
    if (new Set(found.local).size !== found.local.length) errors.push(`${m.name}: the same day twice`);
    const regional = regionalFor.get(aran)!;
    for (const d of found.local) if (regional.has(d)) warnings.push(`${m.name}${aran ? " (Aran)" : ""}: local day ${d} is already a Catalonia-wide holiday there`);
  }
  if (aranTowns === 0) errors.push("no municipality of the Aran comarca in the result");

  // Entries of the order that no town, nucleus or left-out council claims.
  const claimed = new Set<string>();
  for (const m of input.snapshot.municipalities) {
    claimed.add(nameKey(m.dogcName));
    for (const n of m.nuclei) claimed.add(nameKey(n.name));
    for (const n of m.unlisted ?? []) claimed.add(nameKey(n.name));
  }
  for (const u of unlisted) claimed.add(nameKey(u.dogcName));
  // A municipality without days of its own prints its name straight into its first nucleus
  // ("Naut Aran Arties, ..."): claimed through the municipality's name as a prefix.
  const prefixes = input.snapshot.municipalities.map((m) => `${rawKey(m.dogcName)} `);
  const orphans = amended.comarques.flatMap((c) =>
    c.entries.filter((e) => !claimed.has(nameKey(e.name)) && !prefixes.some((p) => rawKey(e.name).startsWith(p))).map((e) => `${c.heading} / ${e.name}`),
  );
  if (orphans.length > 0) {
    warnings.push(`${orphans.length} order entries match no town, nucleus or left-out council (a new or renamed place): ${orphans.slice(0, 40).join("; ")}${orphans.length > 40 ? "; …" : ""}`);
  }

  // Every key is one snapshot municipality with its own Catalan INE code, none twice.
  errors.push(...identityProblems(municipalities, input.snapshot));

  const next: NextYearLocal = { order: input.source, readOn: input.readOn, municipalities };
  return {
    next,
    errors: [...new Set(errors)],
    warnings,
    stats: {
      orderEntries: countEntries(amended.comarques),
      amendmentsApplied: amended.applied.length,
      listedTowns: input.snapshot.municipalities.length,
      townsWithOwnDays: own,
      townsNucleiOnly: nucleiOnly,
      nuclei,
      unlistedNowListed,
      unlistedStill,
      aranTowns,
      sundayDays,
    },
  };
}

function countEntries(comarques: OrderComarca[]): number {
  return comarques.reduce((n, c) => n + c.entries.length, 0);
}

/* -------------------------------------------------------------------------- */
/* The DOGC document API: the order's HTML text, its corrections, amendments  */
/* -------------------------------------------------------------------------- */

/** POST, form `documentId=<id>&language=ca`: what dogc.gencat.cat's document page renders. */
export const DOGC_DOCUMENT_API = "https://portaldogc.gencat.cat/eadop-rest/api/dogc/documentDOGC";

export interface DogcDocumentText {
  title: string;
  numDOGC: number;
  /** ISO date of the issue. */
  date: string;
  /** The title, then the body as plain text (`textFromDogcHtml`): what the parsers read. */
  text: string;
  /** "Correcció d'errades" documents the DOGC links to this one (title and ID as the API gives them). */
  corrections: { title: string; documentId: string | null }[];
  /** How many later documents amend this one (`numTotalAffectations`; the 2026 order: 1, Ordre EMT/3/2026). */
  affectations: number;
  pdf: string | null;
}

/** A `documentDOGC` response read into the text the parsers take and the counts the watcher compares. */
export function parseDocumentResponse(json: unknown): DogcDocumentText {
  if (!isRecord(json) || typeof json.titleDocument !== "string" || typeof json.textDocument !== "string") {
    throw new Error("dogc document: no 'titleDocument' / 'textDocument'");
  }
  const data = isRecord(json.documentData) ? json.documentData : {};
  const numDOGC = Number(/^(\d+)/.exec(String(data.numDOGC ?? ""))?.[1]);
  const date = typeof data.dateDOGC === "string" ? (isoFromDogcDate(data.dateDOGC) ?? "") : "";
  const corrections: DogcDocumentText["corrections"] = [];
  const walk = (node: Json): void => {
    if (Array.isArray(node)) return void node.forEach(walk);
    if (!isRecord(node)) return;
    for (const list of [node.bugfixesList, node.bugFixesList]) {
      if (!Array.isArray(list)) continue;
      for (const item of list) {
        if (isRecord(item) && typeof item.title === "string") corrections.push({ title: item.title, documentId: item.documentId == null ? null : String(item.documentId) });
      }
    }
    for (const value of Object.values(node)) walk(value);
  };
  walk(json.bugfixes ?? null);
  walk(json.textAdicional ?? null);
  const link = isRecord(json.linkDownload) && typeof json.linkDownload.linkDownloadPDF === "string" ? json.linkDownload.linkDownloadPDF : null;
  const unique = [...new Map(corrections.map((c) => [`${c.documentId}|${c.title}`, c])).values()];
  return {
    title: json.titleDocument.trim(),
    numDOGC: Number.isInteger(numDOGC) ? numDOGC : 0,
    date,
    text: `${json.titleDocument.trim()}\n${textFromDogcHtml(json.textDocument)}`,
    corrections: unique,
    affectations: Number(json.numTotalAffectations ?? 0) || 0,
    pdf: link,
  };
}

/* -------------------------------------------------------------------------- */
/* Checks before the write                                                    */
/* -------------------------------------------------------------------------- */

type Identity = Pick<HolidaySnapshot, "municipalities" | "excluded">;

/** Catalonia's INE municipality codes: province 08 Barcelona, 17 Girona, 25 Lleida, 43 Tarragona, then three digits. */
const CATALAN_INE = /^(08|17|25|43)\d{3}$/;

/**
 * Every key of the result is one municipality of the snapshot (a town with a
 * page or a council the previous order left out), each with a Catalan INE
 * code, none twice: the names the parser matched are tied to the INE codes the
 * snapshot took from Idescat.
 */
export function identityProblems(municipalities: NextYearLocal["municipalities"], snapshot: Identity): string[] {
  const problems: string[] = [];
  const ineBySlug = new Map<string, string>();
  for (const m of snapshot.municipalities) ineBySlug.set(m.slug, m.ine);
  for (const e of snapshot.excluded) ineBySlug.set(slugify(e.name), e.ine);
  const seen = new Map<string, string>();
  for (const slug of Object.keys(municipalities)) {
    const ine = ineBySlug.get(slug);
    if (!ine) {
      problems.push(`${slug}: not a municipality of the snapshot (no INE code)`);
      continue;
    }
    if (!CATALAN_INE.test(ine)) problems.push(`${slug}: INE code "${ine}" is not a Catalan municipality code`);
    const other = seen.get(ine);
    if (other) problems.push(`${slug} and ${other} share INE code ${ine}`);
    seen.set(ine, slug);
  }
  const allIne = [...snapshot.municipalities.map((m) => m.ine), ...snapshot.excluded.map((e) => e.ine)];
  if (new Set(allIne).size !== allIne.length) problems.push("the snapshot itself lists an INE code twice");
  return problems;
}

/**
 * Same-year rehearsal: the result against the snapshot's own days (both
 * built from the same order), town by town and nucleus by nucleus. Empty
 * when the pipeline reproduces the published data exactly.
 */
export function compareToSnapshot(municipalities: NextYearLocal["municipalities"], snapshot: Identity): string[] {
  const out: string[] = [];
  for (const m of snapshot.municipalities) {
    const got = municipalities[m.slug];
    if (!got) {
      out.push(`${m.name}: missing from the result`);
      continue;
    }
    if (got.local.join() !== m.local.join()) out.push(`${m.name}: snapshot ${m.local.join(", ") || "(none)"}; result ${got.local.join(", ") || "(none)"}`);
    const want = m.nuclei.map((n) => `${n.name}=${n.dates.join("+")}`).join("; ");
    const have = got.nuclei.map((n) => `${n.name}=${n.dates.join("+")}`).join("; ");
    if (want !== have) out.push(`${m.name} nuclei: snapshot ${want}; result ${have}`);
  }
  const listed = new Set(snapshot.municipalities.map((m) => m.slug));
  for (const slug of Object.keys(municipalities)) {
    if (!listed.has(slug)) out.push(`${slug}: in the result, not a town with a page in the snapshot`);
  }
  return out;
}

export interface CouncilDays {
  local: readonly string[];
  nuclei?: NucleusDays[];
}

export interface CouncilReport {
  /** Council towns (council-2027.ts) the order confirms, day for day. */
  same: string[];
  /** The order gives other days (or none): the page's days change on the write. */
  differ: { slug: string; council: string[]; dogc: string[] }[];
  /** Nuclei the council listed whose days the order gives differently, or does not name. */
  nucleiDiffer: { slug: string; nucleus: string; council: string[]; dogc: string[] }[];
  /** Towns the order gives days to that the pages showed as "pending" (no council act on file). */
  newlyKnown: string[];
}

/** What the write changes against the council-approved days the pages show today. */
export function councilReport(municipalities: NextYearLocal["municipalities"], council: Readonly<Record<string, CouncilDays>>): CouncilReport {
  const report: CouncilReport = { same: [], differ: [], nucleiDiffer: [], newlyKnown: [] };
  for (const [slug, entry] of Object.entries(council)) {
    const dogc = municipalities[slug];
    const want = [...entry.local].sort();
    const got = [...(dogc?.local ?? [])].sort();
    if (want.join() === got.join()) report.same.push(slug);
    else report.differ.push({ slug, council: want, dogc: got });
    for (const n of entry.nuclei ?? []) {
      const match = dogc?.nuclei.find((d) => nameKey(d.name) === nameKey(n.name));
      const nd = [...(match?.dates ?? [])].sort();
      if ([...n.dates].sort().join() !== nd.join()) report.nucleiDiffer.push({ slug, nucleus: n.name, council: [...n.dates].sort(), dogc: nd });
    }
  }
  for (const [slug, days] of Object.entries(municipalities)) {
    if (!council[slug] && (days.local.length > 0 || days.nuclei.length > 0)) report.newlyKnown.push(slug);
  }
  return report;
}

/* -------------------------------------------------------------------------- */
/* Cross-check with the Generalitat's open data (b4eh-r8up)                   */
/* -------------------------------------------------------------------------- */

/** One row of dataset b4eh-r8up (only the columns used). */
export interface OpenDataRow {
  codi_municipi_ine: string;
  /** "000" for the council itself, another code for a nucleus. */
  pedania: string;
  ajuntament_o_nucli_municipal: string;
  /** "2026-05-25" or "2026-05-25T00:00:00.000". */
  data: string;
}

/** The tab-separated fixture format (`tests/fixtures/holidays/opendata-b4eh-r8up-2026.tsv`); `#` lines are comments. */
export function parseOpenDataTsv(text: string): OpenDataRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l && !l.startsWith("#"));
  const header = (lines.shift() ?? "").split("\t");
  return lines.map((line) => {
    const cells = line.split("\t");
    return Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ""])) as unknown as OpenDataRow;
  });
}

export interface OpenDataDiff {
  /** Municipalities found in both. */
  compared: number;
  same: number;
  /** "<name> (<INE>): open data …; DOGC …" */
  differ: string[];
  /** Municipalities of the result the open data has no row for. */
  missing: string[];
}

/**
 * The result (built from the DOGC) against the open data of the same year,
 * by INE code: the council's own days (pedania "000"), and for towns listed
 * by nuclei only, each nucleus by name. The DOGC is the legal text and wins;
 * a difference is a line to read (in 2026 the open data still had the
 * December order's days for the ten councils Ordre EMT/3/2026 amended), not
 * an error.
 */
export function openDataDiff(rows: readonly OpenDataRow[], municipalities: NextYearLocal["municipalities"], snapshot: Identity, year: number): OpenDataDiff {
  const own = new Map<string, Set<string>>();
  const nuclei = new Map<string, Map<string, Set<string>>>();
  for (const row of rows) {
    const date = row.data.slice(0, 10);
    if (!date.startsWith(`${year}-`)) continue;
    const ine = row.codi_municipi_ine;
    if (row.pedania === "000") {
      if (!own.has(ine)) own.set(ine, new Set());
      own.get(ine)!.add(date);
    } else {
      if (!nuclei.has(ine)) nuclei.set(ine, new Map());
      const byName = nuclei.get(ine)!;
      const key = nameKey(row.ajuntament_o_nucli_municipal);
      if (!byName.has(key)) byName.set(key, new Set());
      byName.get(key)!.add(date);
    }
  }
  const towns = [
    ...snapshot.municipalities.map((m) => ({ slug: m.slug, ine: m.ine, name: m.name })),
    ...snapshot.excluded.map((e) => ({ slug: slugify(e.name), ine: e.ine, name: e.name })),
  ];
  const out: OpenDataDiff = { compared: 0, same: 0, differ: [], missing: [] };
  for (const t of towns) {
    const got = municipalities[t.slug];
    if (!got) continue;
    if (!own.has(t.ine) && !nuclei.has(t.ine)) {
      out.missing.push(`${t.name} (${t.ine})`);
      continue;
    }
    out.compared += 1;
    const lines: string[] = [];
    let open = [...(own.get(t.ine) ?? [])].sort();
    // The open data can list a council by its nuclei only, all with the council's days (Rupit i Pruit, la Baronia de Rialb).
    const byNucleus = [...(nuclei.get(t.ine)?.values() ?? [])].map((s) => [...s].sort().join());
    if (open.length === 0 && byNucleus.length > 0 && byNucleus.every((d) => d === byNucleus[0])) open = (byNucleus[0] ?? "").split(",").filter(Boolean);
    if (got.local.length > 0 && open.join() !== got.local.join()) lines.push(`open data ${open.join(", ") || "(none)"}; DOGC ${got.local.join(", ")}`);
    if (got.local.length === 0) {
      for (const n of got.nuclei) {
        const od = [...(nuclei.get(t.ine)?.get(nameKey(n.name)) ?? [])].sort();
        if (od.join() !== n.dates.join()) lines.push(`${n.name}: open data ${od.join(", ") || "(none)"}; DOGC ${n.dates.join(", ")}`);
      }
    }
    if (lines.length === 0) out.same += 1;
    else out.differ.push(`${t.name} (${t.ine}): ${lines.join("; ")}`);
  }
  return out;
}

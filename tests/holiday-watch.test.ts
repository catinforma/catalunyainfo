import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { COUNCIL_2027 } from "../src/lib/programmatic/holidays/council-2027.ts";
import { SNAPSHOT, regionalDays } from "../src/lib/programmatic/holidays/data.ts";
import { parseAmendments, parseLocalOrder, textFromDogcHtml } from "../src/lib/programmatic/holidays/dogc.ts";
import {
  buildNextYear,
  compareToSnapshot,
  councilReport,
  identityProblems,
  openDataDiff,
  parseDocumentResponse,
  parseOpenDataTsv,
  parseSummary,
} from "../src/lib/programmatic/holidays/ingest.ts";
import { emptyState, findShopResolution, issuesToRead, updateWatch } from "../src/lib/programmatic/holidays/watch.ts";

/**
 * The 2027 publication day as a one-hour job (docs/HOLIDAYS_2027_RUNBOOK.md).
 * Fixtures are real and read on 28 Nov 2026:
 *  - `dogc-document-1032232.json`, `dogc-document-1034587.json`: the DOGC
 *    API's record (POST documentDOGC) of Ordre EMT/208/2025 (the 2026 order)
 *    and of Ordre EMT/3/2026 (its amendment), with their HTML text.
 *  - `opendata-b4eh-r8up-2026.tsv`: every 2026 row of the Generalitat's open
 *    data set (2,794 rows, rows updated 2 Mar 2026).
 * The acceptance test: the pipeline, run on the 2026 order as the DOGC serves
 * it, reproduces the 2026 data the pages show, exactly. No 2027 date anywhere.
 */

const ROOT = join(import.meta.dirname, "..");
const fixture = (name: string) => readFileSync(join(ROOT, "tests/fixtures/holidays", name), "utf8");
const ORDER_DOC = parseDocumentResponse(JSON.parse(fixture("dogc-document-1032232.json")));
const AMEND_DOC = parseDocumentResponse(JSON.parse(fixture("dogc-document-1034587.json")));
const SOURCE = { name: ORDER_DOC.title, ref: "DOGC núm. 9565, de 17.12.2025", url: "https://dogc.gencat.cat/ca/document-del-dogc/?documentId=1032232" };

function build2026(orderText = ORDER_DOC.text, amendmentTexts = [AMEND_DOC.text]) {
  return buildNextYear({
    orderText,
    amendmentTexts,
    snapshot: SNAPSHOT,
    year: 2026,
    source: SOURCE,
    readOn: "2026-11-28",
    regionalDates: (aran) => regionalDays(2026, aran).map((d) => d.date),
  });
}

/* -------------------------------------------------------------------------- */
/* The DOGC's HTML record                                                     */
/* -------------------------------------------------------------------------- */

test("document record: title, issue, date, amendment count and PDF link are read", () => {
  assert.equal(ORDER_DOC.title, "Ordre EMT/208/2025, d'11 de desembre, per la qual s'estableix el calendari de festes locals a Catalunya per a l'any 2026");
  assert.equal(ORDER_DOC.numDOGC, 9565);
  assert.equal(ORDER_DOC.date, "2025-12-17");
  assert.equal(ORDER_DOC.affectations, 1, "Ordre EMT/3/2026 amends it");
  assert.deepEqual(ORDER_DOC.corrections, []);
  assert.match(ORDER_DOC.pdf ?? "", /^https:\/\/portaldogc\.gencat\.cat\/utilsEADOP\/AppJava\/PdfProviderServlet\?/);
  assert.equal(AMEND_DOC.numDOGC, 9586);
  assert.equal(AMEND_DOC.date, "2026-01-20");
  assert.throws(() => parseDocumentResponse({ documentData: {} }), /textDocument/);
});

test("HTML text: tags, entities and comments go; one paragraph per line", () => {
  assert.equal(
    textFromDogcHtml("<!-- x --><p>Figueres, 25 de maig i 29 de juny.</p><p>&nbsp;&nbsp;Arenys d&#39;Empordà, 29 de juny<br>i 30 de novembre.</p>"),
    "Figueres, 25 de maig i 29 de juny.\n  Arenys d'Empordà, 29 de juny\ni 30 de novembre.\n",
  );
  assert.equal(textFromDogcHtml("&ldquo;Sitges&rdquo; &amp; &#x2019;"), '"Sitges" & ’');
});

test("HTML and PDF of the 2026 order and its amendment parse to the same entries", () => {
  assert.deepEqual(parseLocalOrder(ORDER_DOC.text), parseLocalOrder(fixture("ordre-emt-208-2025.txt")));
  assert.deepEqual(parseAmendments(AMEND_DOC.text, 2026), parseAmendments(fixture("ordre-emt-3-2026.txt"), 2026));
  assert.equal(parseAmendments(AMEND_DOC.text, 2026).length, 7);
});

/* -------------------------------------------------------------------------- */
/* Acceptance: the 2026 order reproduces the 2026 data exactly                */
/* -------------------------------------------------------------------------- */

test("acceptance: the 2026 order from the DOGC's own record reproduces every town, nucleus and left-out council", () => {
  const result = build2026();
  assert.deepEqual(result.errors, []);
  assert.deepEqual(compareToSnapshot(result.next.municipalities, SNAPSHOT), []);
  assert.equal(Object.keys(result.next.municipalities).length, 917);
  for (const m of SNAPSHOT.municipalities) {
    assert.deepEqual(result.next.municipalities[m.slug], { local: m.local, nuclei: m.nuclei }, m.name);
  }
  assert.deepEqual([...result.stats.unlistedStill].sort(), SNAPSHOT.excluded.map((e) => e.name).sort());
  assert.equal(result.stats.unlistedStill.length + 917, 947, "every Catalan municipality is accounted for");
  assert.equal(result.stats.aranTowns, 8);
  // Without the January amendment it does not reproduce, and says where.
  const unamended = build2026(ORDER_DOC.text, []);
  assert.ok(unamended.errors.some((e) => e.startsWith("Viladecans")));
});

test("compareToSnapshot names the town and the days that differ", () => {
  const result = build2026();
  const changed = { ...result.next.municipalities, girona: { local: ["2026-07-25", "2026-10-30"], nuclei: [] } };
  assert.deepEqual(compareToSnapshot(changed, SNAPSHOT), ["Girona: snapshot 2026-07-25, 2026-10-29; result 2026-07-25, 2026-10-30"]);
});

/* -------------------------------------------------------------------------- */
/* Identity, council diff, open data                                          */
/* -------------------------------------------------------------------------- */

test("identity: every key is one snapshot municipality with its own Catalan INE code", () => {
  const ok = build2026().next.municipalities;
  assert.deepEqual(identityProblems(ok, SNAPSHOT), []);
  assert.deepEqual(identityProblems({ ...ok, "vila-inventada": { local: [], nuclei: [] } }, SNAPSHOT), ["vila-inventada: not a municipality of the snapshot (no INE code)"]);
  const twin = { ...SNAPSHOT, municipalities: SNAPSHOT.municipalities.map((m) => (m.slug === "girona" ? { ...m, ine: "08019" } : m)) };
  assert.ok(identityProblems(ok, twin).some((e) => /share INE code 08019/.test(e)));
  const foreign = { ...SNAPSHOT, municipalities: SNAPSHOT.municipalities.map((m) => (m.slug === "girona" ? { ...m, ine: "28079" } : m)) };
  assert.ok(identityProblems(ok, foreign).some((e) => /girona: INE code "28079" is not a Catalan/.test(e)));
});

test("council diff: the order confirming, changing or dropping a council's days, and the towns that stop being 'pending'", () => {
  const council = Object.fromEntries(Object.entries(COUNCIL_2027).map(([slug, c]) => [slug, { local: [...c.local], nuclei: [] }]));
  const sameAsCouncil = Object.fromEntries(Object.entries(COUNCIL_2027).map(([slug, c]) => [slug, { local: [...c.local], nuclei: [] }]));
  const all = councilReport(sameAsCouncil, council);
  assert.equal(all.same.length, Object.keys(COUNCIL_2027).length);
  assert.deepEqual(all.differ, []);
  assert.deepEqual(all.newlyKnown, []);

  const outsider = SNAPSHOT.municipalities.find((m) => !(m.slug in COUNCIL_2027))!.slug;
  const changed: Record<string, { local: string[]; nuclei: { name: string; dates: string[] }[] }> = { ...sameAsCouncil, barcelona: { local: ["2027-05-17", "2027-09-23"], nuclei: [] }, [outsider]: { local: ["2027-07-05", "2027-12-07"], nuclei: [] } };
  delete changed.mataro;
  const r = councilReport(changed, council);
  assert.deepEqual(r.differ.map((d) => d.slug).sort(), ["barcelona", "mataro"]);
  assert.deepEqual(r.differ.find((d) => d.slug === "mataro")?.dogc, []);
  assert.deepEqual(r.newlyKnown, [outsider]);

  const nuclei = councilReport({ x: { local: ["2027-01-01", "2027-01-02"], nuclei: [{ name: "Ordal", dates: ["2027-08-01", "2027-08-02"] }] } }, {
    x: { local: ["2027-01-01", "2027-01-02"], nuclei: [{ name: "Ordal", dates: ["2027-08-01", "2027-08-03"] }] },
  });
  assert.deepEqual(nuclei.same, ["x"]);
  assert.deepEqual(nuclei.nucleiDiffer, [{ slug: "x", nucleus: "Ordal", council: ["2027-08-01", "2027-08-03"], dogc: ["2027-08-01", "2027-08-02"] }]);
});

test("open data cross-check on 2026: only the councils the January amendment changed, two nucleus-only listings, and the councils the set lacks", () => {
  const rows = parseOpenDataTsv(fixture("opendata-b4eh-r8up-2026.tsv"));
  assert.equal(rows.length, 2794);
  const result = build2026();
  const diff = openDataDiff(rows, result.next.municipalities, SNAPSHOT, 2026);
  assert.equal(diff.compared, 909);
  assert.equal(diff.same, 900);
  const towns = diff.differ.map((d) => d.replace(/ \(.*$/, "")).sort();
  // Castelldefels, Sant Joan Despí, Sitges, Tordera, Polinyà, Balenyà, Torà: Ordre EMT/3/2026, which the open data never took in.
  assert.deepEqual(towns, ["Balenyà", "Castelldefels", "l'Esquirol", "la Baronia de Rialb", "Polinyà", "Sant Joan Despí", "Sitges", "Torà", "Tordera"].sort());
  assert.ok(diff.differ.some((d) => d === "Castelldefels (08056): open data 2026-09-14, 2026-12-07; DOGC 2026-08-14, 2026-12-07"));
  assert.equal(diff.missing.length, 8);
  assert.ok(diff.missing.includes("Viladecans (08301)"));
  // Every disagreement on a council's own days is one the snapshot records as "DOGC wins".
  const corrected = new Set(SNAPSHOT.municipalities.filter((m) => m.correction).map((m) => m.name));
  for (const t of towns.filter((t) => !["l'Esquirol", "la Baronia de Rialb"].includes(t))) assert.ok(corrected.has(t), t);
});

/* -------------------------------------------------------------------------- */
/* The watcher                                                                */
/* -------------------------------------------------------------------------- */

const summary = (name: string) => parseSummary(JSON.parse(fixture(name)));

test("watch: reads only the issues since the last run, about a week on the first", () => {
  assert.deepEqual(issuesToRead(9804, null), { issues: [9799, 9800, 9801, 9802, 9803], truncated: false });
  assert.deepEqual(issuesToRead(9804, 9802), { issues: [9803], truncated: false });
  assert.deepEqual(issuesToRead(9804, 9804), { issues: [], truncated: false });
  const long = issuesToRead(9850, 9800);
  assert.equal(long.issues.length, 15);
  assert.equal(long.issues.at(-1), 9849);
  assert.ok(long.truncated);
});

test("watch: the long date of the 'last published' call is read", () => {
  const [issue] = parseSummary({ sumaris: [{ numDOGC: "9804", dateDOGC: "Divendres, 27 de novembre de 2026", section: [] }] });
  assert.equal(issue?.date, "2026-11-27");
  assert.equal(issue?.numDOGC, 9804);
});

test("watch: no order in 24.11.2026; the 2026 order in 17.12.2025 is news once, then stays known", () => {
  const none = updateWatch(emptyState(2027), { issues: summary("dogc-summary-9801-empresa-i-treball.json"), orderRecord: null, openData: { rowsUpdatedAt: "2026-03-02", viewLastModified: "2026-04-10", rows: 0 }, treballListsOrder: false, now: "2026-11-28T10:00:00Z" });
  assert.equal(none.published, false);
  assert.deepEqual(none.news, []);
  assert.equal(none.state.lastIssue, 9801);

  // The 2026 order, watched as "year 2026": what the day of the 2027 order will look like.
  const first = updateWatch(emptyState(2026), { issues: summary("dogc-summary-9565-empresa-i-treball.json"), orderRecord: { affectations: 0, corrections: 0 }, openData: null, treballListsOrder: null, now: "2025-12-17T09:00:00Z" });
  assert.equal(first.published, true);
  assert.deepEqual(first.news, ["ORDER PUBLISHED: Ordre EMT/208/2025, d'11 de desembre, per la qual s'estableix el calendari de festes locals a Catalunya per a l'any 2026"]);
  assert.equal(first.state.order?.documentId, "1032232");

  const again = updateWatch(first.state, { issues: summary("dogc-summary-9565-empresa-i-treball.json"), orderRecord: { affectations: 1, corrections: 0 }, openData: { rowsUpdatedAt: "2026-03-02", viewLastModified: null, rows: 2794 }, treballListsOrder: true, now: "2026-01-20T09:00:00Z" });
  assert.equal(again.published, true);
  assert.deepEqual(again.news, [
    "the order's DOGC record now lists 1 amending document(s) (was 0)",
    "OPEN DATA: b4eh-r8up now has 2794 rows for 2026",
    `Treball's "Normativa relacionada" now lists a 2026 local order`,
  ]);
});

test("watch: amendments, corrections and the shop-opening resolution are told apart", () => {
  const doc = (title: string, documentId: string) => ({ title, documentId, numDOGC: 9900, date: "2026-12-20" });
  const issue = {
    numDOGC: 9900,
    date: "2026-12-20",
    documents: [
      doc("Ordre EMT/1/2027, de 10 de gener, de modificació de l'Ordre EMT/250/2026, per la qual s'estableix el calendari de festes locals a Catalunya per a l'any 2027", "2"),
      doc("Correcció d'errades a l'Ordre EMT/250/2026, per la qual s'estableix el calendari de festes locals a Catalunya per a l'any 2027", "3"),
      doc("Resolució EMT/9/2026, dates afegides o substituïdes en el calendari de dies festius amb obertura comercial autoritzada de diversos municipis per a l'any 2027", "4"),
    ],
  };
  assert.equal(findShopResolution(issue, 2027)?.documentId, "4");
  assert.equal(findShopResolution(issue, 2026), null);
  const r = updateWatch(emptyState(2027), { issues: [issue], orderRecord: null, openData: null, treballListsOrder: null, now: "x" });
  assert.equal(r.published, false, "an amendment alone is not the order");
  assert.equal(r.state.amendments.length, 1);
  assert.equal(r.state.corrections.length, 1);
  assert.equal(r.news.length, 3);
  assert.equal(updateWatch(r.state, { issues: [issue], orderRecord: null, openData: null, treballListsOrder: null, now: "y" }).news.length, 0, "nothing is news twice");
});

/* -------------------------------------------------------------------------- */
/* The command, offline                                                       */
/* -------------------------------------------------------------------------- */

function script(args: string[]) {
  return spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "--import", "./tests/register-alias.mjs", "scripts/holidays-snapshot.ts", ...args],
    { cwd: ROOT, encoding: "utf8", timeout: 120_000, maxBuffer: 64 * 1024 * 1024 },
  );
}

test("command: prepare2027 on the saved DOGC records of the 2026 order says it reproduces the snapshot, and writes nothing", () => {
  const before = readFileSync(join(ROOT, "src/lib/programmatic/holidays/local-2027.json"), "utf8");
  const run = script([
    "prepare2027",
    "--order",
    "tests/fixtures/holidays/dogc-document-1032232.json",
    "--amend",
    "tests/fixtures/holidays/dogc-document-1034587.json",
    "--year",
    "2026",
    "--opendata",
    "tests/fixtures/holidays/opendata-b4eh-r8up-2026.tsv",
  ]);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /REPRODUCES SNAPSHOT 2026: all 917 towns and their nuclei identical; the 30 left-out councils are the snapshot's/);
  assert.match(run.stdout, /open data 2026: 2794 rows; 909 municipalities compared by INE code, 900 identical, 9 differ, 8 without rows/);
  assert.match(run.stdout, /DRY RUN: clean/);
  assert.equal(readFileSync(join(ROOT, "src/lib/programmatic/holidays/local-2027.json"), "utf8"), before);
});

test("command: --out refuses local-2027.json", () => {
  const run = script(["prepare2027", "--order", "tests/fixtures/holidays/dogc-document-1032232.json", "--year", "2026", "--out", "src/lib/programmatic/holidays/local-2027.json"]);
  assert.notEqual(run.status, 0);
  assert.match(run.stdout + run.stderr, /--out cannot be local-2027\.json/);
});

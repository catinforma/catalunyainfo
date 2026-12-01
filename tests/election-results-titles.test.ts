/**
 * 29 Nov 2026 (worker 16B): the election pages' search titles and descriptions
 * after the vote (results-snippets.ts), the "where to see the results" lead of
 * the election-day block from Mon 30 Nov, and the dated guards on the official
 * sources of 29N figures (final-file.ts). What these pin:
 *  - before Mon 30 Nov 00:00 Madrid nothing changes (same strings as pages.ts);
 *  - from then, without 29N figures in our data, the title says where to see
 *    the results and carries no figure; with the imported official file it
 *    names the most-voted list, its share and the turnout from the file, and
 *    names no winner on a tie;
 *  - every title fits TITLE_LIMIT, every description DESCRIPTION_LIMIT, and
 *    titles stay unique within a language;
 *  - the official sources are re-read on the dates final-file.ts gives.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";
import { electionDayBlock, electionPhase } from "../src/lib/programmatic/elections/election-day.ts";
import {
  FINAL_FILE,
  FINAL_FILE_AREA,
  FINAL_FILE_CHECKED,
  FINAL_FILE_CHECKS,
  PROVISIONAL_DOWNLOADS_CHECKED,
  PROVISIONAL_RECHECK_BY,
  PROVISIONAL_RECHECK_FROM,
  finalFileCheckDue,
} from "../src/lib/programmatic/elections/final-file.ts";
import { electionMetadata, electionComarcaMetadata, electionsHubMetadata } from "../src/lib/programmatic/elections/metadata.ts";
import { townElectionDay } from "../src/lib/programmatic/elections/model.ts";
import {
  comarcaDescription,
  comarcaTitle,
  comarques,
  DESCRIPTION_LIMIT,
  electionDescription,
  electionTitle,
  hubMeta,
  municipalitiesFor,
  TITLE_LIMIT,
} from "../src/lib/programmatic/elections/pages.ts";
import { ELECTION_NIGHT_RESULTS_URL, GUIDES_AFTER_FROM } from "../src/lib/programmatic/elections/results-night.ts";
import {
  comarcaMetaDescription,
  comarcaMetaTitle,
  hubMetaFor,
  isResultsPhase,
  RESULTS_TITLES_FROM,
  townDescription,
  townFigures,
  townTitle,
} from "../src/lib/programmatic/elections/results-snippets.ts";
import { SNAPSHOT } from "../src/lib/programmatic/elections/snapshot.ts";
import { madridDate } from "../src/lib/programmatic/elections/today.ts";
import type { ElectionsSnapshot, Municipality } from "../src/lib/programmatic/elections/types.ts";

const today = madridDate(new Date());
/** The committed snapshot without any 29N data, whether or not the import has run. */
const BASE: ElectionsSnapshot = { ...SNAPSHOT, general2026: undefined, municipalities: SNAPSHOT.municipalities.map((m) => ({ ...m, g2026: undefined })) };
const bySlug = (slug: string, snapshot: ElectionsSnapshot = BASE): Municipality => {
  const found = snapshot.municipalities.find((m) => m.slug === slug);
  assert.ok(found, slug);
  return found;
};
const FIGURE = /\d\s*%|\d%/;
const PHASES = ["before", "eve", "polling", "count"] as const;

test("the switch is Mon 30 Nov 00:00 Madrid, the start of 'after', the same instant as the guides' after variant", () => {
  assert.equal(RESULTS_TITLES_FROM, GUIDES_AFTER_FROM);
  const from = Date.parse(RESULTS_TITLES_FROM);
  assert.equal(new Date(from).toISOString(), "2026-11-29T23:00:00.000Z");
  assert.equal(electionPhase(new Date(from - 1000)), "count");
  assert.equal(electionPhase(new Date(from)), "after");
  for (const phase of PHASES) assert.equal(isResultsPhase(phase), false, phase);
  assert.ok(isResultsPhase("after") && isResultsPhase("over"));
});

test("until Sun 29 Nov 23:59 every title and description is pages.ts's own, in every phase", () => {
  for (const locale of LOCALES) {
    for (const m of municipalitiesFor(locale).slice(0, 40)) {
      for (const phase of PHASES) {
        assert.equal(townTitle(locale, m, phase, BASE), electionTitle(locale, m), `${locale}/${m.slug} ${phase}`);
        assert.equal(townDescription(locale, m, phase, BASE), electionDescription(locale, m), `${locale}/${m.slug} ${phase}`);
      }
    }
    for (const phase of PHASES) assert.deepEqual(hubMetaFor(locale, phase, BASE), hubMeta(locale));
  }
  for (const locale of ["ca", "es"] as const) {
    for (const g of comarques()) {
      for (const phase of PHASES) {
        assert.equal(comarcaMetaTitle(locale, g, phase, BASE), comarcaTitle(locale, g));
        assert.equal(comarcaMetaDescription(locale, g, phase, BASE), comarcaDescription(locale, g));
      }
    }
  }
  // The route metadata at 23:59:59 on polling day: still the polling-place title.
  const sabadell = bySlug("sabadell", SNAPSHOT);
  const md = electionMetadata("es", sabadell, new Date(Date.parse(RESULTS_TITLES_FROM) - 1000));
  assert.match(String((md.title as { absolute?: string })?.absolute ?? md.title), /dónde votar/);
});

test("from Mon 30 Nov, no 29N figures in our data: 'where to see the results', no figure, within limits, unique", () => {
  for (const locale of LOCALES) {
    for (const phase of ["after", "over"] as const) {
      const seen = new Set<string>();
      for (const m of municipalitiesFor(locale)) {
        const title = townTitle(locale, m, phase, BASE);
        const description = townDescription(locale, m, phase, BASE);
        assert.ok(title.length <= TITLE_LIMIT, `${locale}/${m.slug} ${phase}: ${title.length} ${title}`);
        assert.ok(description.length <= DESCRIPTION_LIMIT, `${locale}/${m.slug} ${phase}: ${description.length} ${description}`);
        assert.doesNotMatch(title, FIGURE, `${locale}/${m.slug}: no figure`);
        assert.doesNotMatch(title, /on votar|dónde votar|where to vote/, `${locale}/${m.slug}: the vote is over`);
        assert.match(title, /29N|29 Nov/, `${locale}/${m.slug}`);
        assert.ok(!seen.has(title), `${locale}: duplicate title ${title}`);
        seen.add(title);
        // No winner, no "gana", no figure in the description either: there is none in our data.
        assert.doesNotMatch(description, /\d\s*%|guanya|gana\b|came first|més votada|más votada/, `${locale}/${m.slug}`);
      }
    }
  }
  // The titles the task names, for a short name.
  assert.equal(townTitle("es", bySlug("sabadell"), "after", BASE), "Elecciones Sabadell 29N: dónde ver los resultados y 2023");
  assert.equal(townTitle("ca", bySlug("sabadell"), "after", BASE), "Eleccions Sabadell 29N: on veure els resultats i 2023");
  assert.equal(townTitle("en", bySlug("salou"), "after", BASE), "Salou elections 29 Nov: where to see the results, 2023");
  // Long names fall back, still naming the place: Santa Coloma de Gramenet, and the 42-character Cruïlles, Monells...
  assert.equal(townTitle("es", bySlug("santa-coloma-de-gramenet"), "after", BASE), "Resultados 29N Santa Coloma de Gramenet: dónde verlos y 2023");
  const longest = [...municipalitiesFor("ca")].sort((a, b) => b.name.length - a.name.length)[0]!;
  assert.ok(townTitle("ca", longest, "after", BASE).includes(longest.name), longest.name);
  // "after" names Interior's results site (the block links it); "over" says where the official file will be shown.
  assert.match(townDescription("es", bySlug("sabadell"), "after", BASE), /web (oficial )?del Ministerio del Interior.*4(-| al )7 de diciembre/);
  assert.match(townDescription("es", bySlug("sabadell"), "over", BASE), /saldrán aquí (cuando el Ministerio del Interior publique su fichero|con el fichero del Ministerio del Interior)/);
});

test("the route metadata follows the clock: Mon 30 Nov 00:00 switches the town, comarca and hub titles", () => {
  const monday = new Date(RESULTS_TITLES_FROM);
  const title = (md: { title?: unknown }) => {
    const t = md.title as string | { absolute?: string; default?: string } | undefined;
    return typeof t === "string" ? t : (t?.absolute ?? t?.default ?? "");
  };
  // With the committed snapshot: the 29N file is not imported yet (if it is, the importer's own tests cover the titles).
  if (!SNAPSHOT.general2026) {
    assert.match(title(electionMetadata("es", bySlug("sabadell", SNAPSHOT), monday)), /dónde ver los resultados/);
    const vallès = comarques().find((g) => g.slug === "valles-occidental")!;
    assert.match(title(electionComarcaMetadata("es", vallès, monday)), /29N/);
    assert.match(title(electionsHubMetadata("ca", monday)), /on veure els resultats/);
  }
});

test("comarca pages: 'where to see the results' while the block leads them (30 Nov - 7 Dec) and only without the file", () => {
  assert.ok(ELECTION_NIGHT_RESULTS_URL, "the after wording names the results site the block links");
  for (const locale of ["ca", "es"] as const) {
    const seen = new Set<string>();
    for (const g of comarques()) {
      const title = comarcaMetaTitle(locale, g, "after", BASE);
      const description = comarcaMetaDescription(locale, g, "after", BASE);
      assert.ok(title.length <= TITLE_LIMIT, `${locale}/${g.slug}: ${title}`);
      assert.ok(description.length <= DESCRIPTION_LIMIT, `${locale}/${g.slug}: ${description.length} ${description}`);
      assert.match(title, /29N/);
      assert.doesNotMatch(title, FIGURE);
      assert.ok(!seen.has(title), `${locale}: duplicate ${title}`);
      seen.add(title);
      // From 8 Dec the block is gone and the page shows only 2023: back to the 2023 title.
      assert.equal(comarcaMetaTitle(locale, g, "over", BASE), comarcaTitle(locale, g));
      assert.equal(comarcaMetaDescription(locale, g, "over", BASE), comarcaDescription(locale, g));
    }
  }
  const vallès = comarques().find((g) => g.slug === "valles-occidental")!;
  assert.match(comarcaMetaTitle("es", vallès, "after", BASE), /^Elecciones 29N Vallès Occidental: dónde ver los resultados/);
  assert.equal(comarcaMetaTitle("ca", vallès, "after", BASE), "Eleccions 29N al Vallès Occidental: on veure els resultats");
});

test("hubs: 'where to see the results' in 'after' without the file; their 2023 title from 8 Dec; limits", () => {
  for (const locale of LOCALES) {
    const after = hubMetaFor(locale, "after", BASE);
    assert.ok(after.title.length <= TITLE_LIMIT, `${locale}: ${after.title}`);
    assert.ok(after.description.length <= DESCRIPTION_LIMIT, `${locale}: ${after.description.length}`);
    assert.match(after.title, /29N|29 Nov/);
    assert.match(after.description, /4 (al|a|-)|4-7/);
    assert.doesNotMatch(after.title, FIGURE);
    assert.equal(after.h1, hubMeta(locale).h1, "the H1 is not touched");
    assert.deepEqual(hubMetaFor(locale, "over", BASE), hubMeta(locale));
  }
  assert.equal(hubMetaFor("es", "after", BASE).title, "Elecciones 29N en Cataluña: dónde ver los resultados y 2023");
});

test("the election-day block from Mon 30 Nov leads with where to see the results, then when they become official", () => {
  const lead: Record<Locale, RegExp> = {
    ca: /^\*\*On veure els resultats:\*\* l'escrutini provisional/,
    es: /^\*\*Dónde ver los resultados:\*\* el escrutinio provisional/,
    en: /^\*\*Where to see the results:\*\* election night's provisional count/,
  };
  const when: Record<Locale, RegExp> = { ca: /^\*\*Quan són oficials/, es: /^\*\*Cuándo son oficiales/, en: /^\*\*When they become official/ };
  const title: Record<Locale, RegExp> = { ca: /^Resultats del 29N: on veure'ls/, es: /^Resultados del 29N: dónde verlos/, en: /^29 November results: where to see them/ };
  for (const locale of LOCALES) {
    for (const block of [electionDayBlock(locale, "after"), townElectionDay(bySlug("salou", SNAPSHOT), locale, "after")]) {
      assert.ok(block);
      assert.match(block.title, title[locale]);
      assert.match(block.md[0]!, lead[locale]);
      assert.ok(block.md[0]!.includes(`](${ELECTION_NIGHT_RESULTS_URL})`), `${locale}: the official results site, in the first line`);
      assert.match(block.md[1]!, when[locale]);
    }
  }
});

/* ---- the official sources of 29N figures: dated guards (final-file.ts) ---- */

test("final file: the importer's archive name and the download area are the official ones", () => {
  assert.equal(FINAL_FILE, "02202611_MUNI.zip");
  assert.match(FINAL_FILE_AREA, /^https:\/\/infoelectoral\.interior\.gob\.es\/es\/elecciones-celebradas\/area-de-descargas\/$/);
  assert.deepEqual([...FINAL_FILE_CHECKS].sort(), [...FINAL_FILE_CHECKS], "check dates in order");
  assert.equal(finalFileCheckDue("2026-12-08"), null);
  assert.equal(finalFileCheckDue("2026-12-09"), "2026-12-09");
  assert.equal(finalFileCheckDue("2027-01-20"), "2027-01-11");
  assert.equal(finalFileCheckDue("2027-01-20", "2027-01-12"), null);
  assert.ok(FINAL_FILE_CHECKED <= today, "the check date is not in the future");
});

test("final file: look for 02202611_MUNI.zip on each check date until it is imported", () => {
  // From 9 Dec 2026 (general count over), 11 Jan 2027 (BOE publication due) and then monthly: open the download area in
  // a browser (Congreso, Noviembre 2026). Found: `npm run elections:29n -- import <zip> --dry-run --preview sabadell`,
  // then without --dry-run (docs/RESULTS_NIGHT_29N.md, section 4). Not there: set FINAL_FILE_CHECKED to the day you looked.
  if (SNAPSHOT.general2026) return;
  const due = finalFileCheckDue(today);
  assert.equal(due, null, `${FINAL_FILE} check due since ${due}: look in ${FINAL_FILE_AREA} (browser), import it or move FINAL_FILE_CHECKED`);
});

test("provisional downloads: re-read the results site's Descargas once after the night", () => {
  // Read 29 Nov 13:06 UTC: groups "dossier", "electron", "resultados" (Provisionales/Definitivos), links: [] everywhere,
  // disclaimer = Lorem ipsum. 1 Dec 12:29 UTC: dossier PDFs (6) and the results app (3) are out; "resultados" still has no
  // file and a Lorem ipsum disclaimer, so nothing to import; next read from 9 Dec (after the general count). One request: https://resultados.29neleccionesgenerales.es/backend-difu/web/getConfig, look at
  // `downloads.groups[].links` and the "resultados" disclaimer; files AND real reuse terms => a new go/no-go for the head.
  assert.ok(PROVISIONAL_DOWNLOADS_CHECKED.slice(0, 10) <= today);
  if (today >= PROVISIONAL_RECHECK_BY) {
    assert.ok(PROVISIONAL_DOWNLOADS_CHECKED.slice(0, 10) >= PROVISIONAL_RECHECK_FROM, `re-read the Descargas config (last ${PROVISIONAL_DOWNLOADS_CHECKED}) and move PROVISIONAL_DOWNLOADS_CHECKED / PROVISIONAL_RECHECK_BY`);
  }
});

test("townFigures is null without the imported file (the night's count never reaches a title)", () => {
  for (const locale of LOCALES) for (const m of municipalitiesFor(locale).slice(0, 50)) assert.equal(townFigures(m, locale, BASE), null);
});

import { preVote, SITE_OPEN_DAY } from "./pre-vote.ts";
import assert from "node:assert/strict";
import { test } from "node:test";

import { bodyToPlainText } from "../src/lib/content/blocks.ts";
import { CONGRESS_RESULTS } from "../src/lib/content/batch02/election-results.ts";
import { ELECTION_NIGHT } from "../src/lib/content/batch02/election-night.ts";
import { VOTING } from "../src/lib/content/batch02/voting.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";
import { hubCopy } from "../src/lib/programmatic/elections/hub.ts";
import { buildElectionPage, ELECTION_NIGHT_RESULTS_URL, INTERIOR_CHECKED } from "../src/lib/programmatic/elections/model.ts";
import { hubPath } from "../src/lib/programmatic/elections/paths.ts";
import {
  ELECTION_NIGHT_RESULTS_SOURCE,
  ELECTION_NIGHT_RESULTS_URL as SWITCH,
  RESULTS_APP,
  RESULTS_SITE_ADDRESS,
  RESULTS_SITE_OPENS,
  linkableResultsUrl,
  RESULTS_SITE_CHECKED,
  checkedDay,
  isAnnouncementHost,
  resultsNightLine,
} from "../src/lib/programmatic/elections/results-night.ts";
import { SNAPSHOT } from "../src/lib/programmatic/elections/snapshot.ts";
import { electionPhase, electionPhaseStart } from "../src/lib/programmatic/elections/election-day.ts";
import { madridDate } from "../src/lib/programmatic/elections/today.ts";
import { datePath } from "../src/lib/programmatic/holidays/paths.ts";

/**
 * Results night, 29 Nov 2026 (13 Nov 2026, docs/SEO_EXPERIMENTS.md): one
 * switch for the official results site, read by the town pages, the hubs,
 * the election-night guide and the Congress results guide. What these pin:
 * the switch is the only place the address lives, it can only be set with
 * the official note that names it, every page says the same thing in its own
 * language, and nothing carries a figure, a poll or a guessed domain.
 */

// The civil date in Catalonia (the server clock is UTC: just after midnight in Madrid it is still the day before).
const today = madridDate(new Date());
const CHECKED: Record<Locale, RegExp> = {
  ca: new RegExp(`comprovat el ${checkedDay("ca", RESULTS_SITE_CHECKED)}`),
  es: new RegExp(`comprobado el ${checkedDay("es", RESULTS_SITE_CHECKED)}`),
  en: new RegExp(`checked on ${checkedDay("en", RESULTS_SITE_CHECKED)}`),
};
const salou = () => {
  const m = SNAPSHOT.municipalities.find((x) => x.slug === "salou");
  assert.ok(m, "salou is in the snapshot");
  return m;
};

test("one switch: model.ts re-exports it, and it is set only with the official note that names it", () => {
  assert.equal(ELECTION_NIGHT_RESULTS_URL, SWITCH);
  assert.equal(INTERIOR_CHECKED, RESULTS_SITE_CHECKED);
  if (SWITCH === null) {
    assert.equal(ELECTION_NIGHT_RESULTS_SOURCE, null, "no announcement without a site");
  } else {
    assert.match(SWITCH, /^https:\/\//, "an https address");
    assert.ok(ELECTION_NIGHT_RESULTS_SOURCE, "the note that names the site is recorded");
    assert.ok(isAnnouncementHost(ELECTION_NIGHT_RESULTS_SOURCE), `announced on an official host: ${ELECTION_NIGHT_RESULTS_SOURCE}`);
  }
  assert.ok(isAnnouncementHost("https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/interior/Paginas/x.aspx"));
  assert.ok(isAnnouncementHost("https://29neleccionesgenerales.es/"));
  assert.ok(!isAnnouncementHost("https://resultados-29n.example.com/"));
  assert.ok(!isAnnouncementHost("not a url"));
});

test("27 Nov 2026: the switch is Interior's note of 26 Nov, verbatim, and the site is linked only from Sat 28 Nov 00:00 Madrid", () => {
  // «La página web https://resultados.29neleccionesgenerales.es , y la app móvil Elecciones Generales 29N [...] estarán
  // disponibles a partir de este sábado» (the note's link: href="https://resultados.29neleccionesgenerales.es/").
  assert.equal(SWITCH, "https://resultados.29neleccionesgenerales.es/");
  assert.equal(ELECTION_NIGHT_RESULTS_SOURCE, "https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/interior/Paginas/2026/261126-app-seguimiento-resultados-electorales.aspx");
  assert.equal(RESULTS_SITE_CHECKED, "2026-11-27");
  assert.equal(RESULTS_SITE_ADDRESS, "resultados.29neleccionesgenerales.es");
  assert.equal(RESULTS_APP, "Elecciones Generales 29N");
  // The opening instant is the start of the "eve" phase, so the phase-driven pages and the guides' window agree.
  assert.equal(new Date(RESULTS_SITE_OPENS).toISOString(), "2026-11-27T23:00:00.000Z");
  assert.equal(electionPhaseStart(new Date(RESULTS_SITE_OPENS))?.toISOString(), new Date(RESULTS_SITE_OPENS).toISOString());
  assert.equal(electionPhase(new Date(Date.parse(RESULTS_SITE_OPENS) - 1000)), "before");
  assert.equal(linkableResultsUrl(electionPhase(new Date(Date.parse(RESULTS_SITE_OPENS) - 1000))), null, "Fri 27 Nov 23:59:59: not linkable");
  for (const phase of ["eve", "polling", "count", "after"] as const) assert.equal(linkableResultsUrl(phase), SWITCH, phase);
  // Sources: the note, never the closed site.
  for (const guide of [ELECTION_NIGHT, CONGRESS_RESULTS]) {
    assert.ok(guide.sources.some((s) => s.url === ELECTION_NIGHT_RESULTS_SOURCE && /Una web y una app/.test(s.name)), `${guide.key}: the note is a source`);
    assert.ok(!guide.sources.some((s) => s.url === SWITCH), `${guide.key}: the site itself is not a source`);
  }
});

test("re-check clock: the official sites must be read again on or after 26 Nov while no site is set", () => {
  // Interior named its 23J 2023 site three days before the vote; this fails from 26 Nov until RESULTS_SITE_CHECKED moves.
  if (SWITCH === null && today >= "2026-11-26") {
    assert.ok(RESULTS_SITE_CHECKED >= "2026-11-26", `results site last looked for on ${RESULTS_SITE_CHECKED}: re-read 29neleccionesgenerales.es and Interior's notes, then move it`);
  }
  assert.ok(RESULTS_SITE_CHECKED <= today, "the check date is not in the future");
});

test("the results line: when, who, provisional vs official; the link only once the switch is set", () => {
  for (const locale of LOCALES) {
    const off = resultsNightLine(locale, null);
    assert.match(off, /20:00/);
    assert.match(off, /21:00/);
    assert.match(off, /\b4\b.*\b7\b/);
    assert.match(off, /BOE/);
    assert.match(off, /Interior/);
    assert.match(off, CHECKED[locale], `${locale}: says when it was last checked`);
    assert.doesNotMatch(off, /\]\(/, `${locale}: no link while the switch is off`);
    // Announced, before it opens (phase "before", the default): named as text with the app and the day, the note linked, the site not.
    const announced = resultsNightLine(locale, "https://example.gob.es/resultados/");
    assert.ok(!announced.includes("](https://example.gob.es/resultados/)"), `${locale}: not linked before Saturday`);
    assert.ok(announced.includes(`**example.gob.es/resultados**`), `${locale}: the address as text`);
    assert.ok(announced.includes(`**${RESULTS_APP}**`), `${locale}: the app`);
    assert.match(announced, { ca: /a partir del dissabte 28 de novembre/, es: /a partir del sábado 28 de noviembre/, en: /from Saturday 28 November/ }[locale]);
    assert.match(announced, { ca: /a les 21:00, quan tanquen els col·legis de les Canàries/, es: /a las 21:00, tras el cierre de los colegios de Canarias/, en: /at 21:00, once polling stations close in the Canary Islands/ }[locale]);
    assert.equal(announced.split(`](${ELECTION_NIGHT_RESULTS_SOURCE})`).length - 1, 1, `${locale}: links Interior's note once`);
    assert.doesNotMatch(announced, CHECKED[locale], `${locale}: no "not yet" once announced`);
    // From Sat 28 Nov (eve, polling, count): linked once, with the app.
    const on = resultsNightLine(locale, "https://example.gob.es/resultados/", "eve");
    assert.equal(on.split("](https://example.gob.es/resultados/)").length - 1, 1, `${locale}: one link`);
    assert.ok(on.includes(`**${RESULTS_APP}**`), `${locale}: the app`);
    assert.doesNotMatch(on, CHECKED[locale], `${locale}: no "not yet" once set`);
    assert.doesNotMatch(on, /dissabte|sábado|Saturday/, `${locale}: no "from Saturday" once open`);
    for (const phase of ["polling", "count"] as const) assert.equal(resultsNightLine(locale, "https://example.gob.es/resultados/", phase), on, `${locale} ${phase}`);
    for (const text of [off, announced, on]) {
      assert.doesNotMatch(text, /enquest|sondeig|encuesta|sondeo|\bpolls?\b|previsi|pronòstic|pronóstico|forecast|projecci|proyecci|projection|%/i, `${locale}: no polls, forecasts or figures`);
      assert.doesNotMatch(text, /\b(avui|demà|hoy|mañana|today|tomorrow|tonight)\b/i, `${locale}: true on any day`);
    }
  }
});

test("town pages, hubs and both guides print the same line in each language", () => {
  const generalIn = SNAPSHOT.general2026 !== undefined;
  for (const locale of LOCALES) {
    const line = resultsNightLine(locale);
    if (!generalIn) {
      const md = buildElectionPage(salou(), locale).slot.md.join("\n");
      assert.ok(md.includes(line), `${locale}: town page`);
      assert.ok(hubCopy(locale).intro.includes(line), `${locale}: hub`);
    }
    const night = JSON.stringify(preVote(ELECTION_NIGHT.editions[locale].blocks));
    if (SWITCH === null) assert.match(bodyToPlainText(preVote(ELECTION_NIGHT.editions[locale].blocks)), new RegExp(checkedDay(locale, RESULTS_SITE_CHECKED)), `${locale}: election night carries the same check date as the switch`);
    else {
      // Before Sat 28 Nov the guide names the site (no link); from then it links it (the `onceSiteOpens` window).
      assert.ok(!night.includes(`](${SWITCH})`), `${locale}: election night does not link the site before it opens`);
      assert.ok(night.includes(`**${RESULTS_SITE_ADDRESS}**`), `${locale}: election night names the site`);
      assert.ok(JSON.stringify(preVote(ELECTION_NIGHT.editions[locale].blocks, SITE_OPEN_DAY)).includes(`](${SWITCH})`), `${locale}: election night links the site from 28 Nov`);
    }
    const congress = CONGRESS_RESULTS.editions[locale];
    assert.ok(JSON.stringify(preVote(congress.blocks)).includes(JSON.stringify(line).slice(1, -1)), `${locale}: Congress results guide`);
    if (SWITCH !== null) {
      const live = JSON.stringify(preVote(congress.blocks, SITE_OPEN_DAY));
      assert.ok(live.includes(JSON.stringify(resultsNightLine(locale, SWITCH, "eve")).slice(1, -1)), `${locale}: Congress results guide, linked line from 28 Nov`);
      assert.ok(!JSON.stringify(preVote(congress.blocks)).includes(`](${SWITCH})`), `${locale}: Congress results guide does not link it before`);
      if (!generalIn) {
        const sat = buildElectionPage(salou(), locale, undefined, "eve").slot.md.join("\n");
        assert.ok(sat.includes(resultsNightLine(locale, SWITCH, "eve")), `${locale}: town page links it on the eve`);
        assert.ok(!buildElectionPage(salou(), locale).slot.md.join("\n").includes(`](${SWITCH})`), `${locale}: town page does not link it before`);
      }
    }
    assert.ok(JSON.stringify(preVote(congress.blocks)).includes(`](${hubPath(locale)})`), `${locale}: Congress results guide links the town pages in its language`);
  }
  if (SWITCH === null) {
    assert.ok(!ELECTION_NIGHT.sources.some((s) => /resultados/i.test(s.name) && s.publisher === "Ministerio del Interior" && /web oficial\)$/.test(s.name)), "no results-site source while off");
  }
});

test("voting FAQ: is 29 / 30 November a holiday, and the day of reflection, in all three languages", () => {
  const holiday: Record<Locale, RegExp> = {
    ca: /^El 29 de novembre és festiu\?/,
    es: /^¿El 29 de noviembre es festivo\?/,
    en: /^Is 29 November a public holiday\?/,
  };
  const reflection: Record<Locale, RegExp> = { ca: /jornada de reflexió/, es: /jornada de reflexión/, en: /day of reflection/ };
  for (const locale of LOCALES) {
    const faqBlock = preVote(VOTING.editions[locale].blocks).find((b) => b.type === "faq") as { items: { question: string; answer: string }[] } | undefined;
    assert.ok(faqBlock, `${locale}: FAQ`);
    const item = faqBlock.items.find((q) => holiday[locale].test(q.question));
    assert.ok(item, `${locale}: holiday question`);
    assert.ok(item.answer.includes(`](${datePath(locale, "2026-11-30")})`), `${locale}: links the 30 Nov date page in its own language`);
    assert.match(item.answer, /605\/1999/);
    assert.match(item.answer, /28\)/, `${locale}: LOREG article 28 for polling-station members`);
    const refl = faqBlock.items.find((q) => reflection[locale].test(q.question));
    assert.ok(refl, `${locale}: reflection-day question`);
    assert.match(refl.answer, /28/);
    assert.match(refl.answer, /53/);
  }
});

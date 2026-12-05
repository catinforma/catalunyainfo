import assert from "node:assert/strict";
import { test } from "node:test";

import { bodyToPlainText, parseBody, tableOfContents, type Body } from "../src/lib/content/blocks.ts";
import { HOURS, christmasMetroFaq } from "../src/lib/content/batch02/hours.ts";
import { VOTING } from "../src/lib/content/batch02/voting.ts";
import { MUNICIPALS_2027, VOTING_2027_REREAD_BY, VOTING_2027_WINDOWS, voting2027Phase } from "../src/lib/content/batch02/voting-2027.ts";
import { resolveDateWindows } from "../src/lib/content/date-window.ts";
import { resolveElectionPhased } from "../src/lib/content/election-phased.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";

/**
 * Lot 47A (5 Dec 2026, docs/SEO_EXPERIMENTS.md "2026-12-05 — Owner exception: …" and "Metro hours ES"):
 * how-to-vote looks to 23 May 2027, the metro guide puts Christmas on the first screen.
 */

const render = (blocks: unknown[], at: string): Body => resolveDateWindows(resolveElectionPhased(parseBody(blocks as never), new Date(at)), new Date(at));

test("date guard: the 2027 call decree is due in the BOE on 30 March 2027; write its dates into the how-to-vote guide", () => {
  const today = new Date().toISOString().slice(0, 10);
  assert.ok(
    today < VOTING_2027_REREAD_BY,
    "Read the BOE for the decree calling the 23 May 2027 local elections; write its number and the voter-card, postal-vote and campaign dates into src/lib/content/batch02/voting-2027.ts (the 'not published yet' line), then move VOTING_2027_REREAD_BY.",
  );
});

test("how-to-vote 2027: the windows close at Madrid midnight after the INE's deadlines", () => {
  const day = (iso: string) => new Date(Date.parse(iso) - 1).toLocaleDateString("en-CA", { timeZone: "Europe/Madrid" });
  assert.equal(day(VOTING_2027_WINDOWS.open.until), MUNICIPALS_2027.euBy, "EU: 30 Dec included");
  assert.equal(day(VOTING_2027_WINDOWS.euClosed.until), MUNICIPALS_2027.agreementBy, "agreement countries: 15 Jan included");
  assert.equal(day(VOTING_2027_WINDOWS.closed.until), MUNICIPALS_2027.election, "until polling day");
  assert.equal(voting2027Phase(new Date("2026-12-30T22:59:00Z")), "open");
  assert.equal(voting2027Phase(new Date("2026-12-30T23:00:00Z")), "euClosed");
  assert.equal(voting2027Phase(new Date("2027-01-15T23:00:00Z")), "closed");
});

test("how-to-vote EN: the lead answers for 23 May 2027 and the deadlines of the day; the 29N page stays below", () => {
  const cases: [string, RegExp, RegExp | null][] = [
    ["2026-12-10T12:00:00Z", /declare that they want to vote \*\*by 30 December 2026\*\*/, null],
    ["2027-01-05T12:00:00Z", /can apply \*\*until 15 January 2027\*\*/, /declare that they want to vote \*\*by 30 December/],
    ["2027-02-01T12:00:00Z", /the INE rejects later requests/, /can apply \*\*until|by 30 December 2026\*\*/],
  ];
  for (const [at, must, mustNot] of cases) {
    const body = render(VOTING.editions.en.blocks, at);
    const first = body[0];
    assert.ok(first?.type === "paragraph" && first.lead, at);
    if (first?.type !== "paragraph") continue;
    assert.match(first.text, /^Spain's next election is the \*\*local \(municipal\) elections on Sunday 23 May 2027\*\*/);
    assert.match(first.text, must, at);
    if (mustNot) assert.doesNotMatch(first.text, mustNot, at);
    const toc = tableOfContents(body).map((h) => h.text);
    assert.equal(toc[0], "Who can vote on 23 May 2027, and how to get on the roll", `${at}: the 2027 section first`);
    assert.ok(toc.includes("2026 Spain general election dates: the full calendar"), `${at}: the 29N calendar kept`);
  }
  const { seoTitle, seoDescription, title } = VOTING.editions.en;
  assert.ok(seoTitle.length <= 60 && seoDescription.length <= 155 && /23 May 2027/.test(title));
});

test("how-to-vote ca/es: body only; the 2027 section follows 'next elections', the 29N lead is unchanged", () => {
  for (const locale of ["ca", "es"] as Locale[]) {
    const body = render(VOTING.editions[locale].blocks, "2026-12-10T12:00:00Z");
    const toc = tableOfContents(body).map((h) => h.text);
    assert.match(toc[1] ?? "", /23 de (maig|mayo) de 2027/, `${locale}: ${toc.slice(0, 3).join(" | ")}`);
    const text = bodyToPlainText(body);
    assert.match(text, /Bolívia|Bolivia/);
    assert.doesNotMatch(text, /Nova Zelanda.{0,40}anys|Nueva Zelanda.{0,40}años/, "no residence requirement printed for New Zealand");
  }
  const after = bodyToPlainText(render(VOTING.editions.es.blocks, "2027-01-20T12:00:00Z"));
  assert.match(after, /30 de diciembre de 2026 \(ya ha pasado\)/);
  assert.match(after, /Del 1 de diciembre de 2026 al 15 de enero de 2027 \(ya ha pasado\)/);
});

test("metro ES/CA/EN: in December the Christmas section comes right after today's answer, with TMB's questions", () => {
  for (const locale of LOCALES) {
    const body = render(HOURS.editions[locale].blocks, "2026-12-10T12:00:00Z");
    const tonight = body.findIndex((b) => b.type === "metroTonight");
    const xmas = body.findIndex((b) => b.type === "heading" && /2026-27/.test((b as { text: string }).text));
    const weekly = body.findIndex((b) => b.type === "heading" && /por días|per dies|by day|each day/i.test((b as { text: string }).text));
    assert.equal(tonight, 1, locale);
    assert.equal(xmas, 2, `${locale}: Christmas heading right after today's answer`);
    assert.ok(weekly === -1 || weekly > xmas, locale);
    const questions = body.filter((b) => b.type === "faq").flatMap((b) => (b as { items: { question: string }[] }).items.map((i) => i.question));
    for (const q of christmasMetroFaq(locale)) assert.ok(questions.includes(q.question), `${locale}: ${q.question}`);
    // Out of the window the page reads as before: no Christmas section, no Christmas questions.
    const later = render(HOURS.editions[locale].blocks, "2027-01-10T12:00:00Z");
    assert.ok(!later.some((b) => b.type === "heading" && /2026-27/.test((b as { text: string }).text)), locale);
    assert.equal(later.filter((b) => b.type === "faq").length, 1, locale);
  }
  assert.match(christmasMetroFaq("es")[0]!.answer, /^Viernes 25 de diciembre: el metro circula de 5:00 a 2:00 de la madrugada, según el aviso de TMB del 4 de diciembre de 2026\.$/);
});

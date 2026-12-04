import assert from "node:assert/strict";
import { test } from "node:test";

import { PROGRAMME_2026_27 } from "../src/lib/content/batch02/festive.ts";
import { REIS, FIRA_DE_REIS, buildReisBody } from "../src/lib/content/batch02/reis.ts";
import { BODY_ONLY_FAIRS, townDescription, townH1, townLead, townTitle } from "../src/lib/programmatic/christmas-fairs/copy.ts";
import { townBySlug } from "../src/lib/programmatic/christmas-fairs/data.ts";
import { fairRows } from "../src/lib/programmatic/christmas-fairs/facts.ts";
import { factsContextFor, townFaqFor } from "../src/lib/programmatic/christmas-fairs/page-facts.ts";
import { townPath, type FairsLocale } from "../src/lib/programmatic/christmas-fairs/paths.ts";
import { christmasFairEvents } from "../src/lib/programmatic/christmas-fairs/structured.ts";

/*
 * Worker 46A (4 Dec 2026): Barcelona's Fira de Reis (Fira de Sant Tomàs i Reis a la Gran Via, 16 Dec 2026 -
 * 6 Jan 2027, every day 11:00-21:00, over 170 stalls, free; barcelona.cat read 4 Dec at 20:38 CET) on the
 * Barcelona fair pages, from the shared City Council data (festive.ts PROGRAMME_2026_27.firaReis), and the
 * Three Kings guide's "Fira de Reis" line on this season's dates instead of the 2025-26 ones.
 */

const LOCALES: readonly FairsLocale[] = ["ca", "es", "en"];
const ID = "org:barcelona-fira-de-reis";
const bcn = () => townBySlug("barcelona")!;
const reis = () => bcn().fairs.find((f) => f.id === ID)!;

test("46A: the Fira de Reis is a Barcelona fair, read from the shared City Council data", () => {
  const f = reis();
  const shared = PROGRAMME_2026_27.firaReis;
  assert.equal(`${f.start}..${f.end}`, `${shared.from}..${shared.to}`);
  assert.equal(`${f.start}..${f.end}`, "2026-12-16..2027-01-06");
  assert.equal(f.place, shared.place.ca);
  assert.deepEqual(f.hours, shared.hours);
  assert.equal(f.checked?.url, shared.activityUrl);
  assert.match(shared.activityUrl, /^https:\/\/www\.barcelona\.cat\/nadal\/ca\/activitats\//);
  assert.match(f.checked!.quote, /Des de 16\/12\/2026 al 06\/01\/2027.*d'11\.00 h a 21\.00 h/);
  assert.equal(f.details?.free, true);
  assert.equal(f.details?.times, undefined, "the council says it stays until the early hours of 6 Jan: dates only");
  const rows = fairRows(f, factsContextFor(bcn()), "ca");
  assert.match(rows.find((r) => r.key === "stalls")!.value, /^Més de 170/);
});

test("46A: Event JSON-LD for the Fira de Reis follows the lot 34 rules (confirmed, future, official, dates only)", () => {
  const events = christmasFairEvents([reis()], townPath("es", "barcelona"), "es", { today: "2026-12-04" }) as Record<string, unknown>[];
  assert.equal(events.length, 1);
  const e = events[0]!;
  assert.equal(e.name, "Fira de Reis");
  assert.equal(e.startDate, "2026-12-16");
  assert.equal(e.endDate, "2027-01-06");
  assert.equal(e.isAccessibleForFree, true);
  assert.equal(e.url, PROGRAMME_2026_27.firaReis.organisersUrl);
  assert.match((e.organizer as { name: string }).name, /Associació de Firaires de la Fira de Sant Tomàs/);
  assert.ok(String(e.description).length <= 85);
  // Gone the day after it ends.
  assert.equal(christmasFairEvents([reis()], townPath("es", "barcelona"), "es", { today: "2027-01-07" }).length, 0);
});

test("46A: its own FAQ question, the Spanish one by its Spanish name", () => {
  const want: Record<FairsLocale, RegExp> = {
    ca: /^Quan és la Fira de Reis de Barcelona el 2026\?$/,
    es: /^¿Cuándo es la Feria de Reyes de Barcelona en 2026\?$/,
    en: /^When is the Fira de Reis in Barcelona in 2026\?$/,
  };
  const days: Record<FairsLocale, RegExp> = {
    ca: /Del dimecres 16 de desembre de 2026 al dimecres 6 de gener de 2027 \(Gran Via, entre Rocafort i Muntaner\)/,
    es: /Del miércoles 16 de diciembre de 2026 al miércoles 6 de enero de 2027/,
    en: /Wednesday 16 December 2026 to Wednesday 6 January 2027/,
  };
  for (const locale of LOCALES) {
    const item = townFaqFor(bcn(), locale).find((i) => want[locale].test(i.question));
    assert.ok(item, locale);
    assert.match(item.answer, days[locale], locale);
    assert.match(item.answer, /11 a 21 h|11:00 to 21:00/, locale);
  }
});

test("46A: body only while the page's snippet and lead are in their 28-day window (BLOCAT to 26 Dec)", () => {
  for (const locale of LOCALES) {
    for (const today of [undefined, "2026-12-10", "2026-12-24"]) {
      for (const text of [townTitle(bcn(), locale, today), townDescription(bcn(), locale, today), townH1(bcn(), locale)]) {
        assert.ok(!/Reis|Reyes/.test(text), `${locale} ${today}: ${text}`);
      }
    }
    assert.ok(!/Reis|Reyes/.test(townLead({ ...bcn(), comarcaName: "Barcelonès" }, locale, "2026-12-04")), locale);
  }
});

test("46A date guard: the Fira de Reis body-only hold ends when the Barcelona window opens", () => {
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
  const until = BODY_ONLY_FAIRS[ID];
  if (!until) return;
  assert.ok(
    today < until,
    `On ${today} the Barcelona fair pages' 28-day window is open (since ${until}): remove ${ID} from BODY_ONLY_FAIRS (copy.ts) so the lead and the all-fairs description name the Fira de Reis, log it in docs/SEO_EXPERIMENTS.md, and publish the christmas group.`,
  );
});

test("46A: the Three Kings guide gives the 2026-27 Fira de Reis from the shared data, not last season's", () => {
  assert.equal(FIRA_DE_REIS, PROGRAMME_2026_27.firaReis);
  const want: Record<FairsLocale, RegExp> = {
    ca: /Fira de Reis\]\(https:\/\/www\.barcelona\.cat\/nadal\/ca\/activitats\/[^)]+\) omple de parades la Gran Via, entre Rocafort i Muntaner: del dimecres 16 de desembre al dimecres 6 de gener, cada dia, d'11 a 21 h/,
    es: /Gran Via, entre Rocafort y Muntaner: del miércoles 16 de diciembre al miércoles 6 de enero, todos los días, de 11 a 21 h/,
    en: /Gran Via, between Rocafort and Muntaner: from Wednesday 16 December to Wednesday 6 January, daily, 11:00 to 21:00/,
  };
  for (const locale of LOCALES) {
    const text = JSON.stringify(buildReisBody(locale));
    assert.match(text, want[locale], locale);
    assert.ok(text.includes(`(${townPath(locale, "barcelona")})`), `${locale}: links the fair page`);
    assert.ok(!/18 de desembre|18 de diciembre|18 December/.test(text), `${locale}: no 2025-26 dates`);
    assert.ok(!/2026-27 encara no|2026-27 aún no|2026-27 dates are not out/.test(text), locale);
  }
  assert.ok(REIS.sources?.some((s) => s.url === PROGRAMME_2026_27.firaReis.activityUrl));
});

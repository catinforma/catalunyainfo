import assert from "node:assert/strict";
import { test } from "node:test";

import { LIGHTS_TOWNS } from "../src/lib/content/batch02/christmas-lights-towns.ts";
import { townTitle } from "../src/lib/programmatic/christmas-fairs/copy.ts";
import { hasEnglish, lastChecked, townBySlug, towns } from "../src/lib/programmatic/christmas-fairs/data.ts";
import { lightsFor, lightsLine } from "../src/lib/programmatic/christmas-fairs/lights.ts";
import { FEATURED_FAIRS, bodyFairs, faqNode, townFaqFor } from "../src/lib/programmatic/christmas-fairs/page-facts.ts";
import { FAIRS_LOCALES, type FairsLocale } from "../src/lib/programmatic/christmas-fairs/paths.ts";

/**
 * 28 Nov 2026 (worker 11A, docs/SEO_EXPERIMENTS.md "2026-11-28 — Santa Llúcia, Girona and Sabadell"):
 * rising queries "fira santa llucia barcelona 2026", "encesa llums girona 2026", "encendido luces sabadell 2026"
 * land on the fair town pages. The pages now answer them in the body; titles, descriptions, H1s and leads are
 * untouched (Barcelona's snippet hold runs to 1 Dec; Girona's and Sabadell's titles are under 28 days old).
 */

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
const BAD = /undefined|\bnull\b|NaN|\[object|\{|\}/;

test("Barcelona: Santa Llúcia leads the body and has its own FAQ question, with the organiser-confirmed hours", () => {
  const bcn = townBySlug("barcelona")!;
  assert.equal(bodyFairs(bcn)[0]!.id, "agenda:2026110300020");
  assert.equal(bodyFairs(bcn).length, bcn.fairs.length);
  const q: Record<FairsLocale, RegExp> = {
    ca: /^Quan és la Fira de Santa Llúcia de Barcelona el 2026\?$/,
    es: /^¿Cuándo es la Fira de Santa Llúcia de Barcelona en 2026\?$/, // the name people search, as the es dates answer lists it
    en: /^When is the Fira de Santa Llúcia in Barcelona in 2026\?$/,
  };
  const days: Record<FairsLocale, RegExp> = {
    ca: /Del divendres 27 de novembre al dimecres 23 de desembre de 2026 \(Avinguda de la Catedral\)/,
    es: /Del viernes 27 de noviembre al miércoles 23 de diciembre de 2026 \(Avinguda de la Catedral\)/,
    en: /Friday 27 November to Wednesday 23 December 2026 \(Avinguda de la Catedral\)/,
  };
  const hours: Record<FairsLocale, RegExp> = { ca: /Cada dia, de 10 a 21 h/, es: /Todos los días, de 10 a 21 h/, en: /Daily, 10:00 to 21:00/ };
  for (const locale of FAIRS_LOCALES) {
    const faq = townFaqFor(bcn, locale);
    assert.match(faq[0]!.question, q[locale], locale);
    assert.match(faq[0]!.answer, days[locale], locale);
    assert.match(faq[0]!.answer, hours[locale], locale);
    // 3 Dec 2026 (lot 35A): the Agenda Cultural entry re-read, unchanged; its read date moves.
    assert.match(faq[0]!.answer, /3 (de )?(desembre|diciembre|December) (de )?2026/, `${locale}: read date`);
    // 4 Dec 2026 (worker 46A): the Fira de Reis's own question second (page-facts.ts NAMED_FAQ_FAIRS);
    // the generic dates question follows and lists Santa Llúcia first.
    assert.match(faq[1]!.question, /Fira de Reis|Feria de Reyes/, locale);
    assert.match(faq[2]!.answer, /^(Fira de Santa Llúcia|Feria de Santa Llúcia)/, locale);
    // Barcelona has no lights row here (its switch-on lives on the lights guide).
    assert.ok(!faq.some((i) => /llums|luces|lights/i.test(i.question)), locale);
    assert.equal(lightsLine(bcn, locale), null);
  }
  // Title and description stay as the 3 Nov measurement holds them.
  assert.equal(townTitle(bcn, "ca"), "Fira de Santa Llúcia de Barcelona 2026: dates i lloc");
  assert.equal(townTitle(bcn, "es"), "Feria de Santa Llúcia de Barcelona 2026: fechas y lugar");
});

// 28 Nov 2026 (worker 11E): the lights row was re-read with the whole table after the 27 Nov switch-ons; 29 Nov 2026 (worker 15A): again after the 28 Nov ones, so its read date is 29 Nov.
test("Girona: the lights switch-on on the fair page, no time because the council gives none, past tense after the read", () => {
  const girona = townBySlug("girona")!;
  assert.equal(lastChecked(girona), "2026-11-28");
  const line = { ca: lightsLine(girona, "ca")!, es: lightsLine(girona, "es")!, en: lightsLine(girona, "en")! };
  assert.match(line.ca, /^\*\*Encesa de llums de Nadal 2026 de Girona:\*\* Divendres 27 de novembre de 2026 \(plaça de Catalunya\)\. L'Ajuntament no n'ha publicat l'hora\. Font: Ajuntament de Girona, llegit el 29 de novembre de 2026\./);
  assert.match(line.es, /Viernes 27 de noviembre de 2026 \(plaça de Catalunya\)\. El Ayuntamiento no ha publicado la hora\. Fuente: Ayuntamiento de Girona/);
  assert.match(line.en, /Friday 27 November 2026 \(Plaça de Catalunya\)\. The council has not published a time\. Source: Girona City Council, read on 29 November 2026\./);
  assert.match(line.ca, /\]\(\/ca\/guies\/encesa-llums-nadal-barcelona\/\)\.$/);
  const faq = townFaqFor(girona, "ca");
  assert.equal(faq.at(-1)!.question, "Quan va ser l'encesa de llums de Nadal de Girona el 2026?");
  assert.equal(townFaqFor(girona, "es").at(-1)!.question, "¿Cuándo fue el encendido de luces de Navidad en Girona en 2026?");
  assert.equal(townFaqFor(girona, "en").at(-1)!.question, "When were the Christmas lights switched on in Girona in 2026?");
  // The dead traffic notice is no longer the row's source.
  assert.equal(lightsFor(girona)!.slot.url, "https://web.girona.cat/nadal");
});

test("Sabadell: place, lights at 18 h with the other three points, in ca/es/en", () => {
  const sabadell = townBySlug("sabadell")!;
  const fair = sabadell.fairs[0]!;
  assert.equal(fair.place, "Plaça del Doctor Robert");
  assert.match(fair.checked!.quote, /plaça del Dr\. Robert/);
  assert.match(lightsLine(sabadell, "ca")!, /Divendres 27 de novembre de 2026 a les 18 h \(passeig de la Plaça Major\); el mateix dia, a les 19 h .* l.Eix Macià/);
  assert.match(lightsLine(sabadell, "es")!, /Viernes 27 de noviembre de 2026 a las 18 h \(passeig de la Plaça Major\); el mismo día, a las 19 h/);
  assert.match(lightsLine(sabadell, "en")!, /Friday 27 November 2026 at 18:00 \(Passeig de la Plaça Major\); the same day at 19:00/);
  for (const locale of ["ca", "es"] as const) {
    const faq = townFaqFor(sabadell, locale);
    assert.ok(faq.some((i) => i.question.includes("Sabadell") && /llums|luces/.test(i.question)), locale);
    assert.ok(faq.some((i) => /Doctor Robert/.test(i.answer)), `${locale}: the place question`);
  }
});

test("lights line and FAQ: every fair page whose town has a 2026 switch-on, clean text, same strings in the JSON-LD", () => {
  let n = 0;
  for (const town of towns()) {
    for (const locale of FAIRS_LOCALES.filter((l) => l !== "en" || hasEnglish(town))) {
      const line = lightsLine(town, locale);
      if (!lightsFor(town)) {
        assert.equal(line, null);
        continue;
      }
      n++;
      assert.ok(line && !BAD.test(line.replace(/\[[^\]]+\]\([^)]+\)/g, "")), `${town.slug}/${locale}: ${line}`);
      assert.match(line!, /2026/);
      const items = townFaqFor(town, locale);
      const node = faqNode(items) as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] } | null;
      if (items.length > 0) assert.deepEqual(node!.mainEntity.map((m) => m.name), items.map((i) => i.question));
    }
  }
  assert.ok(n >= 10, `${n} pages with a lights line`);
  // Every council row the fair pages print is on the council's own host.
  for (const t of LIGHTS_TOWNS) if (t.y2026) assert.match(new URL(t.y2026.url).hostname, t.hosts, t.key);
});

/**
 * Date guards. Sabadell's council pages still disagree on the square (one paragraph says Sant Roc): re-read by
 * 8 Dec (the fair runs to 22 Dec), then move REREAD_BY. FEATURED_FAIRS must go when Santa Llúcia ends (23 Dec).
 * 1 Dec 2026 (worker 23B): re-read, both mentions unchanged (Dr. Robert first sentence, Sant Roc third paragraph);
 * next look a week later, still before the fair ends.
 * 2 Dec 2026 (worker 28C): read again early, unchanged; the date stays (one more look before the last week of the fair).
 */
const SABADELL_REREAD_BY = "2026-12-15";
test("date guard: Sabadell's place re-read by 15 Dec; Santa Llúcia featured only while it runs", () => {
  assert.ok(today() <= SABADELL_REREAD_BY, "re-read web.sabadell.cat/nadal/fira-de-santa-llucia (Sant Roc vs Doctor Robert), then move SABADELL_REREAD_BY");
  for (const [ine, id] of Object.entries(FEATURED_FAIRS)) {
    const town = towns().find((t) => t.ine === ine)!;
    const fair = town.fairs.find((f) => f.id === id);
    assert.ok(fair, `${ine}: featured fair ${id} is on the page`);
    assert.ok(today() <= fair!.end, `${ine}: ${id} ended on ${fair!.end}; remove it from FEATURED_FAIRS`);
  }
});

import assert from "node:assert/strict";
import { test } from "node:test";

import { bodyToPlainText } from "../src/lib/content/blocks.ts";
import { ANNOUNCED_2026 } from "../src/lib/content/batch02/festive.ts";
import { ANNOUNCED_2027, BARCELONA_2026, BARCELONA_HOSTS, BARCELONA_PROGRAMME_DUE, PARADE_DAY, REIS, REIS_AS_OF, REIS_TOP3_BCN_CHECKED, TOWNS, allTowns, paradeProblems, reisSeoTitle, townStopsLine } from "../src/lib/content/batch02/reis.ts";
import { REIS_REREAD_BY, REIS_TOWNS, REIS_TOWNS_AS_OF } from "../src/lib/content/batch02/reis-towns.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";

/**
 * 4 Dec 2026 re-read (worker 40B): Badalona (route map with passing times),
 * Tarragona (season magazine) and Figueres (Christmas programme) have
 * published their 2027 parade on their own sites; Lleida and L'Hospitalet
 * have not (yearless pages that cannot be dated), so they stay empty.
 */

const body = (locale: Locale) => bodyToPlainText(REIS.editions[locale].blocks);
const json = (locale: Locale) => JSON.stringify(REIS.editions[locale].blocks);
const faq = (locale: Locale) =>
  (REIS.editions[locale].blocks.find((b) => b.type === "faq") as unknown as { items: { question: string; answer: string }[] }).items;

test("4 Dec 2026: seven towns print a 2027 time, each from its council's own site", () => {
  const confirmed = allTowns().filter((t) => t.slot).map((t) => t.name).sort();
  assert.deepEqual(confirmed, ["Badalona", "Figueres", "Granollers", "Reus", "Sabadell", "Tarragona", "Vic"]);
  for (const t of allTowns().filter((x) => x.slot)) {
    assert.deepEqual(paradeProblems(t.slot!, t.hosts), [], t.name);
    assert.equal(t.slot!.date, PARADE_DAY, t.name);
    assert.ok(t.slot!.read <= REIS_AS_OF && t.slot!.read <= REIS_TOWNS_AS_OF, `${t.name}: read after the page's check date`);
  }
  // Not dated by their councils: no 2027 slot.
  assert.equal(ANNOUNCED_2027.towns.lleida, null, "Lleida's yearless Festes page: its 2025 archive prints the same weekday");
  assert.equal(REIS_TOWNS.find((t) => t.key === "hospitalet")!.y2027, null, "L'Hospitalet's microsite text is last season's");
});

test("Badalona 2027: new route, passing times from the council's map, printed in ca, es and en", () => {
  const b = ANNOUNCED_2027.towns.badalona!;
  assert.equal(b.time, "18:00");
  assert.equal(b.endTime, "20:45");
  assert.equal(b.stops![0]!.time, b.time, "the first stop is the start");
  assert.equal(b.stops!.at(-1)!.time, b.endTime, "the last stop is the end");
  assert.match(b.url, /^https:\/\/www\.badalona\.cat\//);
  const words = { ca: "Horari de pas aproximat", es: "Horario de paso aproximado", en: "Approximate passing times" } as const;
  for (const locale of LOCALES) {
    const line = townStopsLine(b, locale);
    assert.ok(line.includes(words[locale]) && line.includes("19:30") && !line.includes("20:45"), `${locale}: the middle stops only`);
    assert.ok(body(locale).includes(line.trim()), `${locale}: the passing times are on the page`);
    assert.ok(json(locale).includes(`](${b.url})`), `${locale}: the council page is linked`);
    assert.ok(body(locale).includes("Pont del Petroli"), `${locale}: the arrival and welcome`);
  }
  // A town without passing times gets no line.
  assert.equal(townStopsLine(ANNOUNCED_2027.towns.sabadell!, "ca"), "");
});

test("Tarragona 2027: the arrival FAQ gives this year's times once the council has published them", () => {
  const t = ANNOUNCED_2027.towns.tarragona!;
  assert.equal(t.time, "19:00");
  assert.equal(t.arrival?.time, "18:15");
  assert.match(t.url, /^https:\/\/www\.tarragona\.cat\//);
  const q = { ca: "A quina hora arriben els Reis a Tarragona i a Lleida?", es: "¿A qué hora llegan los Reyes a Tarragona y a Lleida?", en: "What time do the Kings arrive in Tarragona and Lleida?" } as const;
  const stale = { ca: "Els horaris del 2027 encara no s'han publicat", es: "Los horarios de 2027 aún no se han publicado", en: "The 2027 times are not out yet" } as const;
  for (const locale of LOCALES) {
    const a = faq(locale).find((i) => i.question === q[locale])!.answer;
    assert.ok(a.includes("18:15") && a.includes("19:00"), `${locale}: Tarragona 2027`);
    assert.ok(!a.includes(stale[locale]), `${locale}: no "not out yet" for both towns`);
  }
  assert.ok(TOWNS.some((x) => x.key === "tarragona"));
});

test("Figueres 2027: the council's 2026-2027 programme, 19:00, linked", () => {
  const f = REIS_TOWNS.find((t) => t.key === "figueres")!.y2027!;
  assert.equal(f.time, "19:00");
  assert.match(f.url, /^https:\/\/www\.figueres\.cat\/.*2026-2027.*\.pdf$/);
  for (const locale of LOCALES) assert.ok(json(locale).includes(`](${f.url})`), `${locale}: the programme is linked`);
});

test("date guard: the towns are re-read again from 15, 22 and 29 December 2026", () => {
  for (const day of ["2026-12-15", "2026-12-22", "2026-12-29"]) assert.ok((REIS_REREAD_BY as readonly string[]).includes(day), day);
});

test("Barcelona 2027 (council page, 4 Dec 2026 at 10:57): arrival 16:30, start 18:00, the 2026 stops and times, festive.ts agrees", () => {
  const b = ANNOUNCED_2027.barcelona!;
  assert.ok(b, "filled on 4 Dec 2026");
  assert.deepEqual(paradeProblems(b, BARCELONA_HOSTS), []);
  assert.equal(b.arrival?.time, "16:30");
  assert.equal(b.time, "18:00");
  assert.equal(b.endTime, "21:10");
  // "enguany la Cavalcada repeteix el recorregut de l'any passat": same stops and times as 2026.
  assert.deepEqual(b.stops!.map((x) => [x.time, x.place]), BARCELONA_2026.stops!.map((x) => [x.time, x.place]));
  assert.ok(b.read >= BARCELONA_PROGRAMME_DUE.date && REIS_TOP3_BCN_CHECKED === b.read);
  const fest = ANNOUNCED_2026.cavalcada!;
  assert.equal(fest.date, b.date);
  assert.equal(fest.time, b.time);
  assert.equal(fest.url, b.url);
  const boat = { ca: "pailebot Santa Eulàlia", es: "pailebote Santa Eulàlia", en: "schooner Santa Eulàlia" } as const;
  const notYet = { ca: /Encara no s'han publicat|encara no ho ha publicat/, es: /Aún no se han publicado|aún no lo ha publicado/, en: /Not yet \(|has not published it yet/ } as const;
  for (const locale of LOCALES) {
    assert.equal(REIS.editions[locale].seoTitle, reisSeoTitle(locale, b));
    assert.ok(body(locale).includes(boat[locale]), `${locale}: the boat`);
    assert.ok(body(locale).includes("20:50"), `${locale}: the 2027 timetable`);
    assert.doesNotMatch(faq(locale).map((i) => i.answer).join(" "), notYet[locale], `${locale}: no "not published yet" for Barcelona`);
  }
});

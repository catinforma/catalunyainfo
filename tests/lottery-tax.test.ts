import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { GROSSA_DRAW_DATE, LEVY_EXEMPT, LEVY_RATE, PRIZES as GROSSA_PRIZES, TICKET_PRICE as GROSSA_TICKET } from "../src/lib/content/batch02/grossa.ts";
import { DECIMO_PRICE, NADAL_DRAW_DATE, perDecimo } from "../src/lib/content/batch02/loteria-nadal.ts";
import { calcPath } from "../src/lib/programmatic/calculators/paths.ts";
import { hubBlocks, hubFaq } from "../src/lib/programmatic/gordo/copy.ts";
import { CALC_COPY, LT_LOCALES, PRESET_LABEL, lotteryTaxEditions, money } from "../src/lib/programmatic/lottery-tax/copy.ts";
import { MAX_TICKETS, breakdown, calculate, calculateOk, exemptForStake } from "../src/lib/programmatic/lottery-tax/engine.ts";
import { AMOUNTS_PER_TICKET, SHARE_STAKE, amountsLead, amountsTable, christmasTable, examples, haciendaLine, headline, lotteryTaxFaq, lotteryTaxMeta, lotteryTaxSitemapEntries, presetInput, prizeTable, stakesTable } from "../src/lib/programmatic/lottery-tax/page.ts";
import { DRAWS, EXEMPT_PER_TICKET, MIN_STAKE_FULL_EXEMPTION, PRESETS, QUOTE, RATE, RULES_AS_OF, RULES_UNTIL, SELAE_READ, SOURCES } from "../src/lib/programmatic/lottery-tax/rules.ts";

/**
 * "Premios de lotería: cuánto se queda Hacienda" (lib/programmatic/lottery-tax/):
 * the special levy of Ley 35/2006, DA 33ª, per décimo and per share, the
 * presets against the lottery guides' own figures, the page, and the date
 * from which the rules must be re-read.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const today = () => new Date().toISOString().slice(0, 10);
const total = (input: Parameters<typeof calculate>[0]) => calculateOk(input).total;

/* ------------------------------------------------------------------ rules */

test("the rule is the BOE's: 40,000 € exempt per décimo, 20 %, the 0.50 € stake, shared prizes split by share", () => {
  assert.equal(EXEMPT_PER_TICKET, 40_000);
  assert.equal(RATE, 0.2);
  assert.equal(MIN_STAKE_FULL_EXEMPTION, 0.5);
  assert.match(QUOTE.exempt, /igual o inferior a 40\.000 euros/);
  assert.match(QUOTE.rate, /será el 20 por ciento/);
  assert.match(QUOTE.minStake, /al menos 0,50 euros/);
  assert.match(QUOTE.perTicket, /de forma independiente respecto de cada décimo/);
  assert.match(QUOTE.shared, /se prorrateará entre los cotitulares/);
  assert.match(QUOTE.scope, /entidades de las Comunidades Autónomas/);
  // The AEAT's own example, word for word, is what the engine gives.
  assert.match(QUOTE.example, /retención de 12\.000 € y se percibirían 88\.000 €/);
  assert.deepEqual(total({ prize: 100_000, price: 20, played: 20, tickets: 1 }), { gross: 100_000, exempt: 40_000, base: 60_000, withholding: 12_000, net: 88_000 });
  // The lottery guides apply the same two numbers.
  assert.equal(LEVY_EXEMPT, EXEMPT_PER_TICKET);
  assert.equal(LEVY_RATE, RATE);
});

test("sources: official hosts over https, read on or before the as-of day; SELAE dated on its own read", () => {
  const hosts = new Set(["www.boe.es", "sede.agenciatributaria.gob.es", "www.loteriasyapuestas.es", "dogc.gencat.cat"]);
  for (const [key, s] of Object.entries(SOURCES)) {
    const url = new URL(s.url);
    assert.equal(url.protocol, "https:", key);
    assert.ok(hosts.has(url.host), `${key}: ${url.host}`);
    assert.ok(s.read <= RULES_AS_OF, key);
    if (url.host === "www.loteriasyapuestas.es") assert.equal(s.read, SELAE_READ, key);
    else assert.equal(s.read, RULES_AS_OF, key);
  }
  assert.match(SOURCES.lirpf.url, /BOE-A-2006-20764#datrigesimatercera$/);
});

test(`date guard: the levy and the draws' programmes are re-read before ${RULES_UNTIL}`, () => {
  assert.ok(RULES_AS_OF <= today());
  assert.ok(
    today() < RULES_UNTIL,
    "Lottery prize tax: re-read Ley 35/2006 DA 33ª on boe.es (any 2027 change to the 40,000 € or the 20 %), the AEAT pages in SOURCES, SELAE's 2027 programmes (El Niño 6 Jan 2027, Christmas 2027) and the DOGC for La Grossa; update rules.ts, then move RULES_AS_OF, SELAE_READ and RULES_UNTIL.",
  );
});

/* ----------------------------------------------------------------- engine */

test("one whole décimo: El Gordo 400,000 € pays 72,000 € and leaves 328,000 €; second, third", () => {
  assert.deepEqual(total(presetInput("gordo")), { gross: 400_000, exempt: 40_000, base: 360_000, withholding: 72_000, net: 328_000 });
  assert.deepEqual(total(presetInput("segundo")), { gross: 125_000, exempt: 40_000, base: 85_000, withholding: 17_000, net: 108_000 });
  assert.deepEqual(total(presetInput("tercero")), { gross: 50_000, exempt: 40_000, base: 10_000, withholding: 2_000, net: 48_000 });
  assert.equal(calculateOk(presetInput("gordo")).effectiveRate, 0.18);
});

test("up to 40,000 € per décimo pays nothing: fourth, fifth, pedrea, reintegro, exactly 40,000 €", () => {
  for (const id of ["cuarto", "quinto", "pedrea", "reintegro", "grossa-tercer"] as const) {
    const t = total(presetInput(id));
    assert.equal(t.withholding, 0, id);
    assert.equal(t.net, t.gross, id);
    assert.equal(t.exempt, t.gross, id);
  }
  assert.equal(total({ prize: 40_000, price: 20, played: 20, tickets: 1 }).withholding, 0);
  assert.equal(total({ prize: 40_000.5, price: 20, played: 20, tickets: 1 }).withholding, 0.1);
});

test("shared décimos and participaciones: the prize, the exempt part and the levy split by the same share", () => {
  // 5 € of a 20 € Gordo décimo = a quarter (the lottery guide's example too).
  const q = calculateOk(presetInput("gordo", 5));
  assert.equal(q.share, 0.25);
  assert.deepEqual(q.total, { gross: 100_000, exempt: 10_000, base: 90_000, withholding: 18_000, net: 82_000 });
  // Half a second-prize décimo each.
  assert.deepEqual(total(presetInput("segundo", 10)), { gross: 62_500, exempt: 20_000, base: 42_500, withholding: 8_500, net: 54_000 });
  // The sum of the shares is the whole décimo.
  const shares = [5, 5, 10].map((p) => total(presetInput("gordo", p)));
  assert.equal(shares.reduce((a, b) => a + b.withholding, 0), 72_000);
  // A share of a small prize: still nothing to pay.
  assert.equal(total(presetInput("quinto", 2)).withholding, 0);
  // Odd shares round to the cent.
  assert.deepEqual(total(presetInput("gordo", 3)), { gross: 60_000, exempt: 6_000, base: 54_000, withholding: 10_800, net: 49_200 });
});

test("several décimos: each one keeps its own 40,000 €, so ten décimos (a whole billete) of El Gordo leave 3,280,000 €", () => {
  assert.deepEqual(total(presetInput("gordo", 20, 2)), { gross: 800_000, exempt: 80_000, base: 720_000, withholding: 144_000, net: 656_000 });
  assert.equal(total(presetInput("gordo", 20, 10)).net, 3_280_000);
  const r = calculateOk(presetInput("gordo", 5, 3));
  assert.equal(r.total.net, 3 * r.perTicket.net);
});

test("a stake under 0.50 € keeps only a proportional exempt part (DA 33ª.2)", () => {
  assert.equal(exemptForStake(20), 40_000);
  assert.equal(exemptForStake(0.5), 40_000);
  assert.equal(exemptForStake(0.25), 20_000);
  assert.deepEqual(breakdown(100_000, 0.25, 1), { gross: 100_000, exempt: 20_000, base: 80_000, withholding: 16_000, net: 84_000 });
});

test("invalid input: no prize, no price, no stake, a stake above the price, a bad number of décimos", () => {
  assert.deepEqual(calculate({ prize: 0, price: 20, played: 20, tickets: 1 }), { status: "invalid", reason: "prize" });
  assert.deepEqual(calculate({ prize: 400_000, price: 0, played: 20, tickets: 1 }), { status: "invalid", reason: "price" });
  assert.deepEqual(calculate({ prize: 400_000, price: 20, played: 0, tickets: 1 }), { status: "invalid", reason: "played" });
  assert.deepEqual(calculate({ prize: 400_000, price: 20, played: 25, tickets: 1 }), { status: "invalid", reason: "played-above-price" });
  for (const tickets of [0, 1.5, MAX_TICKETS + 1, Number.NaN]) assert.deepEqual(calculate({ prize: 400_000, price: 20, played: 20, tickets }), { status: "invalid", reason: "tickets" });
  assert.equal(calculate({ prize: Number.POSITIVE_INFINITY, price: 20, played: 20, tickets: 1 }).status, "invalid");
});

/* ---------------------------------------------------------------- presets */

test("presets: Christmas 2026 = the lottery guide's SELAE programme per décimo; La Grossa = DOGC 9640 annex 3", () => {
  const byId = Object.fromEntries(PRESETS.map((p) => [p.id, p.prize]));
  assert.equal(byId.gordo, perDecimo("first"));
  assert.equal(byId.segundo, perDecimo("second"));
  assert.equal(byId.tercero, perDecimo("third"));
  assert.equal(byId.cuarto, perDecimo("fourth"));
  assert.equal(byId.quinto, perDecimo("fifth"));
  assert.equal(byId.pedrea, perDecimo("pedrea"));
  assert.equal(byId.reintegro, perDecimo("reintegro"));
  assert.equal(byId["grossa-primer"], GROSSA_PRIZES.first.five);
  assert.equal(byId["grossa-segon"], GROSSA_PRIZES.second.five);
  assert.equal(byId["grossa-tercer"], GROSSA_PRIZES.third.five);
  // El Niño: "2.000.000 € a la serie", ten décimos per billete.
  assert.equal(byId["nino-primero"], 200_000);
  assert.equal(DRAWS["navidad-2026"].price, DECIMO_PRICE);
  assert.equal(DRAWS["navidad-2026"].date, NADAL_DRAW_DATE);
  assert.equal(DRAWS["grossa-2026"].price, GROSSA_TICKET);
  assert.equal(DRAWS["grossa-2026"].date, GROSSA_DRAW_DATE);
  assert.equal(DRAWS["nino-2027"].date, "2027-01-06");
  // Every preset has a label in each language and sits in the server-rendered table.
  for (const p of PRESETS) for (const l of LT_LOCALES) assert.ok(PRESET_LABEL[p.id][l].trim(), `${p.id} (${l})`);
  assert.equal(prizeTable().length, PRESETS.length);
  // La Grossa's first prize: 200,000 € per 10 € ticket → 32,000 € withheld.
  assert.deepEqual(total(presetInput("grossa-primer")), { gross: 200_000, exempt: 40_000, base: 160_000, withholding: 32_000, net: 168_000 });
});

/* ------------------------------------------------------------------- page */

test("page: titles and descriptions fit the snippet and carry the Gordo figures; three editions with hreflang", () => {
  for (const l of LT_LOCALES) {
    const m = lotteryTaxMeta(l);
    assert.ok(m.title.length <= 60, `${l} title: ${m.title.length}`);
    assert.ok(m.description.length <= 160, `${l} description: ${m.description.length}`);
    assert.ok(m.description.includes(money(328_000, l)) && m.description.includes(money(72_000, l)), l);
    assert.ok(m.h1.length <= 80, `${l} h1: ${m.h1.length}`);
    assert.deepEqual(Object.keys(CALC_COPY[l]).sort(), Object.keys(CALC_COPY.es).sort(), l);
  }
  assert.deepEqual(lotteryTaxEditions(), { ca: "/ca/calculadores/premis-loteria/", es: "/es/calculadoras/premios-loteria/", en: "/en/calculators/spain-lottery-prize-tax/" });
  const entries = lotteryTaxSitemapEntries();
  assert.equal(entries.length, 3);
  for (const e of entries) assert.deepEqual(Object.keys(e.alternates!.languages!).sort(), ["ca", "en", "es", "x-default"]);
  assert.match(read("src/app/sitemap.ts"), /\.\.\.lotteryTaxSitemapEntries\(\)/);
  assert.match(read("src/lib/seo/llms.ts"), /hubs: lotteryTaxEditions\(\)/);
});

test("page: one static route per language, a 404 in the others, server-rendered calculator, FAQ and YMYL pieces", () => {
  const routes = { es: "calculadoras/premios-loteria", ca: "calculadores/premis-loteria", en: "calculators/spain-lottery-prize-tax" } as const;
  for (const l of LT_LOCALES) {
    const file = join("src", "app", "(public)", "[locale]", routes[l], "page.tsx");
    assert.ok(existsSync(join(ROOT, file)), file);
    const src = read(file);
    assert.match(src, new RegExp(`if \\(locale !== "${l}"\\) notFound\\(\\);`));
    assert.match(src, new RegExp(`<LotteryTaxRoute locale="${l}" />`));
    assert.match(src, /^export const dynamicParams = true;$/m);
    assert.match(src, /^export const revalidate = false;$/m);
  }
  const page = read("src/components/programmatic/lottery-tax/LotteryTaxPage.tsx");
  assert.match(page, /<MoreCalculators current="lottery-tax" locale=\{locale\} \/>/);
  assert.match(page, /hubCrumb\(locale\)/);
  assert.match(page, /<LotteryTaxCalculator locale=\{locale\} initial=\{DEFAULT_PRESET\} \/>/);
  // The answer is in the HTML: the prize table and the examples render on the server from the engine.
  assert.match(page, /prizeTable\(\)\.map/);
  assert.match(page, /examples\(\)\.map/);
  // YMYL: the disclaimer, the AEAT link, the rules date, the FAQ schema, the link back to the results hub.
  assert.match(page, /SOURCES\.aeatNotice\.url/);
  assert.match(page, /RULES_AS_OF/);
  assert.match(page, /"@type": "FAQPage"/);
  assert.match(page, /gordoHubPath\(locale\)/);
  const calc = read("src/components/programmatic/lottery-tax/LotteryTaxCalculator.tsx");
  assert.match(calc, /^"use client";/);
  assert.match(calc, /<noscript>/);
  assert.match(calc, /useCalculatorUse\("lottery-tax"/);
  // Worked examples are the documented ones.
  assert.deepEqual(examples().map((e) => e.id), ["one-gordo", "share-5", "half-second", "two-gordo", "third", "grossa", "aeat"]);
  const h = headline();
  assert.equal(h.share5.total.net, 82_000);
});

test("FAQ: ten questions per language, the real queries, every figure from the engine", () => {
  const es = lotteryTaxFaq("es");
  assert.deepEqual(es.map((f) => f.q).slice(0, 3), ["¿Cuánto se queda Hacienda del Gordo?", "¿Cuánto cobra un décimo del Gordo?", "¿Cuánto paga a Hacienda una participación de 5 €?"]);
  // 20 Nov 2026: El Niño (6 Jan), from the nino-primero preset: 200,000 € a décimo, 32,000 € withheld.
  assert.equal(es[7]!.q, "¿Cuánto se queda Hacienda del Niño?");
  assert.match(es[7]!.a, /200\.000 € por décimo de 20 €, paga 32\.000 € y deja 168\.000 €/);
  for (const l of LT_LOCALES) {
    const faq = lotteryTaxFaq(l);
    assert.equal(faq.length, 10, l);
    assert.equal(new Set(faq.map((f) => f.q)).size, 10, l);
    const all = faq.map((f) => f.a).join(" ");
    for (const n of [72_000, 328_000, 82_000, 3_280_000, 656_000, 168_000]) assert.ok(all.includes(money(n, l)), `${l}: ${n}`);
    assert.doesNotMatch(all, /undefined|NaN/, l);
  }
});

/**
 * 26 Nov 2026 (ci-edicio, batch 5C): "cuánto toca por décimo" and "cuánto te toca del Gordo si
 * juegas 4 euros" (GSC 12-25 Nov). By hand: a 4 € share is 1/5 of the 20 € décimo, so 80,000 €
 * gross, 8,000 € exempt (DA 33ª.2 split), 20 % of 72,000 € = 14,400 € withheld, 65,600 € kept.
 */
test("per décimo and by stake: every Christmas prize with its net; a 4 € share of El Gordo keeps 65,600 € (ca/es/en)", () => {
  const rows = new Map(stakesTable().map((r) => [r.played, r.result.total]));
  assert.deepEqual([...rows.keys()], [1, 2, 3, 4, 5, 10, 20]);
  assert.deepEqual(rows.get(4), { gross: 80_000, exempt: 8_000, base: 72_000, withholding: 14_400, net: 65_600 });
  assert.equal(rows.get(1)!.net, 16_400);
  assert.equal(rows.get(2)!.net, 32_800);
  assert.equal(rows.get(10)!.net, 164_000);
  assert.equal(rows.get(5)!.net, headline().share5.total.net);
  assert.equal(rows.get(20)!.net, 328_000);
  const draw = { es: "22 de diciembre de 2026", ca: "22 de desembre de 2026", en: "22 December 2026" } as const;
  for (const l of LT_LOCALES) {
    const faq = lotteryTaxFaq(l);
    const perTicket = faq[8]!.a;
    assert.ok(perTicket.includes(draw[l]), `${l}: draw date`);
    assert.equal(DRAWS["navidad-2026"].date, "2026-12-22");
    for (const n of [400_000, 328_000, 125_000, 108_000, 50_000, 48_000, 20_000, 6_000]) assert.ok(perTicket.includes(money(n, l)), `${l}: ${n}`);
    assert.ok(perTicket.includes(money(100, l)) && perTicket.includes(money(20, l)), `${l}: pedrea and reintegro`);
    const share = faq[9]!.a;
    for (const n of [80_000, 8_000, 14_400, 65_600, 32_800, 164_000]) assert.ok(share.includes(money(n, l)), `${l}: ${n}`);
    assert.match(faq[9]!.q, /4 €|€4/);
  }
  const page = read("src/components/programmatic/lottery-tax/LotteryTaxPage.tsx");
  assert.match(page, /stakesTable\(\)\.map/);
});

test("by amount: 6,000 / 20,000 / 30,000 pay nothing, 50,000 leaves 48,000, 100,000 is the AEAT's 12,000 / 88,000; the lead says it in ca/es/en (25 Nov 2026)", () => {
  const by = Object.fromEntries(amountsTable().map((a) => [a.prize, a.result.total]));
  // By hand: 20 % of what passes 40,000 €.
  assert.deepEqual([by[6_000]!.withholding, by[6_000]!.net], [0, 6_000]);
  assert.deepEqual([by[20_000]!.withholding, by[20_000]!.net], [0, 20_000]);
  assert.deepEqual([by[30_000]!.withholding, by[30_000]!.net], [0, 30_000]);
  assert.deepEqual([by[40_000]!.withholding, by[40_000]!.net], [0, 40_000]);
  assert.deepEqual([by[50_000]!.withholding, by[50_000]!.net], [2_000, 48_000]);
  assert.deepEqual([by[100_000]!.withholding, by[100_000]!.net], [12_000, 88_000]);
  assert.deepEqual([by[200_000]!.withholding, by[200_000]!.net], [32_000, 168_000]);
  for (const l of LT_LOCALES) {
    const lead = amountsLead(l);
    for (const n of [50_000, 2_000, 48_000, 30_000, 6_000]) assert.ok(lead.includes(money(n, l)), `${l}: ${n}`);
  }
  const page = read("src/components/programmatic/lottery-tax/LotteryTaxPage.tsx");
  assert.match(page, /amountsLead\(locale\)/);
  assert.match(page, /amountsTable\(\)\.map/);
  assert.equal((page.match(/"@type": "FAQPage"/g) ?? []).length, 1);
});

test("the Christmas lottery hub links the calculator in ca, es and en, with the net Gordo figure", () => {
  for (const l of LT_LOCALES) {
    const json = JSON.stringify(hubBlocks(l, null));
    assert.ok(json.includes(`](${calcPath("lottery-tax", l)})`), `${l}: the hub does not link the calculator`);
    assert.ok(json.includes(money(328_000, l)), `${l}: the hub does not give the net Gordo`);
    assert.ok(hubFaq(l, null).some((f) => f.answer.includes(money(328_000, l))), l);
  }
  // Province and municipality pages (from the 22 Dec snapshot) point there too.
  const copy = read("src/lib/programmatic/gordo/copy.ts");
  assert.equal((copy.match(/taxCalc\("(ca|es|en)"/g) ?? []).length, 9);
});

/**
 * 3 Dec 2026 (37A, ci-edicio): the answer-first table right after the lead. By hand, 20 % of
 * what passes 40,000 € per décimo; a 5 € share is a quarter of the prize and of the 40,000 €:
 * El Gordo 100,000 − 10,000 → 18,000 withheld, 82,000 kept; second 31,250 − 10,000 → 4,250,
 * 27,000; third 12,500 − 10,000 → 500, 12,000; fourth 5,000 = its 5,000 exempt → nothing.
 */
test("answer table: every Christmas prize per 20 € décimo and per 5 € share, gross / withheld / net (3 Dec 2026)", () => {
  assert.equal(SHARE_STAKE, 5);
  const rows = Object.fromEntries(christmasTable().map((r) => [r.preset.id, [r.decimo.gross, r.decimo.withholding, r.decimo.net, r.share.gross, r.share.withholding, r.share.net]]));
  assert.deepEqual(Object.keys(rows), ["gordo", "segundo", "tercero", "cuarto", "quinto", "pedrea", "reintegro"]);
  assert.deepEqual(rows.gordo, [400_000, 72_000, 328_000, 100_000, 18_000, 82_000]);
  assert.deepEqual(rows.segundo, [125_000, 17_000, 108_000, 31_250, 4_250, 27_000]);
  assert.deepEqual(rows.tercero, [50_000, 2_000, 48_000, 12_500, 500, 12_000]);
  assert.deepEqual(rows.cuarto, [20_000, 0, 20_000, 5_000, 0, 5_000]);
  assert.deepEqual(rows.quinto, [6_000, 0, 6_000, 1_500, 0, 1_500]);
  assert.deepEqual(rows.pedrea, [100, 0, 100, 25, 0, 25]);
  assert.deepEqual(rows.reintegro, [20, 0, 20, 5, 0, 5]);
  // The one-liner: 10,000 € exempt for a 5 € share; a 1 € share wins 20,000 € and still pays 3,600 €.
  for (const l of LT_LOCALES) {
    const line = haciendaLine(l);
    for (const n of [40_000, 10_000, 20_000, 3_600]) assert.ok(line.includes(money(n, l)), `${l}: ${n}`);
    assert.doesNotMatch(line, /undefined|NaN/, l);
  }
  // The AEAT's words, re-read on 3 Dec 2026, and the new amounts searched in GSC.
  assert.match(QUOTE.aeatExempt, /^Estarán exentos los premios cuyo importe íntegro sea igual o inferior a 40\.000 euros\./);
  assert.match(QUOTE.identify, /superiores a 40\.000 € por décimo/);
  const by = Object.fromEntries(amountsTable().map((a) => [a.prize, a.result.total]));
  for (const n of [3_000, 5_000, 25_000]) assert.deepEqual([by[n]!.withholding, by[n]!.net], [0, n]);
  assert.deepEqual([by[60_000]!.withholding, by[60_000]!.net], [4_000, 56_000]);
  assert.deepEqual([by[500_000]!.withholding, by[500_000]!.net], [92_000, 408_000]);
  // The page renders it first: the table and the AEAT quote come before the calculator.
  const page = read("src/components/programmatic/lottery-tax/LotteryTaxPage.tsx");
  const at = (re: RegExp) => page.search(re);
  assert.ok(at(/christmasTable\(\)\.map/) > 0 && at(/christmasTable\(\)\.map/) < at(/<LotteryTaxCalculator /), "the answer table sits before the calculator");
  assert.ok(at(/QUOTE\.aeatExempt/) < at(/<LotteryTaxCalculator /));
  assert.match(page, /<div id="calculadora">/);
});

test(`collect: shops under 2,000 €, BBVA or CaixaBank above, three months (RD 1136/1979); SELAE's 2025 last day re-read before ${RULES_UNTIL}`, () => {
  const page = read("src/components/programmatic/lottery-tax/LotteryTaxPage.tsx");
  assert.match(page, /<h2 id="cobrar">/);
  assert.match(page, /NADAL_URLS\.collect/);
  assert.match(page, /NADAL_URLS\.expiry/);
  assert.match(page, /QUOTE\.identify/);
  for (const t of ["2.000 €", "BBVA o CaixaBank", "tres meses", "23 de marzo de 2026", "23 de març de 2026", "23 March 2026"]) assert.ok(page.includes(t), t);
  // After the 22 Dec draw SELAE gives the 2026 draw's last day: print it instead of 2025's (owner's PC: SELAE answers 403 to the server).
  assert.ok(today() < RULES_UNTIL, "Lottery prize tax page, «Dónde y hasta cuándo se cobra»: replace the 2025 draw's last day (23 Mar 2026) with SELAE's last day for the 22 Dec 2026 draw, and re-read the collect pages.");
});

/**
 * 4 Dec 2026 (42A, top-3 pass before the 22 Dec draw): the by-amount table also answers
 * "10.000", "1 millón" and "100 millones" (GSC 7 Nov-4 Dec). By hand, 20 % of what passes
 * 40,000 €: 1,000,000 → 192,000 withheld, 808,000 kept; 100,000,000 → 19,992,000 withheld,
 * 80,008,000 kept. The section sits right under the calculator, and a jump bar in the
 * header puts the calculator, the amounts and the checker one tap away on a phone.
 */
test("by amount up to 100 million, right under the calculator, and the header jump bar (4 Dec 2026)", () => {
  const by = Object.fromEntries(amountsTable().map((a) => [a.prize, a.result.total]));
  assert.deepEqual([by[10_000]!.withholding, by[10_000]!.net], [0, 10_000]);
  assert.deepEqual([by[1_000_000]!.withholding, by[1_000_000]!.net], [192_000, 808_000]);
  assert.deepEqual([by[100_000_000]!.withholding, by[100_000_000]!.net], [19_992_000, 80_008_000]);
  assert.equal(AMOUNTS_PER_TICKET[AMOUNTS_PER_TICKET.length - 1], 100_000_000, "the jump bar says «100 millones»: keep it the table's last row");
  assert.deepEqual([...AMOUNTS_PER_TICKET], [...AMOUNTS_PER_TICKET].sort((a, b) => a - b), "ascending");
  for (const l of LT_LOCALES) {
    const lead = amountsLead(l);
    for (const n of [19_992_000, 80_008_000]) assert.ok(lead.includes(money(n, l)), `${l}: ${n}`);
    assert.match(lead, /0,50 €|€0\.50/, `${l}: the 0.50 € stake condition of DA 33ª.2`);
  }
  // DA 33ª.1 (BOE re-read 4 Dec 2026): each décimo or bet on its own.
  assert.match(QUOTE.perTicket, /décimo, fracción o cupón de lotería o apuesta premiados/);
  const page = read("src/components/programmatic/lottery-tax/LotteryTaxPage.tsx");
  const at = (s: string) => page.indexOf(s);
  assert.ok(at('<div id="calculadora">') < at('<h2 id="por-importe">'), "amounts after the calculator");
  assert.ok(at('<h2 id="por-importe">') < at('<h2 id="tabla">'), "amounts before the all-draws table");
  assert.ok(at('className="ci-jump ci-measure"') > 0 && at('className="ci-jump ci-measure"') < at("<PageByline"), "the jump bar is in the header");
  for (const href of ['"#calculadora"', '"#por-importe"', "checkPath(locale)", "href: guide"]) assert.ok(page.includes(href), href);
});

/* 4 Dec 2026 (42D): the checker line under the Christmas prize table follows the Madrid day of the render. */
test("42D: checker line before, on and after the 22 Dec 2026 draw (ca/es/en, fixed dates)", async () => {
  const { checkerLine } = await import("../src/lib/programmatic/lottery-tax/page.ts");
  const text = (parts: ReturnType<typeof checkerLine>) => parts.map((p) => (typeof p === "string" ? p : `[${p.label}](${p.link})`)).join("");
  assert.equal(DRAWS["navidad-2026"].date, "2026-12-22");
  // Before: exactly the sentence the page printed until now.
  assert.equal(text(checkerLine("es", "2026-12-21")), "¿Ya tienes el número? El 22 de diciembre, compruébalo en el [comprobador de la Lotería de Navidad](check): te dice qué premio tiene, también la pedrea y el reintegro, y cuánto cobras tras Hacienda.");
  assert.equal(text(checkerLine("ca", "2026-12-04")), "Ja tens el número? El 22 de desembre, comprova'l al [comprovador de la Loteria de Nadal](check): et diu quin premi té, també la pedrea i el reintegrament, i quant en cobres després d'Hisenda.");
  assert.equal(text(checkerLine("en", "2026-12-04")), "Got your number? On 22 December, check it with the [Spanish Christmas Lottery checker](check): it tells you what it wins, pedrea and reintegro included, and what you keep after tax.");
  // Draw day: "today", plus the results hub.
  assert.equal(text(checkerLine("es", "2026-12-22")), "¿Ya tienes el número? Hoy, 22 de diciembre, es el sorteo: compruébalo en el [comprobador de la Lotería de Navidad](check): te dice qué premio tiene, también la pedrea y el reintegro, y cuánto cobras tras Hacienda. Y mira [dónde ha tocado el Gordo](gordo).");
  assert.match(text(checkerLine("ca", "2026-12-22")), /^Ja tens el número\? Avui, 22 de desembre, és el sorteig: comprova'l al \[comprovador de la Loteria de Nadal\]\(check\).* I mira \[on ha tocat la loteria de Nadal\]\(gordo\)\.$/);
  assert.match(text(checkerLine("en", "2026-12-22")), /^Got your number\? The draw is today, 22 December: .* And see \[where El Gordo was sold\]\(gordo\)\.$/);
  // After: past tense, no future "El 22 de diciembre, compruébalo".
  for (const day of ["2026-12-23", "2027-01-05"]) {
    assert.equal(text(checkerLine("es", day)), "El sorteo fue el 22 de diciembre. Comprueba tu número en el [comprobador de la Lotería de Navidad](check): te dice qué premio tiene, también la pedrea y el reintegro, y cuánto cobras tras Hacienda. Y mira [dónde ha tocado el Gordo](gordo).");
    assert.match(text(checkerLine("ca", day)), /^El sorteig va ser el 22 de desembre\. Comprova el teu número al \[comprovador de la Loteria de Nadal\]\(check\).* I mira \[on ha tocat la loteria de Nadal\]\(gordo\)\.$/);
    assert.match(text(checkerLine("en", day)), /^The draw was on 22 December\. Check your number with the \[Spanish Christmas Lottery checker\]\(check\).* And see \[where El Gordo was sold\]\(gordo\)\.$/);
  }
  const page = readFileSync(join(import.meta.dirname, "../src/components/programmatic/lottery-tax/LotteryTaxPage.tsx"), "utf8");
  assert.match(page, /checkerLine\(locale\)\.map/);
  assert.ok(!page.includes("El 22 de diciembre, compruébalo"), "no hard-coded draw-date sentence left");
});

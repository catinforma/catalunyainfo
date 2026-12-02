import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { HUB_COPY, HUB_GROUPS, hubCards, hubCrumb } from "../src/lib/programmatic/calculators/hub.ts";
import {
  CALCULATORS,
  CALCULATORS_ROOT,
  CALCULATOR_IDS,
  CALC_KEYS,
  CALC_LOCALES,
  calcEditions,
  calcPath,
  calculatorSlugs,
  calculatorsHubEditions,
  calculatorsHubPath,
} from "../src/lib/programmatic/calculators/paths.ts";
import { calculatorsHubSitemapEntries } from "../src/lib/programmatic/calculators/sitemap.ts";
import { MENU_PATHS, PRIMARY_ORDER } from "../src/lib/nav/menu.ts";
import { isLowDemandPath } from "../src/lib/seo/low-demand.ts";

/**
 * The calculators hub (/es/calculadoras/, /ca/calculadores/, /en/calculators/)
 * and the registry it lists (lib/programmatic/calculators/paths.ts).
 */

const ROOT = join(import.meta.dirname, "..");
const APP = join(ROOT, "src", "app", "(public)", "[locale]");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

test("registry: every calculator has a unique path per language, under the family root, with its route file", () => {
  const all = CALCULATORS.flatMap((c) => CALC_LOCALES.map((l) => calcPath(c.id, l)));
  assert.equal(new Set(all).size, CALCULATORS.length * 3);
  assert.equal(new Set(CALCULATOR_IDS).size, CALCULATOR_IDS.length);
  for (const id of CALCULATOR_IDS) {
    for (const l of CALC_LOCALES) {
      assert.equal(calcPath(id, l), `/${l}/${CALCULATORS_ROOT[l]}/${calculatorSlugs(id)[l]}/`);
      assert.ok(existsSync(join(APP, CALCULATORS_ROOT[l], calculatorSlugs(id)[l], "page.tsx")), `${id} (${l}): no route file`);
    }
  }
});

test("registry: the live URLs did not move (13 Nov 2026)", () => {
  assert.deepEqual(calcEditions("net-salary"), { ca: "/ca/calculadores/sou-net/", es: "/es/calculadoras/sueldo-neto/", en: "/en/calculators/net-salary-spain/" });
  assert.deepEqual(calcEditions("self-employed"), { ca: "/ca/calculadores/quota-autonoms/", es: "/es/calculadoras/cuota-autonomos/", en: "/en/calculators/spain-self-employed-contributions/" });
  assert.deepEqual(calcEditions("dismissal"), { ca: "/ca/calculadores/indemnitzacio-acomiadament/", es: "/es/calculadoras/indemnizacion-despido/", en: "/en/calculators/severance-pay-spain/" });
  assert.deepEqual(calcEditions("settlement"), { ca: "/ca/calculadores/quitanca-finiquito/", es: "/es/calculadoras/finiquito/", en: "/en/calculators/final-settlement-spain/" });
  assert.deepEqual(calcEditions("unemployment"), { ca: "/ca/calculadores/atur/", es: "/es/calculadoras/paro/", en: "/en/calculators/unemployment-benefit-spain/" });
  assert.deepEqual(calcEditions("unemployment-subsidy"), { ca: "/ca/calculadores/subsidi-atur/", es: "/es/calculadoras/subsidio-desempleo/", en: "/en/calculators/spain-unemployment-subsidy/" });
  assert.deepEqual(calcEditions("sick-leave"), { ca: "/ca/calculadores/baixa-laboral/", es: "/es/calculadoras/baja-laboral/", en: "/en/calculators/sick-leave-pay-spain/" });
  assert.deepEqual(calcEditions("paid-leave"), { ca: "/ca/calculadores/permisos-laborals/", es: "/es/calculadoras/permisos-laborales/", en: "/en/calculators/spain-paid-leave/" });
  assert.deepEqual(calcEditions("rent-update"), { ca: "/ca/calculadores/actualitzar-lloguer/", es: "/es/calculadoras/actualizar-alquiler/", en: "/en/calculators/rent-increase-spain/" });
  assert.deepEqual(calcEditions("smi-2027"), { ca: "/ca/calculadores/salari-minim-2027/", es: "/es/calculadoras/salario-minimo-2027/", en: "/en/calculators/spain-minimum-wage-2027/" });
  assert.deepEqual(calcEditions("ipc"), { ca: "/ca/calculadores/ipc/", es: "/es/calculadoras/ipc/", en: "/en/calculators/spain-inflation-cpi/" });
  assert.deepEqual(calcEditions("treasury-bills"), { ca: "/ca/calculadores/lletres-del-tresor/", es: "/es/calculadoras/letras-del-tesoro/", en: "/en/calculators/spain-treasury-bills/" });
  assert.deepEqual(calcEditions("iprem"), { ca: "/ca/calculadores/iprem/", es: "/es/calculadoras/iprem/", en: "/en/calculators/iprem-spain/" });
  assert.deepEqual(calcEditions("itv"), { ca: "/ca/calculadores/itv/", es: "/es/calculadoras/itv/", en: "/en/calculators/itv-spain/" });
  assert.deepEqual(calcEditions("lottery-tax"), { ca: "/ca/calculadores/premis-loteria/", es: "/es/calculadoras/premios-loteria/", en: "/en/calculators/spain-lottery-prize-tax/" });
  assert.deepEqual(calcEditions("home-purchase-tax"), { ca: "/ca/calculadores/impostos-compra-habitatge/", es: "/es/calculadoras/impuestos-compra-vivienda/", en: "/en/calculators/spain-home-purchase-taxes/" });
  assert.deepEqual(calcEditions("euribor"), { ca: "/ca/calculadores/euribor-avui/", es: "/es/calculadoras/euribor-hoy/", en: "/en/calculators/euribor-today/" });
  assert.deepEqual(calcEditions("mortgage"), { ca: "/ca/calculadores/hipoteca/", es: "/es/calculadoras/hipoteca/", en: "/en/calculators/mortgage-calculator-spain/" });
  assert.deepEqual(calcEditions("average-salary"), { ca: "/ca/calculadores/salari-mitja/", es: "/es/calculadoras/salario-medio/", en: "/en/calculators/average-salary-spain/" });
  assert.deepEqual(calcEditions("zona-tensionada"), { ca: "/ca/calculadores/zona-tensionada/", es: "/es/calculadoras/zona-tensionada/", en: "/en/calculators/spain-rent-control-areas/" });
  assert.deepEqual(calcEditions("bono-social"), { ca: "/ca/calculadores/bo-social-electric/", es: "/es/calculadoras/bono-social-electrico/", en: "/en/calculators/bono-social-electricity-spain/" });
  assert.deepEqual(calcEditions("retirement-age"), { ca: "/ca/calculadores/edat-jubilacio/", es: "/es/calculadoras/edad-jubilacion/", en: "/en/calculators/spain-retirement-age/" });
  assert.deepEqual(calcEditions("widow-pension"), { ca: "/ca/calculadores/pensio-viduitat/", es: "/es/calculadoras/pension-viudedad/", en: "/en/calculators/spain-widows-pension/" });
  assert.deepEqual(calcEditions("non-contributory-pension"), { ca: "/ca/calculadores/pensio-no-contributiva/", es: "/es/calculadoras/pension-no-contributiva/", en: "/en/calculators/spain-non-contributory-pension/" });
  assert.deepEqual(calcEditions("traffic-fines"), { ca: "/ca/calculadores/multes-transit/", es: "/es/calculadoras/multas-trafico/", en: "/en/calculators/traffic-fines-spain/" });
  // 19 Nov 2026.
  assert.deepEqual(calcEditions("inheritance-tax"), { ca: "/ca/calculadores/impost-successions-catalunya/", es: "/es/calculadoras/impuesto-sucesiones-cataluna/", en: "/en/calculators/catalonia-inheritance-tax/" });  assert.deepEqual(calcEditions("inheritance-tax-madrid"), { ca: "/ca/calculadores/impost-successions-madrid/", es: "/es/calculadoras/impuesto-sucesiones-madrid/", en: "/en/calculators/madrid-inheritance-tax/" });
  assert.deepEqual(calcEditions("inheritance-tax-andalucia"), { ca: "/ca/calculadores/impost-successions-andalusia/", es: "/es/calculadoras/impuesto-sucesiones-andalucia/", en: "/en/calculators/andalusia-inheritance-tax/" });
  assert.deepEqual(calcEditions("inheritance-tax-valencia"), { ca: "/ca/calculadores/impost-successions-comunitat-valenciana/", es: "/es/calculadoras/impuesto-sucesiones-comunidad-valenciana/", en: "/en/calculators/valencia-inheritance-tax/" });
  assert.deepEqual(calcEditions("gift-tax-catalonia"), { ca: "/ca/calculadores/impost-donacions-catalunya/", es: "/es/calculadoras/impuesto-donaciones-cataluna/", en: "/en/calculators/catalonia-gift-tax/" });
  assert.deepEqual(calcEditions("gift-tax-madrid"), { ca: "/ca/calculadores/impost-donacions-madrid/", es: "/es/calculadoras/impuesto-donaciones-madrid/", en: "/en/calculators/madrid-gift-tax/" });
  assert.deepEqual(calcEditions("gift-tax-andalucia"), { ca: "/ca/calculadores/impost-donacions-andalusia/", es: "/es/calculadoras/impuesto-donaciones-andalucia/", en: "/en/calculators/andalusia-gift-tax/" });
  assert.deepEqual(calcEditions("gift-tax-valencia"), { ca: "/ca/calculadores/impost-donacions-comunitat-valenciana/", es: "/es/calculadoras/impuesto-donaciones-comunidad-valenciana/", en: "/en/calculators/valencia-gift-tax/" });
  assert.deepEqual(calcEditions("inheritance-tax-by-region"), { ca: "/ca/calculadores/impost-successions-per-comunitat/", es: "/es/calculadoras/impuesto-sucesiones-por-comunidad/", en: "/en/calculators/spain-inheritance-tax-by-region/" });
  assert.deepEqual(calcEditions("home-purchase-costs"), { ca: "/ca/calculadores/despeses-compravenda-habitatge/", es: "/es/calculadoras/gastos-compraventa-vivienda/", en: "/en/calculators/spain-home-buying-costs/" });
});

test("hub: the housing group holds the rent, zona tensionada, mortgage, Euribor, home-purchase tax, home-buying costs, plusvalía and municipal-tax tools", () => {
  // 2 Dec 2026: the IBI and road tax pages of 50 towns (lib/programmatic/local-taxes), after the plusvalía.
  assert.deepEqual(HUB_GROUPS.find((g) => g.id === "housing")?.cards.map((c) => c.key), ["rent-update", "zona-tensionada", "mortgage", "euribor", "home-purchase-tax", "home-purchase-costs", "plusvalia", "local-taxes"]);
  // 19 Nov 2026.
  assert.deepEqual(calcEditions("plusvalia"), { ca: "/ca/calculadores/plusvalua-municipal/", es: "/es/calculadoras/plusvalia-municipal/", en: "/en/calculators/spain-plusvalia-tax/" });
});

test("hub: the taxes group is 'inheritance and gift tax by community', Catalonia first, with a one-line intro in every language", () => {
  const taxes = HUB_GROUPS.find((g) => g.id === "taxes")!;
  assert.deepEqual(taxes.cards.map((c) => c.key), [
    "inheritance-tax-by-region",
    "inheritance-tax", "inheritance-tax-madrid", "inheritance-tax-andalucia", "inheritance-tax-valencia",
    "gift-tax-catalonia", "gift-tax-madrid", "gift-tax-andalucia", "gift-tax-valencia",
  ]);
  assert.equal(taxes.title.es, "Impuesto de sucesiones y donaciones por comunidad");
  for (const l of CALC_LOCALES) assert.match(taxes.intro![l], /cinc anys|cinco años|five years/);
  for (const l of CALC_LOCALES) assert.match(taxes.intro![l], /donació|donación|gift/);
  assert.deepEqual(taxes.cards.map((c) => c.scope), ["spain", "catalonia", "madrid", "andalucia", "valencia", "catalonia", "madrid", "andalucia", "valencia"]);
  // 19 Nov 2026: the comparison of the 21 territories opens the group, and the intro says so.
  for (const l of CALC_LOCALES) assert.match(taxes.intro![l], /21 territoris|21 territorios|21 territories/);
  assert.match(read("src/components/programmatic/calculators/CalculatorsHub.tsx"), /group\.intro \? <p/);
});

test("hub: lists every calculator of the registry exactly once, linking its own editions", () => {
  const cards = hubCards().filter((c) => c.calculator);
  assert.deepEqual(cards.map((c) => c.key).sort(), [...CALCULATOR_IDS].sort());
  for (const card of cards) assert.deepEqual(card.href, calcEditions(card.key as (typeof CALCULATOR_IDS)[number]), card.key);
  const keys = hubCards().map((c) => c.key);
  assert.equal(new Set(keys).size, keys.length, "a card appears twice");
});

test("hub: the nine groups, each card complete in ca, es and en, linking indexable pages", () => {
  assert.deepEqual(HUB_GROUPS.map((g) => g.id), ["work", "housing", "taxes", "official", "lottery", "vehicle", "holidays", "energy", "live"]);
  // Energy at home: the bono social checker (lib/programmatic/bono-social), right before the live group (PVPC, butane).
  assert.deepEqual(HUB_GROUPS.find((g) => g.id === "energy")?.cards.map((c) => c.key), ["bono-social"]);
  // The lottery group: the prize tax calculator (lib/programmatic/lottery-tax), then the number checker (lib/programmatic/lottery-check).
  assert.deepEqual(HUB_GROUPS.find((g) => g.id === "lottery")?.cards.map((c) => c.key), ["lottery-tax", "lottery-check"]);
  // The official-figures group: the SMI, the IPREM, the INE average salary, the CPI and the Letras del Tesoro reference pages.
  assert.deepEqual(HUB_GROUPS.find((g) => g.id === "official")?.cards.map((c) => c.key), ["smi-2027", "iprem", "average-salary", "ipc", "treasury-bills"]);
  // The vehicles group: the ITV calculator (lib/programmatic/itv) and the traffic-fines deadlines (lib/programmatic/traffic-fines).
  assert.deepEqual(HUB_GROUPS.find((g) => g.id === "vehicle")?.cards.map((c) => c.key), ["itv", "traffic-fines"]);
  for (const g of HUB_GROUPS) {
    assert.ok(g.cards.length > 0, g.id);
    for (const l of CALC_LOCALES) assert.ok(g.title[l].trim(), `${g.id} (${l})`);
  }
  for (const card of hubCards()) {
    for (const l of CALC_LOCALES) {
      for (const field of [card.title, card.answers, card.basis]) assert.ok(field[l].trim().length > 0, `${card.key} (${l})`);
      const href = card.href[l];
      const lang = card.hrefLang?.[l] ?? l;
      assert.ok(href.startsWith(`/${lang}/`) && href.endsWith("/"), `${card.key} (${l}): ${href}`);
      assert.ok(!isLowDemandPath(href), `${card.key} (${l}): ${href} is noindex`);
    }
  }
  // The electricity price tool (lib/programmatic/pvpc) opens the live-data group.
  assert.equal(HUB_GROUPS.find((g) => g.id === "live")?.cards[0]?.key, "pvpc");
});

test("hub: one static route per language, a 404 in the others, never dynamicParams = false", () => {
  for (const l of CALC_LOCALES) {
    assert.equal(calculatorsHubPath(l), `/${l}/${CALCULATORS_ROOT[l]}/`);
    const src = readFileSync(join(APP, CALCULATORS_ROOT[l], "page.tsx"), "utf8");
    assert.match(src, new RegExp(`if \\(locale !== "${l}"\\) notFound\\(\\);`));
    assert.match(src, new RegExp(`<CalculatorsHubRoute locale="${l}" />`));
    assert.match(src, /^export const dynamicParams = true;$/m);
    assert.match(src, /^export const revalidate = false;$/m);
  }
});

test("hub: titles and descriptions fit the snippet, in every language", () => {
  for (const l of CALC_LOCALES) {
    const c = HUB_COPY[l];
    assert.ok(c.title.length <= 60, `${l} title: ${c.title.length}`);
    assert.ok(c.description.length <= 165, `${l} description: ${c.description.length}`);
    assert.equal(hubCrumb(l).href, calculatorsHubPath(l));
  }
});

test("sitemap and menu carry the hub", () => {
  const entries = calculatorsHubSitemapEntries();
  assert.equal(entries.length, 3);
  for (const e of entries) {
    assert.deepEqual(Object.keys(e.alternates!.languages!).sort(), ["ca", "en", "es", "x-default"]);
    assert.ok(String(e.alternates!.languages!["x-default"]).endsWith("/en/calculators/"));
  }
  assert.match(read("src/app/sitemap.ts"), /\.\.\.calculatorsHubSitemapEntries\(\)/);
  assert.deepEqual(MENU_PATHS.calculators, calculatorsHubEditions());
  for (const l of CALC_LOCALES) assert.ok(PRIMARY_ORDER[l].includes("calculators"), l);
  assert.match(read("src/components/SiteFooter.tsx"), /MENU_PATHS\.calculators\[locale\]/);
});

test("every calculator page ends with 'More calculators', which skips the page itself and links the hub", () => {
  assert.match(read("src/components/programmatic/net-salary/NetSalaryPage.tsx"), /<MoreCalculators current="net-salary" locale=\{locale\} \/>/);
  assert.match(read("src/components/programmatic/rent-update/RentPage.tsx"), /<MoreCalculators current="rent-update" locale=\{locale\} \/>/);
  assert.match(read("src/components/programmatic/employment/CalcLayout.tsx"), /<MoreCalculators\s+current=\{calcKey\}/);
  const block = read("src/components/programmatic/calculators/MoreCalculators.tsx");
  assert.match(block, /CALCULATOR_IDS\.filter\(\(id\) => id !== current\)/);
  assert.match(block, /calculatorsHubPath\(locale\)/);
  // The breadcrumb runs Home > Calculators > tool on every calculator.
  for (const f of ["src/components/programmatic/net-salary/NetSalaryPage.tsx", "src/components/programmatic/rent-update/RentPage.tsx", "src/components/programmatic/employment/CalcLayout.tsx"]) {
    assert.match(read(f), /hubCrumb\(locale\),/, f);
  }
});

test("every calculator of the registry renders 'More calculators' and the hub breadcrumb (19 Nov 2026: the pensions page had neither)", () => {
  const dir = join(ROOT, "src", "components", "programmatic");
  const covered = new Set<string>();
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const family = entry.name;
    const folder = join(dir, family);
    for (const f of readdirSync(folder).filter((n) => n.endsWith(".tsx"))) {
      const src = readFileSync(join(folder, f), "utf8");
      const ids = [...src.matchAll(/<MoreCalculators\s+current=(?:"([a-z0-9-]+)"|\{calcKey\})/g)].flatMap((m) => (m[1] ? [m[1]] : [...CALC_KEYS]));
      if (ids.length === 0) continue;
      assert.match(src, /hubCrumb\(locale\)/, `${family}/${f}: no hub breadcrumb`);
      for (const id of ids) covered.add(id);
    }
  }
  assert.deepEqual([...covered].sort(), [...CALCULATOR_IDS].sort());
});

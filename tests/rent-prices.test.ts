import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import {
  TITLE_MAX,
  displayTown,
  hubDescription,
  hubRows,
  hubTitle,
  quarterLong,
  seriesRows,
  signedPct,
  sinceDay,
  townDescription,
  townFacts,
  townH1,
  townLead,
  townTitle,
  untilDay,
} from "../src/lib/programmatic/rent-prices/copy.ts";
import {
  RENT_PRICES_AS_OF,
  RENT_PRICES_MAX_AGE_DAYS,
  RENT_ZONES_AS_OF,
  RENT_ZONES_RECHECK_BY,
  SNAPSHOT,
  ZONES_AS_OF,
  change,
  comarcaTowns,
  neighbours,
  openDataName,
  pilotZoneEnds,
  rentDataDate,
  rentTownBySlug,
  zoneFacts,
} from "../src/lib/programmatic/rent-prices/data.ts";
import { RENT_TOWN_SLUGS, RP_LOCALES, hasRentPage, rentHubPath, rentTownLinkLabel, rentTownPath } from "../src/lib/programmatic/rent-prices/paths.ts";
import { rentHubAllowed, rentTownStaticParams, resolveRentTown } from "../src/lib/programmatic/rent-prices/routing.ts";
import { rentPricesPaths } from "../src/lib/programmatic/rent-prices/sitemap.ts";
import { rentHubDataset, rentTemporalCoverage, rentTownDataset } from "../src/lib/programmatic/rent-prices/structured.ts";
import { DATA as ZT_DATA } from "../src/lib/programmatic/zona-tensionada/data.ts";

/**
 * Rent prices by town (PLA-10K 13.2 pilot, 1 Dec 2026;
 * lib/programmatic/rent-prices/): the snapshot against its own rules, the
 * words (no rounding, titles in budget), the tensioned-zone answers, paths,
 * registrations, and the date guards (snapshot age, zone re-check, each
 * zone's last day).
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const town = (slug: string) => rentTownBySlug(slug)!;

/* ------------------------------------------------------------ date guards */

test(`date guard: rebuild the rent snapshot by ${addDays(RENT_PRICES_AS_OF, RENT_PRICES_MAX_AGE_DAYS)} (a new quarter is out)`, () => {
  assert.equal(RENT_PRICES_AS_OF, SNAPSHOT.readOn, "RENT_PRICES_AS_OF must be the snapshot's readOn");
  assert.ok(
    today() < addDays(RENT_PRICES_AS_OF, RENT_PRICES_MAX_AGE_DAYS),
    `The rent snapshot was read on ${SNAPSHOT.readOn} (latest quarter ${SNAPSHOT.latest}). Run \`npm run rent-prices:snapshot -- check\`; if a new quarter is out, \`-- build\`, check the 50 towns and the titles (tests), move RENT_PRICES_AS_OF, log it in docs/SEO_EXPERIMENTS.md, deploy and publish the \`lloguer\` group.`,
  );
});

test(`date guard: re-check the tensioned zones for the rent pages by ${RENT_ZONES_RECHECK_BY}`, () => {
  assert.ok(RENT_ZONES_AS_OF <= today());
  assert.ok(ZONES_AS_OF >= ZT_DATA.builtOn, "the zone date printed must not be older than declarations.json");
  assert.ok(
    today() < RENT_ZONES_RECHECK_BY,
    "Run `node --experimental-strip-types scripts/zonas-tensionadas-snapshot.ts check`. The Ministry's list for the 4th quarter of 2026 will bring in Martorell and Sant Andreu de la Barca (TER/3740/2026) and date the extension of TER/3739/2026; rebuild declarations.json if it changed, then move RENT_ZONES_AS_OF and RENT_ZONES_RECHECK_BY.",
  );
});

for (const z of pilotZoneEnds()) {
  test(`date guard: zone ${z.decl} of ${z.towns.length} pilot towns ends on ${z.until}; re-check 14 days before`, () => {
    assert.ok(
      today() < addDays(z.until, -14),
      `${z.decl} ends on ${z.until} (${z.towns.join(", ")}). Search the BOE for the Ministry's list that extends it; rebuild declarations.json; the rent pages print the new dates from it.`,
    );
  });
}

/* --------------------------------------------------------------- the data */

test("the snapshot: 50 towns with a rent in the latest quarter, 8 quarters each, the slugs of paths.ts", () => {
  assert.equal(SNAPSHOT.schema, 1);
  assert.equal(SNAPSHOT.pilot.length, 50);
  assert.deepEqual(
    SNAPSHOT.pilot.map((t) => t.slug),
    [...RENT_TOWN_SLUGS],
  );
  assert.equal(SNAPSHOT.quarters.length, 8);
  assert.equal(SNAPSHOT.quarters.at(-1), SNAPSHOT.latest);
  for (const t of SNAPSHOT.pilot) {
    assert.deepEqual(
      t.series.map((v) => v.q),
      SNAPSHOT.quarters,
      t.slug,
    );
    assert.ok(t.series.at(-1)!.rent! > 0 && t.series.at(-1)!.contracts! > 0, `${t.slug}: no rent in ${SNAPSHOT.latest}`);
    assert.ok(SNAPSHOT.comarques[t.comarca], `${t.slug}: comarca ${t.comarca} missing`);
    assert.match(t.ine, /^\d{5}$/);
  }
  // Largest first (Idescat population), as the rule says.
  for (let i = 1; i < SNAPSHOT.pilot.length; i++) assert.ok(SNAPSHOT.pilot[i - 1]!.population >= SNAPSHOT.pilot[i]!.population);
  assert.equal(SNAPSHOT.sources.municipal.id, "qww9-bvhh");
  assert.equal(SNAPSHOT.sources.supra.id, "hepw-33ik");
  assert.match(SNAPSHOT.sources.municipal.attribution, /Departament de Territori, Habitatge i Transició Ecològica/);
});

test("figures are the published ones, to the cent; an empty quarter stays empty", () => {
  const m = town("mataro");
  assert.equal(m.series.at(-1)!.rent, 805.44);
  assert.equal(m.series.at(-1)!.contracts, 443);
  // Jan-Mar 2026: the open data gives the leases but no rent.
  assert.equal(m.series.at(-2)!.rent, null);
  assert.equal(m.series.at(-2)!.contracts, 492);
  const c = change(m.series)!;
  assert.equal(c.from, 763.4);
  assert.equal(c.euros, 42.04);
  assert.equal(signedPct(c.pct, "ca"), "+5,5 %");
  assert.equal(signedPct(c.pct, "en"), "+5.5%");
  const rows = seriesRows(m, "ca");
  assert.equal(rows[0]!.town, "805,44 €");
  assert.equal(rows[1]!.label, "gener-març 2026");
  assert.equal(rows[1]!.town, "no publicat");
  assert.equal(rows[1]!.comarca, "885,33 €");
  assert.equal(seriesRows(m, "es")[1]!.town, "no publicado");
  assert.equal(seriesRows(m, "en")[1]!.town, "not published");
  // The whole Catalonia figure is the published one, not a sum of towns.
  assert.equal(SNAPSHOT.catalonia.at(-1)!.rent, 877.81);
});

test("the comarca table: the comarca's towns with a published rent, the stray open-data row left out", () => {
  const maresme = comarcaTowns("Maresme");
  assert.ok(maresme.length >= 10);
  assert.ok(maresme.some((t) => t.ine === "08121" && t.rent === 805.44));
  for (let i = 1; i < maresme.length; i++) assert.ok(maresme[i - 1]!.contracts >= maresme[i]!.contracts);
  // hepw-33ik had a Jan-Mar 2026 row with code 41 (Vallès Oriental) named "Osona": Osona's own value is kept.
  assert.equal(SNAPSHOT.comarques["Osona"]!.series.find((v) => v.q === "2026-Q1")!.contracts, 535);
  assert.equal(openDataName("Hospitalet de Llobregat, l'"), "l'Hospitalet de Llobregat");
  assert.equal(openDataName("Prat de Llobregat, el"), "el Prat de Llobregat");
  assert.equal(openDataName("Mataró"), "Mataró");
});

/* -------------------------------------------------------------- the words */

test("titles: at most 60 characters, the exact figure and the quarter, unique per language", () => {
  for (const locale of RP_LOCALES) {
    const seen = new Set<string>();
    for (const t of SNAPSHOT.pilot) {
      const title = townTitle(t, locale);
      assert.ok(title.length <= TITLE_MAX, `${locale} ${t.slug}: ${title.length} "${title}"`);
      const price = locale === "en" ? `€${t.series.at(-1)!.rent!.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}` : `${t.series.at(-1)!.rent!.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".")} €`;
      assert.ok(title.includes(price), `${locale} ${t.slug}: "${title}" lacks ${price}`);
      assert.ok(!seen.has(title));
      seen.add(title);
      assert.ok(townDescription(t, locale).length <= 165, `${locale} ${t.slug}: description ${townDescription(t, locale).length} > 165`);
    }
    assert.ok(hubTitle(locale).length <= TITLE_MAX);
  }
  assert.equal(townTitle(town("mataro"), "ca"), "Preu del lloguer a Mataró (2n trim. 2026): 805,44 € al mes");
  assert.equal(townTitle(town("barcelona"), "es"), "Alquiler en Barcelona (2T 2026): 1.140,89 € al mes");
  assert.equal(townTitle(town("el-prat-de-llobregat"), "ca"), "Lloguer al Prat de Llobregat (2T 2026): 713,23 € al mes");
  assert.equal(townH1(town("l-hospitalet-de-llobregat"), "es"), "Precio del alquiler en L'Hospitalet de Llobregat");
});

test("the answer comes first: figure, quarter, leases and the change on a year earlier", () => {
  const m = town("mataro");
  assert.equal(
    townLead(m, "ca"),
    "El lloguer mitjà dels contractes nous a Mataró va ser de 805,44 € al mes el segon trimestre de 2026 (abril-juny), segons les 443 fiances dipositades a l'Incasòl. Un any abans era de 763,40 €: 42,04 € més (+5,5 %).",
  );
  assert.match(townLead(m, "es"), /^El alquiler medio de los contratos nuevos en Mataró fue de 805,44 € al mes en el segundo trimestre de 2026/);
  assert.match(townLead(m, "en"), /^The average rent of new leases in Mataró was €805\.44 a month in the second quarter of 2026/);
  const facts = townFacts(m, "ca");
  assert.deepEqual(
    facts.map((f) => f.value),
    ["805,44 € al mes", "+42,04 € (+5,5 %)", "443", "907,51 €", "877,81 €", "Sí, prorrogada"],
  );
  assert.equal(facts[3]!.label, "Mitjana del Maresme");
  assert.equal(facts[3]!.note, "Mataró: 102,07 € menys");
  assert.equal(quarterLong("2026-Q2", "en"), "second quarter of 2026");
  assert.match(hubDescription("ca"), /877,81 €/);
});

test("Catalan dates elide before 1 and 11; the zone line speaks for the check date", () => {
  assert.equal(untilDay("2027-03-16", "ca"), "fins al 16 de març de 2027");
  assert.equal(untilDay("2027-03-01", "ca"), "fins a l'1 de març de 2027");
  assert.equal(sinceDay("2024-10-10", "ca"), "des del 10 d'octubre de 2024");
  assert.equal(sinceDay("2024-10-11", "ca"), "des de l'11 d'octubre de 2024");
  const lines = zoneFacts(town("mataro"), "ca").answer.lines.join(" ");
  assert.ok(lines.includes("que l'1 de desembre de 2026 encara no s'ha publicat"), lines);
  assert.ok(!/\bel 1 de desembre/.test(lines));
});

/* -------------------------------------------------------------- the zones */

test("tensioned zone per town, from the BOE lists and the DOGC acts, never guessed", () => {
  const bcn = zoneFacts(town("barcelona"), "ca");
  assert.equal(bcn.answer.verdict, "yes");
  assert.equal(bcn.act!.boe, "BOE-A-2024-5214");
  assert.equal(bcn.act!.until, "2027-03-16");
  assert.match(bcn.act!.text, /TER\/800\/2024/);
  assert.equal(bcn.act!.bulletin, "DOGC núm. 9122");
  assert.equal(bcn.extension!.number, "TER/3739/2026");
  assert.equal(bcn.extension!.extended, true);

  // Left out of the extension: still a zone until 16 March 2027.
  const lleida = zoneFacts(town("lleida"), "es");
  assert.equal(lleida.answer.verdict, "yes");
  assert.equal(lleida.extension!.extended, false);
  assert.equal(townFacts(town("lleida"), "ca").at(-1)!.value, "Sí, fins al 16 de març de 2027");

  // The 2024 second zone (TER/2408/2024).
  const calafell = zoneFacts(town("calafell"), "ca");
  assert.equal(calafell.act!.boe, "BOE-A-2024-20576");
  assert.equal(calafell.act!.until, "2027-10-10");
  assert.equal(calafell.extension, null);

  // Declared on 16 Oct 2026 (TER/3740/2026), not yet in a BOE list: "pending", no dates.
  for (const slug of ["martorell", "sant-andreu-de-la-barca"]) {
    const z = zoneFacts(town(slug), "ca");
    assert.equal(z.answer.verdict, "pending", slug);
    assert.equal(z.act!.boe, null);
    assert.equal(z.act!.until, null);
    assert.match(z.act!.text, /TER\/3740\/2026/);
  }
  assert.equal(hubRows("ca").find((r) => r.slug === "martorell")!.zone, "Declarada, pendent del BOE");
  const ends = pilotZoneEnds();
  assert.deepEqual(ends.map((e) => e.until).sort(), ["2027-03-16", "2027-10-10"]);
});

/* ------------------------------------------------- paths, links, registry */

test("paths, routing and sitemap: three hubs and 150 town pages, dated by the data", () => {
  assert.equal(rentHubPath("ca"), "/ca/lloguer/");
  assert.equal(rentHubPath("es"), "/es/alquiler/");
  assert.equal(rentTownPath("en", "mataro"), "/en/rent/mataro/");
  assert.ok(hasRentPage("mataro") && !hasRentPage("cadaques"));
  assert.ok(rentHubAllowed("ca", "ca") && !rentHubAllowed("ca", "es"));
  assert.equal(resolveRentTown("es", "es", "vic")!.ine, "08298");
  assert.equal(resolveRentTown("es", "ca", "vic"), null);
  assert.equal(resolveRentTown("ca", "ca", "cadaques"), null);
  assert.equal(rentTownStaticParams("ca", "municipi").length, 50);
  const paths = rentPricesPaths();
  assert.equal(paths.length, 153);
  assert.equal(new Set(paths.map((p) => p.path)).size, 153);
  assert.ok(paths.every((p) => p.lastModified === rentDataDate()));
  assert.equal(rentDataDate(), "2026-12-01");
  assert.equal(rentTownLinkLabel("el Prat de Llobregat", "ca"), "Preu del lloguer al Prat de Llobregat i zona tensionada");
  assert.equal(displayTown(town("el-vendrell"), "ca"), "El Vendrell");
});

test("neighbours: the comarca first, then the province, never the town itself", () => {
  const n = neighbours(town("gava"));
  assert.ok(n.length > 0 && n.length <= 6);
  assert.ok(n.every((t) => t.slug !== "gava"));
  assert.equal(n[0]!.comarca, "Baix Llobregat");
  const tortosa = neighbours(town("tortosa"));
  assert.ok(tortosa.length > 0 && tortosa.every((t) => t.ine.startsWith("43")));
});

test("Dataset markup: the Generalitat's data, licence and dates, on every page", () => {
  assert.equal(rentTemporalCoverage(), "2024-07-01/2026-06-30");
  for (const locale of RP_LOCALES) {
    const hub = rentHubDataset(locale) as Record<string, unknown>;
    assert.equal(hub["@type"], "Dataset");
    assert.deepEqual(hub.isBasedOn, ["https://analisi.transparenciacatalunya.cat/d/qww9-bvhh", "https://analisi.transparenciacatalunya.cat/d/hepw-33ik"]);
    for (const t of SNAPSHOT.pilot) {
      const d = rentTownDataset(t, locale) as Record<string, unknown> | null;
      assert.ok(d, `${locale} ${t.slug}: no Dataset`);
      assert.equal((d.creator as { name: string }).name, "Generalitat de Catalunya. Departament de Territori, Habitatge i Transició Ecològica");
      assert.equal(d.dateModified, "2026-12-01");
    }
  }
});

test("registered: sitemap (data-dated), body family, publish group, town hub", () => {
  assert.match(read("src/app/sitemap.ts"), /dated\("lloguer", \[\.\.\.rentPricesSitemapEntries\(\)\], \{ dataOnly: true \}\)/);
  assert.match(read("scripts/lib/body-families.ts"), /lloguer: urls\(\(\) => rentPricesSitemapEntries\(\)\)/);
  assert.match(read("src/app/api/admin/publish/route.ts"), /wants\("lloguer"\)\) codePaths\.push\(\.\.\.rentPricesPaths\(\)/);
  assert.match(read("src/lib/engagement/town-hub.ts"), /hasRentPage\(slug\)/);
  assert.match(read("package.json"), /"rent-prices:snapshot": .*scripts\/rent-prices-snapshot\.ts/);
  for (const [folder, param] of [["lloguer", "municipi"], ["alquiler", "municipio"], ["rent", "place"]] as const) {
    assert.match(read(`src/app/(public)/[locale]/${folder}/page.tsx`), /RentHubRoute/);
    assert.match(read(`src/app/(public)/[locale]/${folder}/[${param}]/page.tsx`), /RentTownRoute/);
  }
});

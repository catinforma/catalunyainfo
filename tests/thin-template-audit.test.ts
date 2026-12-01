/*
 * Thin-template audit, 1 Dec 2026 (src/lib/seo/low-demand.ts, THIN_AUDIT_*;
 * informes/2026-12-01-auditoria-plantilles.md; docs/SEO_EXPERIMENTS.md).
 *
 * The guards: no page in the list had a click, 20 impressions or a referral
 * landing in the audit's windows (the dated snapshot
 * tests/fixtures/thin-audit-2026-12-01.json, read 1 Dec 2026), and no
 * "calendario laboral 2027" city page in it has its own 2027 days: the day a
 * bulletin publishes them, this file fails until the page leaves the list.
 */
process.env.VERCEL_ENV = "production";
process.env.NEXT_PUBLIC_ALLOW_INDEXING = "true";

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { CITIES, commonLocalDays, islandDay, localDays } from "../src/lib/programmatic/spain-2027/cities.ts";
import { cityPath } from "../src/lib/programmatic/spain-2027/paths.ts";
import { CATALAN_PROVINCE_CODES, spainProvinceBySlug } from "../src/lib/programmatic/fuel/spain.ts";
import { spainProvincePath } from "../src/lib/programmatic/fuel/paths.ts";
import {
  LOW_DEMAND_PATHS,
  THIN_AUDIT_AS_OF,
  THIN_AUDIT_PATHS,
  THIN_AUDIT_REVIEW_BY,
  isLowDemandPath,
  isNoindexPath,
  isThinAuditPath,
} from "../src/lib/seo/low-demand.ts";

type Reading = [clicks: number, impressions: number, referral: number];
const SNAPSHOT = JSON.parse(readFileSync("tests/fixtures/thin-audit-2026-12-01.json", "utf8")) as {
  readOn: string;
  listed: Record<string, Reading>;
  protected: Record<string, Reading>;
};
const ALL = Object.values(THIN_AUDIT_PATHS).flat();
const ORIGIN = "https://www.catalunyainfo.com";

test("thin audit: the counts per rule and per language", () => {
  assert.equal(THIN_AUDIT_PATHS["spain-2027-pending"].length, 5);
  const fuel = THIN_AUDIT_PATHS["fuel-spain-province"];
  assert.equal(fuel.length, 121);
  assert.equal(fuel.filter((p) => p.startsWith("/ca/benzineres/provincia/")).length, 48);
  assert.equal(fuel.filter((p) => p.startsWith("/es/gasolineras/provincia/")).length, 35);
  assert.equal(fuel.filter((p) => p.startsWith("/en/fuel-prices-spain/")).length, 38);
  assert.equal(ALL.length, 126);
  assert.equal(new Set(ALL).size, ALL.length, "a path listed twice");
});

test("thin audit: no page with a click, 20 impressions or a referral landing (dated snapshot)", () => {
  assert.equal(SNAPSHOT.readOn, THIN_AUDIT_AS_OF);
  for (const p of ALL) {
    assert.equal(SNAPSHOT.protected[p], undefined, `${p} is on the whitelist (clicks, impressions or referral)`);
    const reading = SNAPSHOT.listed[p];
    assert.ok(reading, `${p} has no reading in the snapshot`);
    const [clicks, impressions, referral] = reading;
    assert.ok(clicks === 0 && impressions < 20 && referral === 0, `${p}: ${reading}`);
  }
  assert.deepEqual(Object.keys(SNAPSHOT.listed).sort(), [...ALL].sort(), "snapshot and list disagree");
  // The whitelist holds the pages the audit protected, e.g. Madrid's fuel page and the Spain city pages with clicks.
  assert.ok(SNAPSHOT.protected["/es/gasolineras/provincia/madrid/"]);
  assert.ok(SNAPSHOT.protected["/es/festivos/2027/madrid/alcobendas/"]);
});

test("thin audit, spain-2027-pending: every city still has no 2027 day of its own", () => {
  for (const p of THIN_AUDIT_PATHS["spain-2027-pending"]) {
    const city = CITIES.find((c) => cityPath(c) === p);
    assert.ok(city, `no city page ${p}`);
    assert.ok(
      city.status2027 === "pending" || city.status2027 === "missing",
      `${p}: status ${city.status2027}, the 2027 days are out: take it off THIN_AUDIT_PATHS (it has its own data now)`,
    );
    assert.equal(localDays(city).length, 0, p);
    assert.equal(islandDay(city), null, p);
    assert.equal(commonLocalDays(city).length, 0, p);
  }
});

test("thin audit, fuel-spain-province: Spain province pages only (plan 0.4), never Catalonia's", () => {
  for (const p of THIN_AUDIT_PATHS["fuel-spain-province"]) {
    const m = p.match(/^\/(ca|es|en)\/(?:benzineres\/provincia|gasolineras\/provincia|fuel-prices-spain)\/([a-z0-9-]+)\/$/);
    assert.ok(m, `not a Spain province page: ${p}`);
    const province = spainProvinceBySlug(m[2]!);
    assert.ok(province, `no province ${m[2]}`);
    assert.ok(!CATALAN_PROVINCE_CODES.includes(province.code), p);
    assert.equal(spainProvincePath(m[1] as "ca" | "es" | "en", province.slug), p);
  }
});

test("thin audit: noindex, out of the sitemap and hreflang, but internal links untouched", async () => {
  for (const p of ALL) {
    assert.ok(isThinAuditPath(p) && isNoindexPath(p), p);
    assert.ok(isThinAuditPath(`${ORIGIN}${p}`) && isThinAuditPath(p.slice(0, -1)), p);
    // Not on the low-demand lists: the link filters read isLowDemandPath, so every link to the page stays.
    assert.ok(!isLowDemandPath(p) && !LOW_DEMAND_PATHS.includes(p), p);
  }
  assert.ok(!isNoindexPath("/es/gasolineras/provincia/madrid/"));
  assert.ok(!isNoindexPath("/es/festivos/2027/madrid/alcobendas/"));

  const { buildMetadata, buildAlternates, indexableSitemapLanguages } = await import("../src/lib/seo/metadata.ts");
  const listed = "/es/festivos/2027/madrid/torrejon-de-ardoz/";
  const meta = buildMetadata({ locale: "es", path: listed, title: "t", description: "d", translations: { es: listed } });
  assert.deepEqual(meta.robots, { index: false, follow: true });

  // Madrid's fuel page: es and en indexed, ca listed -> the Catalan edition leaves the cluster.
  const es = "/es/gasolineras/provincia/madrid/";
  const ca = "/ca/benzineres/provincia/madrid/";
  const en = "/en/fuel-prices-spain/madrid/";
  assert.ok(isThinAuditPath(ca) && !isNoindexPath(es) && !isNoindexPath(en));
  const cluster = buildAlternates({ path: es, translations: { ca, es, en } });
  assert.deepEqual(cluster?.languages, { es: `${ORIGIN}${es}`, en: `${ORIGIN}${en}`, "x-default": `${ORIGIN}${en}` });
  assert.deepEqual(indexableSitemapLanguages(`${ORIGIN}${es}`, { ca: `${ORIGIN}${ca}`, es: `${ORIGIN}${es}`, en: `${ORIGIN}${en}`, "x-default": `${ORIGIN}${en}` }), {
    es: `${ORIGIN}${es}`,
    en: `${ORIGIN}${en}`,
    "x-default": `${ORIGIN}${en}`,
  });
  // A listed page names no alternates at all.
  assert.deepEqual(buildAlternates({ path: ca, translations: { ca, es, en } })?.languages ?? {}, {});
});

test("thin audit is re-read after the December core update (THIN_AUDIT_REVIEW_BY)", () => {
  assert.ok(THIN_AUDIT_AS_OF < THIN_AUDIT_REVIEW_BY);
  const today = new Date().toISOString().slice(0, 10);
  assert.ok(
    today < THIN_AUDIT_REVIEW_BY,
    "re-read THIN_AUDIT_PATHS one week after the December core update ends: a page with a click or 20 impressions in 28 days leaves the list (docs/SEO_EXPERIMENTS.md, 1 Dec 2026)",
  );
});

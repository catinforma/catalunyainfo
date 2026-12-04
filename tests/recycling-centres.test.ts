import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { centreDayText, localUnknownNote, hubDescription, hubTitle, intervalsText, townDescription, townLead, townTitle, TITLE_MAX } from "../src/lib/programmatic/recycling-centres/copy.ts";
import { RC_AS_OF, RC_MAX_AGE_DAYS, SNAPSHOT, dayIn, madridNow, neighbours, rcTownBySlug, townToday } from "../src/lib/programmatic/recycling-centres/data.ts";
import { dayHours, nowState, parseHours, type ParsedHours } from "../src/lib/programmatic/recycling-centres/hours.ts";
import { OVERRIDES } from "../src/lib/programmatic/recycling-centres/overrides.ts";
import { RC_TOWN_SLUGS, hasRecyclingPage, rcHubPath, rcTownPath } from "../src/lib/programmatic/recycling-centres/paths.ts";
import { rcLocaleFor, rcTownStaticParams, resolveRcTown } from "../src/lib/programmatic/recycling-centres/routing.ts";
import { recyclingCentresPaths } from "../src/lib/programmatic/recycling-centres/sitemap.ts";
import { rcHubDataset, rcTownNodes, recyclingCenterSchema } from "../src/lib/programmatic/recycling-centres/structured.ts";
import { WASTE } from "../src/lib/programmatic/recycling-centres/waste.ts";
import { classifyLinkClick, classifyPlaceContactClick } from "../src/lib/analytics/clicks.ts";
import { ANALYTICS_EVENTS, PLACE_CONTACT_PLACEMENT } from "../src/lib/analytics/events.ts";

/**
 * Recycling centres by town (PLA-10K 13.2 pilot B, 1 Dec 2026;
 * lib/programmatic/recycling-centres/): the snapshot's age (the register is
 * weekly), the strict hours reader, the "open today" answers on holidays,
 * words, paths, registrations and markup.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const town = (slug: string) => rcTownBySlug(slug)!;
const week = (h: ParsedHours | null, month = 1) => (h ? (h.periods.find((p) => p.months?.includes(month)) ?? h.periods.find((p) => p.months === null))!.week : null);

/* ------------------------------------------------------------ date guard */

test(`date guard: the recycling-centre snapshot is younger than ${RC_MAX_AGE_DAYS} days (rebuild by ${addDays(RC_AS_OF, RC_MAX_AGE_DAYS)})`, () => {
  assert.equal(RC_AS_OF, SNAPSHOT.readOn, "RC_AS_OF must be the snapshot's readOn");
  assert.ok(
    today() < addDays(RC_AS_OF, RC_MAX_AGE_DAYS),
    `The register (8gmd-gz7i, weekly) was read on ${SNAPSHOT.readOn}. Run \`npm run recycling-centres:snapshot -- check\`, then \`-- build\`; re-run this test (an override dropped or a town lost means a look at overrides.ts and RC_TOWN_SLUGS), move RC_AS_OF, log it in docs/SEO_EXPERIMENTS.md, deploy and publish the \`deixalleries\` group.`,
  );
});

/* -------------------------------------------------------------- snapshot */

test("the snapshot: 50 towns, largest first, the slugs of paths.ts, each with a fixed centre whose hours are readable", () => {
  assert.equal(SNAPSHOT.schema, 1);
  assert.equal(SNAPSHOT.source.id, "8gmd-gz7i");
  assert.match(SNAPSHOT.source.attribution, /Direcció General de Serveis Digitals/);
  assert.equal(SNAPSHOT.pilot.length, 50);
  assert.deepEqual(
    SNAPSHOT.pilot.map((t) => t.slug),
    [...RC_TOWN_SLUGS],
  );
  for (let i = 1; i < SNAPSHOT.pilot.length; i++) assert.ok(SNAPSHOT.pilot[i - 1]!.population >= SNAPSHOT.pilot[i]!.population);
  for (const t of SNAPSHOT.pilot) {
    assert.match(t.ine, /^\d{5}$/);
    assert.ok(t.centres.some((c) => c.hours && c.kind !== "mobil"), `${t.slug}: no readable fixed centre`);
    for (const c of [...t.centres, ...t.mobile]) assert.equal(c.ine, t.ine, `${c.name} is not in ${t.name}`);
    for (const c of t.mobile) assert.equal(c.kind, "mobil");
    for (const c of t.centres) assert.notEqual(c.kind, "mobil");
  }
});

test("every readable centre's hours are what the reader (or an override for that exact text) makes of the register's text", () => {
  const byId = new Map(OVERRIDES.map((o) => [o.id, o]));
  for (const t of SNAPSHOT.pilot) {
    for (const c of t.centres) {
      if (!c.hours) {
        if (c.hoursText) assert.equal(parseHours(c.hoursText), null, `${c.name}: readable now; rebuild the snapshot`);
        continue;
      }
      const o = byId.get(c.id);
      if (o) {
        assert.equal(c.hoursText, o.text, `${c.name}: the override's text`);
        assert.deepEqual(c.hours, o.hours);
      } else assert.deepEqual(c.hours, parseHours(c.hoursText!), c.name);
    }
  }
});

test("every waste type in the snapshot has its Spanish and English words", () => {
  for (const t of SNAPSHOT.pilot) for (const c of t.centres) for (const w of [...c.special, ...c.general]) assert.ok(WASTE[w], `unknown waste type "${w}"`);
});

test("coordinates (from the register's UTM) fall inside Catalonia, near the town's other centres", () => {
  for (const t of SNAPSHOT.pilot) {
    for (const c of t.centres) {
      if (c.lat === null || c.lon === null) continue;
      assert.ok(c.lat > 40.5 && c.lat < 42.9 && c.lon > 0.15 && c.lon < 3.35, `${c.name}: ${c.lat}, ${c.lon}`);
    }
  }
  const g = town("girona").centres[0]!;
  assert.ok(Math.abs(g.lat! - 41.961) < 0.01 && Math.abs(g.lon! - 2.807) < 0.01);
});

/* ---------------------------------------------------------- hours reader */

test("the reader: ranges, lists, two sessions, a later 'tancat', season headers", () => {
  assert.deepEqual(week(parseHours("De dilluns a divendres de 8:30h a 18:30h i dissabte de 9:00h a 13:00h. ")), [
    [["08:30", "18:30"]],
    [["08:30", "18:30"]],
    [["08:30", "18:30"]],
    [["08:30", "18:30"]],
    [["08:30", "18:30"]],
    [["09:00", "13:00"]],
    [],
  ]);
  // A day list across a comma, and "Dilluns tancat" after a range.
  const sc = parseHours("De dilluns a dissabte de 10h a 13h i de 16h a 19h.Dilluns tancat. ");
  assert.deepEqual(week(sc)![0], []);
  assert.deepEqual(week(sc)![1], [["10:00", "13:00"], ["16:00", "19:00"]]);
  const c = parseHours("Dimecres, dijous, divendres i dissabtes de 9 a 13h i de 15 a 18h.");
  assert.deepEqual(week(c)![2], [["09:00", "13:00"], ["15:00", "18:00"]]);
  assert.deepEqual(week(c)![1], []);
  // Holidays.
  assert.deepEqual(parseHours("De dilluns a dissabte de 8h a 20h. Diumenges i festius de 9h a 14:30h. ")!.holidays, { kind: "hours", intervals: [["09:00", "14:30"]] });
  assert.deepEqual(parseHours("De dilluns a dissabte de 9h a 20h. Diumenges de 10h a 14h. Festius intersetmanals tancat. ")!.holidays, { kind: "closed", midweekOnly: true });
  assert.equal(parseHours("De dilluns a divendres de 9h a 14h.")!.holidays, null);
  // Seasons: month-aligned headers, a closed August.
  const ig = parseHours("Horari d'hivern (1/11 al 31/03): de dilluns a divendres de 10h a 13h i de 16h a 19h. Dissabte de 9h a 14h i de 16h a 19h.Diumenges de 10h a 13h. Horari d'estiu (1/04 al 31/10): de dilluns a divendres de 10h a 13h i de 17h a 20h.Diumenges de 10h a 13h. ")!;
  assert.deepEqual(week(ig, 12)![0], [["10:00", "13:00"], ["16:00", "19:00"]]);
  assert.deepEqual(week(ig, 6)![0], [["10:00", "13:00"], ["17:00", "20:00"]]);
  assert.deepEqual(week(ig, 6)![5], []);
  const sab = parseHours("De dilluns a dissabtes de 9:00 a 13:00h.Tancada a l'agost. ")!;
  assert.deepEqual(week(sab, 8)!.flat(), []);
  assert.deepEqual(week(sab, 3)![5], [["09:00", "13:00"]]);
});

test("the reader refuses what it cannot read with certainty", () => {
  for (const text of [
    "Estiu: de dilluns a dissabte de 10h a 13h i de 17h a 20h. Diumenge de 10h a 14h. Hivern: de dilluns a dissabte de 10h a 13h i de 16h a 19h.", // seasons without months
    "Estiu (1/06 fins el 15/10): de dilluns a divendres de 9:30h a 13h.", // not month-aligned
    "Horari d'hivern: dilluns a dissabte, de 9h a 14h i de 1h6 a 19h.", // typo
    "De dilluns a dissabte de 10 a 14h, Diumenges i festius de 10 a 14h, excepte Nadal.", // exceptions
    "De dilluns a dissabte de 9:30 a 13h. Dimecres, dijous i divendres de 14:30 a 18h.", // added or replaced?
    "9:00 a 13:00 i 15:00 a 19:00", // no days
    "Dissabte de 9h a 14h de 15:30h a 18h.", // missing "i"
  ])
    assert.equal(parseHours(text), null, text);
});

/* ------------------------------------------------------------- today */

test("open today: holidays follow the register's words only", () => {
  const girona = town("girona").centres[0]!.hours!;
  assert.deepEqual(dayHours(girona, "2026-12-08", "regional"), { kind: "holiday-rule", intervals: [] }); // Tuesday, "festius intersetmanals tancat"
  assert.deepEqual(dayHours(girona, "2026-12-01", "ordinary"), { kind: "weekday", intervals: [["09:00", "20:00"]] });
  const prat = town("el-prat-de-llobregat").centres[0]!.hours!;
  assert.equal(dayHours(prat, "2026-12-08", "regional").kind, "holiday-unknown");
  const manresa = town("manresa").centres[0]!.hours!;
  assert.deepEqual(dayHours(manresa, "2026-12-25", "regional"), { kind: "exception", intervals: [] });
  assert.deepEqual(dayHours(manresa, "2026-12-08", "regional"), { kind: "holiday-rule", intervals: [["10:00", "14:00"]] });
  assert.deepEqual(dayHours(manresa, "2026-08-31", "local"), { kind: "exception", intervals: [] });
  // The holiday data: 8 Dec is a Catalonia-wide holiday, 31 Aug 2026 Manresa's own.
  assert.equal(dayIn("girona", "2026-12-08", "ca").kind, "regional");
  assert.equal(dayIn("manresa", "2026-08-31", "ca").kind, "local");
  assert.equal(dayIn("girona", "2026-12-01", "ca").kind, "ordinary");
});

test("now: open until, before, between sessions, after, closed", () => {
  const two = [["09:00", "14:00"], ["16:00", "20:00"]] as const;
  assert.deepEqual(nowState(two, "10:30"), { state: "open", until: "14:00" });
  assert.deepEqual(nowState(two, "08:00"), { state: "before", opens: "09:00" });
  assert.deepEqual(nowState(two, "15:00"), { state: "between", reopens: "16:00" });
  assert.deepEqual(nowState(two, "20:00"), { state: "after" });
  assert.deepEqual(nowState([], "12:00"), { state: "closed-all-day" });
  assert.match(madridNow(new Date("2026-12-01T09:05:00Z")).time, /^10:05$/);
  assert.equal(madridNow(new Date("2026-12-31T23:30:00Z")).date, "2027-01-01");
});

test("the first-screen answer names the date and never says 'open' on a holiday the register is silent about", () => {
  const g = town("girona");
  const d = dayIn("girona", "2026-12-01", "ca");
  assert.equal(townLead(g, townToday(g, "2026-12-01", "10:00", d), d, "2026-12-01", "ca"), "Avui, dimarts 1 de desembre, la deixalleria de Girona obre de 9 a 20 h.");
  const p = town("el-prat-de-llobregat");
  for (const locale of ["ca", "es", "en"] as const) {
    const h = dayIn(p.slug, "2026-12-08", locale);
    const lead = townLead(p, townToday(p, "2026-12-08", "11:00", h), h, "2026-12-08", locale);
    assert.match(lead, /8 (de )?(desembre|diciembre|December)/);
    assert.doesNotMatch(lead, /obre de|abre de|opens \d/);
    assert.match(lead, /933 79 02 73/);
  }
  const ct = townToday(p, "2026-12-08", "11:00", dayIn(p.slug, "2026-12-08", "es"))[0]!;
  assert.match(centreDayText(ct, dayIn(p.slug, "2026-12-08", "es"), p, "es"), /no dice si abre/);
  assert.equal(intervalsText([["08:30", "18:30"]], "en"), "8:30 to 18:30");
});

/* ------------------------------------------------------- words and paths */

test("titles fit in 60 characters and are unique; descriptions fit the meta budget", () => {
  for (const locale of ["ca", "es", "en"] as const) {
    const seen = new Set<string>();
    for (const t of SNAPSHOT.pilot) {
      const title = townTitle(t, locale);
      assert.ok(title.length <= TITLE_MAX, `${title} (${title.length})`);
      assert.ok(!seen.has(title), title);
      seen.add(title);
      const d = townDescription(t, locale);
      assert.ok(d.length >= 50 && d.length <= 200, `${d.length}: ${d}`);
    }
    assert.ok(hubTitle(locale).length <= TITLE_MAX);
    assert.ok(hubDescription(locale).length <= 200);
  }
  assert.equal(townTitle(town("girona"), "ca"), "Deixalleria de Girona: horari i què s'hi pot portar");
});

test("paths and routing: deixalleries serves ca and es, recycling-centres en; anything else 404s", () => {
  assert.equal(rcHubPath("es"), "/es/deixalleries/");
  assert.equal(rcTownPath("en", "girona"), "/en/recycling-centres/girona/");
  assert.equal(rcLocaleFor("deixalleries", "ca"), "ca");
  assert.equal(rcLocaleFor("deixalleries", "es"), "es");
  assert.equal(rcLocaleFor("deixalleries", "en"), null);
  assert.equal(rcLocaleFor("recycling-centres", "en"), "en");
  assert.equal(rcLocaleFor("recycling-centres", "ca"), null);
  assert.equal(resolveRcTown("deixalleries", "ca", "esplugues-de-llobregat"), null);
  assert.equal(resolveRcTown("deixalleries", "es", "girona")?.locale, "es");
  assert.equal(rcTownStaticParams("deixalleries", "municipi").length, 100);
  assert.equal(rcTownStaticParams("recycling-centres", "place").length, 50);
  assert.ok(hasRecyclingPage("manresa") && !hasRecyclingPage("el-vendrell"));
  const paths = recyclingCentresPaths();
  assert.equal(paths.length, 153);
  assert.equal(new Set(paths.map((p) => p.path)).size, 153);
});

test("neighbours: the comarca first, never the town itself", () => {
  const n = neighbours(town("terrassa"));
  assert.ok(n.length > 0 && !n.some((t) => t.slug === "terrassa"));
  assert.equal(n[0]!.comarca, "Vallès Occidental");
});

test("registered: sitemap (dataOnly), body-dates family, publish group, town hub", () => {
  assert.ok(read("src/app/sitemap.ts").includes('dated("deixalleries", [...recyclingCentresSitemapEntries()], { dataOnly: true })'));
  assert.ok(read("scripts/lib/body-families.ts").includes("deixalleries: urls(() => recyclingCentresSitemapEntries())"));
  assert.ok(read("src/app/api/admin/publish/route.ts").includes('wants("deixalleries")'));
  assert.ok(read("src/lib/engagement/town-hub.ts").includes("hasRecyclingPage(slug)"));
  assert.ok(read("package.json").includes('"recycling-centres:snapshot"'));
  for (const f of ["src/app/(public)/[locale]/deixalleries/page.tsx", "src/app/(public)/[locale]/recycling-centres/[place]/page.tsx"]) {
    const src = read(f);
    assert.ok(src.includes("export const revalidate = 1800;"), f);
    assert.ok(!/["']use client["']/.test(src), f);
  }
  assert.ok(!/["']use client["']/.test(read("src/components/programmatic/recycling-centres/TownPage.tsx")));
});

/* ---------------------------------------------------------------- markup */

test("markup: a Dataset by the Generalitat, a RecyclingCenter per readable centre, weekly hours only when they hold all year", () => {
  const g = town("girona");
  const nodes = rcTownNodes(g, "ca") as Record<string, unknown>[];
  assert.equal(nodes[0]!["@type"], "Dataset");
  assert.match(JSON.stringify(nodes[0]!.creator), /Generalitat de Catalunya/);
  const rc = nodes[1]!;
  assert.equal(rc["@type"], "RecyclingCenter");
  // The council's number, not the register's 972 244 737 (council.ts, owner 4 Dec 2026).
  assert.equal(rc.telephone, "+34 972244400");
  assert.equal((rc.openingHoursSpecification as unknown[]).length, 7);
  // Granollers (I) has an August week: no openingHoursSpecification.
  const gr = town("granollers");
  const seasonal = gr.centres.find((c) => c.hours && c.hours.periods.length > 1)!;
  assert.equal(recyclingCenterSchema(gr, seasonal, "ca").openingHoursSpecification, undefined);
  assert.ok(rcHubDataset("en"));
  assert.ok(!JSON.stringify(nodes).includes("FAQPage"));
});

/* ------------------------------------------------------------- measurement */

test("GA4: a tap on a centre's phone, map or web link sends place_contact_click with the method only", () => {
  assert.ok(ANALYTICS_EVENTS.includes("place_contact_click"));
  const at = (href: string, placement: string | null = PLACE_CONTACT_PLACEMENT) => classifyPlaceContactClick({ href, locale: "ca", placement });
  assert.deepEqual(at("tel:+34972123456"), { name: "place_contact_click", params: { method: "phone", locale: "ca" } });
  assert.deepEqual(at("https://www.openstreetmap.org/?mlat=41.96&mlon=2.8#map=17/41.96/2.8"), { name: "place_contact_click", params: { method: "map", locale: "ca" } });
  assert.deepEqual(at("https://www.google.com/maps/search/?api=1&query=41.96,2.8"), { name: "place_contact_click", params: { method: "map", locale: "ca" } });
  assert.deepEqual(at("https://www.girona.cat/deixalleria"), { name: "place_contact_click", params: { method: "web", locale: "ca" } });
  assert.deepEqual(at("https://www.google.com/search?q=x"), { name: "place_contact_click", params: { method: "web", locale: "ca" } });
  // Outside the block, or another scheme: nothing.
  assert.equal(at("tel:+34972123456", null), null);
  assert.equal(at("tel:+34972123456", "next_step"), null);
  assert.equal(at("mailto:a@b.cat"), null);
  assert.equal(at("javascript:void(0)"), null);
  // The general link classifier still ignores a phone link (no double count under another name).
  assert.equal(classifyLinkClick({ href: "tel:+34972123456", siteHost: "www.catalunyainfo.com", locale: "ca", channelUrl: "https://whatsapp.com/channel/x", inSources: false, inCalculator: false, placement: PLACE_CONTACT_PLACEMENT }), null);
  // The town page marks its three contact blocks (first-screen facts, the several-centre "today" table and each
  // centre's list) and the listener sends it.
  const page = read("src/components/programmatic/recycling-centres/TownPage.tsx");
  assert.equal(page.match(/data-ci-placement=\{PLACE_CONTACT_PLACEMENT\}/g)?.length, 3);
  assert.match(read("src/components/AnalyticsClicks.tsx"), /classifyPlaceContactClick\(/);
  assert.match(read("docs/ANALYTICS.md"), /`place_contact_click`/);
});

test("past the published local holidays the first screen says a local holiday cannot be ruled out; never otherwise", () => {
  const known = dayIn("girona", "2026-12-01", "ca");
  assert.equal(known.localKnown, true);
  assert.equal(localUnknownNote(known, "2026-12-01", "ca"), null);
  const later = { kind: "ordinary" as const, name: null, localKnown: false };
  assert.match(localUnknownNote(later, "2031-01-20", "ca")!, /festes locals de 2031 encara no s'han publicat al DOGC/);
  assert.match(localUnknownNote(later, "2031-01-20", "es")!, /fiestas locales de 2031/);
  assert.match(localUnknownNote(later, "2031-01-20", "en")!, /2031 local holidays are not yet published/);
  assert.equal(localUnknownNote({ kind: "regional", name: "Cap d'Any", localKnown: false }, "2031-01-01", "ca"), null);
});

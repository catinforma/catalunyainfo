import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { classifyPlaceContactClick } from "../src/lib/analytics/clicks.ts";
import { PLACE_CONTACT_PLACEMENT } from "../src/lib/analytics/events.ts";
import { townHub } from "../src/lib/engagement/town-hub.ts";
import { articleFirst } from "../scripts/itv-stations-snapshot.ts";
import { TITLE_MAX, answerText, hubDescription, hubTitle, stationDescription, stationLead, stationTitle } from "../src/lib/programmatic/itv-stations/copy.ts";
import { ITV_AS_OF, ITV_MAX_AGE_DAYS, ITV_STATIONS_REREAD_BY, SNAPSHOT, dayIn, madridNow, nearest, nextSaturday, scheduleOf, stationBySlug, stationOn } from "../src/lib/programmatic/itv-stations/data.ts";
import { OPERATORS } from "../src/lib/programmatic/itv-stations/operators.ts";
import { ITV_FEATURED, ITV_STATIONS, itvHubPath, itvStationPath, itvStationsInTown } from "../src/lib/programmatic/itv-stations/paths.ts";
import { itvLocaleFor, itvStationStaticParams, resolveItvStation } from "../src/lib/programmatic/itv-stations/routing.ts";
import { dayAnswer, nowState, specialDaysFrom, t } from "../src/lib/programmatic/itv-stations/schedule.ts";
import { SCHEDULES } from "../src/lib/programmatic/itv-stations/schedules.ts";
import { itvStationsPaths } from "../src/lib/programmatic/itv-stations/sitemap.ts";
import { itvHubDataset, stationSchema } from "../src/lib/programmatic/itv-stations/structured.ts";

/**
 * ITV stations of Catalonia (informes/2026-12-02-temes-cotxe.md brief 1;
 * lib/programmatic/itv-stations/): the snapshot's age and the 2026 texts'
 * re-read day, the hand-structured hours against the register's text, the
 * "open today/now" answers on holidays, eves, special days and around
 * midnight, words, routes, registrations and markup.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const st = (slug: string) => stationBySlug(slug)!;
const at = (slug: string, iso: string, lang: "ca" | "es" | "en" = "ca") => dayAnswer(scheduleOf(st(slug)), iso, dayIn(st(slug), iso, lang).kind);

/* ----------------------------------------------------------- date guards */

test(`date guard: the ITV snapshot is younger than ${ITV_MAX_AGE_DAYS} days (re-read by ${addDays(ITV_AS_OF, ITV_MAX_AGE_DAYS)})`, () => {
  assert.equal(ITV_AS_OF, SNAPSHOT.readOn, "ITV_AS_OF must be the snapshot's readOn");
  assert.ok(
    today() < addDays(ITV_AS_OF, ITV_MAX_AGE_DAYS),
    `The register (7dyp-y4dd) was read on ${SNAPSHOT.readOn}. Run \`npm run itv-stations:snapshot -- check\`; on a changed text, rebuild (\`-- build\`) and re-structure that station in schedules.ts; move ITV_AS_OF, log it in docs/SEO_EXPERIMENTS.md, deploy and publish the \`itv-estacions\` group.`,
  );
});

test(`date guard: the stations' hours are the ${SCHEDULES[0]!.year} texts; read the next year's by ${ITV_STATIONS_REREAD_BY}`, () => {
  for (const s of SCHEDULES) assert.equal(s.year, 2026, `${s.id}: schedule year`);
  assert.ok(
    today() <= ITV_STATIONS_REREAD_BY,
    "The register's hours say 'General 2026'. Re-read 7dyp-y4dd for the 2027 texts, re-structure schedules.ts (year, special days), move ITV_STATIONS_REREAD_BY, deploy and publish `itv-estacions`. Until then the pages flag 2027 days as unconfirmed.",
  );
});

/* -------------------------------------------------------------- snapshot */

test("the snapshot: 50 stations of the Generalitat register, the slugs of paths.ts, coordinates in Catalonia", () => {
  assert.equal(SNAPSHOT.schema, 1);
  assert.equal(SNAPSHOT.source.id, "7dyp-y4dd");
  assert.match(SNAPSHOT.source.attribution, /Empresa i Treball/);
  assert.equal(SNAPSHOT.stations.length, 50, "the register had 50 stations on 2 Dec 2026: a new or closed station needs schedules.ts and paths.ts");
  assert.deepEqual(
    SNAPSHOT.stations.map((s) => [s.slug, s.townSlug]),
    ITV_STATIONS.map(([slug, town]) => [slug, town]),
  );
  assert.equal(new Set(SNAPSHOT.stations.map((s) => s.id)).size, 50);
  for (const s of SNAPSHOT.stations) {
    assert.ok(s.lat > 40.4 && s.lat < 42.9 && s.lon > 0.1 && s.lon < 3.4, `${s.id}: ${s.lat},${s.lon}`);
    assert.match(s.ine, /^\d{5}$/);
    assert.ok(OPERATORS[s.operator], s.id);
    assert.ok(s.phone === null || /^\d{9}$/.test(s.phone), s.id);
    assert.ok(s.comarca, `${s.id}: no comarca`);
  }
  // Barcelona's six stations carry their names; Palamós keeps its own slug.
  assert.deepEqual(itvStationsInTown("barcelona").map((x) => x.slug).sort(), ["barcelona-avila", "barcelona-caracas", "barcelona-corsega", "barcelona-diputacio", "barcelona-motors", "barcelona-puigmadrona"]);
  assert.equal(st("palamos").townSlug, "palamos-i-sant-joan");
  assert.equal(st("el-pont-de-suert").town, "el Pont de Suert");
  assert.equal(articleFirst("Borges Blanques, les"), "les Borges Blanques");
});

test("every station has one schedule, written from exactly the register's text", () => {
  assert.equal(SCHEDULES.length, SNAPSHOT.stations.length);
  for (const s of SNAPSHOT.stations) {
    const sc = scheduleOf(s);
    assert.equal(sc.quote, s.hoursText, `${s.id}: the register's text changed; re-structure it in schedules.ts`);
    assert.equal(sc.weeks.filter((w) => w.months === null).length, 1, `${s.id}: one default week`);
    for (const w of sc.weeks) assert.equal(w.week[6]!.length, 0, `${s.id}: no station opens on Sundays by default`);
    for (const r of sc.rules) assert.ok(r.from <= r.to, `${s.id}: ${r.from}..${r.to}`);
  }
  // Only TÜV Rheinland, TÜV SÜD and Itevelesa texts list no special day.
  const general = SNAPSHOT.stations.filter((s) => !scheduleOf(s).specialDaysListed).map((s) => s.operator);
  assert.equal(general.length, 16);
  assert.ok(general.every((o) => o === "tuv-rheinland" || o === "tuv-sud" || o === "itevelesa"));
});

/* ------------------------------------------------------------- answers */

test("ordinary days and Saturdays read from the text", () => {
  // Sant Cugat (TÜV Rheinland): "De dilluns a divendres de 7h a 21. Dissabte de 8h a 14h".
  assert.deepEqual(at("sant-cugat-del-valles", "2026-12-02"), { kind: "hours", intervals: t("7-21"), special: false });
  assert.deepEqual(at("sant-cugat-del-valles", "2026-12-05"), { kind: "hours", intervals: t("8-14"), special: false });
  assert.deepEqual(at("sant-cugat-del-valles", "2026-12-06"), { kind: "hours", intervals: [], special: false });
  // Còrsega names no Saturday: closed.
  assert.deepEqual(at("barcelona-corsega", "2026-12-05"), { kind: "hours", intervals: [], special: false });
  // Applus Mon-Thu vs Friday (Sant Just Desvern).
  assert.deepEqual(at("sant-just-desvern", "2026-12-03"), { kind: "hours", intervals: t("7-22"), special: false });
  assert.deepEqual(at("sant-just-desvern", "2026-12-04"), { kind: "hours", intervals: t("7-21"), special: false });
  // Reus: split day.
  assert.deepEqual(at("reus", "2026-12-02"), { kind: "hours", intervals: t("6-14,14:30-21:30"), special: false });
  // Puigcerdà: closed on Mondays, Tuesday to Saturday.
  assert.deepEqual(at("puigcerda", "2026-11-30"), { kind: "hours", intervals: [], special: false });
  assert.deepEqual(at("puigcerda", "2026-12-05"), { kind: "hours", intervals: t("8-14,15-17"), special: false });
  // Lleida: June-July week.
  assert.deepEqual(at("lleida", "2026-06-15"), { kind: "hours", intervals: t("6-21"), special: false });
  assert.deepEqual(at("lleida", "2026-11-16"), { kind: "hours", intervals: t("7-21"), special: false });
});

test("special days: named dates win whatever the weekday; ranges give Mon-Fri, Saturdays unknown", () => {
  assert.deepEqual(at("badalona", "2026-12-22"), { kind: "hours", intervals: t("7-14"), special: true });
  assert.deepEqual(at("girona", "2026-12-21"), { kind: "hours", intervals: t("8-18"), special: true });
  // Móra la Nova is closed on Saturdays, but the text names Saturday 12 Dec.
  assert.deepEqual(at("mora-la-nova", "2026-12-12"), { kind: "hours", intervals: t("7-15"), special: true });
  assert.deepEqual(at("mora-la-nova", "2026-12-05"), { kind: "hours", intervals: [], special: false });
  // Montblanc: Saturday 5 Dec named.
  assert.deepEqual(at("montblanc", "2026-12-05"), { kind: "hours", intervals: t("7-14"), special: true });
  // Puigcerdà's August Sundays.
  assert.deepEqual(at("puigcerda", "2026-08-02"), { kind: "hours", intervals: t("8-14"), special: true });
  // Applus range 4 Aug - 12 Sep: weekdays 7-14, Saturdays unknown.
  assert.deepEqual(at("badalona", "2026-08-05"), { kind: "hours", intervals: t("7-14"), special: true });
  assert.equal(at("badalona", "2026-08-08").kind, "unknown");
  // Controlauto "Agost: del 3 al 28": 31 Aug unknown, July Saturdays unknown.
  assert.equal(at("vic", "2026-08-31").kind, "unknown");
  assert.equal(at("vic", "2026-07-04").kind, "unknown");
  assert.deepEqual(at("vic", "2026-07-07"), { kind: "hours", intervals: t("6:30-21:05"), special: true });
  // Upcoming special days for the page's list and markup.
  assert.deepEqual(
    specialDaysFrom(scheduleOf(st("badalona")), "2026-12-02").map((d) => d.date),
    ["2026-12-22", "2026-12-23", "2026-12-29", "2026-12-30"],
  );
});

test("holidays are never 'open' unless the text names the day; eves are unknown; another year is unconfirmed", () => {
  // 8 Dec (Immaculada), 25 and 26 Dec: Catalonia-wide.
  for (const slug of ["sant-cugat-del-valles", "badalona", "girona", "argentona"]) {
    for (const iso of ["2026-12-08", "2026-12-25", "2026-12-26"]) {
      const a = at(slug, iso);
      assert.equal(a.kind, "holiday-unknown", `${slug} ${iso}`);
    }
  }
  // Argentona is left out of the 2026 local order: Catalonia-wide days still count, local ones are unknown.
  assert.deepEqual(dayIn(st("argentona"), "2026-12-08", "ca").kind, "regional");
  assert.equal(dayIn(st("argentona"), "2026-12-09", "ca").localKnown, false);
  // A local holiday: Barcelona, La Mercè (24 Sep 2026).
  assert.equal(dayIn(st("barcelona-corsega"), "2026-09-24", "ca").kind, "local");
  assert.equal(at("barcelona-corsega", "2026-09-24").kind, "holiday-unknown");
  // Eves.
  assert.equal(at("sant-cugat-del-valles", "2026-12-24").kind, "eve-unknown");
  assert.equal(at("badalona", "2026-12-31").kind, "eve-unknown");
  // A named eve wins: Girona names 5 Jan (8-18).
  assert.deepEqual(at("girona", "2026-01-05"), { kind: "hours", intervals: t("8-18"), special: true });
  // 2027: weekly hours, unconfirmed.
  assert.equal(at("sant-cugat-del-valles", "2027-01-04").kind, "other-year");
  assert.equal(at("girona", "2027-01-05").kind, "eve-unknown");
  assert.equal(at("girona", "2027-01-06").kind, "holiday-unknown");
  // Words: a holiday answer never says it opens.
  for (const lang of ["ca", "es", "en"] as const) {
    const sd = stationOn(st("badalona"), "2026-12-08", lang, "10:00");
    assert.equal(sd.now, null);
    const lead = stationLead(sd, lang);
    assert.doesNotMatch(lead, /(obre de \d|abre de \d|opens \d)/, lead);
    assert.match(lead, /Immaculada|Inmaculada|Immaculate/, lead);
  }
});

test("now and midnight: closing time, before opening, Madrid's date after 23:00 UTC", () => {
  assert.deepEqual(nowState(t("7-21"), "21:00"), { state: "after" });
  assert.deepEqual(nowState(t("7-21"), "20:59"), { state: "open", until: "21:00" });
  assert.deepEqual(nowState(t("7-21"), "00:00"), { state: "before", opens: "07:00" });
  assert.deepEqual(nowState(t("6-14,14:30-21:30"), "14:10"), { state: "between", reopens: "14:30" });
  // 2 Dec 2026 22:59 UTC is 23:59 in Madrid (same day); 23:00 UTC is midnight of the 3rd.
  assert.deepEqual(madridNow(new Date("2026-12-02T22:59:00Z")), { date: "2026-12-02", time: "23:59" });
  assert.deepEqual(madridNow(new Date("2026-12-02T23:00:00Z")), { date: "2026-12-03", time: "00:00" });
  // New Year's night: the page renders for 1 Jan 2027, a holiday.
  const ny = madridNow(new Date("2026-12-31T23:30:00Z"));
  assert.deepEqual(ny, { date: "2027-01-01", time: "00:30" });
  const sd = stationOn(st("girona"), ny.date, "ca", ny.time);
  assert.equal(sd.answer.kind, "holiday-unknown");
  assert.equal(sd.now, null);
  // Saturday of the week.
  assert.equal(nextSaturday("2026-12-02"), "2026-12-05");
  assert.equal(nextSaturday("2026-12-05"), "2026-12-05");
  assert.equal(nextSaturday("2026-12-06"), "2026-12-12");
});

/* ----------------------------------------------------------------- words */

test("titles fit in 60 characters, no brackets, all different; descriptions name the operator", () => {
  for (const locale of ["ca", "es", "en"] as const) {
    const titles = SNAPSHOT.stations.map((s) => stationTitle(s, locale));
    assert.equal(new Set(titles).size, titles.length, locale);
    for (const title of [...titles, hubTitle(locale)]) {
      assert.ok(title.length <= TITLE_MAX, `${title} (${title.length})`);
      assert.ok(title.length >= 30, `${title} (${title.length})`);
      assert.doesNotMatch(title, /[[\]{}()]/);
    }
    for (const s of SNAPSHOT.stations) {
      assert.ok(stationDescription(s, locale).includes(OPERATORS[s.operator].brand));
      assert.ok(stationDescription(s, locale).length <= 200, stationDescription(s, locale));
    }
    assert.ok(hubDescription(locale).length <= 200);
  }
  assert.equal(stationTitle(st("sant-cugat-del-valles"), "ca"), "ITV de Sant Cugat del Vallès: horari d'avui, preu i cita");
  assert.equal(stationTitle(st("vic"), "es"), "ITV de Vic: horario de hoy y sábado, precio y cita previa");
  assert.equal(stationTitle(st("barcelona-corsega"), "ca"), "ITV Barcelona Còrsega: horari d'avui, dissabte, preu i cita");
  assert.equal(answerText(at("badalona", "2026-12-22"), dayIn(st("badalona"), "2026-12-22", "ca"), "2026-12-22", "ca"), "obre de 7 a 14 h (horari especial d'aquest dia)");
});

/* ------------------------------------------------------- routes, sitemap */

test("routes: itv serves ca and es, itv-stations-catalonia serves en; unknown slugs and locales 404", () => {
  assert.equal(itvLocaleFor("itv", "ca"), "ca");
  assert.equal(itvLocaleFor("itv", "es"), "es");
  assert.equal(itvLocaleFor("itv", "en"), null);
  assert.equal(itvLocaleFor("itv-stations-catalonia", "en"), "en");
  assert.equal(itvLocaleFor("itv-stations-catalonia", "ca"), null);
  assert.equal(resolveItvStation("itv", "ca", "sant-cugat-del-valles")?.station.id, "B22");
  assert.equal(resolveItvStation("itv", "ca", "terrassa"), null);
  assert.equal(resolveItvStation("itv", "fr", "vic"), null);
  assert.equal(itvStationStaticParams("itv", "estacio").length, 100);
  assert.equal(itvStationStaticParams("itv-stations-catalonia", "station").length, 50);
  assert.equal(itvStationPath("en", "vic"), "/en/itv-stations-catalonia/vic/");
  assert.equal(itvHubPath("es"), "/es/itv/");
  for (const folder of ["itv", "itv-stations-catalonia"]) {
    const hub = read(`src/app/(public)/[locale]/${folder}/page.tsx`);
    assert.match(hub, /revalidate = 1800/);
    assert.match(hub, /dynamicParams = true/);
  }
});

test("sitemap, publish group, llms.txt and body dates know the family (153 URLs, hubs first)", () => {
  const paths = itvStationsPaths().map((p) => p.path);
  assert.equal(paths.length, 153);
  assert.equal(new Set(paths).size, 153);
  assert.deepEqual(paths.slice(0, 3), ["/ca/itv/", "/es/itv/", "/en/itv-stations-catalonia/"]);
  for (const p of itvStationsPaths()) assert.equal(p.lastModified, SNAPSHOT.readOn);
  assert.match(read("src/app/sitemap.ts"), /dated\("itv-estacions", \[\.\.\.itvStationsSitemapEntries\(\)\], \{ dataOnly: true \}\)/);
  assert.match(read("src/app/api/admin/publish/route.ts"), /wants\("itv-estacions"\)\) codePaths\.push\(\.\.\.itvStationsPaths\(\)/);
  assert.match(read("scripts/lib/body-families.ts"), /"itv-estacions": urls\(\(\) => itvStationsSitemapEntries\(\)\)/);
  assert.match(read("src/lib/seo/llms.ts"), /ITV \(vehicle inspection\) stations in Catalonia/);
});

test("links: the calculator lists the hub and the most searched stations; town hubs link the stations both ways", () => {
  const calc = read("src/components/programmatic/itv/ItvPage.tsx");
  assert.match(calc, /itvHubPath\(locale\)/);
  for (const [slug] of ITV_FEATURED) assert.ok(stationBySlug(slug), slug);
  // Station pages link the calculator.
  assert.match(read("src/components/programmatic/itv-stations/StationPage.tsx"), /calcPath\("itv", locale\)/);
  // Barcelona's holiday page links the hub (six stations); a station page lists no ITV.
  const bcn = townHub("barcelona", "ca", "holidays", "2026-12-02")!;
  assert.deepEqual(
    bcn.links.filter((l) => l.family === "itv").map((l) => [l.href, l.label]),
    [["/ca/itv/", "Les 6 estacions d'ITV de Barcelona: horari d'avui i cita"]],
  );
  const cugat = townHub("sant-cugat-del-valles", "es", "holidays", "2026-12-02")!;
  assert.ok(cugat.links.some((l) => l.href === "/es/itv/sant-cugat-del-valles/" && l.label === "ITV de Sant Cugat del Vallès: horario de hoy y cita previa"));
  const own = townHub("sant-cugat-del-valles", "ca", "itv", "2026-12-02");
  assert.ok(own && !own.links.some((l) => l.family === "itv"));
  assert.ok(own.links.some((l) => l.href === "/ca/festius/sant-cugat-del-valles/"));
  // Nearest stations: three, and another operator among them.
  for (const s of SNAPSHOT.stations) {
    const n = nearest(s);
    assert.equal(n.length, 3);
    assert.ok(n.some((x) => x.station.operator !== s.operator), s.id);
  }
});

/* --------------------------------------------------- markup and analytics */

test("markup: AutomotiveBusiness with the upcoming special days; Dataset credits the Generalitat", () => {
  const node = stationSchema(st("badalona"), "es", "2026-12-02");
  assert.equal(node["@type"], "AutomotiveBusiness");
  assert.equal(node.telephone, "+34 902930200");
  const special = node.specialOpeningHoursSpecification as { validFrom: string }[];
  assert.deepEqual(special.map((x) => x.validFrom), ["2026-12-22", "2026-12-23", "2026-12-29", "2026-12-30"]);
  assert.equal((node.openingHoursSpecification as unknown[]).length, 6);
  const lleida = stationSchema(st("lleida"), "ca", "2026-12-02");
  assert.equal(lleida.openingHoursSpecification, undefined, "two weeks a year: no all-year spec");
  const ds = itvHubDataset("ca") as { creator: { name: string } };
  assert.equal(ds.creator.name, "Generalitat de Catalunya. Departament d'Empresa i Treball");
});

test("analytics: the contact block's phone, map and booking links send place_contact_click", () => {
  const click = (href: string) => classifyPlaceContactClick({ href, locale: "ca", placement: PLACE_CONTACT_PLACEMENT });
  assert.deepEqual(click("tel:+34902930200")?.params, { method: "phone", locale: "ca" });
  assert.deepEqual(click("https://www.openstreetmap.org/?mlat=41.4&mlon=2.1#map=17/41.4/2.1")?.params, { method: "map", locale: "ca" });
  assert.deepEqual(click(OPERATORS.applus.booking!)?.params, { method: "web", locale: "ca" });
  assert.match(read("src/components/programmatic/itv-stations/StationPage.tsx"), /data-ci-placement=\{PLACE_CONTACT_PLACEMENT\}/);
});

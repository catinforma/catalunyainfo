import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { hasEnglish, townBySlug, towns } from "../src/lib/programmatic/christmas-fairs/data.ts";
import { FAIRS_LOCALES, townPath } from "../src/lib/programmatic/christmas-fairs/paths.ts";
import { eventEndRefreshPaths } from "../src/lib/programmatic/christmas-fairs/snippet-refresh.ts";
import { christmasFairEvents, fairHasEvent } from "../src/lib/programmatic/christmas-fairs/structured.ts";
import type { Fair } from "../src/lib/programmatic/christmas-fairs/types.ts";
import { graph, townPlaceId } from "../src/lib/seo/jsonld.ts";

/*
 * Event structured data for the Christmas fair town pages (3 Dec 2026, worker
 * 34A), against Google's Event documentation read that day ("Last updated
 * 2026-09-08"): required name, startDate, location (Place with name and
 * PostalAddress); recommended endDate, eventStatus, description, image,
 * organizer; one event per leaf page, none on the hub; no hour unless known.
 */

const ROOT = join(import.meta.dirname, "..");
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const WINTER_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+01:00$/;
const SEASON_START = "2026-11-01";

type Node = Record<string, unknown>;
type Location = { "@type": string; "@id"?: string; name: string; containedInPlace?: { "@id": string }; address: Record<string, string> };

function localesOf(slug: string) {
  const town = townBySlug(slug)!;
  return FAIRS_LOCALES.filter((l) => l !== "en" || hasEnglish(town));
}

test("every town page's Event JSON-LD is valid and carries Google's required properties (ca, es, en)", () => {
  let events = 0;
  for (const town of towns()) {
    for (const locale of localesOf(town.slug)) {
      const path = townPath(locale, town.slug);
      const nodes = christmasFairEvents(town.fairs, path, locale, { today: SEASON_START }) as Node[];
      // The page's script parses as JSON and keeps every Event.
      const doc = JSON.parse(graph(nodes)) as { "@graph": Node[] };
      assert.equal(doc["@graph"].filter((n) => n["@type"] === "Event").length, nodes.length, path);
      for (const ev of nodes) {
        events++;
        assert.equal(ev["@type"], "Event");
        assert.ok(typeof ev.name === "string" && ev.name.length > 0, path);
        const fair = town.fairs.find((f) => String(ev["@id"]).endsWith(`#event-${f.id.replace(/[^a-z0-9-]+/gi, "-")}`))!;
        assert.ok(fair, `${path} ${String(ev["@id"])}`);
        // Hours only when the organiser's page gives the day's times; otherwise the date alone.
        const pattern = fair.details?.times ? WINTER_DATE_TIME : ISO_DATE;
        assert.match(String(ev.startDate), pattern, path);
        assert.match(String(ev.endDate), pattern, path);
        assert.ok(String(ev.startDate).slice(0, 10) <= String(ev.endDate).slice(0, 10), path);
        assert.equal(ev.eventStatus, "https://schema.org/EventScheduled");
        assert.equal(ev.eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode");
        const loc = ev.location as Location;
        assert.equal(loc["@type"], "Place");
        assert.ok(loc.name.length > 0, path);
        assert.equal(loc.address["@type"], "PostalAddress");
        assert.ok((loc.address.addressLocality ?? "").length > 0 && (loc.address.addressRegion ?? "").length > 0, path);
        assert.equal(loc.address.addressCountry, "ES");
        // Nothing the sources do not give: no street address, postcode, coordinates, prices or performers.
        assert.equal(loc.address.streetAddress, undefined);
        assert.equal(loc.address.postalCode, undefined);
        assert.equal((loc as Node).geo, undefined);
        assert.equal(ev.offers, undefined);
        assert.equal(ev.performer, undefined);
        // The municipality's Place is the location, or contains the venue.
        assert.equal(loc["@id"] ?? loc.containedInPlace?.["@id"], townPlaceId(town.ine), path);
        if (ev.url !== undefined) assert.match(String(ev.url), /^https?:\/\//);
        if (ev.organizer !== undefined) {
          const org = ev.organizer as Node;
          assert.equal(org["@type"], "Organization");
          assert.ok(String(org.name).length > 0);
          if (org.url !== undefined) assert.match(String(org.url), /^https?:\/\//);
        }
      }
    }
  }
  assert.ok(events > 100, `${events} events`);
});

test("past fairs (ended before the render day) and unconfirmed fairs emit no Event", () => {
  // Canyelles: 21-22 and 28-29 Nov 2026.
  const canyelles = townBySlug("canyelles")!;
  for (const locale of localesOf("canyelles")) {
    const path = townPath(locale, "canyelles");
    assert.equal(christmasFairEvents(canyelles.fairs, path, locale, { today: "2026-11-22" }).length, 2, "the last day still counts");
    assert.equal(christmasFairEvents(canyelles.fairs, path, locale, { today: "2026-11-23" }).length, 1);
    assert.equal(christmasFairEvents(canyelles.fairs, path, locale, { today: "2026-12-03" }).length, 0);
  }
  // A fair whose organiser's page still shows no 2026 edition (organisers.ts UNCONFIRMED_FAIRS).
  const unconfirmed = towns().flatMap((t) => t.fairs).filter((f) => f.unconfirmed);
  assert.ok(unconfirmed.length > 0);
  for (const f of unconfirmed) assert.equal(fairHasEvent(f, SEASON_START), false, f.id);
  for (const locale of FAIRS_LOCALES) assert.deepEqual(christmasFairEvents(unconfirmed, "/x/", locale, { today: SEASON_START }), []);
  // Dates to confirm, and a confirmed fair once unconfirmed is cleared.
  const vic = townBySlug("vic")!.fairs[0]!;
  assert.equal(fairHasEvent({ ...vic, toConfirm: true }, SEASON_START), false);
  assert.equal(fairHasEvent(vic, SEASON_START), true);
  assert.equal(fairHasEvent(vic, "2027-01-05"), false);
});

test("location: the venue the source writes, inside the municipality; a vague place leaves the municipality", () => {
  const vic = townBySlug("vic")!;
  const ev = christmasFairEvents(vic.fairs, townPath("es", "vic"), "es", { today: SEASON_START })[0] as Node;
  const loc = ev.location as Location;
  assert.equal(loc.name, vic.fairs[0]!.place);
  assert.equal(loc.containedInPlace?.["@id"], townPlaceId(vic.ine));
  assert.equal(loc["@id"], undefined);
  assert.equal(loc.address.addressLocality, "Vic");
  const base: Fair = vic.fairs[0]!;
  for (const place of ["Diferents espais", null]) {
    const e = christmasFairEvents([{ ...base, place }], "/ca/fires-de-nadal/vic/", "ca", { today: SEASON_START })[0] as Node;
    const l = e.location as Location;
    assert.equal(l.name, "Vic");
    assert.equal(l["@id"], townPlaceId(vic.ine));
  }
});

test("organizer: the organiser's own pages, else the fairs calendar's registered organiser; never a listing's publisher", () => {
  // Calendar row with no details read: the registered organiser and its website.
  const arbucies = townBySlug("arbucies")!;
  const fair = arbucies.fairs[0]!;
  assert.equal(fair.source, "fairs");
  const ev = christmasFairEvents(arbucies.fairs, townPath("ca", "arbucies"), "ca", { today: SEASON_START })[0] as Node;
  assert.equal((ev.organizer as Node).name, fair.organiser);
  assert.equal((ev.organizer as Node).url, fair.webReplaced ? undefined : (fair.web ?? undefined));
  // A replaced (council) website is not given as the organiser's.
  const replaced = christmasFairEvents([{ ...fair, webReplaced: true }], "/ca/x/", "ca", { today: SEASON_START })[0] as Node;
  assert.equal((replaced.organizer as Node).url, undefined);
  // An organiser-page entry without details: its publisher (e.g. "Ajuntament de Barcelona (Guia BCN)") is not the organiser.
  const barcelona = townBySlug("barcelona")!;
  for (const f of barcelona.fairs.filter((x) => x.source === "organiser" && !x.details?.organizer)) {
    const e = christmasFairEvents([f], "/ca/fires-de-nadal/barcelona/", "ca", { today: SEASON_START })[0] as Node;
    assert.equal(e.organizer, undefined, f.id);
  }
  // An agenda row: no organiser in the source.
  const agenda = towns().flatMap((t) => t.fairs).find((f) => f.source === "agenda" && !f.details)!;
  assert.equal((christmasFairEvents([agenda], "/ca/x/", "ca", { today: SEASON_START })[0] as Node).organizer, undefined);
});

test("the 00:05 cron re-renders a town the night after its fair ends, so its Event comes off", () => {
  assert.deepEqual(eventEndRefreshPaths("2026-11-23"), ["/ca/fires-de-nadal/canyelles", "/es/mercados-navidad/canyelles"]);
  // Every path is a town page with a fair that ended the day before.
  for (const day of ["2026-11-30", "2026-12-07", "2026-12-14", "2026-12-24"]) {
    for (const p of eventEndRefreshPaths(day)) assert.match(p, /^\/(ca\/fires-de-nadal|es\/mercados-navidad|en\/christmas-markets)\/[a-z0-9-]+$/, `${day} ${p}`);
  }
  assert.ok(eventEndRefreshPaths("2026-12-14").length > 0);
  assert.deepEqual(eventEndRefreshPaths("2026-12-03"), []);
  const cron = readFileSync(join(ROOT, "src/app/api/cron/publish-scheduled/route.ts"), "utf8");
  assert.match(cron, /const fairEventPaths = eventEndRefreshPaths\(todayInCatalonia\(\)\);\s*for \(const path of fairEventPaths\) revalidate\(path\);/);
  assert.ok(cron.indexOf("eventEndRefreshPaths(") < cron.indexOf("const db = getDb()"), "before the database step");
  // The town route renders with the Madrid day; the hub has no Event.
  const routes = readFileSync(join(ROOT, "src/components/programmatic/christmas-fairs/routes.tsx"), "utf8");
  assert.match(routes, /christmasFairEvents\(town\.fairs, townPath\(locale, town\.slug\), locale, \{ today: todayInCatalonia\(\)/);
  const hub = routes.slice(routes.indexOf("export function HubRoute"), routes.indexOf("export function townMetadata"));
  assert.ok(hub.length > 0 && !hub.includes("christmasFairEvents"));
});

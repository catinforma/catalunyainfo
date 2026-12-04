/**
 * The comarca index of the Catalonia weekend hubs (lot 43B, 4 Dec 2026):
 * the weekend window it is built for (fixed dates, Europe/Madrid), the
 * grouping and filtering of the Generalitat's agenda, the zone each comarca
 * links, the copy, and that no Event markup comes with it.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { todayInCatalonia } from "../src/lib/content/holidays/calendar.ts";
import { weekendWindow } from "../src/lib/content/weekend/agenda.ts";
import type { AgendaItem } from "../src/lib/programmatic/weekend/agenda-list.ts";
import { COMARCA_CAP, COMARCA_COPY, comarcaIndex, zoneForComarca } from "../src/lib/programmatic/weekend/comarca-index.ts";
import { comarcaName, municipality, shippedZones } from "../src/lib/programmatic/weekend/data.ts";

const ROOT = join(import.meta.dirname, "..");
const WINDOW = { from: "2026-12-04", to: "2026-12-06" };
const SHIPPED = shippedZones();
const capitalComarca = (ine: string) => municipality(ine)?.comarca;

let seq = 0;
function item(over: Partial<AgendaItem>): AgendaItem {
  seq++;
  return {
    id: `gencat:${seq}`,
    source: "gencat",
    title: `Activitat ${seq}`,
    venue: "",
    moreVenues: 0,
    town: "Figueres",
    district: "",
    ine: "17066",
    comarca: "02",
    province: "17",
    start: "2026-12-05",
    end: "2026-12-05",
    days: null,
    time: null,
    price: null,
    free: false,
    type: "other",
    recommended: false,
    startsThisWeekend: true,
    url: `https://agenda.cultura.gencat.cat/ca/activitat.html/2026120${String(seq).padStart(7, "0")}`,
    ...over,
  };
}

/* ------------------------------------------------------------------ window */

test("weekend window, December 2026, Madrid clock", () => {
  // Thursday 3 Dec: the coming weekend. Friday to Sunday: this one. Monday 7 Dec: the next.
  assert.deepEqual(weekendWindow("2026-12-03"), { from: "2026-12-04", to: "2026-12-06", long: false });
  assert.deepEqual(weekendWindow("2026-12-04"), { from: "2026-12-04", to: "2026-12-06", long: false });
  assert.deepEqual(weekendWindow("2026-12-06"), { from: "2026-12-04", to: "2026-12-06", long: false });
  assert.deepEqual(weekendWindow("2026-12-07"), { from: "2026-12-11", to: "2026-12-13", long: false });
  // 23:30 UTC on Thursday 3 Dec is already Friday 4 Dec in Madrid (CET, UTC+1).
  assert.equal(todayInCatalonia(new Date("2026-12-03T23:30:00Z")), "2026-12-04");
  assert.equal(todayInCatalonia(new Date("2026-12-03T22:59:00Z")), "2026-12-03");
  // Friday 1 Jan 2027 is a holiday: that weekend is a long one starting on it.
  assert.deepEqual(weekendWindow("2026-12-30"), { from: "2027-01-01", to: "2027-01-03", long: true });
});

/* ---------------------------------------------------------------- grouping */

test("groups by comarca in Catalan name order, counts free/family/fairs, dedupes, skips rows without a comarca", () => {
  const a = item({ comarca: "10", town: "Palafrugell", ine: "17117", free: true, type: "family" });
  const items = [
    a,
    { ...a }, // same id twice: counted once
    item({ comarca: "10", town: "la Bisbal d'Empordà", ine: "17022", type: "fairs" }),
    item({ comarca: "02", town: "Figueres" }),
    item({ comarca: "13", town: "Barcelona", ine: "08019", province: "08" }),
    item({ comarca: "", town: "", ine: "", province: "17" }), // the row names only a province
  ];
  const groups = comarcaIndex(items, WINDOW, "2026-12-04", comarcaName, SHIPPED, capitalComarca);
  assert.deepEqual(groups.map((g) => g.name), ["Alt Empordà", "Baix Empordà", "Barcelonès"]);
  const baix = groups[1]!;
  assert.equal(baix.total, 2);
  assert.equal(baix.free, 1);
  assert.equal(baix.family, 1);
  assert.equal(baix.fairs, 1);
  assert.equal(baix.anchor, "comarca-baix-emporda");
});

test("a page rendered on Sunday drops Friday- and Saturday-only activities; a comarca left empty disappears", () => {
  const items = [
    item({ comarca: "24", town: "Vic", ine: "08298", province: "08", start: "2026-12-04", end: "2026-12-04" }),
    item({ comarca: "24", town: "Vic", ine: "08298", province: "08", start: "2026-12-05", end: "2026-12-08" }),
    item({ comarca: "33", town: "Lleida", ine: "25120", province: "25", start: "2026-12-05", end: "2026-12-05" }),
    // Sessions listed by the source: on Friday only, though the range runs to Sunday.
    item({ comarca: "21", town: "Mataró", ine: "08121", province: "08", start: "2026-12-04", end: "2026-12-06", days: ["2026-12-04"] }),
  ];
  const saturday = comarcaIndex(items, WINDOW, "2026-12-05", comarcaName, SHIPPED, capitalComarca);
  assert.deepEqual(saturday.map((g) => [g.code, g.total]), [["24", 1], ["33", 1]].sort((x, y) => comarcaName(x[0] as string).localeCompare(comarcaName(y[0] as string), "ca")));
  const sunday = comarcaIndex(items, WINDOW, "2026-12-06", comarcaName, SHIPPED, capitalComarca);
  assert.deepEqual(sunday.map((g) => [g.code, g.total]), [["24", 1]]);
  // After the weekend nothing of it is listed (the page has moved to the next window by then).
  assert.deepEqual(comarcaIndex(items, WINDOW, "2026-12-07", comarcaName, SHIPPED, capitalComarca), []);
});

test("caps each comarca, orders by first day, shorter run, title; towns by number of activities", () => {
  const many = Array.from({ length: COMARCA_CAP + 4 }, (_, i) =>
    item({ comarca: "21", province: "08", town: i < 6 ? "Mataró" : i < 10 ? "Calella" : "Arenys de Mar", ine: "08121", title: `T${String(i).padStart(2, "0")}`, start: i % 2 ? "2026-12-06" : "2026-12-05", end: i % 2 ? "2026-12-06" : "2026-12-05" }),
  );
  many.push(item({ comarca: "21", province: "08", town: "Mataró", title: "Llarga", start: "2026-11-27", end: "2026-12-23" }));
  const [maresme] = comarcaIndex(many, WINDOW, "2026-12-04", comarcaName, SHIPPED, capitalComarca);
  assert.equal(maresme!.total, COMARCA_CAP + 5);
  assert.equal(maresme!.items.length, COMARCA_CAP);
  // Saturday items first (by end, then title), the long run that is on Friday before all of them.
  assert.equal(maresme!.items[0]!.title, "Llarga");
  assert.equal(maresme!.items[1]!.title, "T00");
  assert.ok(maresme!.items.slice(1).every((it, i, arr) => i === 0 || arr[i - 1]!.start <= it.start));
  assert.deepEqual(maresme!.towns, ["Mataró", "Arenys de Mar", "Calella"]);
});

/* ------------------------------------------------------------------- zones */

test("each comarca links the best zone page that ships", () => {
  const z = (code: string, provinces: string[]) => zoneForComarca(code, provinces, SHIPPED, capitalComarca);
  assert.equal(z("13", ["08"]), "barcelona"); // Barcelonès: the city page
  assert.equal(z("20", ["17"]), "girona"); // Gironès: Girona's province page, capital first
  assert.equal(z("33", ["25"]), "lleida"); // Segrià
  assert.equal(z("36", ["43"]), "tarragona"); // Tarragonès
  assert.equal(z("21", ["08"]), "maresme"); // its own zone
  assert.equal(z("10", ["17"]), "baix-emporda");
  assert.equal(z("40", ["08"]), "valles-occidental");
  // Alt Empordà has a zone definition but no page (p25 under MIN_EVENTS): the Costa Brava brand.
  assert.ok(!SHIPPED.some((s) => s.id === "alt-emporda"));
  assert.equal(z("02", ["17"]), "costa-brava");
  assert.equal(z("15", ["17", "25", "25"]), "pirineu"); // Cerdanya
  assert.equal(z("24", ["08"]), "provincia-barcelona"); // Osona: no zone, no brand page
  assert.equal(z("24", []), null);
  assert.equal(zoneForComarca("21", ["08"], [], capitalComarca), null); // nothing ships
});

/* -------------------------------------------------------------------- copy */

test("copy: explicit dates, plurals, no placeholders, ca/es/en", () => {
  const ca = COMARCA_COPY.ca.summary(153, 34, "Del divendres 4 de desembre al diumenge 6 de desembre de 2026");
  assert.match(ca, /^153 activitats de l'Agenda Cultural de Catalunya en 34 comarques, del divendres 4 de desembre al diumenge 6 de desembre de 2026\./);
  assert.match(COMARCA_COPY.es.summary(1, 1, "Del viernes 4 de diciembre al domingo 6 de diciembre de 2026"), /^1 actividad .* en 1 comarca, del viernes 4/);
  assert.match(COMARCA_COPY.en.summary(2, 2, "Friday 4 Dec – Sunday 6 Dec 2026"), /Friday 4 Dec – Sunday 6 Dec 2026\./);
  assert.equal(COMARCA_COPY.ca.count(12, 1), "12 activitats, 1 gratuïta");
  assert.equal(COMARCA_COPY.es.count(1, 0), "1 actividad");
  assert.equal(COMARCA_COPY.ca.towns(["Figueres", "Roses", "l'Escala"], 2), "Figueres, Roses, l'Escala i 2 municipis més");
  assert.equal(COMARCA_COPY.es.towns(["Vic", "Manlleu"], 0), "Vic y Manlleu");
  assert.equal(COMARCA_COPY.en.towns(["Vic"], 1), "Vic and 1 more town");
  assert.equal(COMARCA_COPY.ca.zoneLink("al Baix Empordà"), "Què fer al Baix Empordà aquest cap de setmana");
  for (const locale of ["ca", "es", "en"] as const) {
    const c = COMARCA_COPY[locale];
    for (const text of [c.heading, c.summary(3, 2, "X"), c.count(3, 2), c.towns(["A", "B"], 3), c.zoneLink("Z"), c.more(4), c.agendaName]) {
      assert.doesNotMatch(text, /undefined|NaN|\{|\}/, `${locale}: ${text}`);
    }
  }
});

/* ------------------------------------------------------------------ wiring */

test("the three Catalonia hubs render the index after the day-by-day list; no Event markup in it", () => {
  const hub = readFileSync(join(ROOT, "src/components/programmatic/weekend/HubPage.tsx"), "utf8");
  const en = readFileSync(join(ROOT, "src/components/programmatic/weekend/EnglishWeekend.tsx"), "utf8");
  const index = readFileSync(join(ROOT, "src/components/programmatic/weekend/ComarcaIndex.tsx"), "utf8");
  for (const src of [hub, en]) {
    const list = src.indexOf('<AgendaList locale={locale} id="agenda"') >= 0 ? src.indexOf('<AgendaList locale={locale} id="agenda"') : src.indexOf('<AgendaList locale="en" id="agenda"');
    const comarques = src.indexOf("<ComarcaIndex ");
    assert.ok(list > 0 && comarques > list, "ComarcaIndex after the hub's AgendaList");
  }
  // Zone pages keep their own lists only.
  const zone = readFileSync(join(ROOT, "src/components/programmatic/weekend/ZonePage.tsx"), "utf8");
  assert.doesNotMatch(zone, /ComarcaIndex/);
  assert.doesNotMatch(index, /JsonLd|eventSchema|townEventSchema|"@type"/);
  // Rows link the official page of each activity (the shared row component).
  assert.match(index, /<Item key=\{item\.id\} item=\{item\}/);
});

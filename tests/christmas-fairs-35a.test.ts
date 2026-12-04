import assert from "node:assert/strict";
import { test } from "node:test";

import { FAIRS, townBySlug } from "../src/lib/programmatic/christmas-fairs/data.ts";
import { fairRows } from "../src/lib/programmatic/christmas-fairs/facts.ts";
import { factsContextFor } from "../src/lib/programmatic/christmas-fairs/page-facts.ts";
import { townPath } from "../src/lib/programmatic/christmas-fairs/paths.ts";
import { christmasFairEvents } from "../src/lib/programmatic/christmas-fairs/structured.ts";

/*
 * Lot 35A (3 Dec 2026): the Christmas fair pages in striking distance (GSC 3-30 Nov: Espinelves 9.6-10.2,
 * Caldes de Montbui 8.1, Santa Llúcia 9.3-10.4, Vic 6.3, Olot 6.7) get a day-by-day table from the
 * organisers' programmes (`details.days`), the stall count in the key facts, and the Event's
 * `isAccessibleForFree` where an official page says the fair is free. Body only: titles, descriptions,
 * H1s and leads are locked until 18-26 Dec (docs/SEO_EXPERIMENTS.md).
 */

const IDS = {
  espinelves: "vm32:24032308",
  caldes: "vm32:24032937",
  santaLlucia: "agenda:2026110300020",
  vic: "org:vic-artesania-de-nadal",
  olot: "vm32:24032768",
} as const;

const byId = new Map(FAIRS.map((f) => [f.id, f]));
const fair = (id: string) => {
  const f = byId.get(id);
  assert.ok(f, id);
  return f!;
};

/**
 * Re-read the four long-weekend fairs (4-8 Dec) on their organisers' pages on the Friday or Saturday morning.
 * Done 4 Dec 2026, 00:08 CET (worker 39B): all four unchanged; Caldes' place corrected to the organiser's
 * "Centre Històric". The bridge fairs end on 8 Dec (Vic carries on under VIC_REREAD_BY): from 10 Dec this
 * guard fails so that it is deleted.
 */
const PONT_FAIRS_REREAD_BY = "2026-12-09";
/** Santa Llúcia's activities (the Diada of 12 Dec) and Vic's second weekend (12-13 Dec): re-read before them. */
const SANTA_LLUCIA_REREAD_BY = "2026-12-11";
const VIC_REREAD_BY = "2026-12-11";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());

test("35A: every fair's day table sits inside its dates, in order, on open days, in three languages", () => {
  for (const f of FAIRS) {
    const days = f.details?.days ?? [];
    let last = "";
    for (const d of days) {
      assert.match(d.date, /^\d{4}-\d{2}-\d{2}$/, f.id);
      assert.ok(d.date >= f.start && d.date <= f.end, `${f.id}: ${d.date} outside ${f.start}..${f.end}`);
      assert.ok(d.date > last, `${f.id}: ${d.date} out of order`);
      assert.ok(!f.closed.includes(d.date), `${f.id}: ${d.date} is a closed day`);
      last = d.date;
      for (const locale of ["ca", "es", "en"] as const) {
        assert.ok(d.hours[locale].trim() && d.what[locale].trim(), `${f.id} ${d.date} ${locale}`);
        assert.doesNotMatch(d.what[locale], /\*\*|\]\(/, `${f.id} ${d.date} ${locale}: plain text`);
      }
    }
  }
  for (const id of Object.values(IDS)) assert.ok((fair(id).details?.days?.length ?? 0) > 0, `${id} has a day table`);
});

test("35A: Espinelves ends on Tuesday 8 December, as its official site says", () => {
  const f = fair(IDS.espinelves);
  assert.equal(f.end, "2026-12-08");
  assert.equal(f.details!.days!.at(-1)!.date, "2026-12-08");
  assert.match(f.details!.days!.at(-1)!.what.ca, /Cursa de l'Avet a les 19 h/);
  // Weekdays close at 18 h; Saturdays, holidays and Monday 7 at 20 h.
  assert.equal(f.details!.days!.find((d) => d.date === "2026-12-04")!.hours.ca, "10 a 18 h");
  assert.equal(f.details!.days!.find((d) => d.date === "2026-12-07")!.hours.ca, "10 a 20 h");
});

test("35A: Santa Llúcia, 3 Dec re-read: 180 + 31 stalls, the giant tió's new days, free entry in the Event", () => {
  const f = fair(IDS.santaLlucia);
  const text = (locale: "ca" | "es" | "en") => f.details!.programme.map((l) => l[locale]).join(" ");
  assert.match(text("ca"), /211 parades, 180 .* i 31 d'artesania/);
  assert.doesNotMatch(text("ca"), /181|14, 15, 16, 17/);
  assert.match(text("ca"), /5, 6, 7, 8, 13 i 19 de desembre.*4, 11, 12 i 18/);
  assert.match(text("es"), /Jaume Collboni/);
  const rows = fairRows(f, factsContextFor(townBySlug("barcelona")!), "ca");
  assert.match(rows.find((r) => r.key === "stalls")!.value, /^211: 180/);
  assert.match(rows.find((r) => r.key === "entry")!.value, /Activitat gratuïta/);
  const events = christmasFairEvents([f], townPath("ca", "barcelona"), "ca", { today: "2026-12-03" });
  assert.equal(events[0]!.isAccessibleForFree, true);
});

test("35A: no other fair claims free entry without an official source", () => {
  const free = FAIRS.filter((f) => f.details?.free).map((f) => f.id);
  // 4 Dec 2026 (worker 46A): the Fira de Reis, "Entrada Gratuïta" on the City Council's activity page.
  assert.deepEqual(free, [IDS.santaLlucia, "org:barcelona-fira-de-reis"]);
  const caldes = christmasFairEvents([fair(IDS.caldes)], townPath("ca", "caldes-de-montbui"), "ca", { today: "2026-12-03" });
  assert.equal(caldes[0]!.isAccessibleForFree, undefined);
});

test("35A: Caldes, Vic and Olot carry the programme read on 3 Dec", () => {
  const caldes = fair(IDS.caldes);
  assert.equal(caldes.details!.days![0]!.hours.ca, "18 a 20 h");
  assert.match(caldes.details!.tickets!.ca, /tassa 6 € i ampolla de caldo termal 5 €/);
  const vic = fair(IDS.vic);
  assert.equal(vic.details!.days!.length, 15);
  assert.match(vic.details!.tickets!.ca, /des de 8 €/);
  assert.match(fairRows(vic, factsContextFor(townBySlug("vic")!), "es").find((r) => r.key === "stalls")!.value, /^Una treintena/);
  const olot = fair(IDS.olot);
  assert.deepEqual(olot.details!.days!.map((d) => d.hours.ca), ["10 a 20 h", "10 a 20 h", "10 a 19 h"]);
  assert.match(olot.details!.programme.map((l) => l.ca).join(" "), /Ferrarons, Bellaire, Alfons V i Major/);
});

test("date guard: the long-weekend fairs (Espinelves, Caldes, Olot, Vic) re-read before 4-8 Dec", () => {
  assert.ok(
    today() <= PONT_FAIRS_REREAD_BY,
    `the long-weekend fairs (Espinelves, Caldes, Olot to 8 Dec) are over: delete this guard (Vic stays under VIC_REREAD_BY)`,
  );
});

test("date guard: Santa Llúcia's activities and Vic's 12-13 Dec days re-read before that weekend", () => {
  assert.ok(today() <= SANTA_LLUCIA_REREAD_BY, "re-read firadesantallucia.cat/activitats.php (Diada 12 Dec, tió days) and bump SANTA_LLUCIA_REREAD_BY to before 19 Dec");
  assert.ok(today() <= VIC_REREAD_BY, "re-read vicfires.cat/fira-d-artesania-de-nadal-2026 and bump VIC_REREAD_BY to before 19 Dec");
});

test("39B (4 Dec): Caldes is placed where its organiser puts it on the long weekend, not the calendar's opening-night square", () => {
  const caldes = fair(IDS.caldes);
  assert.equal(caldes.place, "Centre històric");
  assert.equal(caldes.placeFromDataset, false);
  assert.match(caldes.hours!.ca, /només a la plaça de la Font del Lleó/);
  for (const id of Object.values(IDS)) if (id !== IDS.santaLlucia) assert.equal(fair(id).details!.readOn, "2026-12-04", id);
});

test("45B (4 Dec 2026): Santa Llúcia's day table gives the hours of every day left, 4-23 Dec, and names 13 December as Santa Llúcia's day", () => {
  const days = fair(IDS.santaLlucia).details!.days!;
  const expected: string[] = [];
  for (let d = 4; d <= 23; d++) expected.push(`2026-12-${String(d).padStart(2, "0")}`);
  assert.deepEqual(days.map((d) => d.date), expected);
  for (const d of days) assert.equal(d.hours.ca, "10 a 21 h", d.date);
  const santaLlucia = days.find((d) => d.date === "2026-12-13")!;
  assert.match(santaLlucia.what.ca, /^Dia de Santa Llúcia/);
  assert.match(santaLlucia.what.es, /^Día de Santa Llúcia/);
  assert.match(santaLlucia.what.en, /^Saint Lucy's day/);
  assert.equal(fair(IDS.santaLlucia).details!.readOn, "2026-12-04");
});

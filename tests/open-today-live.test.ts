import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { addDays, buildWindow, dayFrom, packDays, unpackDays, windowAt } from "../src/lib/live/town-day.ts";
import { cell, comingAnswer, comingDayLabel, nextOpeningText, stationLead } from "../src/lib/programmatic/itv-stations/copy.ts";
import { ITV_WINDOW_DAYS, SNAPSHOT as ITV, dayIn as itvDayIn, itvLive, itvWindow, scheduleOf, stationBySlug, stationOn } from "../src/lib/programmatic/itv-stations/data.ts";
import { comingDays, liveDay, liveOn, nextOpening, wantsNextOpening } from "../src/lib/programmatic/itv-stations/live.ts";
import { dayAnswer } from "../src/lib/programmatic/itv-stations/schedule.ts";
import { hubAnswerCell, hubTodayCell } from "../src/lib/programmatic/recycling-centres/copy.ts";
import { SNAPSHOT as RC, dayIn as rcDayIn, hubLive, townDays, townToday } from "../src/lib/programmatic/recycling-centres/data.ts";
import { firstCentreOn } from "../src/lib/programmatic/recycling-centres/today.ts";

/**
 * "Open today?" redone in the browser (worker 43C, 4 Dec 2026): the
 * recycling-centre hub's "today" column and the ITV station pages and hub.
 * The browser's code (lib/live/town-day.ts, itv-stations/live.ts,
 * recycling-centres/today.ts) over the data the pages embed must give the
 * server's answer for every town and station, every day of December 2026 to
 * the end of 2027; then fixed days (a weekday, Saturday, Sunday, 8 and 25
 * December) for the new "next opening" and "coming holidays" lines.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const LANGS = ["ca", "es", "en"] as const;

function* days(from: string, to: string) {
  for (let iso = from; iso <= to; iso = addDays(iso, 1)) yield iso;
}

/* ------------------------------------------------------- shared pieces */

test("packDays / unpackDays give each town's list back (sorted by date), and the same day answers", () => {
  const lists = RC.pilot.map((t) => townDays(t.slug, "ca"));
  const p = packDays(lists);
  assert.ok(p.shared.length > 10, "Catalonia-wide days are shared");
  assert.ok(p.own.every((o) => o === null || o.length < 10), "only the local days are per town");
  lists.forEach((l, i) => {
    const back = unpackDays(p, i);
    if (l === null) return assert.equal(back, null);
    assert.deepEqual(back, [...l].sort((a, b) => a.d.localeCompare(b.d)), RC.pilot[i]!.slug);
  });
  // A single list stays whole (nothing to share).
  assert.deepEqual(packDays([[{ d: "2026-12-08", k: "regional", n: "x" }]]).own[0]!.length, 1);
});

test("buildWindow / windowAt: the day's text and flag inside the window, null outside", () => {
  const w = buildWindow("2026-12-04", 3, ["a"], (_k, iso) => ({ text: iso === "2026-12-05" ? "dissabte" : "feiner", opens: iso !== "2026-12-06" }));
  assert.deepEqual(windowAt(w, "a", "2026-12-05"), { text: "dissabte", opens: true });
  assert.deepEqual(windowAt(w, "a", "2026-12-06"), { text: "feiner", opens: false });
  assert.equal(windowAt(w, "a", "2026-12-07"), null);
  assert.equal(windowAt(w, "a", "2026-12-03"), null);
  assert.equal(windowAt(w, "b", "2026-12-04"), null);
  assert.equal(w.texts.length, 2);
});

/* ------------------------------------------------------ recycling hub */

test("recycling hub: the browser's cell equals the server's for every pilot town, Dec 2026 to Dec 2027, ca/es/en", () => {
  for (const lang of LANGS) {
    const hub = hubLive(lang);
    RC.pilot.forEach((t, i) => {
      const list = unpackDays(hub.days, i);
      for (const iso of days("2026-12-01", "2027-12-31")) {
        const server = hubTodayCell(townToday(t, iso, "11:00", rcDayIn(t.slug, iso, lang))[0], lang);
        const client = hubAnswerCell(firstCentreOn(hub.towns[i]!.hours, list, iso, hub.localThrough), lang);
        assert.equal(client, server, `${lang} ${t.slug} ${iso}`);
      }
    });
  }
});

test("recycling hub: fixed days — Girona Friday 4 Dec 9-20, Sunday 6 Dec 10-14, 8 and 25 Dec closed; Salt 8 Dec «Festiu: truca-hi»", () => {
  const hub = hubLive("ca");
  const cellOf = (slug: string, iso: string) => {
    const i = RC.pilot.findIndex((t) => t.slug === slug);
    return hubAnswerCell(firstCentreOn(hub.towns[i]!.hours, unpackDays(hub.days, i), iso, hub.localThrough), "ca");
  };
  assert.equal(cellOf("girona", "2026-12-04"), "De 9 a 20 h");
  assert.equal(cellOf("girona", "2026-12-05"), "De 9 a 20 h");
  assert.equal(cellOf("girona", "2026-12-06"), "De 10 a 14 h");
  assert.equal(cellOf("girona", "2026-12-08"), "Tancat");
  assert.equal(cellOf("girona", "2026-12-25"), "Tancat");
  assert.equal(cellOf("salt", "2026-12-08"), "Festiu: truca-hi");
});

test("recycling hub: the page renders the browser islands, no server-only today column", () => {
  const page = read("src/components/programmatic/recycling-centres/HubPage.tsx");
  assert.match(page, /<RcHubRows data=\{live\} \/>/);
  assert.match(page, /<RcHubLead data=\{live\} \/>/);
  assert.doesNotMatch(page, /hubTodayCell\(/);
  assert.match(read("src/components/programmatic/recycling-centres/RcHubLive.tsx"), /^"use client";/);
});

/* ---------------------------------------------------------------- ITV */

test("ITV: the browser's day and answer equal the server's for all 50 stations, Dec 2026 to Dec 2027, ca/es/en", () => {
  for (const lang of LANGS) {
    for (const s of ITV.stations) {
      const live = itvLive(s, lang);
      for (const iso of days("2026-12-01", "2027-12-31")) {
        const server = itvDayIn(s, iso, lang);
        assert.deepEqual(liveDay(live, iso), server, `${lang} ${s.id} ${iso}`);
        assert.deepEqual(liveOn(live, iso, "10:00").answer, dayAnswer(scheduleOf(s), iso, server.kind), `${lang} ${s.id} ${iso}`);
      }
    }
  }
});

test("ITV: the embedded schedule drops the long texts only", () => {
  const s = stationBySlug("badalona")!;
  const live = itvLive(s, "ca");
  assert.equal(live.schedule.quote, "");
  assert.equal(live.schedule.operator!.quote, "");
  assert.deepEqual(live.schedule.rules, scheduleOf(s).rules);
  assert.deepEqual(live.schedule.operator!.days, scheduleOf(s).operator!.days);
  assert.ok(scheduleOf(s).quote.length > 50, "the server's schedule keeps its quote");
});

test("ITV window (hub, nearest table): every station's cell equals the server's for each day of the window", () => {
  const from = "2026-12-04";
  const w = itvWindow(ITV.stations, from, "ca", (sd) => cell(sd.answer, "ca"));
  for (const s of ITV.stations)
    for (let i = 0; i < ITV_WINDOW_DAYS; i++) {
      const iso = addDays(from, i);
      const sd = stationOn(s, iso, "ca");
      assert.deepEqual(windowAt(w, s.id, iso), { text: cell(sd.answer, "ca"), opens: sd.answer.kind === "hours" && sd.answer.intervals.length > 0 }, `${s.id} ${iso}`);
    }
  assert.equal(windowAt(w, "B02", addDays(from, ITV_WINDOW_DAYS)), null);
  assert.ok(JSON.stringify(w).length < 12_000, `the hub's window stays small (${JSON.stringify(w).length} bytes)`);
});

const badalona = () => itvLive(stationBySlug("badalona")!, "ca");
const santCeloni = () => itvLive(stationBySlug("sant-celoni")!, "ca");

test("ITV Badalona, a weekday: Friday 4 Dec 2026 open 7-21; at 21:30 closed, next opening tomorrow Saturday at 8", () => {
  const st = badalona();
  const am = liveOn(st, "2026-12-04", "10:00");
  assert.equal(stationLead(am, "ca"), "Avui, divendres 4 de desembre, l'ITV de Badalona obre de 7 a 21 h.");
  assert.deepEqual(am.now, { state: "open", until: "21:00" });
  assert.equal(wantsNextOpening(am), false);
  const pm = liveOn(st, "2026-12-04", "21:30");
  assert.equal(wantsNextOpening(pm), true);
  assert.equal(nextOpeningText(nextOpening(st, "2026-12-04", "21:30"), "2026-12-04", "ca"), "Pròxima obertura: demà, dissabte 5 de desembre, a les 8 h.");
  assert.equal(nextOpeningText(nextOpening(st, "2026-12-04", "21:30"), "2026-12-04", "es"), "Próxima apertura: mañana, sábado 5 de diciembre, a las 8 h.");
});

test("ITV Badalona, Saturday 5 and Sunday 6 Dec: next opening Monday 7 Dec at 7 (the operator's short day)", () => {
  const st = badalona();
  assert.deepEqual(liveOn(st, "2026-12-05", "15:00").now, { state: "after" });
  const n = nextOpening(st, "2026-12-05", "15:00")!;
  assert.deepEqual([n.date, n.at, n.firm, n.doubtful.length], ["2026-12-07", "07:00", true, 0]);
  assert.equal(nextOpeningText(n, "2026-12-05", "en"), "Next opening: Monday 7 December at 7:00.");
  // Sunday 6 Dec (the Constitution falls on a Sunday and Catalonia does not move it): an ordinary closed Sunday.
  const sun = liveOn(st, "2026-12-06", "11:00");
  assert.deepEqual(sun.now, { state: "closed-all-day" });
  assert.equal(wantsNextOpening(sun), true);
  assert.equal(nextOpening(st, "2026-12-06", "11:00")!.date, "2026-12-07");
});

test("ITV Badalona, 8 and 25 Dec: closed (operator); next opening 9 and 28 Dec at 7", () => {
  const st = badalona();
  const imm = liveOn(st, "2026-12-08", "10:00");
  assert.deepEqual(imm.answer, { kind: "hours", intervals: [], special: true, byOperator: true });
  assert.equal(nextOpeningText(nextOpening(st, "2026-12-08", "10:00"), "2026-12-08", "ca"), "Pròxima obertura: demà, dimecres 9 de desembre, a les 7 h.");
  // 7 Dec after 14 h (short day): 8 Dec is closed per the operator, so the next opening is the 9th, no doubt.
  const n7 = nextOpening(st, "2026-12-07", "15:00")!;
  assert.deepEqual([n7.date, n7.doubtful.length], ["2026-12-09", 0]);
  assert.equal(nextOpeningText(nextOpening(st, "2026-12-25", "10:00"), "2026-12-25", "ca"), "Pròxima obertura: dilluns 28 de desembre a les 7 h.");
});

test("ITV Badalona coming days from 4 Dec: 7 (7-14), 8, 24, 25, 26 Dec closed per the operator; the Sunday holiday left out", () => {
  const c = comingDays(badalona(), "2026-12-04");
  assert.deepEqual(
    c.map((x) => `${comingDayLabel(x, "ca")}: ${comingAnswer(x, "ca")}`),
    [
      "Dilluns 7 de desembre: oberta de 7 a 14 h (ho diu l'operador)",
      "Dimarts 8 de desembre (la Immaculada): tancada (ho diu l'operador)",
      "Dijous 24 de desembre (la vigília de Nadal): tancada (ho diu l'operador)",
      "Divendres 25 de desembre (Nadal): tancada (ho diu l'operador)",
      "Dissabte 26 de desembre (Sant Esteve): tancada (ho diu l'operador)",
    ],
  );
});

test("ITV Sant Celoni (TÜV SÜD, no special days published): 8 Dec «no consta», never open; the next certain opening names it", () => {
  const st = santCeloni();
  const imm = liveOn(st, "2026-12-08", "10:00");
  assert.equal(imm.answer.kind, "holiday-unknown");
  assert.equal(imm.now, null);
  assert.doesNotMatch(stationLead(imm, "ca"), /obre de/);
  const c = comingDays(st, "2026-12-04");
  assert.equal(c[0]!.date, "2026-12-08");
  assert.equal(comingAnswer(c[0]!, "ca"), "no consta si obre: consulta l'horari oficial");
  assert.equal(comingAnswer(c[0]!, "es"), "no consta si abre: consulta el horario oficial");
  assert.equal(
    nextOpeningText(nextOpening(st, "2026-12-07", "22:00"), "2026-12-07", "ca"),
    "Pròxima obertura segura: dimecres 9 de desembre a les 7 h. Abans, no consta si obre el dimarts 8 de desembre (la Immaculada): consulta l'horari oficial de l'operador.",
  );
});

test("ITV Sant Celoni, 25 Dec and New Year: unknown days named; a 2027 day only on the 2026 general hours", () => {
  const st = santCeloni();
  const n25 = nextOpening(st, "2026-12-25", "10:00")!;
  assert.equal(n25.date, "2026-12-28");
  assert.deepEqual(n25.doubtful.map((d) => d.date), ["2026-12-26"]);
  const nye = nextOpening(st, "2026-12-31", "22:00")!;
  assert.deepEqual([nye.date, nye.at, nye.firm], ["2027-01-02", "07:00", false]);
  assert.deepEqual(nye.doubtful.map((d) => d.date), ["2027-01-01"]);
  assert.match(nextOpeningText(nye, "2026-12-31", "ca"), /^Pròxima obertura: dissabte 2 de gener a les 7 h, segons l'horari general del 2026 \(el del 2027 encara no és al registre de la Generalitat\): confirma-ho amb l'operador\. Abans, no consta si obre el divendres 1 de gener/);
});

test("ITV: the station page and the hub render the browser islands", () => {
  const page = read("src/components/programmatic/itv-stations/StationPage.tsx");
  for (const island of ["<ItvLead data={live} />", "<ItvNext data={live}", "<ItvSaturday data={live} />", "<ItvComing data={live}", "<ItvNowNote", "<ItvCell w={nearWindow}"]) assert.ok(page.includes(island), island);
  const hub = read("src/components/programmatic/itv-stations/HubPage.tsx");
  assert.ok(hub.includes("<ItvHubLead w={w}") && hub.includes("<ItvHubRows"));
  assert.match(read("src/components/programmatic/itv-stations/ItvLive.tsx"), /^"use client";/);
  // Same first sentence on the server as in the browser's first render (the clock starts from `initial`).
  const s = stationBySlug("badalona")!;
  assert.deepEqual(liveOn(itvLive(s, "ca"), "2026-12-04", "10:00"), stationOn(s, "2026-12-04", "ca", "10:00"));
  assert.deepEqual(dayFrom(null, "2026-12-04", "2026-12-31"), { kind: "ordinary", name: null, localKnown: false });
});

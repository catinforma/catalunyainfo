import assert from "node:assert/strict";
import { test } from "node:test";

import { HOURS } from "../src/lib/content/batch02/hours.ts";
import { DAY_DEPENDENT_BLOCKS } from "../src/lib/content/day-dependent.ts";
import { metroDay, metroLines } from "../src/lib/content/metro/tonight.ts";

// Barcelona's two local days in 2026 (Generalitat open data b4eh-r8up).
const BCN_2026 = ["2026-05-25", "2026-09-24"];

test("weekday rules follow TMB: midnight, Friday 2:00, Saturday all night, Sunday continues", () => {
  assert.deepEqual(metroDay("2026-10-22"), { date: "2026-10-22", opensAtFive: true, close: "midnight" }); // Thursday
  assert.equal(metroDay("2026-10-23").close, "two"); // Friday
  assert.equal(metroDay("2026-10-24").close, "allNight"); // Saturday
  const sunday = metroDay("2026-10-25");
  assert.equal(sunday.opensAtFive, false);
  assert.equal(sunday.close, "midnight");
  assert.equal(metroDay("2026-10-26").opensAtFive, true);
});

test("the night before a public holiday closes at 2:00, the holiday itself at midnight", () => {
  // Tuesday 8 Dec 2026 is the Immaculate Conception; Monday 7 Dec is its eve.
  assert.equal(metroDay("2026-12-07").close, "two");
  assert.equal(metroDay("2026-12-08").close, "midnight");
  // Sunday 24 May 2026 is the eve of Barcelona's local Whit Monday.
  assert.equal(metroDay("2026-05-24", BCN_2026).close, "two");
  assert.equal(metroDay("2026-05-24").close, "midnight");
});

test("special nights: all night on 23 Jun, 23 Sep and 31 Dec; 23:00 on 24 Dec", () => {
  assert.equal(metroDay("2026-06-23").close, "allNight");
  assert.equal(metroDay("2026-09-23", BCN_2026).close, "allNight");
  assert.equal(metroDay("2026-12-31").close, "allNight");
  assert.equal(metroDay("2027-01-01").opensAtFive, false);
  assert.equal(metroDay("2026-12-24").close, "eleven");
});

test("the printed lines name the day and the hour in each language", () => {
  const ca = metroLines("2026-10-23", "ca");
  assert.match(ca.today, /^Avui, divendres, 23 d'octubre de 2026, el metro obre a les 5:00 i tanca a les 2:00/);
  assert.match(ca.tomorrow, /^Demà, dissabte, .*no tanca en tota la nit\.$/);
  assert.match(metroLines("2026-10-25", "es").today, /sin parar desde la noche anterior y cierra a medianoche/);
  assert.match(metroLines("2026-10-22", "en").today, /^Today, Thursday 22 October 2026, the metro opens at 5:00 and closes at midnight\.$/);
});

/**
 * Metro guide, 28 Oct 2026 (TMB hours page and tram.cat): the metro does not
 * "open at 5:00 every day" - on Sunday it has been running since Saturday
 * night - and the guide answers the tram and Montjuïc funicular timetables
 * with their validity dates.
 */
test("the metro guide never says it opens at 5:00 every day, and gives tram and funicular hours", async () => {
  const { bodyToPlainText } = await import("../src/lib/content/blocks.ts");
  const everyDay = { ca: /5:00\*{0,2} cada dia|5:00 cada dia/, es: /5:00\*{0,2} todos los días/, en: /5:00\*{0,2} every day/ };
  const funicular = { ca: /26 d'octubre de 2026 al 28 de març de 2027/, es: /26 de octubre de 2026 al 28 de marzo de 2027/, en: /26 October 2026 to 28 March 2027/ };
  for (const locale of ["ca", "es", "en"] as const) {
    const blocks = HOURS.editions[locale].blocks as { type: string; rows?: string[][] }[];
    const text = bodyToPlainText(HOURS.editions[locale].blocks);
    assert.doesNotMatch(text, everyDay[locale], `${locale}: "opens at 5:00 every day"`);
    assert.match(text, funicular[locale], `${locale}: funicular winter dates`);
    assert.match(text, /22:30/, `${locale}: tram on 24 December`);
    const tables = blocks.filter((b) => b.type === "table");
    assert.equal(tables.length, 2, `${locale}: metro + tram tables`);
    // Six day types, plus TMB's seven outer L9 Sud / L10 Sud stations (5:00-24:00 every day, re-read 30 Oct 2026).
    assert.equal(tables[0]?.rows?.length, 7, `${locale}: six day types and the outer stations`);
    assert.match(tables[0]?.rows?.[6]?.[0] ?? "", /Mas Blau.*La Factoria/, `${locale}: outer stations row`);
    assert.match(tables[0]?.rows?.[6]?.[2] ?? "", /24 (December|de diciembre|de desembre)/, `${locale}: 23:00 on 24 December`);
    assert.equal(tables[1]?.rows?.length, 4, `${locale}: four tram rows`);
    assert.doesNotMatch(text, /Aerob[uú]s[^.]*24 (hores|horas|hours)/, `${locale}: the airport bus is not said to run 24 hours`);
  }
});

test("the metro guide carries the block right after its lead, and the cron refreshes it", () => {
  assert.ok(DAY_DEPENDENT_BLOCKS.includes("metroTonight"));
  for (const locale of ["ca", "es", "en"] as const) {
    const body = HOURS.editions[locale].blocks;
    assert.equal(body[1]?.type, "metroTonight", locale);
  }
});

/**
 * Top-3 push, 30 Oct 2026: the EN snippet answers the three closing times
 * (Saturday all night was missing from the title), the first line of every
 * edition names the last metro, and the "last metro" question has its own H2.
 */
test("metro hours: the EN snippet and every lead give the last-metro answer first", async () => {
  const { bodyToPlainText } = await import("../src/lib/content/blocks.ts");
  const en = HOURS.editions.en;
  assert.ok(en.seoTitle.length <= 60, en.seoTitle);
  assert.ok(en.seoDescription.length <= 155, String(en.seoDescription.length));
  // 6 Nov 2026 (CTR sweep): the timetable left the title (0.1-0.7 % at 6) and
  // stays in the description; the title asks for today's answer.
  assert.match(en.seoTitle, /^Barcelona metro hours today/);
  assert.match(en.seoDescription, /midnight.*2:00.*Saturdays it runs all night/);
  assert.match(bodyToPlainText(en.blocks).slice(0, 120), /last Barcelona metro leaves at midnight/);
  const lastTrain = { ca: "A quina hora passa l'últim metro?", es: "¿A qué hora pasa el último metro?", en: "What time is the last metro in Barcelona?" };
  for (const locale of ["ca", "es", "en"] as const) {
    const headings = (HOURS.editions[locale].blocks as { type: string; text?: string }[]).filter((b) => b.type === "heading").map((b) => b.text);
    assert.ok(headings.includes(lastTrain[locale]), `${locale}: last-metro H2`);
    assert.doesNotMatch(bodyToPlainText(HOURS.editions[locale].blocks), /every 20 minutes on every line|cada 20 minutos en todas las líneas|cada 20 minuts a totes les línies/, `${locale}: NitBus frequency is not claimed for every line`);
  }
  assert.equal(HOURS.verifiedAt, "2026-10-30");
});

/* -------------------------------------------------------------------------- */
/* Lot 35C (3 Dec 2026): the next seven days, and Christmas 2026-27           */
/* -------------------------------------------------------------------------- */

test("the week fold: seven days from today, TMB's rules, holidays marked", async () => {
  const { metroWeek } = await import("../src/lib/content/metro/tonight.ts");
  const ca = metroWeek("2026-12-03", "ca");
  assert.equal(ca.rows.length, 7);
  assert.deepEqual(ca.rows.map((r) => r.hours), [
    "5:00 – 24:00", // Thu 3
    "5:00 – 2:00", // Fri 4
    "5:00 – tota la nit", // Sat 5
    "obert des de la nit anterior – 24:00", // Sun 6
    "5:00 – 2:00", // Mon 7, eve of 8 Dec
    "5:00 – 24:00", // Tue 8, Immaculate Conception
    "5:00 – 24:00",
  ]);
  assert.equal(ca.rows[5]?.holiday, true);
  assert.equal(ca.rows[0]?.day, "dijous 3 de desembre");
  assert.equal(metroWeek("2026-12-03", "en").rows[1]?.day, "Friday 4 December");
});

test("Christmas 2026-27 table: standing rules on this season's days, last season beside them, in a window", async () => {
  const { christmasMetroRows, bridgeLine } = await import("../src/lib/content/batch02/hours.ts");
  const en = christmasMetroRows("en");
  assert.deepEqual(en.map((r) => r[1]), [
    // 4 Dec 2026: TMB's 2026-27 notice (press room, 04.12.2026) covers 24 Dec-5 Jan; 6 Jan keeps the standing rule.
    "until 23:00 (2026-27)", // Thu 24 Dec
    "5:00 to 2:00 (2026-27)", // Fri 25 Dec
    "all night (2026-27)", // Sat 26 Dec
    "all night, until 2:00 on 2 January (2026-27)", // Thu 31 Dec
    "non-stop until 2:00 (2026-27)", // Fri 1 Jan
    "until 2:00 (2026-27)", // Tue 5 Jan, eve of Epiphany
    "until midnight (standing timetable)", // Wed 6 Jan
  ]);
  assert.match(en[1]?.[2] ?? "", /\(2025\)$/);
  assert.equal(bridgeLine("es"), "**Puente de diciembre:** sábado 5 de diciembre, toda la noche; domingo 6 de diciembre, hasta medianoche; lunes 7 de diciembre, hasta las 2:00; martes 8 de diciembre, hasta medianoche.");
  for (const locale of ["ca", "es", "en"] as const) {
    const windows = HOURS.editions[locale].blocks.filter((b) => b.type === "dateWindow") as unknown as { until: string; on: { type: string }[] }[];
    assert.equal(windows.length, 2, `${locale}: Christmas section and bridge line`);
    assert.equal(windows[0]?.until, "2027-01-07T00:00:00+01:00");
    assert.equal(windows[1]?.until, "2026-12-09T00:00:00+01:00");
    assert.ok(windows[0]?.on.some((b) => b.type === "table"), `${locale}: the table is inside the window`);
  }
});

test("date guard: TMB's Christmas 2026-27 notice is re-read by 7, 23 and 30 December", async () => {
  const { METRO_XMAS_AS_OF, metroXmasRereadDue } = await import("../src/lib/content/batch02/hours.ts");
  assert.equal(metroXmasRereadDue("2026-12-06", "2026-12-03"), null);
  assert.equal(metroXmasRereadDue("2026-12-07", "2026-12-03"), "2026-12-07");
  assert.equal(metroXmasRereadDue("2026-12-23", "2026-12-08"), "2026-12-23");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const due = metroXmasRereadDue(today);
  assert.equal(
    due,
    null,
    `On ${today} the metro guide's Christmas section was last read on ${METRO_XMAS_AS_OF}, before the ${due} re-read. Read TMB's press room (https://noticies.tmb.cat/sala-de-premsa) and ATM's notes (https://www.atm.cat/comunicacio/sala-de-premsa/notes-de-premsa). If TMB has published its Christmas 2026-27 hours, fill ANNOUNCED_2026_27.metro in src/lib/content/batch02/christmas-transport.ts (the table follows). Then move METRO_XMAS_AS_OF in src/lib/content/batch02/hours.ts and publish the \`hours\` group.`,
  );
});
